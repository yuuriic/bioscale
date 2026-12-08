import type { PerspectiveCamera } from "three";
import type { CameraState } from "@/experience/camera/camera-state";

/**
 * Aplica o alvo lógico da câmera (ARCHITECTURE.md §17.5) a uma câmera
 * perspectiva do Three.js: posição, orientação para o `target` (com o `up`
 * da câmera) e campo de visão vertical. A projeção é recalculada somente
 * quando o campo de visão muda; aspect ratio, `near` e `far` continuam com o
 * Canvas, que os ajusta ao viewport.
 *
 * Não interpola: a pose aplicada é exatamente o estado recebido.
 */
export function applyCameraState(
  camera: PerspectiveCamera,
  { position, target, fieldOfView }: CameraState,
): void {
  camera.position.set(position[0], position[1], position[2]);
  camera.lookAt(target[0], target[1], target[2]);
  if (camera.fov !== fieldOfView) {
    camera.fov = fieldOfView;
    camera.updateProjectionMatrix();
  }
}
