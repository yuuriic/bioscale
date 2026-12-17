import type { BiologicalNode } from "@/biology/graph/biological-node";
import type { BiologicalRelation } from "@/biology/graph/biological-relation";
import type { EducationalContent } from "@/biology/graph/educational-content";
import type { ScientificReference } from "@/biology/graph/scientific-reference";
import { atlasMuscleParents, atlasMuscles } from "./atlas-muscles";
import { bodyParts, SKELETAL_SYSTEM_ID } from "./skeletal";

export const MUSCULAR_SYSTEM_ID = "muscular-system";

const accessDate = "2026-12-09";
const openStax = (id: string, section: string, path: string): ScientificReference => ({
  id, citation: `OpenStax. Anatomy and Physiology 2e. ${section}.`,
  url: `https://openstax.org/books/anatomy-and-physiology-2e/pages/${path}`, accessedOn: accessDate,
});
const skeletalMuscle = openStax("openstax-ap2-10-2", "Section 10.2, Skeletal Muscle", "10-2-skeletal-muscle");
const levers = openStax("openstax-ap2-11-1", "Section 11.1, Interactions of Skeletal Muscles, Their Fascicle Arrangement, and Their Lever Systems", "11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems");
const headNeckBack = openStax("openstax-ap2-11-3", "Section 11.3, Axial Muscles of the Head, Neck, and Back", "11-3-axial-muscles-of-the-head-neck-and-back");
const trunk = openStax("openstax-ap2-11-4", "Section 11.4, Axial Muscles of the Abdominal Wall, and Thorax", "11-4-axial-muscles-of-the-abdominal-wall-and-thorax");
const upperLimb = openStax("openstax-ap2-11-5", "Section 11.5, Muscles of the Pectoral Girdle and Upper Limbs", "11-5-muscles-of-the-pectoral-girdle-and-upper-limbs");
const lowerLimb = openStax("openstax-ap2-11-6", "Section 11.6, Appendicular Muscles of the Pelvic Girdle and Lower Limbs", "11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs");

/**
 * Regiões musculares (nós científicos) e as camadas do atlas que as desenham. Uma região pode ter mais de
 * uma camada quando o FMA separa músculos superficiais e profundos (antebraço, dorso) ou quando uma
 * camada pesada é carregada sob demanda (parede torácica).
 */
export const muscularRegions = [
  { id: "head-muscles", name: "Músculos da cabeça", layers: ["head"], sources: [headNeckBack],
    role: "Inclui os músculos extrínsecos do olho, que movem o bulbo do olho e a pálpebra superior, e músculos da língua, do palato mole, da faringe e da laringe." },
  { id: "neck-muscles", name: "Músculos do pescoço", layers: ["neck"], sources: [headNeckBack],
    role: "Movem e giram a cabeça; os supra-hióideos elevam e os infra-hióideos, em geral, abaixam o osso hioide e a laringe." },
  { id: "back-muscles", name: "Músculos do dorso", layers: ["back-extrinsic", "back-postvertebral", "back-deep"], sources: [headNeckBack, upperLimb],
    role: "Os músculos próprios do dorso estendem a coluna vertebral e movem a cabeça; o trapézio e os romboides movem a escápula." },
  { id: "thoracoabdominal-muscles", name: "Músculos do tórax e do abdome", layers: ["thorax-abdomen", "thoracic-wall"], sources: [trunk, upperLimb],
    role: "O diafragma e os intercostais atuam na respiração; os da parede anterior do abdome protegem as vísceras abdominais e movem o tronco; o peitoral menor, o subclávio e o serrátil anterior são os músculos anteriores da cintura escapular." },
  { id: "shoulder-arm-muscles", name: "Músculos do ombro e do braço", layers: ["shoulder-arm"], sources: [upperLimb],
    role: "Os do ombro movem o úmero; os do braço movem o antebraço no cotovelo." },
  { id: "forearm-muscles", name: "Músculos do antebraço", layers: ["forearm-superficial", "forearm-deep"], sources: [upperLimb],
    role: "Movem o punho, a mão e os dedos; o compartimento anterior é o dos flexores, e o posterior, o dos extensores." },
  { id: "hand-muscles", name: "Músculos da mão", layers: ["hand"], sources: [upperLimb],
    role: "Os músculos intrínsecos da mão fazem os movimentos finos dos dedos, inclusive a oposição do polegar." },
  { id: "pelvis-hip-muscles", name: "Músculos da pelve e do quadril", layers: ["pelvis-hip"], sources: [lowerLimb, trunk],
    role: "Movem o fêmur na articulação do quadril, e os rotadores laterais a estabilizam; o levantador do ânus, no assoalho pélvico, sustenta as vísceras da pelve." },
  { id: "thigh-muscles", name: "Músculos da coxa", layers: ["thigh"], sources: [lowerLimb],
    role: "Movem o quadril e o joelho: os anteriores estendem o joelho, os mediais aduzem a coxa e os posteriores flexionam o joelho e estendem o quadril." },
  { id: "leg-muscles", name: "Músculos da perna", layers: ["leg"], sources: [lowerLimb],
    role: "Movem o tornozelo, o pé e os dedos: os anteriores fazem, em geral, a dorsiflexão, os posteriores, a flexão plantar, e os laterais e mediais invertem, evertem e giram o pé." },
  { id: "foot-muscles", name: "Músculos do pé", layers: ["foot"], sources: [lowerLimb],
    role: "Os músculos intrínsecos do pé sustentam o pé e seus arcos e contribuem para os movimentos dos dedos." },
] as const;

