import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import { atlasBones } from "@/content/nodes/anatomy/atlas-bones";
import { hraDiscNuclei, hraDiscs } from "@/content/nodes/anatomy/hra-discs";
import { SKELETAL_SYSTEM_ID, skeletalRegions } from "@/content/nodes/anatomy/skeletal";
import type { SceneAsset, SceneDefinition } from "@/experience/scenes/scene-definition";

export const HRA_SKELETAL_LAYERS = [
  { id: "skeletal-hra", label: "Pelve e joelhos" },
  { id: "intervertebral-disks-hra", label: "Discos intervertebrais" },
] as const;

export const HRA_SKELETAL_ASSETS = [
  { assetId: "human-pelvis-reference", file: "human-pelvis-hra.v1.glb", title: "3D Reference Organ for Pelvis, Male v1.3", doi: "10.48539/HBM384.SBWX.873" },
  { assetId: "human-left-knee", file: "human-left-knee-hra.v1.glb", title: "3D Reference Organ for Knee, Male, Left v1.2", doi: "10.48539/HBM839.JJQF.873" },
  { assetId: "human-right-knee", file: "human-right-knee-hra.v1.glb", title: "3D Reference Organ for Knee, Male, Right v1.2", doi: "10.48539/HBM984.JRHT.838" },
  { assetId: "human-intervertebral-disks", file: "human-intervertebral-disks-hra.v1.glb", title: "3D reference organ for intervertebral discs, Male v1.0", doi: "10.48539/HBM747.XJJX.236" },
] as const;

const pelvis = [
  ["VH_M_pelvis", "bony-pelvis"],
  ["VH_M_sacrum", "sacrum"],
  ["VH_M_coccyx", "coccyx"],
  ["VH_M_ilium", "ilium"],
  ["VH_M_pubis", "pubis"],
  ["VH_M_ischium", "ischium"],
] as const;

export const hraSkeletalComposition: readonly SceneAsset[] = [
  {
    assetId: "human-pelvis-reference", layerId: HRA_SKELETAL_LAYERS[0].id,
    objects: pelvis.map(([name, nodeId]) => ({ name, nodeId })),
  },
  ...(["left", "right"] as const).map((side): SceneAsset => {
    const suffix = side === "left" ? "L" : "R";
    return {
      assetId: `human-${side}-knee`, layerId: HRA_SKELETAL_LAYERS[0].id,
      objects: ["knee", "femur", "tibia", "fibula", "patella"].map((bone) => ({
        name: `VH_M_${bone}_${suffix}`,
        nodeId: `${side}-${bone}`,
      })),
    };
  }),
  {
    assetId: "human-intervertebral-disks", layerId: HRA_SKELETAL_LAYERS[1].id,
    objects: [
      { name: "VH_M_intervertebral_disk", nodeId: "intervertebral-disks" },
      ...hraDiscs.map(([nodeId, , name]) => ({ name, nodeId })),
      // No HRA v1.0 o nível nominal dos núcleos diverge da posição das malhas.
      // O nome original serve para picking, sem atribuir um nível incerto.
      ...hraDiscNuclei.map(([name]) => ({ name, nodeId: "intervertebral-disks" })),
    ],
  },
];

const atlasAssetId = (regionId: string) => `bp3d-${regionId}`;
const atlasLayerId = (regionId: string) => `region-${regionId}`;

export const atlasAssets: readonly AssetDescriptor[] = skeletalRegions.map(({ id, name }) => ({
  assetId: atlasAssetId(id), format: "glb",
  source: `/assets/models/anatomy/skeleton/${atlasAssetId(id)}.v1.glb`,
  credit: {
    origin: "third-party",
    title: `BodyParts3D 4.0 — ${name}`,
    creators: ["Kousaku Okubo", "Database Center for Life Science"],
    publisher: "Database Center for Life Science (DBCLS)",
    source: { label: "Distribuição oficial BodyParts3D 4.0", url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" },
    license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    modifications: ["OBJ convertido em GLB com transformação dos eixos, milímetros para metros, normais recalculadas, material neutro e agrupamento por osso e região."],
    notices: ["BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International."],
  },
}));

export const skeletalAtlasScene: SceneDefinition = {
  nodeId: SKELETAL_SYSTEM_ID,
  assets: skeletalRegions.map(({ id }) => ({
    assetId: atlasAssetId(id), layerId: atlasLayerId(id),
    objects: atlasBones.filter((bone) => bone[3] === id).map(([nodeId, , name]) => ({ name, nodeId })),
  })),
  layers: skeletalRegions.map(({ id, name }) => ({ id: atlasLayerId(id), label: name })),
  camera: { position: [0, 0.783, 2.5], target: [0, 0.783, 0.109] },
  capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
  representation: {
    kind: "reference-model",
    sceneUnit: { value: 1, unit: "m" },
    origin: "atlas BodyParts3D 4.0 (DBCLS), modelo de corpo inteiro de um homem adulto, outro indivíduo e outro referencial que o corpo HRA. Reúne 198 ossos; faltam o cóccix, o hioide e os ossículos da audição",
  },
};
