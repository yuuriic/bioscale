import type { BiologicalNode } from "@/biology/graph/biological-node";
import type { BiologicalRelation } from "@/biology/graph/biological-relation";
import type { ScientificReference } from "@/biology/graph/scientific-reference";
import { openStaxAnatomyCentralNervousSystem } from "@/content/references/openstax";
import { dbclsNeuralStructures, spinalRegions, spinalSegments } from "./neuroanatomy-data";
import { bodyParts } from "./skeletal";

const peripheralSource: ScientificReference = {
  id: "openstax-ap2-peripheral-nervous-system",
  citation: "OpenStax. Anatomy and Physiology 2e. §13.4 The Peripheral Nervous System.",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/13-4-the-peripheral-nervous-system",
  accessedOn: "2026-12-09",
};
const orbitalSource: ScientificReference = {
  id: "ncbi-ocular-nerves",
  citation: "StatPearls. Anatomy, Head and Neck, Orbit Bones.",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK531490/",
  accessedOn: "2026-12-09",
};
const trochlearSource: ScientificReference = {
  id: "ncbi-trochlear-nerve",
  citation: "StatPearls. Neuroanatomy, Cranial Nerve 4 (Trochlear).",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK537244/",
  accessedOn: "2026-12-09",
};
const hraSpinal: ScientificReference = {
  id: "hra-spinal-cord-segments",
  citation: "Browne K, Schlehlein H. 3D Reference Organ for Spinal Cord, Male v1.1. HRA/HuBMAP.",
  url: "https://doi.org/10.48539/HBM575.VDJW.494",
  doi: "10.48539/HBM575.VDJW.494",
  accessedOn: "2026-12-09",
};
const peripheralTerm: ScientificReference = {
  id: "uberon-peripheral-nervous-system",
  citation: "Uberon. Peripheral nervous system (UBERON:0000010).",
  url: "https://amigo.geneontology.org/amigo/term/UBERON:0000010",
  accessedOn: "2026-12-09",
};

export const peripheralSystemId = "peripheral-nervous-system";
const centralSource = openStaxAnatomyCentralNervousSystem;
const parts = (source: string, targets: readonly string[]): BiologicalRelation[] =>
  targets.map((target) => ({ source, target, type: "has_part" }));

const descriptions: Readonly<Record<string, string>> = {
  "frontal-lobe": "Porção anterior do hemisfério. Inclui a região motora primária no giro pré-central e participa de funções executivas.",
  "parietal-lobe": "Porção do hemisfério posterior ao sulco central. O giro pós-central abriga o córtex somatossensorial primário.",
  "temporal-lobe": "Região lateral abaixo do sulco lateral. Inclui áreas auditivas e regiões associadas à memória.",
  "occipital-lobe": "Região posterior do hemisfério, ligada principalmente ao processamento visual.",
  insula: "Córtex situado em profundidade no sulco lateral, recoberto por partes dos lobos vizinhos.",
  cerebellum: "Situa-se posteriormente ao tronco encefálico. Participa da coordenação do movimento e do equilíbrio.",
  midbrain: "Parte superior do tronco encefálico entre a ponte e o diencéfalo. O aqueduto cerebral atravessa essa região.",
  pons: "Porção do tronco encefálico entre mesencéfalo e bulbo. Contém vias que se relacionam com o cerebelo.",
  "medulla-oblongata": "Porção inferior do tronco encefálico, contínua com a medula espinal. Participa de controles autonômicos como a respiração.",
  thalamus: "Estrutura do diencéfalo que participa da transmissão e integração de informações destinadas ao córtex.",
  hypothalamus: "Região abaixo do tálamo envolvida na regulação da temperatura, da fome e de funções endócrinas.",
  hippocampus: "Estrutura medial do lobo temporal associada à formação de memórias declarativas.",
  amygdala: "Conjunto nuclear no lobo temporal medial associado ao processamento de estímulos emocionalmente relevantes.",
  "caudate-nucleus": "Componente dos núcleos da base. Com o putâmen, forma o estriado dorsal.",
  putamen: "Componente dos núcleos da base associado a circuitos motores, parte do estriado dorsal.",
  "globus-pallidus": "Componente dos núcleos da base que participa de circuitos do movimento. O recorte não diferencia suas subdivisões.",
  "corpus-callosum": "Feixe comissural de substância branca que liga os hemisférios. O volume externo não mostra trajetórias de fibras.",
  "lateral-ventricle": "Cavidade com líquido cerebrospinal no hemisfério. O modelo mostra o volume do espaço.",
  "third-ventricle": "Cavidade mediana do diencéfalo. Comunica-se com o quarto ventrículo pelo aqueduto cerebral.",
  "fourth-ventricle": "Cavidade entre o cerebelo e partes do tronco encefálico. O modelo mostra o volume do espaço.",
  "cerebral-aqueduct": "Canal no mesencéfalo que conecta o terceiro ao quarto ventrículo.",
  "trochlear-nerve": "Quarto nervo craniano. Sua porção motora inerva o músculo oblíquo superior do olho.",
  "superior-oculomotor-branch": "Divisão superior do nervo oculomotor na órbita. Participa da elevação do olho e da pálpebra superior.",
  "inferior-oculomotor-branch": "Divisão inferior do nervo oculomotor. Leva fibras motoras a músculos extraoculares e fibras parassimpáticas pré-ganglionares em direção ao gânglio ciliar.",
  "ophthalmic-nerve": "Primeira divisão do nervo trigêmeo. É sensitiva e contribui para a sensibilidade da órbita e da parte superior da face.",
  "lacrimal-nerve": "Ramo do oftálmico relacionado à sensibilidade da região da glândula lacrimal e da pálpebra superior.",
  "frontal-nerve": "Ramo do oftálmico que percorre a órbita e dá origem aos ramos supraorbital e supratroclear.",
  "supratrochlear-nerve": "Ramo sensitivo do nervo frontal que alcança a região medial da testa e da pálpebra superior.",
  "supraorbital-nerve": "Ramo do nervo frontal que leva sensibilidade da testa, do couro cabeludo anterior e da pálpebra superior.",
  "nasociliary-nerve": "Ramo sensitivo do oftálmico do qual partem nervos ciliares longos, etmoidais e infratroclear.",
  "ciliary-communicating-branch": "Ramo que comunica o nasociliar com o gânglio ciliar. Conduz fibras sensitivas que atravessam o gânglio.",
  "anterior-ethmoidal-nerve": "Ramo do nasociliar que conduz sensibilidade de regiões nasais anteriores.",
  "posterior-ethmoidal-nerve": "Ramo do nasociliar relacionado à sensibilidade de células etmoidais posteriores.",
  "infratrochlear-nerve": "Ramo do nasociliar que conduz sensibilidade da região medial do olho e da raiz do nariz.",
  "long-ciliary-nerve": "Ramo do nasociliar que conduz fibras sensitivas do olho e fibras simpáticas.",
  "ciliary-ganglion": "Gânglio parassimpático da órbita. Fibras pós-ganglionares seguem para a pupila e o músculo ciliar.",
  "short-ciliary-nerves": "Conjunto de ramos que partem do gânglio ciliar. A malha contém uma amostra dos dois lados.",
};