type MuscleLayer = (typeof atlasMuscles)[number][3];
const regionOfLayer = (layer: MuscleLayer) => muscularRegions.find(({ layers }) => (layers as readonly string[]).includes(layer))!;

// Afirmações específicas, sustentadas pelas seções citadas do OpenStax.
const ROTATOR_CUFF = new Set(["subscapularis", "supraspinatus", "infraspinatus-muscle", "teres-minor"]);
const ERECTOR_SPINAE = /^(left|right)-(iliocostalis|longissimus|spinalis)-/;
const QUADRICEPS = /^(left|right)-(rectus-femoris|vastus-lateralis|vastus-medialis|vastus-intermedius)$/;
function specific(nodeId: string): { readonly text: string; readonly source: ScientificReference } | undefined {
  const base = nodeId.replace(/^(left|right)-/, "");
  if (ROTATOR_CUFF.has(base)) {
    return { text: "Com o subescapular, o supraespinal, o infraespinal e o redondo menor, forma o manguito rotador, que envolve a articulação do ombro.", source: upperLimb };
  }
  if (ERECTOR_SPINAE.test(nodeId)) return { text: "Faz parte do grupo eretor da espinha, principal extensor da coluna vertebral.", source: headNeckBack };
  if (QUADRICEPS.test(nodeId)) return { text: "Integra o quadríceps femoral, grupo de quatro músculos que estendem e estabilizam o joelho.", source: lowerLimb };
  return undefined;
}

function depthText(layer: MuscleLayer, depth: string | null): string | undefined {
  if (depth === null) return undefined;
  const word = depth === "superficial" ? "superficiais" : depth === "intermediate" ? "intermediários" : "profundos";
  if (layer.startsWith("forearm")) return `O FMA o classifica entre os músculos ${word} do antebraço.`;
  if (layer === "back-postvertebral" || layer === "back-deep") return `O FMA o classifica entre os músculos pós-vertebrais ${word}.`;
  if (layer === "leg") return `O FMA o classifica entre os músculos ${word} do compartimento posterior da perna.`;
  if (layer === "neck") return `O FMA o classifica entre os músculos ${word} do pescoço.`;
  return `O FMA o classifica entre os músculos extrínsecos ${word} do ombro.`;
}

