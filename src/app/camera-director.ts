import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { CameraState } from "@/experience/camera/camera-state";
import type { ExperienceRuntime } from "@/experience/engine/create-experience";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition, Vec3 } from "@/experience/scenes/scene-definition";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import { framePoints, NO_INSETS, type Pose, type ViewArea, type ViewInsets, type Viewport } from "@/rendering/camera/framing";
import type { SceneSurvey } from "@/rendering/selection/scene-survey";
import {
  CLOSEST_SELECTION,
  FARTHEST_FIT,
  fitScene,
  MODEL_FILL,
  presetDistance,
  sceneCorners,
  SELECTION_FILL,
  withFieldOfView,
} from "./scene-framing";
import { hiddenLayersOf, selectionCoverage } from "./selection-coverage";
import { viewPosition, viewsOf, type ViewId } from "./scene-views";

/** Vistas guardadas para "Voltar à vista de antes". */
export const HISTORY_LIMIT = 10;

/** O que a interface mostra das ações de câmera. Vale para `nodeId`, a cena em que aconteceram. */
export interface DirectorState {
  readonly nodeId: string;
  /** Há uma vista anterior a que voltar. */
  readonly canReturn: boolean;
  /** Resultado da última ação, em texto. */
  readonly message: string | undefined;
  /** A estrutura que a última ação enquadrou e as camadas de então: com outras, o resultado pode não valer mais. */
  readonly structure?: { readonly nodeId: string; readonly layers: LayerControllerState };
  /**
   * A região em foco (Bloco 09.2): escolhida no painel, ela muda o contexto da
   * exploração (câmera, sistemas e cenas). Vale só nesta cena, e restaurar a
   * câmera a desfaz.
   */
  readonly region?: string;
}

export interface CameraDirectorDependencies {
  readonly runtime: ExperienceRuntime;
  readonly scenes: SceneRegistry;
  readonly graph: BiologicalGraph;
}

/**
 * Enquadramento inteligente do Explore Mode (ARCHITECTURE.md §17.5, ADR 0029):
 * transforma intenções — ver o modelo, ver a estrutura, ver por trás — numa
 * pose, e a entrega ao CameraController, que segue sendo o único dono dela.
 *
 * Não conhece o DOM: a aplicação informa o tamanho do Canvas e as faixas
 * cobertas pela interface, e o rendering entrega a medição da cena. Nada aqui
 * roda por quadro.
 *
 * A câmera só se move sozinha ao abrir uma cena e, enquanto o usuário não a
 * toca, quando a janela muda de tamanho. Fora isso, só por ação explícita:
 * selecionar ou trocar camadas nunca a move.
 */
export class CameraDirector {
  readonly #runtime: ExperienceRuntime;
  readonly #scenes: SceneRegistry;
  readonly #graph: BiologicalGraph;
  readonly #listeners = new Set<() => void>();
  /** Poses que nasceram de uma ação explícita: só elas são animadas. */
  readonly #explicit = new WeakSet<CameraState>();
  #viewport: Viewport | undefined;
  #insets: ViewInsets | undefined = NO_INSETS;
  #survey: SceneSurvey | undefined;
  /** Pose de abertura aplicada à cena: enquanto for a atual, o usuário não mexeu na câmera. */
  #home: CameraState | undefined;
  #history: Pose[] = [];
  #historyNodeId: string | undefined;
  #region: string | undefined;
  #state: DirectorState;

