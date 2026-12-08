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

export function explorationLimits({ position, target }: CameraPreset): ExplorationLimits {
  const distance = new Vector3(...position).distanceTo(new Vector3(...target));
  return {
    minDistance: distance * MIN_DISTANCE_RATIO,
    maxDistance: distance * MAX_DISTANCE_RATIO,
    center: target,
    maxTargetOffset: distance * MAX_TARGET_OFFSET_RATIO,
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