const KIND_SUMMARY = {
  muscle: "Músculo esquelético",
  head: "Cabeça de um músculo esquelético",
  zone: "Porção de um músculo esquelético",
  set: "Conjunto de músculos que o modelo reúne numa só forma",
  tendon: "Tendão",
} as const;

function content(summary: string, sources: readonly ScientificReference[], characteristics: readonly string[], role?: string): EducationalContent {
  return { summary, sources, characteristics, reviewStatus: "pending_review", ...(role === undefined ? {} : { function: role }) };
}
/** O que o grupo muscular faz, dito do grupo: a fonte não o detalha músculo a músculo. */
const roleOf = ({ name, role }: (typeof muscularRegions)[number]) => `${name}: ${role.charAt(0).toLocaleLowerCase("pt-BR")}${role.slice(1)}`;
function node(id: string, name: string, educationalContent: EducationalContent, relations: readonly BiologicalRelation[],
  type: BiologicalNode["type"] = "anatomical_structure"): BiologicalNode {
  return { id, name, domain: "anatomy", type, educationalContent, relations };
}
const hasParts = (source: string, targets: readonly string[]): BiologicalRelation[] =>
  targets.map((target) => ({ source, target, type: "has_part" }));

/**
 * Ligações músculo–osso sustentadas por fonte (OpenStax 11.5 e 11.6, conferidas em 2026-12-09): o texto nomeia
 * o osso em que o músculo se origina, o osso a que o grupo se prende pelo tendão comum ou o osso que o tendão
 * conecta. São `connected_to`, não origem e inserção completas; nenhuma vem da proximidade geométrica.
 */
const BONE_LINKS: Readonly<Record<string, { readonly bones: readonly string[]; readonly lateral: boolean }>> = {
  deltoid: { bones: ["clavicle", "scapula"], lateral: true },
  supraspinatus: { bones: ["scapula", "humerus"], lateral: true },
  "infraspinatus-muscle": { bones: ["scapula", "humerus"], lateral: true },
  subscapularis: { bones: ["scapula", "humerus"], lateral: true },
  "teres-minor": { bones: ["scapula", "humerus"], lateral: true },
  "triceps-brachii": { bones: ["scapula", "humerus"], lateral: true },
  brachialis: { bones: ["humerus"], lateral: true },
  brachioradialis: { bones: ["humerus"], lateral: true },
  "gluteus-maximus": { bones: ["ilium", "sacrum", "coccyx"], lateral: false },
  "gluteus-medius": { bones: ["ilium"], lateral: false },
  sartorius: { bones: ["tibia"], lateral: true },
  gastrocnemius: { bones: ["femur"], lateral: true },
  soleus: { bones: ["tibia", "fibula"], lateral: true },
  "tibialis-anterior": { bones: ["tibia"], lateral: true },
  "quadriceps-femoris": { bones: ["patella"], lateral: true },
  "calcaneal-tendon": { bones: ["calcaneus"], lateral: true },
};
export function boneLinksOf(nodeId: string): BiologicalRelation[] {
  const match = /^(left|right)-(.+)$/.exec(nodeId);
  const link = match ? BONE_LINKS[match[2]!] : undefined;
  if (!match || !link) return [];
  return link.bones.map((bone) => ({ source: nodeId, target: link.lateral ? `${match[1]}-${bone}` : bone, type: "connected_to" }));
}

const parentOf = new Map<string, string>(atlasMuscles.flatMap(([id, , , , , , parent]) => (parent === null ? [] : [[id, parent] as const])));
const childrenOf = (parent: string) => atlasMuscles.filter(([, , , , , , p]) => p === parent).map(([id]) => id);

// BP3D 4.0, isa_element_parts.txt e OBJ FJ1469/FJ1469M e FJ2754/FJ2742.
// A divergência precede a conversão. Manter os nomes e identificadores da fonte.
const uncertainSide = new Set<string>([
  "left-flexor-pollicis-brevis", "right-flexor-pollicis-brevis",
  "left-middle-pharyngeal-constrictor", "right-middle-pharyngeal-constrictor",
]);

