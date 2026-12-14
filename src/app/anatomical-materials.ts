import type { AssetDescriptor, AssetSurfaceFinish } from "@/assets/registry/asset-catalog";

export type MaterialStudy = "original" | "scientific" | "natural";

type Category = "skin" | "bone" | "muscle" | "solid-organ" | "brain";
const ids: Readonly<Record<Category, readonly string[]>> = {
  skin: ["human-body-surface"],
  bone: [
    "bp3d-skull", "bp3d-spine", "bp3d-thorax", "bp3d-shoulder-girdle", "bp3d-bony-pelvis",
    "bp3d-upper-limb-bones", "bp3d-hand-bones", "bp3d-lower-limb-bones", "bp3d-foot-bones",
  ],
  muscle: [
    "bp3d-muscles-head", "bp3d-muscles-neck", "bp3d-muscles-back-deep", "bp3d-muscles-back-extrinsic",
    "bp3d-muscles-back-postvertebral", "bp3d-muscles-foot", "bp3d-muscles-forearm-deep",
    "bp3d-muscles-forearm-superficial", "bp3d-muscles-hand", "bp3d-muscles-leg", "bp3d-muscles-pelvis-hip",
    "bp3d-muscles-shoulder-arm", "bp3d-muscles-thigh", "bp3d-muscles-thoracic-wall", "bp3d-muscles-thorax-abdomen",
  ],
  "solid-organ": ["hra-liver-surface", "hra-kidney-left", "hra-kidney-right"],
  brain: ["bp3d-neuro-left-hemisphere", "bp3d-neuro-right-hemisphere", "bp3d-neuro-cerebellum", "bp3d-neuro-brainstem"],
};

const categoryById = new Map(
  Object.entries(ids).flatMap(([category, assets]) => assets.map(id => [id, category as Category] as const)),
);

// Valores artísticos sob a iluminação científica. A versão Natural serve apenas à comparação no catálogo.
const roughness: Readonly<Record<Exclude<MaterialStudy, "original">, Readonly<Record<Category, number>>>> = {
  scientific: { skin: 0.78, bone: 0.92, muscle: 0.81, "solid-organ": 0.85, brain: 0.89 },
  natural: { skin: 0.58, bone: 0.71, muscle: 0.55, "solid-organ": 0.55, brain: 0.65 },
};

const tendonByStudy = { scientific: 0.93, natural: 0.74 };
const tendonMaterial = "Tendão · cor ilustrativa";

/** Aplica somente classificações sustentadas pelos manifestos. Os demais retêm o GLB. */
export function surfaceFinish(assetId: string, study: MaterialStudy): AssetSurfaceFinish | undefined {
  const category = categoryById.get(assetId);
  if (study === "original" || category === undefined) return undefined;
  return {
    roughness: roughness[study][category],
    ...(category === "muscle" ? { byMaterial: { [tendonMaterial]: tendonByStudy[study] } } : {}),
    ...(category === "skin" ? { shell: true } : {}),
  };
}

export function withAnatomicalMaterial(descriptor: AssetDescriptor): AssetDescriptor {
  const finish = surfaceFinish(descriptor.assetId, "scientific");
  return finish === undefined ? descriptor : { ...descriptor, surfaceFinish: finish };
}
