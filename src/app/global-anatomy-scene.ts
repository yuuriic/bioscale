import { ANATOMY_NODE_ID } from "@/content/nodes/anatomy/anatomy";
import type { LayerGroup, SceneAsset, SceneDefinition, VisualLayer } from "@/experience/scenes/scene-definition";
import { internalOrgansScenes } from "./internal-organs-scenes";
import { muscularAtlasScene } from "./muscular-scenes";
import { musculoskeletalScene } from "./musculoskeletal-scenes";
import { brainScene, peripheralScene } from "./neuroanatomy-scenes";
import { skeletalAtlasScene } from "./skeletal-scenes";

const organSceneIds = [
  "great-vessels", "gastrointestinal-tract", "adrenal-glands",
  "cranial-endocrine-glands", "male-genital-organs",
] as const;
const organScenes = organSceneIds.map((id) => {
  const scene = internalOrgansScenes.find(({ nodeId }) => nodeId === id);
  if (scene === undefined) throw new Error("Cena BodyParts3D ausente: " + id);
  return scene;
});
export const anatomySourceScenes: readonly string[] = [
  "skeletal-system", "muscular-system", "musculoskeletal-system", "head-neuroanatomy",
  "brain", "peripheral-nervous-system", ...organSceneIds,
];

const opening = new Set([
  "region-skull", "region-spine", "region-bony-pelvis", "region-upper-limb-bones",
  "region-lower-limb-bones", "bp3d-arteries", "bp3d-veins",
]);
const assetsById = new Map<string, SceneAsset>();
const layers: VisualLayer[] = [];
for (const source of [musculoskeletalScene, brainScene, peripheralScene, ...organScenes]) {
  for (const asset of source.assets) {
    if (assetsById.has(asset.assetId)) continue;
    if (!asset.assetId.startsWith("bp3d-")) throw new Error("Asset fora do referencial BodyParts3D: " + asset.assetId);
    const layer = source.layers.find(({ id }) => id === asset.layerId);
    if (!layer) throw new Error("Camada BodyParts3D ausente: " + asset.layerId);
    assetsById.set(asset.assetId, asset);
    layers.push({ id: layer.id, label: layer.label, initiallyHidden: !opening.has(layer.id) });
  }
}

const ids = (scene: SceneDefinition) => scene.layers.map(({ id }) => id);
const reproductive = organScenes[4]!;
const systems: readonly LayerGroup[] = [
  { id: "global-skeletal", label: "Esquelético", kind: "system", layerIds: ids(skeletalAtlasScene) },
  { id: "global-muscular", label: "Muscular", kind: "system", layerIds: ids(muscularAtlasScene),
    defaultLayerIds: ["shoulder-arm", "pelvis-hip"] },
  { id: "global-cns", label: "Encéfalo (SNC)", kind: "system", layerIds: ids(brainScene),
    defaultLayerIds: ["left-hemisphere", "right-hemisphere"] },
  { id: "global-pns", label: "Nervos e gânglios orbitários (SNP)", kind: "system", layerIds: ids(peripheralScene),
    defaultLayerIds: ["orbit-left", "orbit-right"] },
  { id: "global-vascular", label: "Cardiovascular · recorte vascular", kind: "system", layerIds: ids(organScenes[0]!) },
  { id: "global-pulmonary", label: "Circulação pulmonar · veias", kind: "system", layerIds: ["bp3d-pulmonary-veins"] },
  { id: "global-digestive", label: "Digestório", kind: "system", layerIds: ids(organScenes[1]!) },
  { id: "global-endocrine", label: "Endócrino", kind: "system", layerIds: ["bp3d-cranial-endocrine", "bp3d-adrenal", "bp3d-testes"] },
  { id: "global-urinary", label: "Contexto urinário · vasos renais e uretra", kind: "system",
    layerIds: ["bp3d-renal-vessels", "bp3d-male-ducts"] },
  { id: "global-reproductive", label: "Reprodutor masculino", kind: "system", layerIds: ids(reproductive) },
];

