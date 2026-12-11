import {
  createAssetCatalog,
  type AssetCatalog,
  type AssetCredit,
  type AssetDescriptor,
} from "@/assets/registry/asset-catalog";
import { createBiologicalGraph, type BiologicalGraph } from "@/biology/graph/biological-graph";
import { mvpBiologicalNodes } from "@/content/nodes/mvp-nodes";
import { createExperience, type ExperienceRuntime } from "@/experience/engine/create-experience";
import type { NavigationMode } from "@/experience/navigation/navigation-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { createSceneRegistry, type SceneRegistry } from "@/experience/scenes/scene-registry";
import {
  createGuidedExperienceRegistry,
  type GuidedExperience,
  type GuidedStep,
  type GuidedExperienceRegistry,
} from "@/experience/guided/guided-experience";
import { createSceneTransitions, type SceneTransition } from "@/experience/transitions/scene-transition";
import {
  atlasAssets,
  HRA_SKELETAL_ASSETS,
  HRA_SKELETAL_LAYERS,
  hraSkeletalComposition,
  skeletalAtlasScene,
} from "./skeletal-scenes";
import { muscleAtlasAssets, muscularAtlasScene } from "./muscular-scenes";
import { musculoskeletalScene } from "./musculoskeletal-scenes";
import { withDeliveryVariant } from "./delivery-variants";
import { withAnatomicalMaterial } from "./anatomical-materials";
import { withHighlightContrast } from "./highlight-contrast";
import { neuroanatomyAssets, neuroanatomyScenes } from "./neuroanatomy-scenes";
import { globalAnatomyScene } from "./global-anatomy-scene";
import { headNeuroanatomyScene } from "./head-neuroanatomy-scene";
import { internalBodyComposition, internalBodyGroups, internalBodyLayers, internalOrgansAssets, internalOrgansScenes } from "./internal-organs-scenes";

/** Nó padrão para a raiz e para rotas sem uma cena inicial. */
export const INITIAL_NODE_ID = "human";

