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
  type GuidedExperienceRegistry,
} from "@/experience/guided/guided-experience";
import { createSceneTransitions, type SceneTransition } from "@/experience/transitions/scene-transition";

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
    ],
    camera: { position: [0, 0, 3], target: [0, 0, 0] },
    layers: [
      { id: "surface", label: "Superfície" },
      { id: "central-nervous-system", label: "Sistema nervoso central (medula espinal)" },
    ],
    capabilities: ["rotate", "zoom", "select", "isolate", "transparent"],
    representation: HRA_REFERENCE_MODEL,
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
    representation: { kind: "schematic" },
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
];

/** Ponto sobre a medula, na meia altura (centroide medido; anatomical-scenes.test.ts). */
const SPINAL_CORD_MIDPOINT = [-0.0092, 0.517, -0.0717] as const;

/**
 * Transições entre escalas (ARCHITECTURE.md §15). Os focos são pontos sobre o
 * conteúdo da cena de origem, medidos nos arquivos: a medula no referencial
 * do HRA (comum às cenas `human` e `spinal-cord`) e o corpo celular do
 * neurônio em destaque no esquema do tecido (`FEATURED_NEURON_CENTER` do
 * gerador). Não são posicionamentos anatômicos.
 */
const APPLICATION_TRANSITIONS: readonly SceneTransition[] = [
  { from: "human", to: "spinal-cord", focus: SPINAL_CORD_MIDPOINT },
  { from: "spinal-cord", to: "nervous-tissue", focus: SPINAL_CORD_MIDPOINT },
  { from: "nervous-tissue", to: "neuron", focus: [0.05, 0.45, 0.15] },
];

/**
 * Experiências guiadas (ARCHITECTURE.md §12). O texto das etapas orienta a
 * leitura e descreve a origem do que é mostrado; o conteúdo científico exibido
 * vem dos BiologicalNodes, com suas referências.
 */
const APPLICATION_GUIDED_EXPERIENCES: readonly GuidedExperience[] = [
  {
    id: "do-corpo-ao-neuronio",
    title: "Do corpo ao neurônio",
    description: "Uma descida por escalas: do corpo humano à medula espinal, ao tecido nervoso e a um único neurônio.",
    steps: [
      {
        id: "corpo-humano",
        title: "O corpo humano",
        lead: "Comece pelo organismo inteiro. Role a página para descer, uma escala por vez.",
        sceneNodeId: "human",
      },
      {
        id: "medula-no-corpo",
        title: "A medula espinal no corpo",
        lead: "Com a superfície transparente, a medula espinal aparece na posição publicada pelo Human Reference Atlas.",
        sceneNodeId: "human",
        subjectNodeId: "spinal-cord",
        camera: { position: [0.9, 0.62, -1.15], target: [-0.003, 0.517, -0.042], fieldOfView: 40 },
        layers: [{ layerId: "surface", transparent: true }],
        highlight: "spinal-cord",
      },
      {
        id: "medula-espinal",
        title: "A medula espinal",
        lead: "Agora só a medula, vista de perto.",
        sceneNodeId: "spinal-cord",
      },
      {
        id: "tecido-nervoso",
        title: "O tecido nervoso",
        lead: "Uma escala abaixo, o tecido. Esta cena é um esquema do BioScale, fora de escala: mostra os tipos de célula, não as quantidades reais.",
        sceneNodeId: "nervous-tissue",
      },
      {
        id: "neuronio",
        title: "Um neurônio",
        lead: "Uma reconstrução real: um neurônio motor da medula espinal de rato, publicado no NeuroMorpho.Org, em escala.",
        sceneNodeId: "neuron",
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
  const assets = createAssetCatalog(APPLICATION_ASSETS);
  assertSceneAssetsInCatalog(scenes, assets);
  const transitions = createSceneTransitions(APPLICATION_TRANSITIONS, scenes);
  const guided = createGuidedExperienceRegistry(APPLICATION_GUIDED_EXPERIENCES, scenes, graph);
  const runtime = createExperience({ graph, scenes, initialNodeId });
  runtime.navigation.setMode(mode);
  return Object.freeze({ runtime, graph, scenes, assets, transitions, guided });
}
