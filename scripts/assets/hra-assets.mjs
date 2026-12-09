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
    // Sem `output`: a preparação exige destino explícito, como na prova do 07A.
    // Publicada no 07B.1 com os mesmos bytes em
    // public/assets/models/anatomy/human/human-pelvis-hra.v1.glb (--output <esse caminho>).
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
  "human-left-knee": {
    output: "public/assets/models/anatomy/human/human-left-knee-hra.v1.glb",
    digitalObject: "ref-organ/knee-male-left/v1.2",
    title: "3D Reference Organ for Knee, Male, Left v1.2",
    doi: "https://doi.org/10.48539/HBM839.JJQF.873",
    sourceUrl: `${CDN}/ref-organ/knee-male-left/v1.2/assets/3d-vh-m-knee-l.glb`,
    sourceFile: "3d-vh-m-knee-l.glb",
    sourceSha256: "2f15b825da044aafef760ab62aa2e9111f63d674efaa4c3d96ddb04f9b1ef6aa",
    graphSha256: "07c4407e7c3102053def830f9442a04c63cecd5822bf77c8eb7b7985d73fba6d",
    crosswalkSha256: "c897d53408127f7922b29dea8839d7d7a2b8fbfea3e8185f0c1c8c2d3946f7ad",
    primaryObject: "VH_M_knee_L",
    ontologyId: "FMA:24978",
    additionalObjects: {
      VH_M_femur_L: "FMA:24475",
      VH_M_tibia_L: "FMA:24478",
      VH_M_fibula_L: "FMA:24481",
      VH_M_patella_L: "FMA:24487",
    },
    material: "original",
    outputSha256: "2f15b825da044aafef760ab62aa2e9111f63d674efaa4c3d96ddb04f9b1ef6aa",
  },
  "human-right-knee": {
    output: "public/assets/models/anatomy/human/human-right-knee-hra.v1.glb",
    digitalObject: "ref-organ/knee-male-right/v1.2",
    title: "3D Reference Organ for Knee, Male, Right v1.2",
    doi: "https://doi.org/10.48539/HBM984.JRHT.838",
    sourceUrl: `${CDN}/ref-organ/knee-male-right/v1.2/assets/3d-vh-m-knee-r.glb`,
    sourceFile: "3d-vh-m-knee-r.glb",
    sourceSha256: "668b23ebdd01d8140a5fe32d4092fe53c541ba413f30159c48369653798f5100",
    graphSha256: "060e0a972f42f49cd109d5e704c9f8cd7d2c30ef332720f79588746f978c95a3",
    crosswalkSha256: "1386537d5b7b9bfa2c22b7c4562db8fd8f3acf118dcf31b39998a5a0f85bbec3",
    primaryObject: "VH_M_knee_R",
    ontologyId: "FMA:24977",
    additionalObjects: {
      VH_M_femur_R: "FMA:24474",
      VH_M_tibia_R: "FMA:24477",
      VH_M_fibula_R: "FMA:24480",
      VH_M_patella_R: "FMA:24486",
    },
    material: "original",
    outputSha256: "668b23ebdd01d8140a5fe32d4092fe53c541ba413f30159c48369653798f5100",
  },
  "human-intervertebral-disks": {
    output: "public/assets/models/anatomy/human/human-intervertebral-disks-hra.v1.glb",
    digitalObject: "ref-organ/intervertebral-disk-male/v1.0",
    title: "3D reference organ for intervertebral discs, Male v1.0",
    doi: "https://doi.org/10.48539/HBM747.XJJX.236",
    sourceUrl: `${CDN}/ref-organ/intervertebral-disk-male/v1.0/assets/3d-vh-m-intervertebral-disk.glb`,
    sourceFile: "3d-vh-m-intervertebral-disk.glb",
    sourceSha256: "f63335f49b3d90a97ab97cfb604fed7c524ea035ade350c9b44955d4c1f58de4",
    graphSha256: "787ab807e3256158eec165557925e66877f6dd65294d96f5ed1dea085d9753ec",
    crosswalkSha256: "d82764d390e98fdd1e4c9c3984b7b27792692a26a2f2ed3c3690e1deb8abe084",
    primaryObject: "VH_M_intervertebral_disk",
    ontologyId: "UBERON:0001066",
    material: "original",
    repair: "disk-t9-normals",
    outputSha256: "0888ec6eea5a434345c01920247a5473b8e1c759283e66ee6bcadd009ae6cf74",
  },
};
