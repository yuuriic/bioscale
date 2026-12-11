import type { PerspectiveCamera } from "three";
import type { CameraState } from "@/experience/camera/camera-state";
import type { CameraPreset } from "@/experience/scenes/scene-definition";
import { viewShift, type ViewArea } from "./framing";

/**
 * Aplica o alvo lógico da câmera (ARCHITECTURE.md §17.5) a uma câmera
 * perspectiva do Three.js: posição, orientação para o `target` (com o `up`
 * da câmera) e campo de visão vertical. A projeção é recalculada somente
 * quando o campo de visão muda; o aspecto continua com o Canvas, que o ajusta
 * ao viewport.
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

/** Plano próximo do React Three Fiber, bom para as cenas de metros. */
const NEAR = 0.1;
/** Nas cenas de centímetros, uma fração da distância do enquadramento. */
const NEAR_RATIO = 0.01;

/**
 * Projeção da cena: o plano próximo na escala dela, para que o modelo não
 * seja cortado de perto, e o centro da imagem no meio da área útil. Só a
 * projeção se desloca: modelo, câmera e centro de rotação ficam onde estão.
 */
export function applyProjection(camera: PerspectiveCamera, preset: CameraPreset | undefined, area: ViewArea): void {
  const { width, height, insets } = area;
  const distance = preset === undefined
    ? Infinity
    : Math.hypot(...preset.position.map((value, i) => value - preset.target[i]!));
  camera.near = Math.min(NEAR, distance * NEAR_RATIO);
  const { x, y } = viewShift(insets);
  camera.setViewOffset(width, height, x, y, width, height); // recalcula a projeção
}
