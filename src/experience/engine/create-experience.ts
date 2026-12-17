import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import { UnknownBiologicalNodeError } from "@/biology/graph/unknown-biological-node-error";
import { CameraController } from "@/experience/camera/camera-controller";
import { LayerController } from "@/experience/layers/layer-controller";
import { NavigationController } from "@/experience/navigation/navigation-controller";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import { SelectionController } from "@/experience/selection/selection-controller";
import {
  createExperienceChangeNotifier,
  type ExperienceChangeListener,
} from "./experience-change-notifier";
import { ExperienceController, SceneNotAvailableError } from "./experience-controller";

export interface CreateExperienceOptions {
  readonly graph: BiologicalGraph;
  readonly scenes: SceneRegistry;
  /** Nó da cena inicial; precisa existir no grafo e possuir SceneDefinition. */
  readonly initialNodeId: string;
}

/**
 * Operações que o runtime expõe de cada controller ligado à cena
 * (ARCHITECTURE.md §11.4). Trocar o nó atual, aplicar um preset de câmera e
 * substituir a configuração de layers mudam a cena e por isso só acontecem
 * pelo ExperienceController (`enter`, `back`, `returnToBreadcrumb`); as demais
 * são mudanças diretas permitidas, que não trocam a cena.
 */
const RUNTIME_NAVIGATION_OPERATIONS = [
  "getState",
  "getBreadcrumbs",
  "canGoBack",
  "getCurrentRelations",
  "setMode",
] as const satisfies readonly (keyof NavigationController)[];

const RUNTIME_CAMERA_OPERATIONS = [
  "getState",
  "setPosition",
  "setTarget",
  "setPositionAndTarget",
  "setFieldOfView",
  "reset",
] as const satisfies readonly (keyof CameraController)[];

const RUNTIME_LAYER_OPERATIONS = [
  "getState",
  "setVisibility",
  "setTransparent",
  "setOpacity",
  "isolate",
  "clearIsolation",
  "reset",
  "showGroup",
  "hideGroup",
  "setGroupTransparent",
  "setGroupOpacity",
  "resetGroup",
  "isolateGroup",
  "showAll",
  "hideAll",
] as const satisfies readonly (keyof LayerController)[];

/** Navegação no runtime: leitura e modo. Mudar de nó é `experience.enter/back/returnToBreadcrumb`. */
export type RuntimeNavigation = Pick<
  NavigationController,
  (typeof RUNTIME_NAVIGATION_OPERATIONS)[number]
>;

/** Câmera no runtime: ajustes dentro da cena e `reset` ao preset da cena atual. */
export type RuntimeCamera = Pick<CameraController, (typeof RUNTIME_CAMERA_OPERATIONS)[number]>;

/** Layers no runtime: visibilidade, transparência e isolamento das layers da cena atual. */
export type RuntimeLayers = Pick<LayerController, (typeof RUNTIME_LAYER_OPERATIONS)[number]>;

/**
 * Referências aos controllers de uma experiência. Não é estado: cada
 * controller continua sendo a fonte de verdade do que controla.
 *
 * Invariante: o nó atual sempre possui SceneDefinition no registro, e o
 * LayerController e a base de `reset` da câmera estão na configuração dessa
 * cena. Por isso navegação, câmera e layers são expostas como vistas sem as
 * operações que trocam a cena; o ExperienceController é o único coordenador
 * dessas trocas. A seleção é exposta por inteiro: não depende da cena.
 *
 * `subscribe` avisa, de forma síncrona e sem payload, quando uma operação
 * feita por qualquer uma dessas referências muda o estado observável
 * (ARCHITECTURE.md §11.6). O estado é lido com `getExperienceSnapshot`.
 */
export interface ExperienceRuntime {
  readonly experience: ExperienceController;
  readonly navigation: RuntimeNavigation;
  readonly selection: SelectionController;
  readonly camera: RuntimeCamera;
  readonly layers: RuntimeLayers;
  subscribe(listener: ExperienceChangeListener): () => void;
}

/**
 * Composição da experiência inicial (ARCHITECTURE.md §11.4): constrói os
 * controllers já coerentes com a cena do nó inicial e os entrega ao
 * ExperienceController, sem mutações posteriores (não chama `enter`).
 *
 * - nó inexistente no grafo: `UnknownBiologicalNodeError`;
 * - nó sem SceneDefinition: `SceneNotAvailableError`, sem fallback.
 *
 * Ambos são verificados antes de construir qualquer controller. O grafo e o
 * registro devem descrever o mesmo conhecimento; garantir isso é
 * responsabilidade de quem os compõe.
 *
 * O ExperienceController recebe os controllers originais; o runtime expõe
 * versões observadas das mesmas instâncias, restritas às operações
 * permitidas. Assim, uma operação coordenada gera uma única notificação, e
 * mutações diretas permitidas também são notificadas.
 */
export function createExperience({
  graph,
  scenes,
  initialNodeId,
}: CreateExperienceOptions): ExperienceRuntime {
  if (graph.getNode(initialNodeId) === undefined) {
    throw new UnknownBiologicalNodeError(initialNodeId);
  }
  const scene = scenes.getScene(initialNodeId);
  if (scene === undefined) {
    throw new SceneNotAvailableError(initialNodeId);
  }

  const navigation = new NavigationController(graph, { defaultNodeId: initialNodeId });
  const selection = new SelectionController(graph);
  const camera = new CameraController(scene.camera);
  const layers = new LayerController(scene.layers, scene.layerGroups ?? []);
  const experience = new ExperienceController({ navigation, selection, camera, layers, scenes });
  const notifier = createExperienceChangeNotifier([navigation, selection, camera, layers]);

  return Object.freeze({
    experience: notifier.observe(experience),
    navigation: restrict(notifier.observe(navigation), RUNTIME_NAVIGATION_OPERATIONS),
    selection: notifier.observe(selection),
    camera: restrict(notifier.observe(camera), RUNTIME_CAMERA_OPERATIONS),
    layers: restrict(notifier.observe(layers), RUNTIME_LAYER_OPERATIONS),
    subscribe: notifier.subscribe,
  });
}

/**
 * Vista congelada com apenas as operações listadas. As demais não existem na
 * vista, nem por cast: a restrição vale também em tempo de execução.
 */
function restrict<T extends object, K extends keyof T>(target: T, operations: readonly K[]): Pick<T, K> {
  const view = {} as Pick<T, K>;
  for (const operation of operations) {
    view[operation] = target[operation];
  }
  return Object.freeze(view);
}
