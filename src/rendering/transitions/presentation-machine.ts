import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition, Vec3 } from "@/experience/scenes/scene-definition";
import {
  resolveSceneTransition,
  type SceneTransition,
} from "@/experience/transitions/scene-transition";

/**
 * Apresentação da troca de cenas (ARCHITECTURE.md §15, §17.10): estado
 * transitório do rendering, nunca do Engine. O Engine já está na cena nova
 * quando a apresentação começa; o rendering continua mostrando a cena
 * anterior, congelada, até cobri-la.
 *
 * Fases, com duração em milissegundos:
 * - `approach`: só ao descer de escala; a câmera se aproxima do foco da
 *   transição na cena anterior;
 * - `fade-out`: a cobertura chega a opaca. Cobrir é esmaecer o Canvas até o
 *   modelo sumir no fundo da página, que não se move nem se apaga;
 * - `loading`: a cena nova é montada sob a cobertura e espera seus assets. Se
 *   demorarem, abre com os que já chegaram, e os demais aparecem ao chegar;
 * - `fade-in`: a cobertura some; ao subir de escala, a câmera parte do foco e
 *   se afasta até a pose lógica;
 * - `idle`: nada é animado e nenhum frame é pedido.
 */
export const PRESENTATION_TIMING = Object.freeze({
  approach: 900,
  fadeOut: 300,
  /** Frames mínimos sob a cobertura para a cena nova montar e informar carregamento. */
  settle: 80,
  /** Espera máxima por todos os assets, desde que algum já tenha chegado. */
  cover: 600,
  fadeIn: 450,
  recede: 900,
});

export type PresentationPhase = "idle" | "approach" | "fade-out" | "loading" | "fade-in";

export interface Presentation {
  /** Cena desenhada agora; difere da cena lógica durante a troca. */
  readonly displayed: SceneDefinition | undefined;
  /** Layers da cena desenhada, congeladas durante a troca. */
  readonly displayedLayers: LayerControllerState;
  readonly phase: PresentationPhase;
  /** Início da fase no relógio do rendering; definido no primeiro frame da fase. */
  readonly startedAt: number | undefined;
  /** Opacidade da cobertura no início da fase; `current` = a que estiver aplicada. */
  readonly fromOpacity: number | "current";
  /** Ao descer: ponto da cena desenhada de que a câmera se aproxima. */
  readonly focus: Vec3 | undefined;
  /** Ao subir: ponto da cena nova de onde a câmera parte e se afasta. */
  readonly recedeFrom: Vec3 | undefined;
  /** A câmera deve voltar à pose lógica (troca cancelada antes de cobrir a cena). */
  readonly restoreCamera: boolean;
}

export function initialPresentation(
  scene: SceneDefinition | undefined,
  layers: LayerControllerState,
): Presentation {
  return {
    displayed: scene,
    displayedLayers: layers,
    phase: "idle",
    startedAt: undefined,
    fromOpacity: 0,
    focus: undefined,
    recedeFrom: undefined,
    restoreCamera: false,
  };
}

export interface PresentationTarget {
  /** Cena lógica atual (Engine). */
  readonly scene: SceneDefinition | undefined;
  readonly layers: LayerControllerState;
  /** Layers que estavam aplicadas à cena desenhada até esta mudança. */
  readonly previousLayers: LayerControllerState;
  readonly transitions: readonly SceneTransition[];
  /** `prefers-reduced-motion`: troca imediata, sem aproximação nem cobertura. */
  readonly reducedMotion: boolean;
}

const sameScene = (a: SceneDefinition | undefined, b: SceneDefinition | undefined) => a?.nodeId === b?.nodeId;

/**
 * A cena ou as layers lógicas mudaram. Decide a apresentação, sem relógio:
 * as fases começam no próximo frame. Troca rápida: o destino é sempre a cena
 * lógica mais recente, lida no fim da cobertura; voltar à cena desenhada
 * antes de cobri-la cancela a troca.
 */
