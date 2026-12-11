import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, type RefObject } from "react";
import { PerspectiveCamera } from "three";
import type { CameraState } from "@/experience/camera/camera-state";
import { ease } from "@/rendering/transitions/presentation-machine";
import { applyCameraState } from "./apply-camera-state";
import {
  CAMERA_MOTION_MS,
  interpolateCamera,
  orbitCamera,
  orbitDuration,
  sameCamera,
  type CameraMotion,
} from "./camera-motion";

export interface CameraAdapterProps {
  /** Pose lógica do CameraController. */
  readonly camera: CameraState;
  /** Uma troca de cena está sendo apresentada e controla a câmera: nada é aplicado. */
  readonly suspended: boolean;
  /** Interpola até a nova pose em vez de saltar. */
  readonly animate: boolean;
  /** Na interpolação, orbita o alvo como um gesto (Explore) em vez de seguir a narrativa (Guided). */
  readonly orbit: boolean;
  /** Última pose aplicada à câmera do Canvas, compartilhada com a apresentação das trocas. */
  readonly appliedRef: RefObject<CameraState>;
  /** Interpolação em curso, que um gesto do usuário interrompe. */
  readonly motionRef: RefObject<CameraMotion | null>;
}

/**
 * Camera Adapter (ARCHITECTURE.md §17.5): aplica o estado lógico do
 * CameraController à câmera do Canvas persistente.
 *
 * Reage à identidade do `CameraState`, que é semântica: o efeito roda na
 * montagem e a cada mudança de valor, nunca escreve no Experience Engine e
 * pede um frame (o Canvas renderiza sob demanda). Sem animação, a pose é
 * aplicada de uma vez no efeito de layout. Com animação, a câmera vai da pose
 * aplicada até a nova pose; uma nova pose no meio do caminho recomeça a partir
 * da pose intermediária, e um gesto ou uma troca de cena a cancela: vale
 * sempre a última intenção. Os frames são pedidos só enquanto a interpolação
 * dura.
 */
export function CameraAdapter({ camera, suspended, animate, orbit, appliedRef, motionRef }: CameraAdapterProps) {
  const threeCamera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    if (!(threeCamera instanceof PerspectiveCamera)) {
      throw new Error("The experience camera adapter requires a perspective camera.");
    }
    if (suspended) {
      motionRef.current = null;
      return;
    }
    if (animate && !sameCamera(appliedRef.current, camera)) {
      motionRef.current = { from: appliedRef.current, to: camera, start: undefined };
    } else {
      motionRef.current = null;
      applyCameraState(threeCamera, camera);
      appliedRef.current = camera;
    }
    invalidate();
  }, [threeCamera, camera, suspended, animate, appliedRef, motionRef, invalidate]);

  useFrame(() => {
    const motion = motionRef.current;
    if (motion === null || !(threeCamera instanceof PerspectiveCamera)) {
      return;
    }
    const now = performance.now();
    const start = motion.start ?? now;
    motionRef.current = { ...motion, start };
    const { from, to } = motion;
    const t = ease((now - start) / (orbit ? orbitDuration(from, to) : CAMERA_MOTION_MS));
    const pose = t >= 1 ? to : orbit ? orbitCamera(from, to, t) : interpolateCamera(from, to, t);
    applyCameraState(threeCamera, pose);
    appliedRef.current = pose;
    if (t >= 1) {
      motionRef.current = null;
    } else {
      invalidate();
    }
  });

  return null;
}
