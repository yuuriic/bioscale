import { HEAD_NODE_ID } from "@/content/nodes/anatomy/head";
import type { LayerGroup, SceneDefinition, VisualLayer } from "@/experience/scenes/scene-definition";
import { muscularAtlasScene } from "./muscular-scenes";
import { brainScene, peripheralScene } from "./neuroanatomy-scenes";
import { skeletalAtlasScene } from "./skeletal-scenes";

const SKULL_LAYER = "region-skull";
const MUSCLE_LAYER = "head";
const initialLayers = new Set(["left-hemisphere", "right-hemisphere", "orbit-left", "orbit-right"]);
const skeletalLayers = skeletalAtlasScene.layers.filter(({ id }) => id === SKULL_LAYER);
const muscularLayers = muscularAtlasScene.layers.filter(({ id }) => id === MUSCLE_LAYER);
const layers: readonly VisualLayer[] = [
  ...skeletalLayers, ...muscularLayers, ...brainScene.layers, ...peripheralScene.layers,
].map(({ id, label }) => ({ id, label, initiallyHidden: !initialLayers.has(id) }));

const layerGroups: readonly LayerGroup[] = [
  { id: "head-bones", label: "Ossos do crânio", kind: "system", layerIds: [SKULL_LAYER] },
  { id: "head-muscles", label: "Músculos da cabeça", kind: "system", layerIds: [MUSCLE_LAYER] },
  { id: "head-central", label: "Encéfalo (SNC)", kind: "system", layerIds: brainScene.layers.map(({ id }) => id) },
  { id: "head-peripheral", label: "Nervos e gânglios orbitários (SNP)", kind: "system", layerIds: peripheralScene.layers.map(({ id }) => id) },
  { id: "head-cranium", label: "Crânio e regiões externas", kind: "region",
    layerIds: [SKULL_LAYER, "left-hemisphere", "right-hemisphere", "cerebellum", "brainstem"] },
  { id: "head-interior", label: "Estruturas internas e cavidades", kind: "region", layerIds: ["deep", "ventricles"] },
  { id: "head-orbits", label: "Órbitas e músculos da cabeça", kind: "region",
    layerIds: [MUSCLE_LAYER, "orbit-left", "orbit-right", "orbit-ciliary"] },
];

export const headNeuroanatomyScene: SceneDefinition = {
  nodeId: HEAD_NODE_ID,
  assets: [
    ...skeletalAtlasScene.assets.filter(({ layerId }) => layerId === SKULL_LAYER),
    ...muscularAtlasScene.assets.filter(({ layerId }) => layerId === MUSCLE_LAYER),
    ...brainScene.assets,
    ...peripheralScene.assets,
  ],
  layers,
  layerGroups,
  camera: { position: [0.20, 1.66, 0.451], target: [-0.002, 1.525, 0.090], fieldOfView: 42 },
  capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
  representation: {
    kind: "reference-model",
    sceneUnit: { value: 1, unit: "m" },
    origin: "recorte regional BodyParts3D 4.0 (DBCLS). Lobos e nervos orbitários aparecem primeiro. Mostre o crânio, os músculos da cabeça ou as estruturas internas em Camadas. Todos os componentes usam o mesmo referencial BodyParts3D. Cores ilustrativas",
  },
};
