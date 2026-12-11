import { DEFAULT_FIELD_OF_VIEW } from "@/experience/camera/camera-controller";
import type { CameraPreset, SceneDefinition, Vec3 } from "@/experience/scenes/scene-definition";
import { framePoints, viewBoxCorners, type ViewArea } from "@/rendering/camera/framing";
import { BODY_CANDIDATE, CANDIDATE_BOUNDS } from "./body-candidate";
import { SCENE_BOUNDS } from "./scene-bounds";

/** Quanto da área útil o modelo ocupa, no lado que mais a preenche. */
export const MODEL_FILL = 0.86;
/** Uma estrutura pequena ocupa menos, para que se veja o que está em volta dela. */
export const SELECTION_FILL = 0.5;

/** Até onde o ajuste pode aproximar ou afastar a câmera, em distâncias do preset. */
export const CLOSEST_FIT = 0.4;
export const FARTHEST_FIT = 3;
/** Distância mínima ao enquadrar uma estrutura, em distâncias do preset. */
export const CLOSEST_SELECTION = 0.03;

export function presetDistance({ position, target }: CameraPreset): number {
  return Math.hypot(...position.map((value, i) => value - target[i]!));
}

/** Cantos da caixa do que a cena mostra ao abrir. */
export function sceneCorners({ nodeId, camera }: SceneDefinition): Vec3[] {
  const bounds = BODY_CANDIDATE && nodeId === "human" ? CANDIDATE_BOUNDS : SCENE_BOUNDS[nodeId];
  return bounds === undefined ? [] : viewBoxCorners(camera, bounds.min, bounds.max);
}

export function withFieldOfView(preset: CameraPreset): Required<CameraPreset> {
  return { ...preset, fieldOfView: preset.fieldOfView ?? DEFAULT_FIELD_OF_VIEW };
}

/**
 * Enquadramento de abertura da cena: a direção de visão do preset, que é
 * escolha editorial, com o modelo inteiro no centro da área útil deste Canvas.
 */
export function fitScene(scene: SceneDefinition, area: ViewArea): Required<CameraPreset> {
  const preset = withFieldOfView(scene.camera);
  const base = presetDistance(preset);
  const pose = framePoints(sceneCorners(scene), preset, area, {
    fill: MODEL_FILL,
    minDistance: base * CLOSEST_FIT,
    maxDistance: base * FARTHEST_FIT,
  });
  return { ...preset, ...pose };
}