  constructor({ runtime, scenes, graph }: CameraDirectorDependencies) {
    this.#runtime = runtime;
    this.#scenes = scenes;
    this.#graph = graph;
    this.#state = { nodeId: runtime.navigation.getState().currentNode, canReturn: false, message: undefined };
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getState = (): DirectorState => this.#state;

  /** A pose nasceu de uma ação explícita do usuário. */
  isExplicit(camera: CameraState): boolean {
    return this.#explicit.has(camera);
  }

  readonly setSurvey = (survey: SceneSurvey | undefined): void => {
    this.#survey = survey;
  };

  readonly setViewport = (viewport: Viewport): void => {
    this.#viewport = viewport;
    this.settle();
  };

  /** Faixas cobertas pela interface; `undefined` mantém os presets das cenas como são (estudo no catálogo). */
  setInsets(insets: ViewInsets | undefined): void {
    this.#insets = insets;
  }

  /** Tamanho do Canvas, quando já se conhece. */
  get viewport(): Viewport | undefined {
    return this.#viewport;
  }

  /**
   * Ajusta a abertura da cena à área útil, se a câmera ainda está nela. Em
   * Guided Mode o enquadramento é da narrativa, e nada muda.
   */
  settle(): void {
    const { runtime, scene, area } = this.#context();
    if (scene === undefined || area === undefined) {
      return;
    }
    const camera = runtime.camera.getState();
    if (camera === this.#home || samePose(camera, scene.camera)) {
      this.#open(scene, area);
    }
  }

  /**
   * O "Enquadrar" da interface: a estrutura selecionada, se está à vista; sem
   * ela, a região isolada, se a cena declara a sua vista; e, senão, o modelo.
   */
  frame(): void {
    const { runtime, scene } = this.#context();
    const { selectedNodeId } = runtime.selection.getState();
    const layers = runtime.layers.getState();
    const { nodeIds } = selectionCoverage(this.#graph, scene, selectedNodeId ?? "");
    if (scene !== undefined && nodeIds.size > 0 && !hiddenLayersOf(scene, layers, nodeIds).all) {
      this.frameSelection();
      return;
    }
    const isolated = scene?.layerGroups?.find(({ id }) => id === layers.isolatedGroup?.id);
    if (isolated?.focus === undefined) {
      this.frameModel();
    } else {
      this.focusGroup(isolated.id);
    }
  }

  /** Enquadra tudo o que está visível, na direção atual. */
  frameModel(): void {
    const { scene } = this.#context();
    if (scene === undefined) {
      return;
    }
    const corners = this.#survey?.complete() ? this.#survey.corners() : sceneCorners(scene);
    const pose = this.#frame(corners, MODEL_FILL);
    if (pose === undefined) {
      this.#emit("Nada está à vista para enquadrar.");
    } else {
      this.#go(pose, "Modelo enquadrado.");
    }
  }

  /** Enquadra a estrutura selecionada, se a cena a mostra agora. */
  frameSelection(): void {
    const { runtime, scene } = this.#context();
    const { selectedNodeId } = runtime.selection.getState();
    if (scene === undefined || selectedNodeId === undefined) {
      return;
    }
    const { nodeIds } = selectionCoverage(this.#graph, scene, selectedNodeId);
    const survey = this.#survey;
    if (nodeIds.size === 0) {
      this.#emit("Esta estrutura não tem geometria própria nesta cena. A vista não mudou.", selectedNodeId);
      return;
    }
    if (survey === undefined || !survey.complete()) {
      this.#emit("O modelo ainda está carregando. A vista não mudou.", selectedNodeId);
      return;
    }
    const corners = survey.corners(nodeIds);
    const share = Math.min(1, extent(corners) / extent(survey.corners()));
    const pose = this.#frame(corners, SELECTION_FILL + (MODEL_FILL - SELECTION_FILL) * share);
    if (pose === undefined) {
      const { concealedBy } = hiddenLayersOf(scene, runtime.layers.getState(), nodeIds);
      this.#emit(
        `Esta estrutura não está à vista: ${concealedBy === undefined ? "a camada dela está oculta" : "está dentro de uma camada opaca"}. A vista não mudou.`,
        selectedNodeId,
      );
      return;
    }
    this.#go(
      pose,
      survey.covered(nodeIds, pose.position)
        ? "Estrutura enquadrada, mas coberta por outras. Torne transparente ou oculte uma camada para vê-la."
        : "Estrutura enquadrada.",
      selectedNodeId,
    );
  }

  /** Gira em torno do alvo atual, à mesma distância, até a vista pedida. */
  showView(id: ViewId): void {
    const { runtime, scene } = this.#context();
    const view = scene && viewsOf(scene).find((candidate) => candidate.id === id);
    if (view === undefined) {
      return;
    }
    const { position, target } = runtime.camera.getState();
    this.#go({ position: viewPosition(position, target, view.direction), target }, `Vista: ${view.label.toLocaleLowerCase("pt-BR")}.`);
  }

  /** Enquadramento regional declarado pela cena. */
  focusGroup(groupId: string): void {
    const group = this.#context().scene?.layerGroups?.find(({ id }) => id === groupId);
    if (group?.focus !== undefined) {
      this.#go(group.focus, `Região enquadrada: ${group.label}.`);
    }
  }

  /**
   * Põe uma região da cena em foco, ou tira o foco. Com a vista que a cena
   * declara para ela, a câmera vai até lá; sem ela, só o contexto muda.
   */
  focusRegion(groupId: string | undefined): void {
    this.#sameScene();
    const group = groupId === undefined
      ? undefined
      : this.#context().scene?.layerGroups?.find(({ id, kind }) => id === groupId && kind === "region");
    this.#region = group?.id;
    if (group === undefined) {
      this.#emit("Sem região em foco.");
    } else if (group.focus !== undefined) {
      this.#go(group.focus, `Região em foco: ${group.label}.`);
    } else {
      this.#emit(`Região em foco: ${group.label}.`);
    }
  }

  /**
   * Volta à abertura da cena, ajustada ao tamanho atual da janela. Desfaz o foco numa região. A mensagem
   * anunciada diz o que voltou (Bloco 10.2): "Restaurar câmera" só mexe na câmera; "Restaurar visualização"
   * também restaura camadas e seleção.
   */
  reset(message = "Câmera restaurada."): void {
    this.#region = undefined;
    const { runtime, scene, area } = this.#context();
    if (scene === undefined || area === undefined) {
      runtime.camera.reset();
      this.#emit(message);
      return;
    }
    const before = runtime.camera.getState();
    this.#explicit.add(this.#open(scene, area));
    this.#remember(before);
    this.#emit(message);
  }

  /** Volta à vista de antes da última ação. É história da câmera, não da navegação. */
  previous(): void {
    const { runtime, scene } = this.#context();
    if (scene === undefined) {
      return;
    }
    this.#sameScene();
    const pose = this.#history.at(-1);
    this.#history = this.#history.slice(0, -1);
    if (pose !== undefined) {
      this.#apply(runtime, pose);
      this.#emit("De volta à vista de antes.");
    }
  }

  #context(): { runtime: ExperienceRuntime; scene: SceneDefinition | undefined; area: ViewArea | undefined } {
    const { currentNode, mode } = this.#runtime.navigation.getState();
    return {
      runtime: this.#runtime,
      scene: mode === "guided" ? undefined : this.#scenes.getScene(currentNode),
      area: this.#viewport && this.#insets && { ...this.#viewport, insets: this.#insets },
    };
  }