const structureNodes: BiologicalNode[] = atlasMuscles.map(([id, name, , layer, term, kind, parent, depth]) => {
  const region = regionOfLayer(layer);
  const summary = `${KIND_SUMMARY[kind]}, do grupo ${region.name.toLocaleLowerCase("pt-BR")}.`
    + (uncertainSide.has(id)
      ? " Lateralidade não confirmada. O lado indicado no nome vem do BodyParts3D e diverge da posição da malha no atlas."
      : "");
  const extra = specific(id);
  const parentName = parent === null ? undefined
    : atlasMuscleParents.find(([p]) => p === parent)?.[1] ?? atlasMuscles.find(([p]) => p === parent)?.[1];
  const characteristics = [
    ...(parentName ? [`Faz parte de: ${parentName}.`] : []),
    ...(depthText(layer, depth) ? [depthText(layer, depth)!] : []),
    ...(extra ? [extra.text] : []),
    ...(kind === "set" && !/(lado|da mão)/.test(name) ? ["A distribuição representa os dois lados numa única malha."] : []),
  ];
  return {
    ...node(id, name, content(summary, [...new Set([...region.sources, ...(extra ? [extra.source] : []), bodyParts])], characteristics, roleOf(region)),
      [...hasParts(id, childrenOf(id)), ...boneLinksOf(id)]),
    externalIds: [{ scheme: "FMA", id: term, source: bodyParts }],
  };
});

const parentNodes: BiologicalNode[] = atlasMuscleParents.map(([id, name, layer]) => {
  const region = regionOfLayer(layer);
  const extra = specific(id);
  return node(id, name, content(
    `Músculo esquelético, do grupo ${region.name.toLocaleLowerCase("pt-BR")}. O modelo o mostra pelas suas cabeças ou porções.`,
    [...region.sources, bodyParts],
    [...(extra ? [extra.text] : []), "O índice da distribuição não traz o músculo inteiro como conceito, por isso este nó não tem identificador FMA."],
    roleOf(region),
  ), [...hasParts(id, childrenOf(id)), ...boneLinksOf(id)]);
});

const topLevel = (layers: readonly string[]) => [
  ...atlasMuscleParents.filter(([, , layer]) => layers.includes(layer)).map(([id]) => id),
  ...atlasMuscles.filter(([id, , , layer]) => layers.includes(layer) && !parentOf.has(id)).map(([id]) => id),
];

const regionNodes: BiologicalNode[] = muscularRegions.map(({ id, name, layers, role, sources }) =>
  node(id, name, content(role, [...sources, bodyParts], []), hasParts(id, topLevel(layers))));

export const muscularNodes: readonly BiologicalNode[] = [
  node(MUSCULAR_SYSTEM_ID, "Sistema muscular", content(
    "Os músculos esqueléticos movem o esqueleto ao tracionar os ossos, mantêm a postura contra a gravidade e estabilizam as articulações. Explore os músculos disponíveis por região.",
    [skeletalMuscle, levers, headNeckBack, trunk, upperLimb, lowerLimb, bodyParts],
    [
      `O atlas reúne ${atlasMuscles.length} estruturas musculares de um homem adulto, no mesmo modelo de corpo inteiro do atlas esquelético.`,
      "Faltam, entre outros, o masseter, o temporal, os músculos da expressão facial (exceto o platisma), o reto do abdome, o oblíquo interno, o transverso do abdome, o quadrado do lombo e o latíssimo do dorso, ausentes da distribuição.",
      "A distribuição BodyParts3D avisa que os dados podem conter erros e lacunas.",
    ],
  ), [...hasParts(MUSCULAR_SYSTEM_ID, muscularRegions.map(({ id }) => id)), { source: MUSCULAR_SYSTEM_ID, target: SKELETAL_SYSTEM_ID, type: "associated_with" }], "system"),
  ...regionNodes,
  ...parentNodes,
  ...structureNodes,
];
