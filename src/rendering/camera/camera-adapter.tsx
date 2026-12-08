import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera } from "three";
import type { CameraState } from "@/experience/camera/camera-state";
import { applyCameraState } from "./apply-camera-state";

/**
 * Camera Adapter (ARCHITECTURE.md §17.5): aplica o estado lógico do
 * CameraController à câmera do Canvas persistente.
 *
 * Reage à identidade do `CameraState`, que é semântica: o efeito roda na
 * montagem e a cada mudança de valor, nunca por frame, e não escreve nada de
 * volta no Experience Engine. O efeito de layout aplica a pose e pede um
 * frame (o Canvas renderiza sob demanda) antes da próxima pintura.
 */
export function CameraAdapter({ camera }: { readonly camera: CameraState }) {
  const threeCamera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    if (!(threeCamera instanceof PerspectiveCamera)) {
      throw new Error("The experience camera adapter requires a perspective camera.");
    }
    applyCameraState(threeCamera, camera);
    invalidate();
  }, [threeCamera, camera, invalidate]);
  return null;
}