  /** Pose de abertura. O preset da cena segue sendo a base de `reset` do CameraController. */
  #open(scene: SceneDefinition, area: ViewArea): CameraState {
    const { camera } = this.#runtime;
    const { position, target, fieldOfView } = fitScene(scene, area);
    camera.setPositionAndTarget(position, target);
    camera.setFieldOfView(fieldOfView);
    this.#home = camera.getState();
    return this.#home;
  }

  #frame(corners: readonly Vec3[], fill: number): Pose | undefined {
    const { runtime, scene, area } = this.#context();
    if (scene === undefined || area === undefined) {
      return undefined;
    }
    const base = presetDistance(scene.camera);
    return framePoints(corners, runtime.camera.getState(), area, {
      fill,
      minDistance: base * CLOSEST_SELECTION,
      maxDistance: base * FARTHEST_FIT,
    });
  }

  #go(pose: Pose, message: string, selectedNodeId?: string): void {
    const before = this.#runtime.camera.getState();
    this.#apply(this.#runtime, pose);
    this.#remember(before);
    this.#emit(message, selectedNodeId);
  }

  #apply(runtime: ExperienceRuntime, { position, target }: Pose): void {
    runtime.camera.setPositionAndTarget(position, target);
    this.#explicit.add(runtime.camera.getState());
  }

  /** Cena atual; as vistas guardadas em outra não servem mais. */
  #sameScene(): string {
    const { currentNode } = this.#runtime.navigation.getState();
    if (this.#historyNodeId !== currentNode) {
      this.#history = [];
      this.#region = undefined;
      this.#historyNodeId = currentNode;
    }
    return currentNode;
  }

  /** Guarda a vista de antes de uma ação, se ela de fato mudou a vista. */
  #remember(before: CameraState): void {
    this.#sameScene();
    if (!sameView(before, this.#runtime.camera.getState())) {
      const { position, target } = before;
      this.#history = [...this.#history, { position, target }].slice(-HISTORY_LIMIT);
    }
  }

  #emit(message: string, selectedNodeId?: string): void {
    const nodeId = this.#sameScene();
    this.#state = {
      nodeId,
      canReturn: this.#history.length > 0,
      message,
      ...(this.#region === undefined ? {} : { region: this.#region }),
      ...(selectedNodeId === undefined
        ? {}
        : { structure: { nodeId: selectedNodeId, layers: this.#runtime.layers.getState() } }),
    };
    this.#listeners.forEach((listener) => listener());
  }
}

function samePose(camera: CameraState, preset: SceneDefinition["camera"]): boolean {
  const { position, target, fieldOfView } = withFieldOfView(preset);
  return (
    camera.fieldOfView === fieldOfView &&
    position.every((value, i) => value === camera.position[i]) &&
    target.every((value, i) => value === camera.target[i])
  );
}

/** A diferença entre as poses não se vê: repetir um enquadramento dá quase a mesma, pela aritmética. */
function sameView(a: CameraState, b: CameraState): boolean {
  const invisible = presetDistance(a) * 1e-6;
  return (["position", "target"] as const).every((key) =>
    a[key].every((value, i) => Math.abs(value - b[key][i]!) < invisible),
  );
}

/** Diagonal da caixa dos pontos. */
function extent(points: readonly Vec3[]): number {
  if (points.length === 0) {
    return 0;
  }
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const point of points) {
    point.forEach((value, i) => {
      min[i] = Math.min(min[i]!, value);
      max[i] = Math.max(max[i]!, value);
    });
  }
  return Math.hypot(...max.map((value, i) => value - min[i]!));
}
