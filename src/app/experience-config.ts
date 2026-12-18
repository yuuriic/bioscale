import {
  createAssetCatalog,
  type AssetCatalog,
  type AssetCredit,
  type AssetDescriptor,
} from "@/assets/registry/asset-catalog";
import { createAssetLoadStore, type AssetLoadStore } from "./asset-load-store";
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
import { withBodyCandidateAssets, withBodyCandidateJourneys, withBodyCandidateScenes, withBodyCandidateTransitions } from "./body-candidate";
import { resolveGuidedRoute } from "./experience-routes";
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
 * escala e sem vínculo com um espécime individual.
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
      "Representação esquemática fora de escala: sem vínculo com um espécime individual. Quantidade, tamanho, posição e cor das estruturas são ilustrativos.",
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
  "Gerado por scripts/assets/prepare-molecular-structure.mjs a partir do arquivo versionado do wwPDB (revisão 1.2), conferido por SHA-256 (scripts/assets/6ke9.mjs).";

/**
 * Estruturas experimentais do arquivo PDB (Bloco 06B, docs/ASSETS.md): as
 * posições dos átomos são as depositadas, em nanômetros e movidas apenas por
 * uma transformação rígida; tubos, bastões e placas são geometria derivada.
 */
function nucleosomeStructureCredit(part: string, modification: string): AssetCredit {
  return {
    origin: "third-party",
    title: `Human telomeric nucleosome (PDB 6KE9, revisão 1.2): ${part}`,
    creators: ["Soman A", "Liew CW", "Teo HL", "Berezhnoy N", "Korolev N", "Rhodes D", "Nordenskiöld L"],
    publisher: PDB_PUBLISHER,
    source: { label: "doi:10.2210/pdb6ke9/pdb", url: "https://doi.org/10.2210/pdb6ke9/pdb" },
    license: CC0_1,
    modifications: [
      modification,
      "Coordenadas convertidas de ângstrons para nanômetros e movidas por uma transformação rígida comum ao DNA e às histonas. Água e íons omitidos. Cores ilustrativas.",
    ],
    notices: [
      PDB_LICENSE_NOTICE,
      "Artigo de Soman e colaboradores. Nucleic Acids Res. 2020, 48, 5383–5396. doi:10.1093/nar/gkaa289.",
      "Histonas humanas recombinantes e DNA telomérico de 145 pares de bases. Partícula central cristalizada, sem DNA de ligação nem histona H1.",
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
const APPLICATION_ASSETS: readonly AssetDescriptor[] = withBodyCandidateAssets([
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
    assetId: "nucleosome-6ke9-dna",
    source: "/assets/models/molecular/nucleosome/nucleosome-6ke9-dna.v1.glb",
    format: "glb",
    credit: nucleosomeStructureCredit(
      "DNA",
      "Cadeias de DNA I e J desenhadas como tubos pelos átomos C4′ de cada fita, com placas dos anéis das bases. Ligações de hidrogênio entre bases pareadas não desenhadas.",
    ),
  },
  {
    assetId: "nucleosome-6ke9-histones",
    source: "/assets/models/molecular/nucleosome/nucleosome-6ke9-histones.v2.glb",
    format: "glb",
    credit: nucleosomeStructureCredit(
      "histonas",
      "Cadeias de histonas A–H desenhadas como tubos pelos carbonos alfa com coordenadas depositadas.",
    ),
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
]);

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
 * - `neuron`: etapa textual até haver uma reconstrução humana elegível.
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
 * - Nucleossomo e DNA compartilham o mesmo referencial em nm e o mesmo
 *   enquadramento de partida. A vista do DNA omite as histonas.
 *
 * Não há cenas para o sistema nervoso central nem para o encéfalo: o modelo
 * de encéfalo disponível no HRA está bloqueado por licenciamento
 * (docs/ASSETS.md), e uma cena do SNC sem o encéfalo o representaria mal.
 */
const TELOMERE_CAMERA = { position: [8.423, 11.624, 37.442], target: [-0.016, 0.213, 0.044] } as const;

const APPLICATION_SCENES: readonly SceneDefinition[] = withBodyCandidateScenes([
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
      { id: "surface", label: "Pele" },
      // Dentro da pele: à vista desde que ela deixe ver, sem precisar ligar uma a uma.
      { id: "central-nervous-system", label: "Sistema nervoso central (medula espinal)", enclosedBy: "surface" },
      ...HRA_SKELETAL_LAYERS.map(({ id, label }) => ({ id, label, enclosedBy: "surface" })),
      ...internalBodyLayers,
    ],
    sharedSystemLayerIds: ["hra-pancreas"],
    layerGroups: [
      { id: "body-surface-system", label: "Tegumentar · pele", kind: "system", layerIds: ["surface"] },
      { id: "body-nervous-system", label: "Nervoso", kind: "system", layerIds: ["central-nervous-system"] },
      { id: "body-skeletal-system", label: "Esquelético", kind: "system", layerIds: HRA_SKELETAL_LAYERS.map(({ id }) => id) },
      { id: "body-reference-group", label: "Pele e medula", kind: "region", layerIds: ["surface", "central-nervous-system"] },
      { id: "body-bones-group", label: "Estruturas esqueléticas HRA", kind: "region", layerIds: HRA_SKELETAL_LAYERS.map(({ id }) => id) },
      ...internalBodyGroups,
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      ...HRA_REFERENCE_MODEL,
      origin: `${HRA_REFERENCE_MODEL.origin}. Pelve, joelhos, discos e recortes de órgãos internos compartilham esta referência. Torne a pele transparente para vê-los`,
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
      note: "Ilustra células e fibras do sistema nervoso central. O neurônio em destaque é ilustrativo.",
    },
  },
  {
    nodeId: "neuron",
    assets: [],
    camera: { position: [0, 0, 5], target: [0, 0, 0] },
    layers: [],
    capabilities: [],
    representation: {
      kind: "schematic",
      note: "Reconstrução 3D do motoneurônio espinal humano indisponível. A próxima cena mostra um esquema do corpo celular.",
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
      note: "Organização intracelular típica de corpos celulares neuronais, segundo a literatura; sem vínculo com um motoneurônio individual. A abertura na membrana é um corte ilustrativo e os prolongamentos foram truncados.",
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
      { assetId: "nucleosome-6ke9-dna", layerId: "dna", objects: [{ name: "nucleosomal_dna", nodeId: "dna" }] },
      {
        assetId: "nucleosome-6ke9-histones",
        layerId: "histones",
        objects: [
          { name: "histone_h3", nodeId: "histone-h3" },
          { name: "histone_h4", nodeId: "histone-h4" },
          { name: "histone_h2a", nodeId: "histone-h2a" },
          { name: "histone_h2b", nodeId: "histone-h2b" },
        ],
      },
    ],
    camera: TELOMERE_CAMERA,
    layers: [
      { id: "dna", label: "DNA telomérico (145 pares de bases)" },
      { id: "histones", label: "Octâmero de histonas" },
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: {
      kind: "molecular-structure",
      sceneUnit: { value: 1, unit: "nm" },
      origin: "partícula central do nucleossomo, PDB 6KE9 (difração de raios X, 2,22 Å), com histonas humanas recombinantes e 145 pares de bases de DNA telomérico de laboratório",
      note: "A partícula foi reconstituída em laboratório, sem DNA de ligação nem histona H1. As sequências depositadas das histonas não incluem a maior parte das caudas amino-terminais, que por isso não aparecem. As histonas mostram apenas regiões com coordenadas depositadas. As cores e espessuras são ilustrativas.",
    },
  },
  {
    nodeId: "dna",
    assets: [
      {
        assetId: "nucleosome-6ke9-dna",
        objects: [
          { name: "dna_strand_I", nodeId: "sugar-phosphate-backbone" },
          { name: "dna_strand_J", nodeId: "sugar-phosphate-backbone" },
          { name: "dna_bases", nodeId: "nucleobase" },
        ],
      },
    ],
    camera: TELOMERE_CAMERA,
    layers: [],
    capabilities: ["rotate", "zoom", "select"],
    representation: {
      kind: "molecular-structure",
      sceneUnit: { value: 1, unit: "nm" },
      origin: "DNA telomérico do nucleossomo PDB 6KE9 (difração de raios X, 2,22 Å)",
      note: "As duas fitas de 145 bases mantêm a conformação ligada ao octâmero, com as histonas ocultas. Os tubos seguem os carbonos C4′ e as placas mostram os anéis das bases. As ligações de hidrogênio entre bases pareadas não são desenhadas.",
    },
  },
  skeletalAtlasScene,
  muscularAtlasScene,
  musculoskeletalScene,
  ...neuroanatomyScenes,
  headNeuroanatomyScene,
  ...internalOrgansScenes,
  globalAnatomyScene,
]);

/** Ponto sobre a medula, na meia altura (centroide medido; anatomical-scenes.test.ts). */
const SPINAL_CORD_MIDPOINT = [-0.0092, 0.517, -0.0717] as const;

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
 * gerador) e o núcleo do esquema do corpo celular. Sem modelo humano, não
 * há ponto físico que justifique uma aproximação a partir de neuron.
 */
const APPLICATION_TRANSITIONS: readonly SceneTransition[] = withBodyCandidateTransitions([
  { from: "human", to: "spinal-cord", focus: SPINAL_CORD_MIDPOINT },
  { from: "spinal-cord", to: "nervous-tissue", focus: SPINAL_CORD_MIDPOINT },
  { from: "nervous-tissue", to: "neuron", focus: [0.05, 0.45, 0.15] },
  { from: "neuronal-cell-body", to: "nucleus", focus: SCHEMATIC_SOMA_NUCLEUS_CENTER },
  // Cromatina ↔ cromossomo não é uma descida de escala (é condensação), então
  // não há transição declarada: a navegação passa pelas relações do grafo.
  { from: "nucleus", to: "chromatin", focus: NUCLEUS_CHROMATIN_POINT },
  // Da cromatina esquemática à estrutura experimental do nucleossomo: muda a
  // escala e a natureza do modelo. Nucleossomo → DNA e cromossomo → DNA não
  // são aproximações. O nucleossomo e o DNA têm a mesma escala.
  { from: "chromatin", to: "nucleosome", focus: CHROMATIN_FIBRE_POINT },
]);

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
  lead: "Neste esquema do BioScale, fora de escala, um corte ilustrativo revela o núcleo e as organelas. As posições são ilustrativas.",
  sceneNodeId: "neuronal-cell-body",
};
const STEP_NUCLEUS: GuidedStep = {
  id: "nucleo",
  title: "O núcleo",
  lead: "O núcleo, também em esquema: o envelope nuclear com seus poros, aberto por um corte ilustrativo.",
  sceneNodeId: "nucleus",
};

