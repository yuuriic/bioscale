import type { BiologicalNode } from "@/biology/graph/biological-node";
import type { BiologicalRelation } from "@/biology/graph/biological-relation";
import type { EducationalContent } from "@/biology/graph/educational-content";
import type { ScientificReference } from "@/biology/graph/scientific-reference";
import { atlasBones } from "./atlas-bones";
import { hraDiscs } from "./hra-discs";

export const SKELETAL_SYSTEM_ID = "skeletal-system";

const accessDate = "2026-12-09";
const axial: ScientificReference = {
  id: "openstax-ap2-axial", citation: "OpenStax. Anatomy and Physiology 2e. Chapter 7, Axial Skeleton.",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/7-introduction", accessedOn: accessDate,
};
const appendicular: ScientificReference = {
  id: "openstax-ap2-appendicular", citation: "OpenStax. Anatomy and Physiology 2e. Chapter 8, Appendicular Skeleton.",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/8-introduction", accessedOn: accessDate,
};
const joints: ScientificReference = {
  id: "openstax-ap2-joints", citation: "OpenStax. Anatomy and Physiology 2e. Chapter 9.6, Anatomy of Selected Synovial Joints.",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/9-6-anatomy-of-selected-synovial-joints", accessedOn: accessDate,
};
export const bodyParts: ScientificReference = {
  id: "bodyparts3d-4", citation: "Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Res. 2009;37(Database issue):D782–D785. Dados: BodyParts3D 4.0, DBCLS.",
  url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html", doi: "10.1093/nar/gkn613", accessedOn: accessDate,
};
const hra: ScientificReference = {
  id: "hra-skeletal-07b", citation: "HuBMAP. Human Reference Atlas 3D Reference Object Library. Crosswalks da pelve, joelhos e discos masculinos.",
  url: "https://humanatlas.io/3d-reference-library", accessedOn: accessDate,
};

export const skeletalRegions = [
  { id: "skull", name: "Crânio", area: "do crânio", portion: "axial", role: "Os ossos da cabeça protegem o encéfalo e dão suporte às estruturas da face." },
  { id: "spine", name: "Coluna vertebral", area: "da coluna vertebral", portion: "axial", role: "As vértebras sustentam o tronco e delimitam o canal vertebral, que abriga estruturas neurais." },
  { id: "thorax", name: "Caixa torácica", area: "da caixa torácica", portion: "axial", role: "As costelas e o esterno participam da proteção torácica e dos movimentos respiratórios." },
  { id: "shoulder-girdle", name: "Cintura escapular", area: "da cintura escapular", portion: "appendicular", role: "A escápula e a clavícula sustentam a ligação do membro superior ao tronco." },
  { id: "bony-pelvis", name: "Pelve óssea", area: "da pelve", portion: "mixed", role: "Os ossos do quadril, o sacro e o cóccix formam a pelve óssea. Ela sustenta o tronco e transmite forças aos membros inferiores." },
  { id: "upper-limb-bones", name: "Braços e antebraços", area: "do braço e do antebraço", portion: "appendicular", role: "Os ossos do braço e do antebraço integram as alavancas que posicionam a mão." },
  { id: "hand-bones", name: "Mãos", area: "da mão", portion: "appendicular", role: "Carpo, metacarpo e falanges sustentam o punho, a palma e os dedos e participam da preensão." },
  { id: "lower-limb-bones", name: "Coxas e pernas", area: "da coxa e da perna", portion: "appendicular", role: "Os ossos da coxa e da perna sustentam e transferem cargas durante a locomoção." },
  { id: "foot-bones", name: "Pés", area: "do pé", portion: "appendicular", role: "Tarso, metatarso e falanges distribuem a carga e contribuem para a estabilidade e a propulsão na marcha." },
] as const;

function parts(source: string, targets: readonly string[]): BiologicalRelation[] {
  return targets.map((target) => ({ source, target, type: "has_part" }));
}

const pelvicParts = [
  ["coccyx", "Cóccix", "0001350", "Segmento ósseo terminal da coluna, situado abaixo do sacro."],
  ["ilium", "Ílio", "0001273", "Porção superior do osso do quadril. Ajuda a transferir carga do sacro ao quadril."],
  ["pubis", "Púbis", "0001275", "Porção anterior do osso do quadril. Os dois púbis se unem na sínfise púbica."],
  ["ischium", "Ísquio", "0001274", "Porção posteroinferior do osso do quadril. A tuberosidade isquiática recebe carga ao sentar."],
] as const;

function reviewedContent(summary: string, sources: readonly ScientificReference[], characteristics: readonly string[] = []) {
  return { summary, sources, characteristics, reviewStatus: "pending_review" as const };
}

function anatomyNode(id: string, name: string, content: EducationalContent, relations: readonly BiologicalRelation[]): BiologicalNode {
  return { id, name, domain: "anatomy", type: "anatomical_structure", educationalContent: content, relations };
}

const regions: BiologicalNode[] = skeletalRegions.map(({ id, name, role, portion }) => {
  const targets: string[] = atlasBones.filter((bone) => bone[3] === id).map((bone) => bone[0]);
  if (id === "bony-pelvis") targets.push("coccyx");
  if (id === "spine") targets.push("sacrum", "coccyx", "intervertebral-disks");
  return {
    ...anatomyNode(id, name, reviewedContent(role, portion === "appendicular" ? [appendicular] : [axial, appendicular]), parts(id, targets)),
    ...(id === "bony-pelvis" ? { externalIds: [{ scheme: "UBERON" as const, id: "UBERON:0001270", source: hra }] } : {}),
  };
});

