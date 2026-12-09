// Manifesto dos assets preparados a partir do Human Reference Atlas (HRA).
// Cada entrada registra a fonte oficial verificada (docs/ASSETS.md) e a
// política de preparação. Usado por `prepare-hra-asset.mjs`.

/** Corpo de referência do HRA ao qual todos os assets abaixo são posicionados. */
export const HRA_REFERENCE_BODY = "https://purl.humanatlas.io/graph/hra-ccf-body#VHMale";

/**
 * Transformação objeto → corpo de referência, calculada com a convenção
 * oficial (hra-api, `applySpatialPlacement`: T·Rxyz·S, global·local) a partir
 * dos posicionamentos da pele v1.4: rotação de −90° em X. Um asset cujo
 * cálculo dá a mesma matriz compartilha o referencial nativo da pele, e a
 * transformação entre os dois é a identidade.
 */
export const HRA_REFERENCE_OBJECT_TRANSFORM = { rotationDegrees: [-90, 0, 0], translationMeters: [0, 0, 0] };

const CDN = "https://cdn.humanatlas.io/digital-objects";

export const HRA_ASSETS = {
  "human-body-surface": {
    output: "public/assets/models/anatomy/human/human-body-surface.v2.glb",
    digitalObject: "ref-organ/skin-male/v1.4",
    title: "3D Reference Organ for Skin, Male v1.4",
    doi: "https://doi.org/10.48539/HBM953.DCMN.563",
    sourceUrl: `${CDN}/ref-organ/skin-male/v1.4/assets/3d-vh-m-skin.glb`,
    sourceFile: "3d-vh-m-skin.glb",
    sourceSha256: "4764602f0866fbdad19382e7f12ba148ee33141677153b556f7238116bc33c2a",
    primaryObject: "VH_M_skin",
    uberon: "UBERON:0002097",
    /** Material de visualização do HRA (azul translúcido) trocado por um neutro e opaco. */
    material: "neutral-opaque",
    copyright:
      "3D Reference Organ for Skin, Male v1.4, HRA 3D Reference Object Library " +
      "(Kristen Browne, Heidi Schlehlein), https://doi.org/10.48539/HBM953.DCMN.563, " +
      "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Visible Human Project data " +
      "courtesy of the U.S. National Library of Medicine. Modified by BioScale: material " +
      "replaced by a neutral opaque material; geometry unchanged.",
    outputSha256: "e4e7f12ced700b81539b4b64d4386bad9e81e22056990d73c6b8809a0b26a99b",
  },
  "human-spinal-cord": {
    output: "public/assets/models/anatomy/human/human-spinal-cord.v1.glb",
    digitalObject: "ref-organ/spinal-cord-male/v1.1",
    title: "3D Reference Organ for Spinal Cord, Male v1.1",
    doi: "https://doi.org/10.48539/HBM575.VDJW.494",
    sourceUrl: `${CDN}/ref-organ/spinal-cord-male/v1.1/assets/3d-vh-m-spinal-cord.glb`,
    sourceFile: "3d-vh-m-spinal-cord.glb",
    sourceSha256: "b8a2c2a288a8f7af84d5b93900b3c506a7996aa28518e9fb8a3ab9b6db6e6827",
    primaryObject: "VH_M_spinal_cord",
    uberon: "UBERON:0002240",
    /** Arquivo oficial sem modificação: os materiais do HRA são opacos. */
    material: "original",
    outputSha256: "b8a2c2a288a8f7af84d5b93900b3c506a7996aa28518e9fb8a3ab9b6db6e6827",
  },
  "human-pelvis-reference": {
    // Candidata da prova local do 07A. Sem saída pública por padrão.
    digitalObject: "ref-organ/pelvis-male/v1.3",
    title: "3D Reference Organ for Pelvis, Male v1.3",
    doi: "https://doi.org/10.48539/HBM384.SBWX.873",
    sourceUrl: `${CDN}/ref-organ/pelvis-male/v1.3/assets/3d-vh-m-pelvis.glb`,
    sourceFile: "3d-vh-m-pelvis.glb",
    sourceSha256: "5bfd2c34b62a7224796d50002bcdf9ded60ea11485a118351dfd1f19c6853e77",
    graphSha256: "2810afff91ef975da80efe4720649371740b9c4488116bc34e701e6fba0c8e29",
    crosswalkSha256: "05f1523a4c750a2121b37f352bbeeeddbe86ffbd071ec5daedc54fdbcaf0ee2b",
    primaryObject: "VH_M_pelvis",
    uberon: "UBERON:0001270",
    additionalObjects: {
      VH_M_sacrum: "UBERON:0003690",
      VH_M_coccyx: "UBERON:0001350",
      VH_M_pubis: "UBERON:0001275",
      VH_M_ilium: "UBERON:0001273",
      VH_M_ischium: "UBERON:0001274",
    },
    material: "original",
    outputSha256: "5bfd2c34b62a7224796d50002bcdf9ded60ea11485a118351dfd1f19c6853e77",
  },
};