const regional: readonly LayerGroup[] = [
  { id: "global-head", label: "Cabeça e pescoço", kind: "region",
    layerIds: ["region-skull", "head", "neck", ...ids(brainScene), ...ids(peripheralScene), "bp3d-cranial-endocrine"],
    defaultLayerIds: ["region-skull", "left-hemisphere", "right-hemisphere", "orbit-left", "orbit-right"],
    focus: { position: [0.12, 1.53, 0.78], target: [0, 1.465, 0.086] } },
  { id: "global-thorax", label: "Tórax", kind: "region",
    layerIds: ["region-thorax", "thoracic-wall", "bp3d-arteries", "bp3d-veins", "bp3d-pulmonary-veins", "bp3d-coronary-arteries"],
    defaultLayerIds: ["region-thorax", "bp3d-arteries", "bp3d-veins", "bp3d-pulmonary-veins"],
    focus: { position: [0.18, 1.24, 1.0], target: [0, 1.164, 0.104] } },
  { id: "global-abdomen", label: "Abdome", kind: "region",
    layerIds: ["thorax-abdomen", "bp3d-renal-vessels", "bp3d-adrenal", ...ids(organScenes[1]!)],
    defaultLayerIds: ["bp3d-adrenal", "bp3d-renal-vessels", "bp3d-upper-digestive", "bp3d-small-intestine", "bp3d-large-intestine", "bp3d-biliary"],
    focus: { position: [0.14, 1.16, 1.02], target: [0, 1.074, 0.107] } },
  { id: "global-pelvis", label: "Pelve e quadril", kind: "region",
    layerIds: ["region-bony-pelvis", "pelvis-hip", ...ids(reproductive)],
    defaultLayerIds: ["region-bony-pelvis", ...ids(reproductive)],
    focus: { position: [0.12, 0.94, 0.84], target: [0, 0.883, 0.09] } },
  { id: "global-back", label: "Dorso e coluna", kind: "region",
    layerIds: ["region-spine", "back-extrinsic", "back-postvertebral", "back-deep"],
    focus: { position: [0.15, 1.10, -1.23], target: [0, 1.09, 0.027] } },
  { id: "global-upper", label: "Ombros, braços e antebraços bilaterais", kind: "region",
    layerIds: ["region-shoulder-girdle", "region-upper-limb-bones", "shoulder-arm", "forearm-superficial", "forearm-deep"],
    defaultLayerIds: ["region-shoulder-girdle", "region-upper-limb-bones", "shoulder-arm"],
    focus: { position: [0.01, 1.06, 1.54], target: [0, 1.05, 0.095] } },
  { id: "global-hands", label: "Mãos", kind: "region",
    layerIds: ["region-hand-bones", "hand"], focus: { position: [0, 0.80, 1.46], target: [0, 0.74, 0.095] } },
  { id: "global-lower", label: "Coxas e pernas bilaterais", kind: "region",
    layerIds: ["region-lower-limb-bones", "thigh", "leg"],
    defaultLayerIds: ["region-lower-limb-bones", "thigh"],
    focus: { position: [0.13, 0.49, 1.22], target: [0, 0.447, 0.104] } },
  { id: "global-feet", label: "Pés", kind: "region",
    layerIds: ["region-foot-bones", "foot"], focus: { position: [0.06, 0.15, 0.65], target: [0, 0.00, 0.11] } },
  { id: "global-vessel-branches", label: "Ramos vasculares de várias regiões", kind: "region",
    layerIds: ["bp3d-regional-arteries", "bp3d-regional-veins"],
    focus: { position: [0.10, 1.16, 1.33], target: [0, 1.056, 0.11] } },
];

export const globalAnatomyScene: SceneDefinition = {
  nodeId: ANATOMY_NODE_ID,
  assets: [...assetsById.values()],
  layers,
  sharedSystemLayerIds: ["bp3d-pulmonary-veins", "bp3d-renal-vessels", "bp3d-male-ducts", "bp3d-testes"],
  layerGroups: [...systems, ...regional],
  camera: musculoskeletalScene.camera,
  capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
  representation: {
    kind: "reference-model",
    sceneUnit: { value: 1, unit: "m" },
    origin: "atlas BodyParts3D 4.0 (DBCLS), referência independente do HRA. A abertura mostra referências ósseas e vasos centrais. Explore os recortes em Camadas. Faltam, entre outros, superfície corporal, medula, coração, pulmões e rede linfática. Cores ilustrativas",
  },
};