const sampledKnees = [
  ["left-knee", "Joelho esquerdo", "FMA:24978", "left"],
  ["right-knee", "Joelho direito", "FMA:24977", "right"],
] as const;

const kneeNodes: BiologicalNode[] = sampledKnees.map(([id, name, term, side]) => ({
  ...anatomyNode(id, name, reviewedContent(
    "Região articular entre coxa e perna, onde o joelho contribui para a flexão, a extensão e a transmissão de cargas.",
    [joints, hra], ["No HRA, o conjunto do joelho inclui o fêmur, a tíbia, a fíbula e a patela inteiros, o menisco, a cartilagem articular e marcos de superfície."],
  ), ["femur", "tibia", "patella", "fibula"].map((bone) => ({ source: id, target: `${side}-${bone}`, type: "associated_with" }))),
  externalIds: [{ scheme: "FMA", id: term, source: hra }],
}));

const bones: BiologicalNode[] = atlasBones.map(([id, name, , regionId, term]) => {
  const region = skeletalRegions.find(({ id }) => id === regionId)!;
  const links = id.endsWith("-hip-bone") ? parts(id, ["ilium", "pubis", "ischium"]) : [];
  const inKnee = /^(left|right)-(femur|tibia|patella|fibula)$/.test(id);
  return {
    ...anatomyNode(id, name, { ...reviewedContent(
      `Estrutura óssea da região ${region.area}.`,
      [region.portion === "appendicular" ? appendicular : axial, bodyParts, ...(inKnee ? [hra] : [])],
      [
        ...(id === "sacrum" ? ["É a base óssea da coluna entre os ossos do quadril."] : []),
        ...(inKnee ? ["No corpo humano, a geometria vem do conjunto de joelho do HRA. No atlas, vem da referência BodyParts3D."] : []),
      ],
    ), ...(id === "sacrum" ? {} : { function: region.role }) }, links),
    externalIds: [
      { scheme: "FMA", id: term, source: bodyParts },
      ...(id === "sacrum" ? [{ scheme: "UBERON" as const, id: "UBERON:0003690", source: hra }] : []),
    ],
  };
});

const discNodes: BiologicalNode[] = hraDiscs.map(([id, name, , term]) => ({
  ...anatomyNode(id, name, reviewedContent(
    "Estrutura fibrocartilaginosa do segmento vertebral. Os discos ajudam a distribuir cargas e permitem pequenos movimentos entre vértebras.",
    [axial, hra], ["A geometria representa um nível anatômico rotulado na referência HRA masculina."],
  ), []),
  externalIds: [{ scheme: term.startsWith("FMA:") ? "FMA" : "UBERON", id: term, source: hra }],
}));

export const skeletalNodes: readonly BiologicalNode[] = [
  {
    id: SKELETAL_SYSTEM_ID, name: "Sistema esquelético", domain: "anatomy", type: "system",
    educationalContent: reviewedContent("O esqueleto dá suporte ao corpo, protege estruturas internas e participa de movimentos. Explore os ossos disponíveis por região.", [axial, appendicular, bodyParts, hra], [
      "O atlas reúne 198 ossos de um homem adulto, em nove regiões. Faltam o cóccix, o hioide e os seis ossículos da audição, que completam a contagem usual de 206 ossos do adulto.",
      "No corpo humano, só a pelve, os joelhos e os discos intervertebrais vêm do HRA, de outro indivíduo e em outro referencial. Os dois modelos não são sobrepostos.",
      "A distribuição BodyParts3D avisa que os dados podem conter erros e lacunas.",
    ]),
    relations: parts(SKELETAL_SYSTEM_ID, ["axial-skeleton", "appendicular-skeleton", "bony-pelvis", "left-knee", "right-knee"]),
  },
  anatomyNode("axial-skeleton", "Esqueleto axial", reviewedContent("Inclui os ossos da cabeça, da coluna vertebral e da caixa torácica.", [axial]), parts("axial-skeleton", ["skull", "spine", "thorax"])),
  anatomyNode("appendicular-skeleton", "Esqueleto apendicular", reviewedContent("Inclui os ossos dos membros e das cinturas escapular e pélvica.", [appendicular]), parts("appendicular-skeleton", [...skeletalRegions.filter(({ portion }) => portion === "appendicular").map(({ id }) => id), "left-hip-bone", "right-hip-bone"])),
  ...regions,
  ...bones,
  ...pelvicParts.map(([id, name, term, description]): BiologicalNode => ({
    ...anatomyNode(id, name, reviewedContent(description, [axial, appendicular, hra]), []),
    externalIds: [{ scheme: "UBERON", id: `UBERON:${term}`, source: hra }],
  })),
  ...kneeNodes,
  {
    ...anatomyNode("intervertebral-disks", "Discos intervertebrais", reviewedContent(
      "Os discos se localizam entre corpos vertebrais em segmentos móveis e distribuem parte das cargas da coluna.",
      [axial, hra], ["A amostra HRA tem 22 níveis desenhados. Os discos são estruturas articulares e não entram na contagem óssea."],
    ), parts("intervertebral-disks", discNodes.map(({ id }) => id))),
    externalIds: [{ scheme: "UBERON", id: "UBERON:0001066", source: hra }],
  },
  ...discNodes,
];