const leafNames = (region: string) => dbclsNeuralStructures.filter((row) => row[3] === region).map(([id]) => id);
const spinalRegionId = (region: string) => `spinal-cord-${region}`;
export const spinalRegionIds = spinalRegions.map(([id]) => spinalRegionId(id));
export const brainRegions = ["left-cerebral-hemisphere", "right-cerebral-hemisphere", "diencephalon",
  "brainstem", "cerebellum", "ventricular-system", "corpus-callosum"] as const;

const structure = (
  id: string, name: string, summary: string, sources: readonly ScientificReference[],
  relations: readonly BiologicalRelation[] = [],
): BiologicalNode => ({
  id, name, type: "anatomical_structure", domain: "anatomy",
  educationalContent: { summary, sources, reviewStatus: "pending_review" },
  relations,
});
const abstractCentral = [
  ["left-cerebral-hemisphere", "Hemisfério cerebral esquerdo", "Uma das duas metades do cérebro. Esta cena mostra recortes lobares da referência.", 61819, [...leafNames("left-hemisphere"), "left-insula", "left-hippocampus", "left-amygdala", "left-caudate-nucleus", "left-putamen", "left-globus-pallidus"]],
  ["right-cerebral-hemisphere", "Hemisfério cerebral direito", "Uma das duas metades do cérebro. Esta cena mostra recortes lobares da referência.", 67292, [...leafNames("right-hemisphere"), "right-insula", "right-hippocampus", "right-amygdala", "right-caudate-nucleus", "right-putamen", "right-globus-pallidus"]],
  ["diencephalon", "Diencéfalo", "Região central do encéfalo relacionada ao terceiro ventrículo. O atlas permite consultar tálamos e hipotálamo.", 62001, ["left-thalamus", "right-thalamus", "hypothalamus"]],
  ["brainstem", "Tronco encefálico", "Compreende mesencéfalo, ponte e bulbo. Continua caudalmente na medula espinal.", 79876, leafNames("brainstem")],
  ["ventricular-system", "Sistema ventricular", "Conjunto de cavidades do encéfalo pelo qual circula líquido cerebrospinal.", undefined, leafNames("ventricles")],
] as const;

