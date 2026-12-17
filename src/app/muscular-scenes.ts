import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import { atlasMuscles } from "@/content/nodes/anatomy/atlas-muscles";
import { MUSCULAR_SYSTEM_ID } from "@/content/nodes/anatomy/muscular";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";

/**
 * Camadas do atlas muscular, uma por GLB regional (docs/anatomy/bodyparts3d-muscles.v1.json). O antebraço e o
 * dorso são divididos pela classificação de profundidade do FMA.
 */
export const MUSCLE_LAYERS = [
  { id: "head", label: "Cabeça", scope: "olhos, língua, palato, faringe e laringe" },
  { id: "neck", label: "Pescoço" },
  { id: "back-extrinsic", label: "Dorso: extrínsecos", scope: "trapézio, romboides, levantador da escápula e serráteis posteriores" },
  { id: "back-postvertebral", label: "Dorso: pós-vertebrais", scope: "esplênios, eretores da espinha e semiespinais" },
  { id: "back-deep", label: "Dorso: pós-vertebrais profundos" },
  { id: "thorax-abdomen", label: "Tórax e abdome" },
  { id: "thoracic-wall", label: "Parede torácica", scope: "intercostais e transverso do tórax" },
  { id: "shoulder-arm", label: "Ombro e braço" },
  { id: "forearm-superficial", label: "Antebraço: superficiais" },
  { id: "forearm-deep", label: "Antebraço: profundos" },
  { id: "hand", label: "Mão" },
  { id: "pelvis-hip", label: "Pelve e quadril" },
  { id: "thigh", label: "Coxa" },
  { id: "leg", label: "Perna" },
  { id: "foot", label: "Pé" },
] as const;

const assetId = (layerId: string) => `bp3d-muscles-${layerId}`;

export const muscleAtlasAssets: readonly AssetDescriptor[] = MUSCLE_LAYERS.map(({ id, label, ...detail }) => ({
  assetId: assetId(id), format: "glb",
  source: `/assets/models/anatomy/muscles/${assetId(id)}.v1.glb`,
  credit: {
    origin: "third-party",
    title: `BodyParts3D 4.0 — Músculos (${"scope" in detail ? `${label.split(":")[0]}: ${detail.scope}` : label})`,
    creators: ["Kousaku Okubo", "Database Center for Life Science"],
    publisher: "Database Center for Life Science (DBCLS)",
    source: { label: "Distribuição oficial BodyParts3D 4.0", url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" },
    license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    modifications: ["OBJ convertido em GLB com transformação dos eixos, milímetros para metros, normais recalculadas, materiais ilustrativos e agrupamento por estrutura e região."],
    notices: ["BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International."],
  },
}));

export const muscularAtlasScene: SceneDefinition = {
  nodeId: MUSCULAR_SYSTEM_ID,
  assets: MUSCLE_LAYERS.map(({ id }) => ({
    assetId: assetId(id), layerId: id,
    objects: atlasMuscles.filter((muscle) => muscle[3] === id).map(([nodeId, , name]) => ({ name, nodeId })),
  })),
  layers: MUSCLE_LAYERS.map(({ id, label }) => ({ id, label })),
  camera: { position: [0, 0.732, 2.5], target: [0, 0.732, 0.1] },
  capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
  representation: {
    kind: "reference-model",
    sceneUnit: { value: 1, unit: "m" },
    origin: "atlas BodyParts3D 4.0 (DBCLS), no mesmo modelo de corpo inteiro e no mesmo referencial do atlas esquelético, outro modelo que o corpo HRA. Reúne 398 estruturas musculares; faltam o masseter, o temporal, os músculos da face (exceto o platisma), o reto do abdome, o oblíquo interno, o transverso do abdome e o latíssimo do dorso. Cores ilustrativas",
  },
};