/**
 * Experiências guiadas (ARCHITECTURE.md §12): uma só, do organismo à molécula
 * (ADR 0033). O texto das etapas orienta a leitura e descreve a origem do que
 * é mostrado; o conteúdo científico exibido vem dos BiologicalNodes, com suas
 * referências.
 *
 * A origem muda ao chegar ao PDB 6KE9. O DNA conserva a conformação ligada.
 */
const APPLICATION_GUIDED_EXPERIENCES: readonly GuidedExperience[] = withBodyCandidateJourneys([
  {
    id: "do-corpo-ao-dna",
    title: "Do corpo humano ao DNA",
    description:
      "Do organismo humano ao DNA telomérico, passando por esquemas de tecido e organização celular e pela estrutura experimental de um nucleossomo.",
    closing:
      "A anatomia de referência, os esquemas celulares e a partícula experimental têm origens distintas. As duas últimas etapas mostram a mesma estrutura com e sem as histonas visíveis.",
    steps: [
      STEP_HUMAN,
      STEP_CORD_IN_BODY,
      STEP_CORD,
      STEP_TISSUE,
      {
        id: "neuronio",
        title: "O motoneurônio espinal humano",
        lead: "O motoneurônio conduz sinais da medula até os músculos. A reconstrução 3D humana está indisponível. A seguir, um esquema mostra a organização do corpo celular.",
        sceneNodeId: "neuron",
      },
      {
        // ID histórico preservado para links e progresso. Não há espécime reconstruído.
        id: "corpo-celular-reconstruido",
        title: "O corpo celular",
        lead: "Neste esquema fora de escala, observe o contorno do corpo celular e o início dos prolongamentos. A posição e o tamanho das estruturas são ilustrativos.",
        sceneNodeId: "neuronal-cell-body",
        layers: ["nucleus", "rough-er", "golgi", "mitochondria"].map((layerId) => ({ layerId, visible: false })),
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
        lead: "De volta à organização da cromatina, observe uma partícula experimental (PDB 6KE9) com histonas humanas e DNA telomérico. Ela foi reconstituída em laboratório e não pertence ao neurônio ilustrado.",
        sceneNodeId: "nucleosome",
      },
      {
        id: "dna",
        title: "A dupla hélice de DNA",
        lead: "As histonas saem de vista. Este é o mesmo DNA telomérico do nucleossomo (PDB 6KE9), com 145 pares de bases na conformação ligada.",
        sceneNodeId: "dna",
      },
    ],
  },
]);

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
  /** O que o Canvas ainda carrega, para a interface (Bloco 09.2); estado do rendering, fora do Engine. */
  readonly loads: AssetLoadStore;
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
    const target = route.experienceId === undefined ? undefined : resolveGuidedRoute(route.experienceId);
    const steps = APPLICATION_GUIDED_EXPERIENCES.find(({ id }) => id === target?.experienceId)?.steps;
    const firstStep = steps?.find(({ id }) => id === target?.startStepId) ?? steps?.[0];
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
  return Object.freeze({ runtime, graph, scenes, assets, transitions, guided, loads: createAssetLoadStore() });
}
