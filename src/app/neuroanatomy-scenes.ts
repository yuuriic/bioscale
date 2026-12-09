import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import { dbclsNeuralStructures, spinalRegions, spinalSegments } from "@/content/nodes/anatomy/neuroanatomy-data";
import type { SceneAsset, SceneDefinition } from "@/experience/scenes/scene-definition";

const models = "/assets/models/anatomy/nervous-system/";
const license = { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
const brainLayers = [
  { id: "left-hemisphere", label: "Lobos do hemisfério esquerdo" },
  { id: "right-hemisphere", label: "Lobos do hemisfério direito" },
  { id: "cerebellum", label: "Cerebelo" },
  { id: "brainstem", label: "Tronco encefálico" },
  { id: "deep", label: "Estruturas internas", initiallyHidden: true },
  { id: "ventricles", label: "Sistema ventricular", initiallyHidden: true },
] as const;
const orbitLayers = [
  { id: "orbit-left", label: "Órbita esquerda" },
  { id: "orbit-right", label: "Órbita direita" },
  { id: "orbit-ciliary", label: "Ramos ciliares curtos bilaterais", initiallyHidden: true },
] as const;
const cordLayers = spinalRegions.map(([id, label]) => ({ id, label }));
const dbclsAssetId = (id: string) => `bp3d-neuro-${id}`;
const hraAssetId = (id: string) => `hra-spinal-${id}`;

export const neuroanatomyAssets: readonly AssetDescriptor[] = [
  ...spinalRegions.map(([id, label, file]): AssetDescriptor => ({
    assetId: hraAssetId(id),
    source: models + file,
    format: "glb",
    credit: {
      origin: "third-party",
      title: `Medula espinal HRA v1.1 — ${label}`,
      creators: ["Kristen Browne", "Heidi Schlehlein"],
      publisher: "Human Reference Atlas (HuBMAP), 3D Reference Object Library",
      source: { label: "doi:10.48539/HBM575.VDJW.494", url: "https://doi.org/10.48539/HBM575.VDJW.494" },
      license,
      modifications: ["Separação por região medular e materiais de cores ilustrativas. Geometria original preservada."],
      notices: ["Dados do Visible Human Project: Courtesy of the U.S. National Library of Medicine."],
    },
  })),
  ...[...brainLayers, ...orbitLayers].map(({ id, label }): AssetDescriptor => ({
    assetId: dbclsAssetId(id),
    source: `${models}${dbclsAssetId(id)}.v1.glb`,
    format: "glb",
    credit: {
      origin: "third-party",
      title: `BodyParts3D 4.0, neuroanatomia — ${label}`,
      creators: ["Kaori Fujieda", "Nobutaka Mitsuhashi", "Kousaku Okubo", "Database Center for Life Science"],
      publisher: "Database Center for Life Science (DBCLS)",
      source: { label: "Distribuição oficial BodyParts3D 4.0", url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" },
      license,
      modifications: ["Conversão de OBJ para GLB, eixos e unidades ajustados, normais recalculadas e cores ilustrativas."],
      notices: ["BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International."],
    },
  })),
];

function dbclsComposition(layers: readonly { readonly id: string }[]): readonly SceneAsset[] {
  return layers.map(({ id }) => ({
    assetId: dbclsAssetId(id), layerId: id,
    objects: dbclsNeuralStructures.filter((entry) => entry[3] === id)
      .map(([nodeId, , name]) => ({ nodeId, name })),
  }));
}

const capabilities = ["rotate", "zoom", "select", "transparent", "isolate"] as const;
const sceneUnit = { value: 1, unit: "m" } as const;

const centralScene: SceneDefinition = {
  nodeId: "central-nervous-system",
  assets: cordLayers.map(({ id }) => ({
    assetId: hraAssetId(id), layerId: id,
    objects: spinalSegments.filter((entry) => entry[2] === id).map(([nodeId, name]) => ({ nodeId, name })),
  })),
  layers: cordLayers,
  layerGroups: [
    { id: "spinal-segmentation", kind: "system", label: "Medula espinal", layerIds: cordLayers.map(({ id }) => id) },
    ...cordLayers.map(({ id, label }) => ({ id: `spinal-group-${id}`, kind: "region" as const, label, layerIds: [id] })),
  ],
  camera: { position: [0.527, 0.517, 0.488], target: [-0.003, 0.517, -0.042] },
  capabilities,
  representation: {
    kind: "reference-model", sceneUnit,
    origin: "medula espinal masculina HRA v1.1, com 30 segmentos medulares, da região cervical à sacral. As cores distinguem regiões. O encéfalo BodyParts3D é explorado em outro referencial",
  },
};

export const brainScene: SceneDefinition = {
  nodeId: "brain",
  assets: dbclsComposition(brainLayers),
  layers: brainLayers,
  layerGroups: [
    { id: "cerebral-lobes", kind: "region", label: "Lobos cerebrais", layerIds: ["left-hemisphere", "right-hemisphere"] },
    { id: "posterior-fossa", kind: "region", label: "Cerebelo e tronco", layerIds: ["cerebellum", "brainstem"] },
    { id: "deep-brain", kind: "region", label: "Regiões internas e cavidades", layerIds: ["deep", "ventricles"] },
  ],
  camera: { position: [0.22, 1.64, 0.366], target: [0, 1.5475, 0.0797], fieldOfView: 44 },
  capabilities,
  representation: {
    kind: "reference-model", sceneUnit,
    origin: "encéfalo humano BodyParts3D 4.0 em 33 estruturas selecionáveis. Modelo independente da medula HRA. As cavidades ventriculares são volumes. Cores ilustrativas",
  },
};

export const peripheralScene: SceneDefinition = {
  nodeId: "peripheral-nervous-system",
  assets: dbclsComposition(orbitLayers),
  layers: orbitLayers,
  layerGroups: [
    { id: "orbit-left-region", kind: "region", label: "Órbita esquerda", layerIds: ["orbit-left"] },
    { id: "orbit-right-region", kind: "region", label: "Órbita direita", layerIds: ["orbit-right"] },
    { id: "bilateral-ciliary", kind: "region", label: "Ramos ciliares curtos", layerIds: ["orbit-ciliary"] },
  ],
  camera: { position: [0.044, 1.735, 0.305], target: [0, 1.5332, 0.1286], fieldOfView: 36 },
  capabilities,
  representation: {
    kind: "reference-model", sceneUnit,
    origin: "amostra orbitária bilateral do BodyParts3D 4.0 com 31 estruturas selecionáveis, incluindo nervos trocleares, ramos dos nervos III e V1 e gânglios ciliares. A espessura vem da malha original. Cores ilustrativas",
  },
};

export const neuroanatomyScenes: readonly SceneDefinition[] = [centralScene, brainScene, peripheralScene];
