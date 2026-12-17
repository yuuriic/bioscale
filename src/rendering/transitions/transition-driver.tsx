import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { PerspectiveCamera } from "three";
import type { CameraState } from "@/experience/camera/camera-state";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import type { SceneTransition } from "@/experience/transitions/scene-transition";
import { applyCameraState } from "@/rendering/camera/apply-camera-state";
import { approachCamera, interpolateCamera, recedeCamera } from "@/rendering/camera/camera-motion";
import {
  PRESENTATION_TIMING,
  advance,
  ease,
  overlayOpacity,
  type Presentation,
} from "./presentation-machine";

export interface TransitionDriverProps {
  readonly presentation: Presentation;
  readonly onAdvance: (next: Presentation) => void;
  /** Cena, layers e câmera lógicas atuais: o destino da troca. */
  readonly scene: SceneDefinition | undefined;
  readonly layers: LayerControllerState;
  readonly camera: CameraState;
  readonly transitions: readonly SceneTransition[];
  /** Quantos assets da cena desenhada ainda estão carregando. */
  readonly pending: number;
  readonly previewReady: boolean;
  /** Elemento do DOM que contém o Canvas: a cobertura é a transparência dele. */
  readonly viewRef: RefObject<HTMLDivElement | null>;
  readonly appliedRef: RefObject<CameraState>;
}

const IDLE_FRAME = {
  opacity: 0,
  approachFrom: undefined,
  loadedPose: undefined,
  restoreFrom: undefined,
  mostPending: 0,
};

/**
 * Executa a apresentação de uma troca de cena (ARCHITECTURE.md §17.10) frame a
 * frame: cobertura do modelo, que se desfaz no fundo da página, e câmera
 * (aproximação ao descer, afastamento ao subir). Durante a troca, a câmera é da
 * apresentação; o CameraAdapter fica suspenso. Só pede frames enquanto a fase
 * não é `idle`, e só atualiza o React nas fronteiras de fase.
 */
export function TransitionDriver(props: TransitionDriverProps) {
  const threeCamera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const latestRef = useRef(props);
  const frameRef = useRef<{
    opacity: number;
    approachFrom: CameraState | undefined;
    loadedPose: CameraState | undefined;
    restoreFrom: CameraState | undefined;
    /** Maior número de assets pendentes desde a cobertura: menos que isso, algum chegou. */
    mostPending: number;
  }>(IDLE_FRAME);

  useLayoutEffect(() => {
    latestRef.current = props;
  });

  const { presentation, pending, previewReady } = props;
  useEffect(() => {
    if (presentation.phase !== "idle") {
      invalidate();
    }
  }, [presentation, pending, previewReady, invalidate]);

  useFrame(() => {
    const { presentation: current, onAdvance, scene, layers, camera, transitions, pending, previewReady, viewRef, appliedRef } =
      latestRef.current;
    const view = viewRef.current;
    const frame = frameRef.current;
    if (current.phase === "idle") {
      if (frame.opacity !== 0 && view) {
        view.style.opacity = "";
      }
      frameRef.current = IDLE_FRAME;
      return;
    }

    const now = performance.now();
    const mostPending = current.phase === "loading" ? Math.max(frame.mostPending, pending) : 0;
    const arrived = previewReady || pending < mostPending;
    const next = advance(current, {
      now,
      appliedOpacity: frame.opacity,
      scene,
      layers,
      transitions,
      pending: pending > 0,
      arrived,
    });
    if (next !== current) {
      latestRef.current = { ...latestRef.current, presentation: next };
      onAdvance(next);
    }

    const elapsed = next.startedAt === undefined ? 0 : now - next.startedAt;
    const from = next.fromOpacity === "current" ? frame.opacity : next.fromOpacity;
    const opacity = overlayOpacity(next.phase, from, elapsed);
    if (view) {
      view.style.opacity = opacity === 0 ? "" : String(1 - opacity);
    }

    let pose: CameraState | undefined;
    let approachFrom = frame.approachFrom;
    let { loadedPose, restoreFrom } = frame;
    if (next.phase === "approach" || next.phase === "fade-out") {
      // Cobrindo (de novo): a próxima troca aplica a câmera do destino.
      loadedPose = undefined;
      restoreFrom = undefined;
    }
    if (next.phase === "approach" && next.focus) {
      approachFrom ??= { ...appliedRef.current, position: [threeCamera.position.x, threeCamera.position.y, threeCamera.position.z] };
      pose = approachCamera(approachFrom, next.focus, ease(elapsed / PRESENTATION_TIMING.approach));
    } else if (next.phase === "loading" && loadedPose !== camera) {
      // Aplique também mudanças de pose na mesma cena enquanto está coberta.
      pose = next.recedeFrom ? recedeCamera(camera, next.recedeFrom, 0) : camera;
      loadedPose = camera;
    } else if (next.phase === "fade-in" && next.restoreCamera) {
      restoreFrom ??= appliedRef.current;
      pose = interpolateCamera(restoreFrom, camera, ease(elapsed / PRESENTATION_TIMING.fadeIn));
    } else if (next.phase === "fade-in" && next.recedeFrom) {
      pose = recedeCamera(camera, next.recedeFrom, ease(elapsed / PRESENTATION_TIMING.recede));
    }
    if (pose && threeCamera instanceof PerspectiveCamera) {
      applyCameraState(threeCamera, pose);
      appliedRef.current = pose;
    }

    frameRef.current = next.phase === "idle"
      ? IDLE_FRAME
      : { opacity, approachFrom, loadedPose, restoreFrom, mostPending };
    const waitingForAssets = next.phase === "loading" && elapsed >= PRESENTATION_TIMING.settle && pending > 0 && !arrived;
    if (next.phase !== "idle" && !waitingForAssets) {
      invalidate();
    }
  });

  return null;
}