function peripheralParent(id: string): string {
  const [side] = id.split("-", 1);
  if (id.includes("oculomotor")) return "oculomotor-nerve";
  if (id.endsWith("ophthalmic-nerve")) return "trigeminal-nerve";
  if (/supratrochlear|supraorbital/.test(id)) return `${side}-frontal-nerve`;
  if (/ethmoidal|infratrochlear|long-ciliary|communicating/.test(id)) return `${side}-nasociliary-nerve`;
  if (/lacrimal|frontal-nerve|nasociliary/.test(id)) return `${side}-ophthalmic-nerve`;
  return peripheralSystemId;
}
const peripheralRows = dbclsNeuralStructures.filter((row) => row[6] !== "central");
const childrenOf = (id: string) => peripheralRows.filter(([node]) => peripheralParent(node) === id).map(([node]) => node);

export const neuralAnatomyNodes: readonly BiologicalNode[] = [
  {
    ...structure(peripheralSystemId, "Sistema nervoso periférico",
      "Nervos, gânglios e outras estruturas neurais ligam o sistema nervoso central aos tecidos. O atlas mostra uma amostra orbitária bilateral.",
      [peripheralSource, bodyParts], [
        ...parts(peripheralSystemId, ["oculomotor-nerve", "trigeminal-nerve", ...childrenOf(peripheralSystemId)]),
        { source: peripheralSystemId, target: "nervous-tissue", type: "composed_of" },
      ]),
    type: "system",
    externalIds: [{ scheme: "UBERON", id: "UBERON:0000010", source: peripheralTerm }],
  },
  structure("oculomotor-nerve", "Nervo oculomotor (III)", "Nervo craniano com componentes somático motor e parassimpático. O atlas conserva somente ramos orbitários.", [peripheralSource, orbitalSource], parts("oculomotor-nerve", childrenOf("oculomotor-nerve"))),
  structure("trigeminal-nerve", "Nervo trigêmeo (V)", "Nervo craniano misto, com divisões oftálmica, maxilar e mandibular. O atlas mostra a divisão oftálmica e parte dos seus ramos.", [peripheralSource, orbitalSource], parts("trigeminal-nerve", childrenOf("trigeminal-nerve"))),
  ...abstractCentral.map(([id, name, summary, fma, targets]): BiologicalNode => ({
    ...structure(id, name, summary, [centralSource, bodyParts], [
      ...parts(id, targets),
      ...(id === "brainstem" ? [{ source: id, target: "spinal-cord", type: "connected_to" as const }] : []),
    ]),
    ...(fma === undefined ? {} : { externalIds: [{ scheme: "FMA" as const, id: `FMA:${fma}`, source: bodyParts }] }),
  })),
  ...dbclsNeuralStructures.map(([id, name, , , term, en, kind]): BiologicalNode => {
    const isCentral = kind === "central";
    const summary = descriptions[id.replace(/^(left|right)-/, "")];
    if (summary === undefined) throw new Error(`Missing anatomical description for ${id}.`);
    const side = id.split("-", 1)[0];
    const sources = isCentral ? [centralSource, bodyParts] : [peripheralSource, orbitalSource, bodyParts];
    const links = parts(id, childrenOf(id));
    if (id.endsWith("communicating-branch")) links.push({ source: id, target: `${side}-ciliary-ganglion`, type: "connected_to" });
    if (id.endsWith("trochlear-nerve")) {
      links.push({ source: id, target: `${side}-superior-oblique`, type: "associated_with" });
      sources.push(trochlearSource);
    }
    return {
      ...structure(id, name, summary, sources, links),
      educationalContent: {
        summary, sources, reviewStatus: "pending_review",
        characteristics: [`Nome no índice DBCLS: ${en}.`, isCentral
          ? "Recorte da segmentação macroscópica de referência BodyParts3D 4.0."
          : "Trajeto disponível no recorte orbitário BodyParts3D 4.0. Conexões fora da malha aparecem como relações de conteúdo."],
      },
      externalIds: [{ scheme: "FMA", id: term, source: bodyParts }],
    };
  }),
  ...spinalRegions.map(([region, label]): BiologicalNode => {
    const id = spinalRegionId(region);
    return structure(id, `${label} da medula espinal`,
      "Conjunto de segmentos medulares da referência HRA. Seus limites são marcados no órgão e não indicam o nível das vértebras correspondentes.",
      [centralSource, hraSpinal], parts(id, spinalSegments.filter((row) => row[2] === region).map(([node]) => node)));
  }),
  ...spinalSegments.map(([id, , , term, code]): BiologicalNode => ({
    ...structure(id, `Segmento medular ${code}`,
      "Segmento da medula espinal identificado no crosswalk do HRA. Em adultos, o segmento e a vértebra com o mesmo código podem estar em alturas diferentes.",
      [centralSource, hraSpinal]),
    externalIds: [{ scheme: "UBERON", id: term, source: hraSpinal }],
  })),
];