export function retarget(state: Presentation, target: PresentationTarget): Presentation {
  const { scene, layers, previousLayers, transitions, reducedMotion } = target;

  if (reducedMotion && state.phase !== "idle") {
    return initialPresentation(scene, layers);
  }

  if (sameScene(scene, state.displayed)) {
    if (state.phase === "approach" || state.phase === "fade-out") {
      // Cancelada: a cena desenhada voltou a ser a lógica.
      return { ...state, displayedLayers: layers, phase: "fade-in", startedAt: undefined, fromOpacity: "current", focus: undefined, recedeFrom: undefined, restoreCamera: true };
    }
    return state.displayedLayers === layers ? state : { ...state, displayedLayers: layers };
  }

  if (state.displayed === undefined || scene === undefined || reducedMotion) {
    return initialPresentation(scene, layers);
  }

  switch (state.phase) {
    case "idle": {
      const resolved = resolveSceneTransition(transitions, state.displayed.nodeId, scene.nodeId);
      const descend = resolved?.direction === "descend";
      return {
        ...state,
        displayedLayers: previousLayers,
        phase: descend ? "approach" : "fade-out",
        startedAt: undefined,
        fromOpacity: 0,
        focus: descend ? resolved.transition.focus : undefined,
        recedeFrom: undefined,
        restoreCamera: false,
      };
    }
    case "approach": {
      const resolved = resolveSceneTransition(transitions, state.displayed.nodeId, scene.nodeId);
      if (resolved?.direction === "descend" && resolved.transition.focus === state.focus) {
        return state;
      }
      // O foco anterior perdeu o destino. Cubra a cena a partir da pose atual.
      return { ...state, phase: "fade-out", startedAt: undefined, fromOpacity: 0, focus: undefined };
    }
    case "fade-out":
      // Continua cobrindo a cena desenhada; o destino final é lido ao cobrir.
      return state;
    case "loading":
    case "fade-in":
      // A cena desenhada é a anterior à nova mudança: cobre-a de novo, a partir da opacidade atual.
      return { ...state, displayedLayers: previousLayers, phase: "fade-out", startedAt: undefined, fromOpacity: "current", focus: undefined, recedeFrom: undefined, restoreCamera: false };
  }
}

/** Opacidade da cobertura em `elapsed` ms da fase, a partir de `from`. */
export function overlayOpacity(phase: PresentationPhase, from: number, elapsed: number): number {
  switch (phase) {
    case "idle":
    case "approach":
      return 0;
    case "fade-out":
      return from + (1 - from) * Math.min(1, elapsed / PRESENTATION_TIMING.fadeOut);
    case "loading":
      return 1;
    case "fade-in":
      return from * (1 - Math.min(1, elapsed / PRESENTATION_TIMING.fadeIn));
  }
}

export interface PresentationTick {
  readonly now: number;
  /** Opacidade aplicada no frame anterior. */
  readonly appliedOpacity: number;
  readonly scene: SceneDefinition | undefined;
  readonly layers: LayerControllerState;
  readonly transitions: readonly SceneTransition[];
  /** A cena desenhada ainda tem assets carregando. */
  readonly pending: boolean;
  /** Algum asset da cena chegou desde que ela foi coberta: abri-la não mostra um quadro vazio. */
  readonly arrived: boolean;
}

/**
 * Avança a fase quando ela termina. Devolve o mesmo objeto quando nada muda,
 * para que o rendering só atualize o React nas fronteiras de fase.
 */
export function advance(state: Presentation, tick: PresentationTick): Presentation {
  if (state.phase === "idle") {
    return state;
  }
  if (state.startedAt === undefined) {
    return {
      ...state,
      startedAt: tick.now,
      fromOpacity: state.fromOpacity === "current" ? tick.appliedOpacity : state.fromOpacity,
    };
  }
  const elapsed = tick.now - state.startedAt;
  switch (state.phase) {
    case "approach":
      return elapsed < PRESENTATION_TIMING.approach ? state : { ...state, phase: "fade-out", startedAt: undefined, fromOpacity: 0 };
    case "fade-out": {
      if (elapsed < PRESENTATION_TIMING.fadeOut) {
        return state;
      }
      // Coberta: troca para a cena lógica mais recente.
      const leaving = state.displayed;
      const resolved =
        leaving && tick.scene ? resolveSceneTransition(tick.transitions, leaving.nodeId, tick.scene.nodeId) : undefined;
      return {
        displayed: tick.scene,
        displayedLayers: tick.layers,
        phase: "loading",
        startedAt: undefined,
        fromOpacity: 1,
        focus: undefined,
        recedeFrom: resolved?.direction === "ascend" ? resolved.transition.focus : undefined,
        restoreCamera: false,
      };
    }
    case "loading":
      return elapsed < PRESENTATION_TIMING.settle || (tick.pending && !(tick.arrived && elapsed >= PRESENTATION_TIMING.cover))
        ? state
        : { ...state, phase: "fade-in", startedAt: undefined, fromOpacity: 1 };
    case "fade-in": {
      const duration = state.recedeFrom ? Math.max(PRESENTATION_TIMING.fadeIn, PRESENTATION_TIMING.recede) : PRESENTATION_TIMING.fadeIn;
      return elapsed < duration ? state : { ...state, phase: "idle", startedAt: undefined, fromOpacity: 0, focus: undefined, recedeFrom: undefined, restoreCamera: false };
    }
  }
}

/** Suavização simétrica (ease-in-out cúbica) de 0 a 1. */
export function ease(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}
