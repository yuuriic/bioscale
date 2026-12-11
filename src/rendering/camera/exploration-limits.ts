import { Vector3 } from "three";
import type { CameraPreset, Vec3 } from "@/experience/scenes/scene-definition";

/**
 * Limites da exploração manual, relativos ao enquadramento da cena (a
 * distância entre posição e alvo do preset). Política do rendering: impedem
 * atravessar o modelo, afastar até perdê-lo e arrastar o alvo para longe da
 * estrutura da cena.
 */
export const MIN_DISTANCE_RATIO = 0.15;
export const MAX_DISTANCE_RATIO = 3;
export const MAX_TARGET_OFFSET_RATIO = 0.5;

export interface ExplorationLimits {
  readonly minDistance: number;
  readonly maxDistance: number;
  readonly center: Vec3;
  readonly maxTargetOffset: number;
}

const distanceOf = ({ position, target }: CameraPreset) => new Vector3(...position).distanceTo(new Vector3(...target));

/**
 * Limites da cena, alargados o bastante para conter a pose atual: enquadrar
 * uma estrutura pequena pode levar a câmera além deles, e o gesto seguinte
 * não deve começar com um salto de volta.
 */
export function explorationLimits(preset: CameraPreset, current: CameraPreset = preset): ExplorationLimits {
  const distance = distanceOf(preset);
  const currentDistance = distanceOf(current);
  const currentOffset = new Vector3(...current.target).distanceTo(new Vector3(...preset.target));
  return {
    minDistance: Math.min(distance * MIN_DISTANCE_RATIO, currentDistance),
    maxDistance: Math.max(distance * MAX_DISTANCE_RATIO, currentDistance),
    center: preset.target,
    maxTargetOffset: Math.max(distance * MAX_TARGET_OFFSET_RATIO, currentOffset),
  };
}

/**
 * Deslocamento que traz o alvo de volta à esfera permitida em torno do
 * centro, ou `undefined` quando já está dentro. Aplicado ao alvo e à câmera
 * juntos, preserva a direção de visão.
 */
export function targetCorrection(target: Vector3, limits: ExplorationLimits): Vector3 | undefined {
  const offset = target.clone().sub(new Vector3(...limits.center));
  const length = offset.length();
  if (length <= limits.maxTargetOffset) {
    return undefined;
  }
  return offset.multiplyScalar((limits.maxTargetOffset - length) / length);
}