const CC_BY_4 = { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" } as const;
const HRA_PUBLISHER = "Human Reference Atlas (HuBMAP), 3D Reference Object Library";
const HRA_CREATORS = ["Kristen Browne", "Heidi Schlehlein"] as const;
const NLM_NOTICE =
  "Dados do Visible Human Project: Courtesy of the U.S. National Library of Medicine.";

/** Créditos verificados nas fontes oficiais (docs/ASSETS.md). */
const HUMAN_BODY_SURFACE_CREDIT: AssetCredit = {
  origin: "third-party",
  title: "3D Reference Organ for Skin, Male v1.4",
  creators: HRA_CREATORS,
  publisher: HRA_PUBLISHER,
  source: { label: "doi:10.48539/HBM953.DCMN.563", url: "https://doi.org/10.48539/HBM953.DCMN.563" },
  license: CC_BY_4,
  modifications: [
    "Material de visualização substituído por um material neutro e opaco.",
    "Malha simplificada sem quantização de vértices, no referencial original do HRA.",
  ],
  notices: [NLM_NOTICE],
};

const HUMAN_SPINAL_CORD_CREDIT: AssetCredit = {
  origin: "third-party",
  title: "3D Reference Organ for Spinal Cord, Male v1.1",
  creators: HRA_CREATORS,
  publisher: HRA_PUBLISHER,
  source: { label: "doi:10.48539/HBM575.VDJW.494", url: "https://doi.org/10.48539/HBM575.VDJW.494" },
  license: CC_BY_4,
  modifications: [],
  notices: [NLM_NOTICE],
};

/** Reconstrução experimental do NeuroMorpho.Org (docs/ASSETS.md). */
const RAT_SPINAL_MOTONEURON_CREDIT: AssetCredit = {
  origin: "third-party",
  title: "Alvarez-Control-Cell-1 (NeuroMorpho.Org NMO_32021)",
  creators: ["Rotterman TM", "Nardelli P", "Cope TC", "Alvarez FJ"],
  publisher: "NeuroMorpho.Org (RRID:SCR_002145)",
  source: { label: "doi:10.1523/JNEUROSCI.4768-13.2014", url: "https://doi.org/10.1523/JNEUROSCI.4768-13.2014" },
  license: CC_BY_4,
  modifications: [
    "Reconstrução SWC convertida em malha de tubos; micrômetros convertidos em milímetros; trechos sem ramificação simplificados com tolerância de 1,5 µm; cores de visualização do BioScale.",
  ],
  notices: [
    "Neurônio de rato (Rattus norvegicus, Wistar, adulto): motoneurônio alfa do gastrocnêmio, medula espinal lombar (L4–L5), corno ventral. Axônio incompleto na reconstrução original.",
    "Cite também: NeuroMorpho.Org (RRID:SCR_002145); Tecuatl C, Ljungquist B, Ascoli GA. FASEB Bioadv. 2024;6(7):207-221. doi:10.1096/fba.2024-00048.",
  ],
};

/** Representação esquemática original do BioScale (docs/ASSETS.md). */
function nervousTissueSchematicCredit(part: string): AssetCredit {
  return {
    origin: "bioscale",
    title: `Tecido nervoso, esquema do BioScale: ${part}`,
    creators: ["BioScale"],
    publisher: "BioScale",
    source: {
      label: "scripts/assets/generate-nervous-tissue-schematic.mjs",
      url: "https://github.com/yuuriic/bioscale/blob/main/scripts/assets/generate-nervous-tissue-schematic.mjs",
    },
    modifications: [],
    notices: [
      "Representação esquemática fora de escala: quantidade, tamanho e disposição das células são ilustrativos, não medidas.",
      "Baseada em fatos de OpenStax, Anatomy and Physiology 2e, seções 12.2 e 13.2, sem cópia de texto ou figuras.",
    ],
  };
}

const SUBCELLULAR_GENERATOR = {
  label: "scripts/assets/generate-subcellular-schematic.mjs",
  url: "https://github.com/yuuriic/bioscale/blob/main/scripts/assets/generate-subcellular-schematic.mjs",
} as const;

/**
 * Esquemas intracelulares originais do BioScale (docs/ASSETS.md): fora de
 * escala e sem relação geométrica com o motoneurônio reconstruído.
 */
function subcellularSchematicCredit(title: string): AssetCredit {
  return {
    origin: "bioscale",
    title,
    creators: ["BioScale"],
    publisher: "BioScale",
    source: SUBCELLULAR_GENERATOR,
    modifications: [],
    notices: [
      "Representação esquemática fora de escala: não é o interior do motoneurônio NMO_32021 nem de outro espécime; quantidade, tamanho, posição e cor das estruturas são ilustrativos.",
      "O corte frontal, a face clara do corte e o truncamento dos prolongamentos são recursos de visualização, não estruturas biológicas.",
      "Baseada em fatos de OpenStax Biology 2e (seções 4.3 e 4.4), definições da Gene Ontology e Neuroscience Online (UTHealth, seção 1, capítulo 8), sem cópia de texto ou figuras.",
    ],
  };
}

/** Esquemas da cromatina em intérfase e do cromossomo condensado (Bloco 06A, docs/ASSETS.md). */
function chromatinSchematicCredit(title: string, notice: string): AssetCredit {
  return {
    origin: "bioscale",
    title,
    creators: ["BioScale"],
    publisher: "BioScale",
    source: SUBCELLULAR_GENERATOR,
    modifications: [],
    notices: [
      notice,
      "Nucleossomos e DNA não são representados.",
      "Baseada em fatos de OpenStax Biology 2e (seções 10.1 e 10.2) e de Cremer e Cremer, Cold Spring Harb Perspect Biol 2010 (territórios cromossômicos), sem cópia de texto ou figuras.",
    ],
  };
}

const CC0_1 = { label: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/" } as const;
const PDB_PUBLISHER = "Worldwide Protein Data Bank (wwPDB), arquivo PDB";
const PDB_LICENSE_NOTICE =
  "Dados do arquivo PDB sob CC0 1.0 (domínio público); o wwPDB incentiva a atribuição aos autores do depósito.";
const MOLECULAR_PIPELINE_NOTICE =
  "Gerado por scripts/assets/prepare-molecular-structure.mjs a partir do arquivo versionado do wwPDB (revisão 1.3), conferido por SHA-256 (docs/ASSETS.md).";

/**
 * Estruturas experimentais do arquivo PDB (Bloco 06B, docs/ASSETS.md): as
 * posições dos átomos são as depositadas, em nanômetros e movidas apenas por
 * uma transformação rígida; tubos, bastões e placas são geometria derivada.
 */
function nucleosomeStructureCredit(part: string, modification: string): AssetCredit {
  return {
    origin: "third-party",
    title: `X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 A Resolution (PDB 1KX5, revisão 1.3): ${part}`,
    creators: ["Davey CA", "Sargent DF", "Luger K", "Maeder AW", "Richmond TJ"],
    publisher: PDB_PUBLISHER,
    source: { label: "doi:10.2210/pdb1kx5/pdb", url: "https://doi.org/10.2210/pdb1kx5/pdb" },
    license: CC0_1,
    modifications: [
      modification,
      "Coordenadas do modelo 1 convertidas de ângstrons para nanômetros e movidas por uma transformação rígida: origem no centroide dos carbonos alfa das histonas, eixo Z no eixo da superhélice de DNA. Água e íons do cristal omitidos; cores de visualização do BioScale.",
    ],
    notices: [
      PDB_LICENSE_NOTICE,
      "Artigo: Davey CA, Sargent DF, Luger K, Maeder AW, Richmond TJ. J Mol Biol. 2002;319:1097–1113. doi:10.1016/S0022-2836(02)00386-8.",
      "Histonas de Xenopus laevis e DNA de 147 pares de bases derivado de α-satélite humano; partícula central cristalizada, sem DNA de ligação nem histona H1.",
      MOLECULAR_PIPELINE_NOTICE,
    ],
  };
}

function dnaDodecamerCredit(strand: string): AssetCredit {
  return {
    origin: "third-party",
    title: `The B-DNA dodecamer at high resolution (PDB 355D, revisão 1.3): ${strand}`,
    creators: ["Hu LD", "Shui X", "McFail-Isom L", "Williams GG"],
    publisher: PDB_PUBLISHER,
    source: { label: "doi:10.2210/pdb355d/pdb", url: "https://doi.org/10.2210/pdb355d/pdb" },
    license: CC0_1,
    modifications: [
      "Ligações covalentes do esqueleto açúcar-fosfato e das bases, conferidas nas coordenadas (1,2–1,9 Å), desenhadas como bastões; anéis do açúcar e das bases como placas; esferas nos fósforos. Ligações de hidrogênio entre bases pareadas não desenhadas.",
      "Coordenadas do modelo 1 convertidas de ângstrons para nanômetros e movidas por uma transformação rígida: origem no centro dos 12 pares de bases, eixo Y no eixo da hélice. Água, íons e espermina do cristal omitidos; cores de visualização do BioScale.",
    ],
    notices: [
      PDB_LICENSE_NOTICE,
      "Autores do depósito como constam na entrada. Artigo: Shui X, McFail-Isom L, Hu GG, Williams LD. Biochemistry. 1998;37:8341–8355. doi:10.1021/bi973073c.",
      "Dodecâmero sintético d(CGCGAATTCGCG)₂ (dodecâmero de Dickerson–Drew), cristalizado a 136 K.",
      MOLECULAR_PIPELINE_NOTICE,
    ],
  };
}

const SOMA_MODELS = "/assets/models/cellular/neuronal-cell-body";
const NUCLEUS_MODELS = "/assets/models/cellular/nucleus";

/**
 * Recursos visuais servidos pela aplicação (ARCHITECTURE.md §21). O `source`
 * é a URL pública do arquivo em `public/`, versionada e imutável;
 * proveniência, preparação e licença de cada recurso estão em
 * docs/ASSETS.md. A superfície e a medula compartilham o referencial do HRA.
 */
const APPLICATION_ASSETS: readonly AssetDescriptor[] = [
  {
    assetId: "human-body-surface",
    source: "/assets/models/anatomy/human/human-body-surface.v3.glb",
    format: "glb",
    credit: HUMAN_BODY_SURFACE_CREDIT,
    // Uma mancha sob cada pé e outra, larga, em volta, na altura do ponto mais baixo da malha (docs/rendering/VISUAL-DEPTH.md).
    contactShadows: [
      { center: [-0.01, -0.914, -0.035], radii: [0.46, 0.27], opacity: 0.2 },
      { center: [-0.225, -0.914, -0.035], radii: [0.15, 0.21], opacity: 0.42 },
      { center: [0.206, -0.914, -0.035], radii: [0.15, 0.21], opacity: 0.42 },
    ],
  },
  {
    assetId: "human-spinal-cord",
    source: "/assets/models/anatomy/human/human-spinal-cord.v1.glb",
    format: "glb",
    credit: HUMAN_SPINAL_CORD_CREDIT,
  },
  {
    assetId: "nervous-tissue-neurons",
    source: "/assets/models/histology/nervous-tissue/nervous-tissue-neurons.schematic.v1.glb",
    format: "glb",
    credit: nervousTissueSchematicCredit("neurônios"),
  },
  {
    assetId: "nervous-tissue-glia",
    source: "/assets/models/histology/nervous-tissue/nervous-tissue-glia.schematic.v1.glb",
    format: "glb",
    credit: nervousTissueSchematicCredit("células da glia e mielina"),
  },
  {
    assetId: "nervous-tissue-axons",
    source: "/assets/models/histology/nervous-tissue/nervous-tissue-axons.schematic.v1.glb",
    format: "glb",
    credit: nervousTissueSchematicCredit("axônios"),
  },
  {
    assetId: "rat-spinal-motoneuron",
    source: "/assets/models/cellular/neuron/rat-spinal-motoneuron-nmo32021.v1.glb",
    format: "glb",
    credit: RAT_SPINAL_MOTONEURON_CREDIT,
  },
  {
    assetId: "neuronal-soma-surface",
    source: `${SOMA_MODELS}/neuronal-soma-surface.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Corpo celular neuronal, esquema do BioScale: membrana plasmática"),
  },
  {
    assetId: "neuronal-soma-processes",
    source: `${SOMA_MODELS}/neuronal-soma-processes.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Corpo celular neuronal, esquema do BioScale: início dos dendritos e do axônio"),
  },
  {
    assetId: "neuronal-soma-nucleus",
    source: `${SOMA_MODELS}/neuronal-soma-nucleus.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Corpo celular neuronal, esquema do BioScale: núcleo"),
  },
  {
    assetId: "neuronal-soma-rough-er",
    source: `${SOMA_MODELS}/neuronal-soma-rough-er.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Corpo celular neuronal, esquema do BioScale: retículo endoplasmático rugoso"),
  },
  {
    assetId: "neuronal-soma-golgi",
    source: `${SOMA_MODELS}/neuronal-soma-golgi.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Corpo celular neuronal, esquema do BioScale: complexo de Golgi"),
  },
  {
    assetId: "neuronal-soma-mitochondria",
    source: `${SOMA_MODELS}/neuronal-soma-mitochondria.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Corpo celular neuronal, esquema do BioScale: mitocôndrias"),
  },
  {
    assetId: "nucleus-envelope",
    source: `${NUCLEUS_MODELS}/nucleus-envelope.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Núcleo em intérfase, esquema do BioScale: envelope nuclear e poros"),
  },
  {
    assetId: "nucleus-chromatin",
    source: `${NUCLEUS_MODELS}/nucleus-chromatin.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Núcleo em intérfase, esquema do BioScale: cromatina"),
  },
  {
    assetId: "nucleus-nucleolus",
    source: `${NUCLEUS_MODELS}/nucleus-nucleolus.schematic.v1.glb`,
    format: "glb",
    credit: subcellularSchematicCredit("Núcleo em intérfase, esquema do BioScale: nucléolo"),
  },
  {
    assetId: "interphase-chromatin",
    source: "/assets/models/cellular/chromatin/interphase-chromatin.schematic.v1.glb",
    format: "glb",
    credit: chromatinSchematicCredit(
      "Cromatina em intérfase, esquema do BioScale: territórios cromossômicos",
      "Representação esquemática fora de escala: recorte ilustrativo do nucleoplasma; número, forma e posição dos territórios, espessura das fibras e cores são ilustrativos.",
    ),
  },
  {
    assetId: "condensed-chromosome",
    source: "/assets/models/molecular/chromosome/condensed-chromosome.schematic.v1.glb",
    format: "glb",
    credit: chromatinSchematicCredit(
      "Cromossomo condensado, esquema do BioScale: cromátides-irmãs",
      "Representação esquemática fora de escala: cromossomo replicado e condensado como na divisão celular, ausente nesta forma do núcleo em intérfase; braços, enrolamento e cores são ilustrativos.",
    ),
  },
  {
    assetId: "nucleosome-1kx5-dna",
    source: "/assets/models/molecular/nucleosome/nucleosome-1kx5-dna.v1.glb",
    format: "glb",
    credit: nucleosomeStructureCredit(
      "DNA",
      "Cadeias de DNA I e J desenhadas como tubos pelos átomos C4′ de cada fita, com bastões das ligações do açúcar à base e placas dos anéis das bases.",
    ),
  },
  {
    assetId: "nucleosome-1kx5-histones",
    source: "/assets/models/molecular/nucleosome/nucleosome-1kx5-histones.v1.glb",
    format: "glb",
    credit: nucleosomeStructureCredit(
      "histonas",
      "Cadeias de histonas A–H desenhadas como tubos pelos carbonos alfa, mais grossos nas hélices α anotadas no depósito.",
    ),
  },
  {
    assetId: "dna-355d-strand-a",
    source: "/assets/models/molecular/dna/dna-355d-strand-a.v1.glb",
    format: "glb",
    credit: dnaDodecamerCredit("fita A"),
  },
  {
    assetId: "dna-355d-strand-b",
    source: "/assets/models/molecular/dna/dna-355d-strand-b.v1.glb",
    format: "glb",
    credit: dnaDodecamerCredit("fita B"),
  },
  ...HRA_SKELETAL_ASSETS.map(({ assetId, file, title, doi }): AssetDescriptor => ({
    assetId, source: `/assets/models/anatomy/human/${file}`, format: "glb",
    credit: {
      origin: "third-party", title, creators: HRA_CREATORS, publisher: HRA_PUBLISHER,
      source: { label: `doi:${doi}`, url: `https://doi.org/${doi}` }, license: CC_BY_4,
      modifications: assetId === "human-intervertebral-disks" ? ["Seis normais nulas do disco T9 corrigidas; posições, conectividade e nomes preservados."] : [],
      notices: [NLM_NOTICE],
    },
  })),
  ...atlasAssets,
  ...muscleAtlasAssets,
  ...neuroanatomyAssets,
  ...internalOrgansAssets,
];

/** Modelos de referência do HRA: coordenadas em metros (1 SU = 1 m, docs/ASSETS.md). */
const HRA_REFERENCE_MODEL = {
  kind: "reference-model",
  sceneUnit: { value: 1, unit: "m" },
  origin: "Human Reference Atlas, corpo masculino de referência (Visible Human Male)",
} as const;

/** Objeto do arquivo da medula espinal que a representa por inteiro (crosswalk oficial do HRA). */
const SPINAL_CORD_OBJECT = { name: "VH_M_spinal_cord", nodeId: "spinal-cord" } as const;

/**
 * Cenas da aplicação. Os assets compartilham o referencial nativo do HRA, sem
 * transformações: a superfície e a medula coexistem nas posições anatômicas
 * publicadas.
 *
 * Câmeras calibradas pelos limites medidos dos assets, sem ajuste automático
 * (`anatomical-scenes.test.ts` verifica os enquadramentos):
 * - `human`: corpo com 1,824 SU de altura e 1,043 SU de largura, centrado na
 *   origem e voltado para +Z. Visto de frente, na horizontal, a 3 SU, com fov
 *   50°, ocupa ~69% da altura do viewport e cabe com margem em 390 × 844.
 * - `spinal-cord`: medula com 0,465 SU de altura, centrada em
 *   (−0,003; 0,517; −0,042). Vista anterolateral esquerda (45°), na
 *   horizontal, a 0,75 SU do centro.
 *
 * - `nervous-tissue`: esquema original do BioScale (fora de escala), mais alto
 *   que largo (substância cinzenta em cima, branca embaixo), visto de frente e
 *   levemente de cima, a 5,2 SU do centro.
 * - `neuron`: reconstrução NMO_32021 em escala (1 SU = 1 mm), vista de lado
 *   (eixo +X), a 3,8 SU do centro da caixa envolvente.
 * - `neuronal-cell-body`: esquema original (fora de escala) com corte frontal
 *   em z = 0,25. Enquadra membrana, núcleo e organelas (2,44 × 3,03 × 1,22 SU,
 *   centro (0,042; −0,109; −0,288)), de frente, um pouco acima e à direita,
 *   a 7,6 SU; os prolongamentos truncados podem sair do quadro.
 * - `chromatin`: recorte esquemático do nucleoplasma com cinco territórios
 *   (1,46 × 2,00 × 1,19 SU, centro (−0,033; −0,078; 0,012)), a 5,2 SU.
 * - `chromosome`: cromossomo condensado esquemático (0,90 × 2,77 × 0,40 SU,
 *   centro (0,001; −0,400; 0)), quase de frente, a 4,4 SU.
 * - `nucleus`: esquema original do núcleo em intérfase com corte frontal em
 *   z = 0,22 (2,02 × 1,86 × 1,19 SU, centro (0,009; −0,010; −0,376)), a 6,8 SU.
 *   Conteúdo arredondado: a largura de um celular em retrato limita a
 *   ocupação vertical.
 *
 * - `nucleosome`: estrutura 1KX5 em escala (1 SU = 1 nm). Caixa das histonas
 *   e do DNA de 11,91 × 14,75 × 6,92 SU, centro (0,717; 1,793; −0,162): as
 *   caudas das histonas vão além do disco de DNA (até y = 9,17). Vista quase
 *   de frente para a superhélice (eixo +Z), um pouco acima e à direita, a
 *   37 SU; em retrato, a largura das caudas limita a altura ocupada.
 * - `dna`: dodecâmero 355D em escala (1 SU = 1 nm), hélice vertical
 *   (2,40 × 4,26 × 2,17 SU, centro (−0,028; 0,070; 0,003)), vista de frente e
 *   levemente de cima, a 8 SU.
 *
 * Não há cenas para o sistema nervoso central nem para o encéfalo: o modelo
 * de encéfalo disponível no HRA está bloqueado por licenciamento
 * (docs/ASSETS.md), e uma cena do SNC sem o encéfalo o representaria mal.
 */
const APPLICATION_SCENES: readonly SceneDefinition[] = [
  {
    nodeId: INITIAL_NODE_ID,
    assets: [
      { assetId: "human-body-surface", layerId: "surface" },
      {
        assetId: "human-spinal-cord",
        layerId: "central-nervous-system",
        objects: [SPINAL_CORD_OBJECT],
      },
      ...hraSkeletalComposition,
      ...internalBodyComposition,
    ],
    camera: { position: [0, 0, 3], target: [0, 0, 0] },
    layers: [
      { id: "surface", label: "Superfície" },
      { id: "central-nervous-system", label: "Sistema nervoso central (medula espinal)" },
      ...HRA_SKELETAL_LAYERS,
      ...internalBodyLayers,
    ],
    sharedSystemLayerIds: ["hra-pancreas"],
    layerGroups: [
      { id: "body-surface-system", label: "Tegumentar · superfície", kind: "system", layerIds: ["surface"] },
      { id: "body-nervous-system", label: "Nervoso · medula espinal", kind: "system", layerIds: ["central-nervous-system"] },
      { id: "body-skeletal-system", label: "Esquelético · amostras HRA", kind: "system", layerIds: HRA_SKELETAL_LAYERS.map(({ id }) => id) },
      { id: "body-reference-group", label: "Superfície e medula", kind: "region", layerIds: ["surface", "central-nervous-system"] },
      { id: "body-bones-group", label: "Estruturas esqueléticas HRA", kind: "region", layerIds: HRA_SKELETAL_LAYERS.map(({ id }) => id) },
      ...internalBodyGroups,
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      ...HRA_REFERENCE_MODEL,
      origin: `${HRA_REFERENCE_MODEL.origin}. Pelve, joelhos, discos e recortes de órgãos internos compartilham esta referência. Ative os órgãos em Camadas`,
    },
  },
  {
    nodeId: "spinal-cord",
    assets: [{ assetId: "human-spinal-cord", objects: [SPINAL_CORD_OBJECT] }],
    camera: { position: [0.527, 0.517, 0.488], target: [-0.003, 0.517, -0.042] },
    layers: [],
    capabilities: ["rotate", "zoom", "select"],
    representation: HRA_REFERENCE_MODEL,
  },
  {
    nodeId: "nervous-tissue",
    assets: [
      { assetId: "nervous-tissue-neurons", layerId: "neurons", objects: [{ name: "neurons", nodeId: "neuron" }] },
      { assetId: "nervous-tissue-glia", layerId: "glia", objects: [{ name: "glia", nodeId: "neuroglia" }] },
      { assetId: "nervous-tissue-axons", layerId: "axons", objects: [{ name: "axons", nodeId: "axon" }] },
    ],
    camera: { position: [1.36, 1.15, 4.94], target: [-0.11, 0.17, 0.04] },
    layers: [
      { id: "neurons", label: "Neurônios" },
      { id: "glia", label: "Células da glia (com a mielina)" },
      { id: "axons", label: "Axônios da substância branca" },
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      kind: "schematic",
      note: "Ilustra células e fibras do sistema nervoso central. A cena do neurônio usa uma reconstrução experimental da medula de um rato",
    },
  },
  {
    nodeId: "neuron",
    assets: [
      {
        assetId: "rat-spinal-motoneuron",
        objects: [
          { name: "neuron_soma", nodeId: "neuronal-cell-body" },
          { name: "neuron_dendrites", nodeId: "dendrite" },
          { name: "neuron_axon", nodeId: "axon" },
        ],
      },
    ],
    camera: { position: [3.67, 0.52, 0.02], target: [-0.09, -0.05, 0.02] },
    layers: [],
    capabilities: ["rotate", "zoom", "select"],
    representation: {
      kind: "reconstruction",
      sceneUnit: { value: 1, unit: "mm" },
      origin: "motoneurônio de rato (Rattus norvegicus), medula espinal lombar; NeuroMorpho.Org NMO_32021",
    },
  },
  {
    nodeId: "neuronal-cell-body",
    assets: [
      {
        assetId: "neuronal-soma-surface",
        layerId: "surface",
        objects: [{ name: "plasma_membrane", nodeId: "plasma-membrane" }],
      },
      {
        assetId: "neuronal-soma-processes",
        layerId: "surface",
        objects: [
          { name: "dendrites", nodeId: "dendrite" },
          { name: "axon", nodeId: "axon" },
        ],
      },
      { assetId: "neuronal-soma-nucleus", layerId: "nucleus", objects: [{ name: "nucleus", nodeId: "nucleus" }] },
      {
        assetId: "neuronal-soma-rough-er",
        layerId: "rough-er",
        objects: [{ name: "rough_endoplasmic_reticulum", nodeId: "rough-endoplasmic-reticulum" }],
      },
      { assetId: "neuronal-soma-golgi", layerId: "golgi", objects: [{ name: "golgi_apparatus", nodeId: "golgi-apparatus" }] },
      { assetId: "neuronal-soma-mitochondria", layerId: "mitochondria", objects: [{ name: "mitochondria", nodeId: "mitochondrion" }] },
    ],
    camera: { position: [1.255, 1.711, 6.99], target: [0.042, -0.109, -0.288] },
    layers: [
      { id: "surface", label: "Membrana plasmática e início dos prolongamentos" },
      { id: "nucleus", label: "Núcleo" },
      { id: "rough-er", label: "Retículo endoplasmático rugoso (substância de Nissl)" },
      { id: "golgi", label: "Complexo de Golgi" },
      { id: "mitochondria", label: "Mitocôndrias" },
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      kind: "schematic",
      note: "Organização intracelular típica de corpos celulares neuronais, segundo a literatura; não é o interior do motoneurônio reconstruído (NMO_32021). A abertura na membrana é um corte ilustrativo e os prolongamentos foram truncados.",
    },
  },
  {
    nodeId: "nucleus",
    assets: [
      {
        assetId: "nucleus-envelope",
        layerId: "envelope",
        objects: [
          { name: "nuclear_envelope", nodeId: "nuclear-envelope" },
          { name: "nuclear_pores", nodeId: "nuclear-pore-complex" },
        ],
      },
      { assetId: "nucleus-chromatin", layerId: "chromatin", objects: [{ name: "chromatin", nodeId: "chromatin" }] },
      { assetId: "nucleus-nucleolus", layerId: "nucleolus", objects: [{ name: "nucleolus", nodeId: "nucleolus" }] },
    ],
    camera: { position: [1.912, 1.621, 5.946], target: [0.009, -0.01, -0.376] },
    layers: [
      { id: "envelope", label: "Envelope nuclear e poros" },
      { id: "chromatin", label: "Cromatina" },
      { id: "nucleolus", label: "Nucléolo" },
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      kind: "schematic",
      note: "Núcleo em intérfase, no contexto do corpo celular neuronal. A distribuição da cromatina, o número de poros e a posição do nucléolo são ilustrativos, e não há cromossomos individualizados. A abertura no envelope é um corte ilustrativo.",
    },
  },
  {
    nodeId: "chromatin",
    assets: [
      {
        assetId: "interphase-chromatin",
        objects: [{ name: "chromatin_territories", nodeId: "chromatin" }],
      },
    ],
    camera: { position: [1.522, 0.855, 4.885], target: [-0.033, -0.078, 0.012] },
    layers: [],
    capabilities: ["rotate", "zoom", "select"],
    representation: {
      kind: "schematic",
      note: "Cromatina em intérfase, num recorte ilustrativo do nucleoplasma. Cada cor marca a fibra contínua de um cromossomo descondensado no seu território, como na pintura cromossômica; número, forma e posição dos territórios e espessura das fibras são ilustrativos. Nucleossomos e DNA não são representados.",
    },
  },
  {
    nodeId: "chromosome",
    assets: [
      {
        assetId: "condensed-chromosome",
        objects: [{ name: "condensed_chromosome", nodeId: "chromosome" }],
      },
    ],
    camera: { position: [0.969, 0.127, 4.26], target: [0.003, -0.4, 0] },
    layers: [],
    capabilities: ["rotate", "zoom", "select"],
    representation: {
      kind: "schematic",
      note: "Cromossomo replicado e condensado, como na divisão celular: duas cromátides-irmãs unidas no centrômero. No núcleo em intérfase, a cromatina não forma esta estrutura. Comprimento dos braços, enrolamento e cores são ilustrativos.",
    },
  },
  {
    nodeId: "nucleosome",
    assets: [
      { assetId: "nucleosome-1kx5-dna", layerId: "dna", objects: [{ name: "nucleosomal_dna", nodeId: "dna" }] },
      {
        assetId: "nucleosome-1kx5-histones",
        layerId: "histones",
        objects: [
          { name: "histone_h3", nodeId: "histone-h3" },
          { name: "histone_h4", nodeId: "histone-h4" },
          { name: "histone_h2a", nodeId: "histone-h2a" },
          { name: "histone_h2b", nodeId: "histone-h2b" },
        ],
      },
    ],
    camera: { position: [6.147, 7.223, 36.033], target: [0.717, 1.793, -0.162] },
    layers: [
      { id: "dna", label: "DNA (147 pares de bases)" },
      { id: "histones", label: "Octâmero de histonas" },
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      kind: "molecular-structure",
      sceneUnit: { value: 1, unit: "nm" },
      origin:
        "partícula central do nucleossomo, PDB 1KX5 (difração de raios X, 1,9 Å), com histonas de rã (Xenopus laevis) e 147 pares de bases de DNA derivado de α-satélite humano",
      note: "É uma partícula purificada e cristalizada, com uma sequência de DNA específica, sem DNA de ligação nem histona H1; não foi extraída do esquema da cromatina. As histonas são tubos que seguem a cadeia principal, mais grossos nas hélices α; o DNA é um tubo por fita, com as bases entre elas. As caudas das histonas que se estendem para fora do disco tocam partículas vizinhas no cristal. Água e íons do cristal foram omitidos.",
    },
  },
  {
    nodeId: "dna",
    assets: [
      {
        assetId: "dna-355d-strand-a",
        layerId: "strand-a",
        objects: [
          { name: "strand_a_backbone", nodeId: "sugar-phosphate-backbone" },
          { name: "strand_a_bases", nodeId: "nucleobase" },
        ],
      },
      {
        assetId: "dna-355d-strand-b",
        layerId: "strand-b",
        objects: [
          { name: "strand_b_backbone", nodeId: "sugar-phosphate-backbone" },
          { name: "strand_b_bases", nodeId: "nucleobase" },
        ],
      },
    ],
    camera: { position: [-0.028, 1.639, 7.847], target: [-0.028, 0.07, 0.003] },
    layers: [
      { id: "strand-a", label: "Fita 1: extremidade 5′ no alto, 3′ embaixo" },
      { id: "strand-b", label: "Fita 2: extremidade 3′ no alto, 5′ embaixo" },
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      kind: "molecular-structure",
      sceneUnit: { value: 1, unit: "nm" },
      origin: "dodecâmero sintético de DNA B, d(CGCGAATTCGCG)₂, PDB 355D (difração de raios X, 1,4 Å)",
      note: "É um fragmento de 12 pares de bases, pouco mais de uma volta da hélice: não é o DNA do nucleossomo, e esta conformação não vale para todo DNA. A leve curvatura vem do contato entre moléculas no cristal. O esqueleto é desenhado por bastões das ligações, com esferas nos fósforos; as bases, por placas dos anéis: as purinas (adenina em vermelho, guanina em verde) têm dois anéis, e as pirimidinas (timina em amarelo, citosina em roxo), um. As ligações de hidrogênio entre bases pareadas não são desenhadas; o espaço entre elas é real. Água, íons e espermina do cristal foram omitidos.",
    },
  },
  skeletalAtlasScene,
  muscularAtlasScene,
  musculoskeletalScene,
  ...neuroanatomyScenes,
  headNeuroanatomyScene,
  ...internalOrgansScenes,
  globalAnatomyScene,
];

/** Ponto sobre a medula, na meia altura (centroide medido; anatomical-scenes.test.ts). */
const SPINAL_CORD_MIDPOINT = [-0.0092, 0.517, -0.0717] as const;

/**
 * Centroide dos vértices do soma da reconstrução NMO_32021, em mm (medido no
 * GLB; anatomical-scenes.test.ts). É um ponto da morfologia publicada, não a
 * posição de um núcleo: o SWC não registra organelas.
 */
const RECONSTRUCTED_SOMA_CENTROID = [-0.0032, 0.0121, -0.0225] as const;

/** Vértice de uma fibra de cromatina na cena do núcleo (`nucleus-chromatin`; anatomical-scenes.test.ts). */
const NUCLEUS_CHROMATIN_POINT = [0.3077, -0.3007, 0.0794] as const;

/**
 * Vértice da fibra de cromatina no centro da vista da cena `chromatin`
 * (`interphase-chromatin`; anatomical-scenes.test.ts). A estrutura do
 * nucleossomo não foi extraída do esquema: o foco só orienta a aproximação.
 */
const CHROMATIN_FIBRE_POINT = [0.0122, -0.0542, 0.1469] as const;

/** Centro do núcleo no esquema do corpo celular (`SOMA_NUCLEUS_CENTER` do gerador). */
const SCHEMATIC_SOMA_NUCLEUS_CENTER = [0.03, 0.05, 0] as const;

/**
 * Transições entre escalas (ARCHITECTURE.md §15). Os focos são pontos sobre o
 * conteúdo da cena de origem, medidos nos arquivos: a medula no referencial
 * do HRA (comum às cenas `human` e `spinal-cord`), o corpo celular do
 * neurônio em destaque no esquema do tecido (`FEATURED_NEURON_CENTER` do
 * gerador), o soma da reconstrução e o núcleo do esquema do corpo celular.
 * Não são posicionamentos anatômicos, e a passagem da reconstrução ao esquema
 * não afirma continuidade geométrica entre as duas representações.
 */
const APPLICATION_TRANSITIONS: readonly SceneTransition[] = [
  { from: "human", to: "spinal-cord", focus: SPINAL_CORD_MIDPOINT },
  { from: "spinal-cord", to: "nervous-tissue", focus: SPINAL_CORD_MIDPOINT },
  { from: "nervous-tissue", to: "neuron", focus: [0.05, 0.45, 0.15] },
  { from: "neuron", to: "neuronal-cell-body", focus: RECONSTRUCTED_SOMA_CENTROID },
  { from: "neuronal-cell-body", to: "nucleus", focus: SCHEMATIC_SOMA_NUCLEUS_CENTER },
  // Cromatina ↔ cromossomo não é uma descida de escala (é condensação), então
  // não há transição declarada: a navegação passa pelas relações do grafo.
  { from: "nucleus", to: "chromatin", focus: NUCLEUS_CHROMATIN_POINT },
  // Da cromatina esquemática à estrutura experimental do nucleossomo: muda a
  // escala e a natureza do modelo. Nucleossomo → DNA e cromossomo → DNA não
  // são aproximações (o fragmento de DNA é independente): passam pelo grafo.
  { from: "chromatin", to: "nucleosome", focus: CHROMATIN_FIBRE_POINT },
];

/**
 * Etapas compartilhadas entre jornadas: o mesmo texto e o mesmo enquadramento
 * onde a narrativa coincide, sem duplicar conteúdo.
 */
const BODY_OPTIONAL_LAYERS = [...HRA_SKELETAL_LAYERS, ...internalBodyLayers];
const STEP_HUMAN: GuidedStep = {
  id: "corpo-humano",
  title: "O corpo humano",
  lead: "Comece pelo organismo inteiro. Role a página para descer, uma escala por vez.",
  sceneNodeId: "human",
  layers: BODY_OPTIONAL_LAYERS.map(({ id }) => ({ layerId: id, visible: false })),
};
const STEP_CORD_IN_BODY: GuidedStep = {
  id: "medula-no-corpo",
  title: "A medula espinal no corpo",
  lead: "Com a superfície transparente, a medula espinal aparece na posição publicada pelo Human Reference Atlas.",
  sceneNodeId: "human",
  subjectNodeId: "spinal-cord",
  camera: { position: [0.9, 0.62, -1.15], target: [-0.003, 0.517, -0.042], fieldOfView: 40 },
  layers: [
    { layerId: "surface", transparent: true },
    ...BODY_OPTIONAL_LAYERS.map(({ id }) => ({ layerId: id, visible: false })),
  ],
  highlight: "spinal-cord",
};
const STEP_CORD: GuidedStep = {
  id: "medula-espinal",
  title: "A medula espinal",
  lead: "Agora só a medula, vista de perto.",
  sceneNodeId: "spinal-cord",
};
const STEP_TISSUE: GuidedStep = {
  id: "tecido-nervoso",
  title: "O tecido nervoso",
  lead: "Uma escala abaixo, o tecido. Esta cena é um esquema do BioScale, fora de escala: mostra os tipos de célula, não as quantidades reais.",
  sceneNodeId: "nervous-tissue",
};
const STEP_SOMA: GuidedStep = {
  id: "corpo-celular",
  title: "Dentro do corpo celular",
  lead: "A partir daqui o modelo muda de natureza: esta cena é um esquema do BioScale, fora de escala, baseado na literatura. Não é o interior do motoneurônio reconstruído, e a abertura na membrana é um corte ilustrativo.",
  sceneNodeId: "neuronal-cell-body",
};
const STEP_NUCLEUS: GuidedStep = {
  id: "nucleo",
  title: "O núcleo",
  lead: "O núcleo, também em esquema: o envelope nuclear com seus poros, aberto por um corte ilustrativo.",
  sceneNodeId: "nucleus",
};

/**
 * Experiências guiadas (ARCHITECTURE.md §12). O texto das etapas orienta a
 * leitura e descreve a origem do que é mostrado; o conteúdo científico exibido
 * vem dos BiologicalNodes, com suas referências.
 */
const APPLICATION_GUIDED_EXPERIENCES: readonly GuidedExperience[] = [
  {
    id: "do-corpo-ao-neuronio",
    title: "Do corpo ao neurônio",
    description: "Da anatomia humana a um esquema de tecido nervoso e à reconstrução de um motoneurônio de rato.",
    continuation: "do-neuronio-ao-nucleo",
    steps: [
      STEP_HUMAN,
      STEP_CORD_IN_BODY,
      STEP_CORD,
      STEP_TISSUE,
      {
        id: "neuronio",
        title: "Um neurônio",
        lead: "Observe um motoneurônio da medula espinal de rato, reconstruído a partir de dados experimentais.",
        sceneNodeId: "neuron",
      },
    ],
  },
  {
    id: "do-neuronio-ao-nucleo",
    title: "Do neurônio ao núcleo",
    description:
      "Da reconstrução de um motoneurônio de rato a esquemas do corpo celular e do núcleo, baseados na literatura científica.",
    closing:
      "A partir da cena do núcleo, continue explorando: a cromatina, o cromossomo condensado e, em escala molecular, estruturas experimentais do nucleossomo e do DNA.",
    steps: [
      {
        id: "neuronio",
        title: "O neurônio",
        lead: "A jornada continua no motoneurônio de rato reconstruído a partir de dados experimentais. Observe de onde partem os dendritos e o axônio.",
        sceneNodeId: "neuron",
      },
      {
        id: "corpo-celular-reconstruido",
        title: "O corpo celular na reconstrução",
        lead: "O corpo celular destacado pertence à reconstrução. Ela registra a forma do neurônio, não o seu interior.",
        sceneNodeId: "neuron",
        subjectNodeId: "neuronal-cell-body",
        camera: { position: [0.6098, 0.1044, -0.0225], target: [-0.0032, 0.0121, -0.0225], fieldOfView: 24 },
        highlight: "neuronal-cell-body",
      },
      STEP_SOMA,
      {
        id: "organizacao-intracelular",
        title: "A organização intracelular",
        lead: "Pelo corte, observe o retículo endoplasmático rugoso em destaque, o complexo de Golgi e as mitocôndrias ao redor do núcleo.",
        sceneNodeId: "neuronal-cell-body",
        subjectNodeId: "rough-endoplasmic-reticulum",
        camera: { position: [1.04, 1.13, 3.27], target: [0.06, -0.05, -0.27], fieldOfView: 45 },
        highlight: "rough-endoplasmic-reticulum",
      },
      STEP_NUCLEUS,
      {
        id: "cromatina-e-nucleolo",
        title: "Cromatina e nucléolo",
        lead: "Com o envelope transparente, observe a cromatina em destaque e o nucléolo. A distribuição das fibras é ilustrativa e não mostra cromossomos individualizados.",
        sceneNodeId: "nucleus",
        subjectNodeId: "chromatin",
        camera: { position: [1.13, 0.94, 2.98], target: [0.04, 0, -0.32], fieldOfView: 45 },
        layers: [{ layerId: "envelope", transparent: true }],
        highlight: "chromatin",
      },
    ],
  },
  {
    // Bloco 06C: o percurso completo. Cada mudança de representação é dita na
    // etapa em que acontece; o cromossomo condensado é um desvio declarado, não
    // uma aproximação, e as duas estruturas moleculares são independentes.
    id: "do-corpo-ao-dna",
    title: "Do corpo humano ao DNA",
    description:
      "Da anatomia humana de referência a estruturas moleculares experimentais do nucleossomo e do DNA, passando por um esquema de tecido, a reconstrução de um neurônio de rato e esquemas subcelulares.",
    closing:
      "As representações desta jornada vêm de fontes diferentes: um modelo anatômico humano de referência, esquemas do BioScale, a reconstrução de um neurônio de rato e duas estruturas cristalográficas independentes. Elas não descrevem um mesmo indivíduo, célula ou molécula.",
    steps: [
      STEP_HUMAN,
      STEP_CORD_IN_BODY,
      STEP_CORD,
      STEP_TISSUE,
      {
        id: "neuronio",
        title: "Um neurônio",
        lead: "Aqui muda o organismo: um motoneurônio da medula espinal de rato, reconstruído a partir de dados experimentais. Não é uma célula da pessoa representada no modelo do corpo.",
        sceneNodeId: "neuron",
      },
      STEP_SOMA,
      STEP_NUCLEUS,
      {
        id: "cromatina",
        title: "A cromatina",
        lead: "No núcleo em intérfase, a cromatina. Neste esquema, cada cor marca a fibra de um cromossomo descondensado no seu território; número, forma e posição dos territórios são ilustrativos.",
        sceneNodeId: "chromatin",
      },
      {
        id: "cromossomo-condensado",
        title: "Um desvio: o cromossomo condensado",
        lead: "Um desvio, não uma aproximação: esta forma condensada aparece quando a célula se prepara para se dividir e não existe no núcleo em intérfase da etapa anterior. Em seguida, a jornada volta à cromatina.",
        sceneNodeId: "chromosome",
      },
      {
        id: "nucleossomo",
        title: "O nucleossomo",
        lead: "De volta à cromatina em intérfase, agora em escala molecular. Esta é uma estrutura experimental (PDB 1KX5), com histonas de rã e um DNA de sequência específica: não foi extraída do esquema da cromatina.",
        sceneNodeId: "nucleosome",
      },
      {
        id: "dna",
        title: "A dupla hélice de DNA",
        lead: "Por fim, a dupla hélice: outra estrutura experimental (PDB 355D), um fragmento sintético de 12 pares de bases. Não é o DNA do nucleossomo da etapa anterior nem o de uma célula específica.",
        sceneNodeId: "dna",
      },
    ],
  },
];

/**
 * Composição da experiência na aplicação (ARCHITECTURE.md §17.2): o runtime, o
 * grafo e o SceneRegistry com que ele foi criado e o catálogo de assets usado
 * pelo rendering. Apenas referências; não é store e não contém snapshot.
 */
export interface ApplicationExperience {
  readonly runtime: ExperienceRuntime;
  /** O conhecimento científico consultado pela interface; somente leitura. */
  readonly graph: BiologicalGraph;
  /** A mesma instância entregue ao Engine; somente leitura. */
  readonly scenes: SceneRegistry;
  /** Catálogo que resolve os assets das cenas; somente leitura. */
  readonly assets: AssetCatalog;
  /** Transições declaradas entre cenas, entregues ao rendering. */
  readonly transitions: readonly SceneTransition[];
  /** Experiências guiadas disponíveis; somente leitura. */
  readonly guided: GuidedExperienceRegistry;
}

/** Entrada de cena que referencia um asset ausente do catálogo. */
export interface MissingSceneAsset {
  readonly nodeId: string;
  readonly assetId: string;
}

export class SceneAssetCatalogError extends Error {
  readonly missing: readonly MissingSceneAsset[];

  constructor(missing: readonly MissingSceneAsset[]) {
    super(`Scenes reference ${missing.length} asset(s) missing from the asset catalog.`);
    this.name = "SceneAssetCatalogError";
    this.missing = missing;
  }
}

/**
 * Validação cruzada da composição: todo asset usado pelas cenas precisa de
 * um AssetDescriptor no catálogo. Fica na aplicação, o único ponto que
 * conhece cenas e assets; o SceneRegistry não conhece o catálogo.
 */
export function assertSceneAssetsInCatalog(scenes: SceneRegistry, assets: AssetCatalog): void {
  const missing = scenes.scenes.flatMap(({ nodeId, assets: entries }) =>
    entries
      .filter(({ assetId }) => assets.getAsset(assetId) === undefined)
      .map(({ assetId }) => ({ nodeId, assetId })),
  );
  if (missing.length > 0) {
    throw new SceneAssetCatalogError(missing);
  }
}

/**
 * Cria uma nova composição da aplicação a partir do dataset científico e dos
 * assets existentes. O mesmo SceneRegistry é entregue a `createExperience`
 * (e daí ao ExperienceController) e devolvido na composição, de modo que a
 * aplicação e o Engine consultam a mesma autoridade de cenas. Cada chamada
 * produz instâncias independentes: nada fica no escopo do módulo.
 */
/** Onde a experiência começa: nó inicial (com cena) e modo. */
export interface ApplicationStart {
  readonly initialNodeId: string;
  readonly mode: NavigationMode;
}

/**
 * Início da experiência para uma rota (ARCHITECTURE.md §25), resolvido antes
 * de criar o Engine para que o nó inicial não entre no percurso como uma
 * navegação: Explore num nó com cena; Guided na cena da primeira etapa; o
 * resto, Explore no nó inicial.
 */
export function applicationStartFor(route: { readonly mode: NavigationMode; readonly nodeId?: string | undefined; readonly experienceId?: string }): ApplicationStart {
  if (route.mode === "guided") {
    const firstStep = APPLICATION_GUIDED_EXPERIENCES.find(({ id }) => id === route.experienceId)?.steps[0];
    if (firstStep !== undefined) {
      return { initialNodeId: firstStep.sceneNodeId, mode: "guided" };
    }
  }
  const explorable = APPLICATION_SCENES.some(({ nodeId }) => nodeId === route.nodeId);
  return { initialNodeId: explorable && route.nodeId !== undefined ? route.nodeId : INITIAL_NODE_ID, mode: "explore" };
}

export function createApplicationExperience({
  initialNodeId,
  mode,
}: ApplicationStart = { initialNodeId: INITIAL_NODE_ID, mode: "explore" }): ApplicationExperience {
  const graph = createBiologicalGraph(mvpBiologicalNodes);
  const scenes = createSceneRegistry(APPLICATION_SCENES, graph);
  const assets = createAssetCatalog(APPLICATION_ASSETS.map((asset) => withHighlightContrast(withAnatomicalMaterial(withDeliveryVariant(asset)))));
  assertSceneAssetsInCatalog(scenes, assets);
  const transitions = createSceneTransitions(APPLICATION_TRANSITIONS, scenes);
  const guided = createGuidedExperienceRegistry(APPLICATION_GUIDED_EXPERIENCES, scenes, graph);
  const runtime = createExperience({ graph, scenes, initialNodeId });
  runtime.navigation.setMode(mode);
  return Object.freeze({ runtime, graph, scenes, assets, transitions, guided });
}
