import { Quaternion, Spherical, Vector3 } from "three";
import type { CameraState } from "@/experience/camera/camera-state";
import type { Vec3 } from "@/experience/scenes/scene-definition";

/** Duração da interpolação de câmera entre poses lógicas (Guided Mode), em ms. */
export const CAMERA_MOTION_MS = 900;

/** Interpolação em curso; `start` é definido no primeiro quadro dela. */
export interface CameraMotion {
  readonly from: CameraState;
  readonly to: CameraState;
  readonly start: number | undefined;
}

/** Fração da distância ao foco em que a aproximação termina e o afastamento começa. */
export const FOCUS_DISTANCE_RATIO = 0.12;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const offset = (camera: CameraState): Vec3 => [
  camera.position[0] - camera.target[0],
  camera.position[1] - camera.target[1],
  camera.position[2] - camera.target[2],
];
const along = (target: Vec3, direction: Vec3, k: number): Vec3 => [
  target[0] + direction[0] * k,
  target[1] + direction[1] * k,
  target[2] + direction[2] * k,
];

/** Orbita o alvo móvel e interpola a distância sem atravessá-lo. */
export function interpolateCamera(from: CameraState, to: CameraState, t: number): CameraState {
  if (t <= 0) return from;
  if (t >= 1) return to;

  const start = new Vector3(...offset(from));
  const end = new Vector3(...offset(to));
  const startDistance = start.length();
  const endDistance = end.length();
  start.normalize();
  end.normalize();
  const rotation = new Quaternion().setFromUnitVectors(start, end);
  const direction = start.applyQuaternion(new Quaternion().slerp(rotation, t)).toArray();
  const target = lerp3(from.target, to.target, t);
  return {
    position: along(target, direction, lerp(startDistance, endDistance, t)),
    target,
    fieldOfView: lerp(from.fieldOfView, to.fieldOfView, t),
  };
}

const orbitOf = (camera: CameraState) => new Spherical().setFromVector3(new Vector3(...offset(camera)));
/** A volta mais curta em torno do eixo vertical. */
const turnBetween = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/**
 * Movimento pedido pelo usuário em Explore (enquadrar, trocar de vista): gira
 * em torno do eixo vertical, pelo lado mais curto, sem nunca virar o modelo
 * de cabeça para baixo, enquanto o alvo e a distância mudam.
 */
export function orbitCamera(from: CameraState, to: CameraState, t: number): CameraState {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const start = orbitOf(from);
  const end = orbitOf(to);
  const orbit = new Spherical(
    lerp(start.radius, end.radius, t),
    lerp(start.phi, end.phi, t),
    start.theta + turnBetween(start.theta, end.theta) * t,
  );
  const target = lerp3(from.target, to.target, t);
  return {
    position: along(target, new Vector3().setFromSpherical(orbit).toArray(), 1),
    target,
    fieldOfView: lerp(from.fieldOfView, to.fieldOfView, t),
  };
}

/** Duração de `orbitCamera`: de 320 ms, para um ajuste, a 800 ms, para uma mudança grande. */
export function orbitDuration(from: CameraState, to: CameraState): number {
  const start = new Vector3(...offset(from));
  const end = new Vector3(...offset(to));
  const turn = start.angleTo(end) / Math.PI;
  const zoom = Math.abs(Math.log(end.length() / start.length()));
  const shift = new Vector3(...from.target).distanceTo(new Vector3(...to.target)) / Math.max(start.length(), end.length());
  return 320 + 480 * Math.min(1, turn + zoom / 2 + shift);
}

/**
 * Aproximação de um foco (descida de escala): o alvo vai até o foco e a
 * câmera mantém a direção de visão, chegando a `FOCUS_DISTANCE_RATIO` da
 * distância inicial.
 */
export function approachCamera(start: CameraState, focus: Vec3, t: number): CameraState {
  const target = lerp3(start.target, focus, t);
  return { ...start, target, position: along(target, offset(start), lerp(1, FOCUS_DISTANCE_RATIO, t)) };
}

/**
 * Afastamento a partir de um foco (subida de escala): o inverso da
 * aproximação, terminando exatamente na pose `end`.
 */
export function recedeCamera(end: CameraState, focus: Vec3, t: number): CameraState {
  const target = lerp3(focus, end.target, t);
  return { ...end, target, position: along(target, offset(end), lerp(FOCUS_DISTANCE_RATIO, 1, t)) };
}

export function sameCamera(a: CameraState, b: CameraState): boolean {
  return (
    a.fieldOfView === b.fieldOfView &&
    a.position.every((value, i) => value === b.position[i]) &&
    a.target.every((value, i) => value === b.target[i])
  );
}
