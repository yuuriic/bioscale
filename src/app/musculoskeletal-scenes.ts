import { MUSCULOSKELETAL_SYSTEM_ID } from "@/content/nodes/anatomy/musculoskeletal";
import type { LayerGroup, SceneDefinition } from "@/experience/scenes/scene-definition";
import { muscularAtlasScene } from "./muscular-scenes";
import { skeletalAtlasScene } from "./skeletal-scenes";

/**
 * Regiões da composição musculoesquelética (Bloco 07B.3): cada layer dos dois atlas pertence a exatamente
 * uma região. É um mapeamento de apresentação, explícito e testado, entre as 9 regiões ósseas e as 15
 * camadas musculares; não cria identidade científica. A coluna fica com o dorso, e o antebraço, com o
 * ombro e o braço (o atlas esquelético desenha braço e antebraço numa camada só).
 */
export const MUSCULOSKELETAL_REGIONS = [
  { id: "group-head-neck", label: "Cabeça e pescoço", layerIds: ["region-skull", "head", "neck"] },
  { id: "group-thorax-abdomen", label: "Tórax e abdome", layerIds: ["region-thorax", "thorax-abdomen", "thoracic-wall"] },
  { id: "group-back-spine", label: "Dorso e coluna", layerIds: ["region-spine", "back-extrinsic", "back-postvertebral", "back-deep"] },
  {
    id: "group-upper-limbs",
    label: "Ombros, braços e antebraços",
    layerIds: ["region-shoulder-girdle", "region-upper-limb-bones", "shoulder-arm", "forearm-superficial", "forearm-deep"],
  },
  { id: "group-hands", label: "Mãos", layerIds: ["region-hand-bones", "hand"] },
  { id: "group-pelvis-hip", label: "Pelve e quadril", layerIds: ["region-bony-pelvis", "pelvis-hip"] },
  { id: "group-lower-limbs", label: "Coxas e pernas", layerIds: ["region-lower-limb-bones", "thigh", "leg"] },
  { id: "group-feet", label: "Pés", layerIds: ["region-foot-bones", "foot"] },
] as const;

const boneLayers = skeletalAtlasScene.layers.map((layer) => ({ ...layer, label: `Ossos · ${layer.label}` }));
const muscleLayers = muscularAtlasScene.layers.map((layer) => ({ ...layer, label: `Músculos · ${layer.label}` }));

const layerGroups: readonly LayerGroup[] = [
  { id: "group-skeletal", label: "Sistema esquelético", kind: "system", layerIds: boneLayers.map(({ id }) => id) },
  { id: "group-muscular", label: "Sistema muscular", kind: "system", layerIds: muscleLayers.map(({ id }) => id) },
  ...MUSCULOSKELETAL_REGIONS.map(({ id, label, layerIds }) => ({ id, label, kind: "region" as const, layerIds })),
];

/**
 * Composição dos dois atlas BodyParts3D, que compartilham modelo e referencial (ADR 0012): os mesmos 24
 * assets do catálogo, com os mesmos objetos selecionáveis. Começa com os ossos e as camadas musculares
 * padrão visíveis e opacos; as camadas musculares profundas ou internas continuam sob demanda (ADR 0013).
 */
export const musculoskeletalScene: SceneDefinition = {
  nodeId: MUSCULOSKELETAL_SYSTEM_ID,
  assets: [...skeletalAtlasScene.assets, ...muscularAtlasScene.assets],
  layers: [...boneLayers, ...muscleLayers],
  layerGroups,
  // Centro da união dos dois atlas (anatomical-scenes.test.ts).
  camera: { position: [0, 0.782, 2.6], target: [0, 0.782, 0.106] },
  capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
  representation: {
    kind: "reference-model",
    sceneUnit: { value: 1, unit: "m" },
    origin: "atlas BodyParts3D 4.0 (DBCLS): ossos e músculos do mesmo modelo de corpo inteiro e do mesmo referencial, compostos sem ajuste, outro modelo que o corpo HRA. Reúne 198 ossos e 398 estruturas musculares (326 músculos); faltam, entre outros, o cóccix, o hioide, os ossículos da audição, o masseter, os músculos da face, o reto do abdome e o latíssimo do dorso. Cores ilustrativas",
  },
};
