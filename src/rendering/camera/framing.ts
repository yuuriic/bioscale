import { MathUtils, Vector3 } from "three";
import type { CameraPreset, Vec3 } from "@/experience/scenes/scene-definition";

/**
 * Enquadramento (docs/rendering/INTELLIGENT-FRAMING.md): a conta que põe um
 * conjunto de pontos dentro da área útil do Canvas, sem mover o modelo e sem
 * mudar o campo de visão. Só matemática: não conhece o Canvas nem a interface.
 */

/** Faixas do Canvas cobertas pela interface, em pixels CSS. */
export interface ViewInsets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export const NO_INSETS: ViewInsets = Object.freeze({ top: 0, right: 0, bottom: 0, left: 0 });

export interface Viewport {
  readonly width: number;
  readonly height: number;
}

/** O Canvas e o que sobra dele para o modelo. */
export interface ViewArea extends Viewport {
  readonly insets: ViewInsets;
}

export interface Pose {
  readonly position: Vec3;
  readonly target: Vec3;
}

/** Nem uma interface que cubra quase tudo reduz a área útil a menos do que isto. */
const MINIMUM_USABLE = 0.25;

/** Deslocamento da projeção, em pixels, que leva o alvo da câmera ao centro da área útil. */
export function viewShift({ top, right, bottom, left }: ViewInsets): { readonly x: number; readonly y: number } {
  return { x: (right - left) / 2, y: (bottom - top) / 2 };
}

/** Tangentes das meias aberturas da área útil, na horizontal e na vertical. */
function openings({ width, height, insets }: ViewArea, fieldOfView: number) {
  const tangent = Math.tan(MathUtils.degToRad(fieldOfView) / 2);
  const usableWidth = Math.max(width - insets.left - insets.right, width * MINIMUM_USABLE);
  const usableHeight = Math.max(height - insets.top - insets.bottom, height * MINIMUM_USABLE);
  return { x: (tangent * usableWidth) / height, y: (tangent * usableHeight) / height };
}

/** Eixos da câmera que olha `target` a partir de `position`, com o Y da cena para cima. */
export function cameraAxes({ position, target }: Pose) {
  const back = new Vector3(...position).sub(new Vector3(...target));
  const distance = back.length();
  back.divideScalar(distance);
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  return { right, up, back, distance };
}

export function boxCorners(min: Vec3, max: Vec3): Vec3[] {
  return [min[0], max[0]].flatMap((x) =>
    [min[1], max[1]].flatMap((y) => [min[2], max[2]].map((z): Vec3 => [x, y, z])),
  );
}

/** Cantos, no mundo, de uma caixa dada nos eixos de `pose`: direita, cima e na direção da câmera. */
export function viewBoxCorners(pose: Pose, min: Vec3, max: Vec3): Vec3[] {
  const { right, up, back } = cameraAxes(pose);
  return boxCorners(min, max).map(([x, y, z]) =>
    right.clone().multiplyScalar(x).addScaledVector(up, y).addScaledVector(back, z).toArray(),
  );
}

export interface FramingLimits {
  readonly fill: number;
  readonly minDistance: number;
  readonly maxDistance: number;
}

/**
 * Pose, na mesma direção de visão, que centraliza os pontos na área útil e os
 * faz ocupar até `fill` dela. O alvo fica no meio dos pontos, e é em torno
 * dele que o usuário passa a girar. `undefined` sem pontos.
 */
export function framePoints(
  points: readonly Vec3[],
  camera: Required<CameraPreset>,
  area: ViewArea,
  { fill, minDistance, maxDistance }: FramingLimits,
): Pose | undefined {
  if (points.length === 0) {
    return undefined;
  }
  const { right, up, back } = cameraAxes(camera);
  const open = openings(area, camera.fieldOfView);
  const tx = open.x * fill;
  const ty = open.y * fill;
  const point = new Vector3();
  // Cada lado da pirâmide de visão, empurrado até encostar no ponto mais saliente.
  let [rightSide, leftSide, topSide, bottomSide] = [-Infinity, -Infinity, -Infinity, -Infinity];
  let [near, far] = [-Infinity, Infinity];
  for (const corner of points) {
    point.set(...corner);
    const x = point.dot(right);
    const y = point.dot(up);
    const z = point.dot(back);
    rightSide = Math.max(rightSide, x + z * tx);
    leftSide = Math.max(leftSide, -x + z * tx);
    topSide = Math.max(topSide, y + z * ty);
    bottomSide = Math.max(bottomSide, -y + z * ty);
    near = Math.max(near, z);
    far = Math.min(far, z);
  }
  const depth = (near + far) / 2;
  const eye = Math.max((rightSide + leftSide) / (2 * tx), (topSide + bottomSide) / (2 * ty));
  const distance = Math.min(maxDistance, Math.max(minDistance, eye - depth));
  const target = new Vector3()
    .addScaledVector(right, (rightSide - leftSide) / 2)
    .addScaledVector(up, (topSide - bottomSide) / 2)
    .addScaledVector(back, depth);
  const position = target.clone().addScaledVector(back, distance);
  return { position: position.toArray(), target: target.toArray() };
}

/** Onde os pontos caem no Canvas, em pixels a partir do canto superior esquerdo. */
export function projectedBounds(points: readonly Vec3[], camera: Required<CameraPreset>, area: ViewArea) {
  const { right, up, back, distance } = cameraAxes(camera);
  const tangent = Math.tan(MathUtils.degToRad(camera.fieldOfView) / 2);
  const shift = viewShift(area.insets);
  const target = new Vector3(...camera.target);
  const point = new Vector3();
  const bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (const corner of points) {
    point.set(...corner).sub(target);
    const scale = area.height / 2 / (tangent * (distance - point.dot(back)));
    const x = area.width / 2 + point.dot(right) * scale - shift.x;
    const y = area.height / 2 - point.dot(up) * scale - shift.y;
    bounds.left = Math.min(bounds.left, x);
    bounds.right = Math.max(bounds.right, x);
    bounds.top = Math.min(bounds.top, y);
    bounds.bottom = Math.max(bounds.bottom, y);
  }
  return bounds;
}
