import { Spherical, Vector3 } from "three";
import type { CameraPreset, Vec3 } from "@/experience/scenes/scene-definition";
import { explorationLimits, targetCorrection } from "./exploration-limits";

/**
 * Um passo de câmera pedido por um botão, a alternativa a arrastar, pinçar e
 * rolar (ARCHITECTURE.md §28). Valores em passos, no sentido em que o modelo
 * se move na tela: positivo para a direita, para cima e para perto.
 */
export interface CameraMove {
  readonly turn?: readonly [horizontal: number, vertical: number];
  readonly zoom?: number;
  readonly shift?: readonly [horizontal: number, vertical: number];
}

/** 15° por passo. */
const TURN = Math.PI / 12;
const ZOOM = 1.25;
/** Fração da distância ao alvo percorrida por passo. */
const SHIFT = 0.1;
/** Afasta a câmera dos polos, onde a orientação vertical se inverteria. */
const POLE = 0.05;

/** Pose depois do passo, dentro dos mesmos limites dos gestos na cena. */
export function moveCamera(
  camera: CameraPreset,
  preset: CameraPreset,
  { turn = [0, 0], zoom = 0, shift = [0, 0] }: CameraMove,
): { readonly position: Vec3; readonly target: Vec3 } {
  const limits = explorationLimits(preset, camera);
  const target = new Vector3(...camera.target);
  const orbit = new Spherical().setFromVector3(new Vector3(...camera.position).sub(target));
  orbit.theta -= turn[0] * TURN;
  orbit.phi = Math.min(Math.PI - POLE, Math.max(POLE, orbit.phi + turn[1] * TURN));
  if (zoom !== 0) {
    orbit.radius = Math.min(limits.maxDistance, Math.max(limits.minDistance, orbit.radius / ZOOM ** zoom));
  }
  const offset = new Vector3().setFromSpherical(orbit);

  // O modelo acompanha o passo na tela quando a câmera e o alvo vão para o lado oposto.
  const right = new Vector3(0, 1, 0).cross(offset).normalize();
  const up = offset.clone().cross(right).normalize();
  target.addScaledVector(right, -shift[0] * SHIFT * orbit.radius).addScaledVector(up, -shift[1] * SHIFT * orbit.radius);
  const correction = targetCorrection(target, limits);
  if (correction) {
    target.add(correction);
  }
  const position = target.clone().add(offset);
  return { position: [position.x, position.y, position.z], target: [target.x, target.y, target.z] };
}
