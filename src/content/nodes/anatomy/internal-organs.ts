
import type { BiologicalNode } from "@/biology/graph/biological-node";
import type { BiologicalRelation, BiologicalRelationType } from "@/biology/graph/biological-relation";
import type { ScientificReference } from "@/biology/graph/scientific-reference";
import { dbclsOrganStructures, hraOrganAssets, hraOrganSources, hraOrganStructures } from "./internal-organs-data";
import { bodyParts } from "./skeletal";

const openStax = (section: string, title: string, accessedOn = "2026-12-08"): ScientificReference => ({
  id: "openstax-ap2-" + section.split("-").slice(0, 2).join("-"),
  citation: "OpenStax. Anatomy and Physiology 2e. " + title,
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/" + section,
  accessedOn,
});
const heartRef = openStax("19-1-heart-anatomy", "19.1 Heart Anatomy.");
const vesselsRef = openStax("20-5-circulatory-pathways", "20.5 Circulatory Pathways.");
const lungRef = openStax("22-2-the-lungs", "22.2 The Lungs.");
const airwayRef = openStax("22-1-organs-and-structures-of-the-respiratory-system", "22.1 Organs and Structures of the Respiratory System.");
const liverRef = openStax("23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder", "23.6 Accessory Organs in Digestion.");
const intestineRef = openStax("23-5-the-small-and-large-intestines", "23.5 The Small and Large Intestines.");
const urineRef = openStax("25-2-gross-anatomy-of-urine-transport", "25.2 Gross Anatomy of Urine Transport.");
const kidneyRef = openStax("25-3-gross-anatomy-of-the-kidney", "25.3 Gross Anatomy of the Kidney.");
const pancreasRef = openStax("17-9-the-endocrine-pancreas", "17.9 The Endocrine Pancreas.");
const adrenalRef = openStax("17-6-the-adrenal-glands", "17.6 The Adrenal Glands.");
const lymphRef = openStax("21-1-anatomy-of-the-lymphatic-and-immune-systems", "21.1 Anatomy of the Lymphatic and Immune Systems.");
const esophagusRef = openStax("23-3-the-mouth-pharynx-and-esophagus", "23.3 The Mouth, Pharynx, and Esophagus.", "2026-12-09");
const stomachRef = openStax("23-4-the-stomach", "23.4 The Stomach.", "2026-12-09");
const pituitaryRef = openStax("17-3-the-pituitary-gland-and-hypothalamus", "17.3 The Pituitary Gland and Hypothalamus.", "2026-12-09");
const pinealRef = openStax("17-7-the-pineal-gland", "17.7 The Pineal Gland.", "2026-12-09");
const gonadalRef = openStax("17-8-gonadal-and-placental-hormones", "17.8 Gonadal and Placental Hormones.", "2026-12-09");
const maleRef = openStax("27-1-anatomy-and-physiology-of-the-testicular-reproductive-system", "27.1 Anatomy and Physiology of the Testicular Reproductive System.");
const femaleRef = openStax("27-2-anatomy-and-physiology-of-the-ovarian-reproductive-system", "27.2 Anatomy and Physiology of the Ovarian Reproductive System.");

const relation = (source: string, type: BiologicalRelationType, target: string): BiologicalRelation => ({ source, target, type });
const parts = (source: string, targets: readonly string[]) => targets.map(target => relation(source, "has_part", target));
const assetSources = new Map<string, string>(hraOrganAssets.map(([id, , sourceId]) => [id, sourceId]));
const selected = hraOrganStructures.map(([nodeId, name, assetId, kind, term, parentId]) => (
  { nodeId, name, kind, term, parentId, sourceId: assetSources.get(assetId)! }));
const dbclsIdsOf = (...assetIds: readonly string[]) => dbclsOrganStructures
  .filter(([, , , assetId]) => assetIds.includes(assetId)).map(([nodeId]) => nodeId);
const termCounts = new Map<string, number>();
for (const { term } of selected) termCounts.set(term, (termCounts.get(term) ?? 0) + 1);
const hraSources = new Map<string, readonly [string, string, string, readonly string[]]>(Object.entries(hraOrganSources));
const sourceReference = (id: string): ScientificReference => {
  const [title, version, doi, creators] = hraSources.get(id)!;
  return { id: "hra-" + id, citation: creators.join(", ") + ". " + title + " " + version + ". HRA/HuBMAP.",
    url: "https://doi.org/" + doi, doi, accessedOn: "2026-12-08" };
};

function ontology(term: string, source: ScientificReference) {
  const scheme = term.startsWith("FMA:") ? "FMA" as const : "UBERON" as const;
  return [{ scheme, id: term, source }];
}

function conceptual(
  id: string, name: string, type: BiologicalNode["type"], summary: string,
  sources: readonly ScientificReference[], targets: readonly string[] = [],
  others: readonly BiologicalRelation[] = [], identity?: readonly [term: string, sourceId: string],
): BiologicalNode {
  const mapped = selected.filter(record => record.parentId === id).map(record => record.nodeId);
  return {
    id, name, type, domain: "anatomy",
    educationalContent: { summary, sources, reviewStatus: "pending_review" },
    relations: [...parts(id, [...new Set([...targets, ...mapped])]), ...others],
    ...(identity ? { externalIds: ontology(identity[0], sourceReference(identity[1])) } : {}),
  };
}

export const internalOrganSystemIds = [
  "cardiovascular-system", "respiratory-system", "digestive-system", "urinary-system",
  "endocrine-system", "lymphatic-system", "reproductive-system",
] as const;

const systems: readonly BiologicalNode[] = [
  conceptual("cardiovascular-system", "Sistema cardiovascular", "system",
    "O coração impulsiona o sangue pelos vasos da circulação pulmonar e sistêmica. Explore o recorte cardíaco no HRA e consulte os vasos em um atlas separado.",
    [heartRef, vesselsRef], ["heart", "great-vessels", "coronary-arteries"], [relation("cardiovascular-system", "associated_with", "respiratory-system")]),
  conceptual("respiratory-system", "Sistema respiratório", "system",
    "As vias aéreas conduzem ar aos pulmões, onde ocorre a troca de gases com o sangue. A cena inclui cartilagens da laringe, traqueia, parte da árvore brônquica e lobos.",
    [airwayRef, lungRef], ["larynx", "left-lung", "right-lung"], [], ["UBERON:0001004", "lung-male"]),
  conceptual("digestive-system", "Sistema digestório", "system",
    "O tubo digestório processa alimentos e absorve nutrientes. Fígado e pâncreas participam da digestão por suas secreções. A cena HRA mostra três órgãos, e o trato e as vias biliares estão em um atlas separado.",
    [intestineRef, liverRef], ["liver", "pancreas", "small-intestine", "salivary-glands", "gastrointestinal-tract", "biliary-tract"]),
  conceptual("urinary-system", "Sistema urinário", "system",
    "Os rins produzem urina, os ureteres a conduzem à bexiga e a uretra permite sua eliminação. A cena permite abrir as camadas renais e vesicais. Vasos renais e uretra masculina estão em um atlas separado.",
    [kidneyRef, urineRef], ["left-kidney", "right-kidney", "urinary-bladder", "urethra"], [
      relation("urinary-system", "associated_with", "left-renal-artery"),
      relation("urinary-system", "associated_with", "right-renal-artery"),
    ]),
  conceptual("endocrine-system", "Sistema endócrino", "system",
    "Órgãos e tecidos endócrinos liberam hormônios que atuam em outros tecidos. Explore a anatomia do pâncreas e consulte hipófise, pineal, suprarrenais, testículos e ovários em seus referenciais próprios.",
    [pancreasRef, adrenalRef, gonadalRef], ["adrenal-glands", "cranial-endocrine-glands"], [
      relation("endocrine-system", "associated_with", "pancreas"),
      relation("endocrine-system", "associated_with", "left-testis"),
      relation("endocrine-system", "associated_with", "right-testis"),
      relation("endocrine-system", "associated_with", "left-ovary"),
      relation("endocrine-system", "associated_with", "right-ovary"),
    ]),
  conceptual("lymphatic-system", "Sistema linfático", "system",
    "A rede linfática devolve líquido intersticial à circulação. O recorte apresenta órgãos linfoides com funções distintas: o baço filtra sangue e o timo participa da maturação de linfócitos T.",
    [lymphRef], ["thymus"], [relation("lymphatic-system", "associated_with", "cardiovascular-system")]),
  conceptual("reproductive-system", "Sistema reprodutor", "system",
    "O BioScale apresenta os referenciais masculino e feminino em contextos independentes. Os recortes ilustram a anatomia macroscópica dos indivíduos de referência, sem combiná-los.",
    [maleRef, femaleRef], [], [
      relation("reproductive-system", "associated_with", "male-reproductive-system"),
      relation("reproductive-system", "associated_with", "female-reproductive-system"),
    ]),
  conceptual("male-reproductive-system", "Sistema reprodutor masculino", "system",
    "Os órgãos reprodutivos masculinos produzem, maturam e transportam gametas, além de contribuir com secreções do sêmen. O recorte HRA inclui próstata, vesículas seminais e ducto ejaculatório. Os demais órgãos estão em um atlas separado.",
    [maleRef], ["prostate", "male-genital-organs"], [], ["UBERON:0000079", "prostate-male"]),
  conceptual("female-reproductive-system", "Sistema reprodutor feminino", "system",
    "Os ovários produzem gametas e hormônios, as tubas ligam a região periovariana ao útero e o útero reúne corpo e colo. Estes órgãos usam a referência feminina HRA.",
    [femaleRef], ["uterus", "left-uterine-tube", "right-uterine-tube"]),
];

const organs: readonly BiologicalNode[] = [
  conceptual("heart", "Coração", "organ", "Órgão muscular situado no mediastino. Quatro câmaras trabalham em sequência na circulação pulmonar e sistêmica.",
    [heartRef], [], [], ["UBERON:0000948", "heart-male"]),
  conceptual("great-vessels", "Grandes vasos", "anatomical_structure",
    "Aorta, cavas, vasos pulmonares e parte dos ramos regionais. As artérias saem do coração, as veias retornam a ele, e a porta hepática conduz sangue ao fígado. A rede não está completa.",
    [vesselsRef, bodyParts], dbclsIdsOf("bp3d-arteries", "bp3d-veins", "bp3d-pulmonary-veins", "bp3d-renal-vessels",
      "bp3d-regional-arteries", "bp3d-regional-veins")),
  conceptual("coronary-arteries", "Artérias coronárias", "anatomical_structure",
    "Artérias que irrigam a parede do coração. Nascem na aorta ascendente, logo acima da válvula aórtica.",
    [heartRef, bodyParts], dbclsIdsOf("bp3d-coronary-arteries"), [relation("coronary-arteries", "associated_with", "heart")]),
  conceptual("larynx", "Laringe", "organ", "Órgão entre a faringe e a traqueia. Suas cartilagens mantêm a via aérea aberta e dão suporte às pregas vocais.",
    [airwayRef], [], [], ["UBERON:0001737", "larynx-male"]),
  conceptual("salivary-glands", "Glândulas salivares maiores", "anatomical_structure",
    "Três pares de glândulas que secretam saliva na boca: parótidas, submandibulares e sublinguais.",
    [esophagusRef], [], [], ["UBERON:0001829", "mouth-male"]),
  conceptual("gastrointestinal-tract", "Trato gastrointestinal", "anatomical_structure",
    "Segmentos do tubo digestório, do esôfago ao reto, em um atlas independente do HRA. O modelo não inclui faringe, cólon sigmoide identificado ou canal anal.",
    [stomachRef, intestineRef, bodyParts], ["esophagus", "stomach", "small-intestine", "large-intestine"]),
  conceptual("large-intestine", "Intestino grosso", "organ",
    "Porção final do trato digestório. Absorve água e eletrólitos e compacta as fezes.",
    [intestineRef, bodyParts], dbclsIdsOf("bp3d-large-intestine")),
  conceptual("biliary-tract", "Vias biliares", "anatomical_structure",
    "Vesícula e ductos que armazenam a bile e a conduzem do fígado ao duodeno.",
    [liverRef, bodyParts], dbclsIdsOf("bp3d-biliary").filter(id => id !== "pancreatic-duct")),
  conceptual("left-lung", "Pulmão esquerdo", "organ", "Pulmão esquerdo, organizado em lobos superior e inferior.",
    [lungRef], [], [], ["UBERON:0002168", "lung-male"]),
  conceptual("right-lung", "Pulmão direito", "organ", "Pulmão direito, organizado em lobos superior, médio e inferior.",
    [lungRef], [], [], ["UBERON:0002167", "lung-male"]),
  conceptual("liver", "Fígado", "organ", "Órgão situado principalmente à direita do abdome superior. Participa do metabolismo, processa nutrientes e produz bile.",
    [liverRef], [], [], ["UBERON:0002107", "liver-male"]),
  conceptual("pancreas", "Pâncreas", "organ", "Glândula atrás do estômago. Sua porção exócrina libera secreções digestivas e as ilhotas secretam hormônios. Ambos os sistemas reutilizam a mesma geometria macroscópica.",
    [liverRef, pancreasRef], ["pancreatic-duct"], [], ["UBERON:0001264", "pancreas-male"]),
  conceptual("small-intestine", "Intestino delgado", "organ", "Porção do trato digestório que inclui duodeno, jejuno e íleo. É um dos principais locais de digestão e absorção de nutrientes.",
    [intestineRef], [], [], ["UBERON:0002108", "small-intestine-male"]),
  conceptual("left-kidney", "Rim esquerdo", "organ", "Órgão retroperitoneal à esquerda. Camadas opcionais mostram o córtex, estruturas medulares e o sistema coletor macroscópico.",
    [kidneyRef], [], [], ["UBERON:0004538", "kidney-male-left"]),
  conceptual("right-kidney", "Rim direito", "organ", "Órgão retroperitoneal à direita. Neste indivíduo de referência ocupa uma posição ligeiramente mais baixa que o rim esquerdo.",
    [kidneyRef], [], [], ["UBERON:0004539", "kidney-male-right"]),
  conceptual("urinary-bladder", "Bexiga urinária", "organ", "Órgão muscular que armazena urina na pelve. O trígono se situa entre os óstios ureterais e o óstio interno da uretra.",
    [urineRef], [], [], ["UBERON:0001255", "urinary-bladder-male"]),
  conceptual("adrenal-glands", "Glândulas suprarrenais", "anatomical_structure",
    "Glândulas endócrinas pares localizadas junto aos polos superiores dos rins. Os modelos mostram as superfícies no atlas BodyParts3D.",
    [adrenalRef, bodyParts], ["left-adrenal-gland", "right-adrenal-gland"]),
  conceptual("cranial-endocrine-glands", "Hipófise e glândula pineal", "anatomical_structure",
    "Duas glândulas endócrinas ligadas ao diencéfalo, em posições e com hormônios distintos. O agrupamento reúne a vista no atlas.",
    [pituitaryRef, pinealRef, bodyParts], dbclsIdsOf("bp3d-cranial-endocrine")),
  conceptual("male-genital-organs", "Órgãos genitais masculinos", "anatomical_structure",
    "Testículos, vias espermáticas, glândulas acessórias e pênis no atlas independente BodyParts3D. O escroto não faz parte do modelo.",
    [maleRef, bodyParts], [...dbclsIdsOf("bp3d-testes", "bp3d-male-accessory", "bp3d-male-ducts"), "penis"]),
  conceptual("penis", "Pênis", "organ", "Órgão masculino externo formado por corpos eréteis, atravessado pela uretra.",
    [maleRef, bodyParts], dbclsIdsOf("bp3d-penile")),
  conceptual("thymus", "Timo", "organ", "Órgão linfoide primário no mediastino anterior, em que linfócitos T passam por etapas de maturação e seleção.",
    [lymphRef], [], [], ["UBERON:0002370", "thymus-male"]),
  conceptual("prostate", "Próstata", "organ", "Glândula pélvica abaixo da bexiga que circunda a porção proximal da uretra e contribui com secreções ao sêmen.",
    [maleRef], [], [], ["UBERON:0002367", "prostate-male"]),
  conceptual("uterus", "Útero", "organ", "Órgão muscular pélvico, com fundo, corpo e colo. O modelo permite comparar paredes e aberturas do colo.",
    [femaleRef], [], [], ["UBERON:0000995", "uterus-female"]),
  conceptual("left-uterine-tube", "Tuba uterina esquerda", "organ", "Via entre a região periovariana esquerda e o útero.",
    [femaleRef], [], [], ["UBERON:0001303", "fallopian-tube-female-left"]),
  conceptual("right-uterine-tube", "Tuba uterina direita", "organ", "Via entre a região periovariana direita e o útero.",
    [femaleRef], [], [], ["UBERON:0001302", "fallopian-tube-female-right"]),
];

const details: Readonly<Record<string, string>> = {
  "left-atrium": "Câmara que recebe sangue das veias pulmonares e o encaminha ao ventrículo esquerdo pela válvula mitral.",
  "right-atrium": "Câmara que recebe sangue das cavas e do seio coronário e o encaminha ao ventrículo direito pela válvula tricúspide.",
  "left-ventricle": "Câmara que impulsiona o sangue pela válvula aórtica para a circulação sistêmica.",
  "right-ventricle": "Câmara que impulsiona o sangue pelo tronco pulmonar para a circulação pulmonar.",
  "interventricular-septum": "Parede que separa os ventrículos esquerdo e direito.",
  "mitral-valve": "Válvula atrioventricular esquerda, entre átrio esquerdo e ventrículo esquerdo.",
  "tricuspid-valve": "Válvula atrioventricular direita, entre átrio direito e ventrículo direito.",
  "aortic-valve": "Válvula semilunar localizada na saída do ventrículo esquerdo para a aorta.",
  "pulmonary-valve": "Válvula semilunar localizada na saída do ventrículo direito para o tronco pulmonar.",
  "papillary-muscles": "Músculos ventriculares que tensionam as cordas tendíneas e ajudam a estabilizar as válvulas atrioventriculares durante a contração.",
  "thyroid-cartilage": "Maior cartilagem da laringe. Suas duas lâminas se unem à frente e formam a proeminência laríngea. Não é a glândula tireoide.",
  "cricoid-cartilage": "Cartilagem em forma de anel, entre a cartilagem tireóidea e a traqueia.",
  "epiglottic-cartilage": "Cartilagem elástica que sustenta a epiglote, acima da entrada da laringe.",
  trachea: "Via aérea condutora situada entre a laringe e os brônquios principais. A camada reúne o contorno traqueal e a cartilagem da fonte.",
  "tracheal-carina": "Crista interna na bifurcação da traqueia em brônquios principais.",
  "right-intermediate-bronchus": "Trecho do brônquio direito distal à origem do brônquio lobar superior, em direção aos lobos médio e inferior.",
  "liver-capsule": "Revestimento fibroso que delimita a superfície hepática. A camada de lobos oferece um recorte complementar.",
  "porta-hepatis": "Região da face visceral do fígado por onde passam estruturas vasculares e biliares.",
  "pancreas-body": "Porção entre o colo e a cauda, atravessando o abdome superior.",
  "pancreas-tail": "Extremidade do pâncreas em direção ao hilo do baço.",
  "pancreas-head": "Porção do pâncreas junto à curva do duodeno.",
  "pancreas-neck": "Trecho curto entre a cabeça e o corpo do pâncreas.",
  "pancreas-uncinate": "Prolongamento da cabeça do pâncreas que se dirige medialmente.",
  duodenum: "Porção inicial do intestino delgado, após o estômago. Recebe bile e secreções pancreáticas.",
  jejunum: "Porção intermediária do intestino delgado entre duodeno e íleo. Participa da absorção de nutrientes.",
  ileum: "Porção distal do intestino delgado, terminando junto ao ceco. O modelo reúne o íleo e seu trecho terminal.",
  "bladder-fundus": "O arquivo de origem agrupa duas regiões sob o rótulo de fundo da bexiga. A cena conserva a segmentação da referência.",
  "bladder-neck-muscle": "Componente muscular liso do colo vesical, região de saída da bexiga.",
  "bladder-trigone": "Área interna da base vesical delimitada pelos dois óstios ureterais e o óstio interno da uretra.",
  spleen: "Órgão linfoide no abdome superior esquerdo. Filtra o sangue e participa da resposta imune a antígenos circulantes.",
  "prostate-apex": "Extremidade inferior da próstata, próxima ao assoalho pélvico.",
  "prostate-base": "Extremidade superior da próstata, junto ao colo vesical.",
  "prostate-peripheral-zone": "Zona glandular que ocupa grande parte da região periférica posterior e lateral da próstata.",
  "prostate-transition-zone": "Zona glandular em torno da porção proximal da uretra prostática.",
  "prostate-central-zone": "Zona glandular que circunda os ductos ejaculatórios em seu trajeto pela próstata.",
  "prostate-fibromuscular-stroma": "Componente anterior da próstata formado por tecido fibroso e músculo liso.",
  "seminal-vesicles": "Glândulas posteriores à bexiga que contribuem para o fluido seminal. A fonte reúne as duas em um grupo selecionável.",
  "ejaculatory-duct": "Ducto que leva secreções das vias seminais até a uretra prostática. A cena preserva a unidade de seleção da fonte.",
  "uterine-body": "Porção principal do útero acima do colo.",
  "uterine-fundus": "Extremidade superior do útero, acima da entrada das tubas.",
  "uterine-cervix": "Porção inferior e estreita do útero, com canal entre a cavidade uterina e a vagina.",
  "posterior-uterine-wall": "Parede do útero voltada para trás no referencial anatômico.",
  "anterior-uterine-wall": "Parede do útero voltada anteriormente, em direção à bexiga.",
  "internal-cervical-os": "Abertura entre o canal cervical e a cavidade uterina.",
  "external-cervical-os": "Abertura do canal cervical em direção à vagina.",
  esophagus: "Tubo muscular que conduz o alimento da faringe ao estômago.",
  stomach: "Órgão em que o alimento se mistura ao suco gástrico e começa a digestão de proteínas.",
  cecum: "Porção inicial do intestino grosso, onde termina o íleo.",
  "vermiform-appendix": "Tubo estreito ligado ao ceco que contém tecido linfoide.",
  "ascending-colon": "Trecho do cólon que sobe pelo lado direito do abdome.",
  "transverse-colon": "Trecho do cólon que cruza o abdome da direita para a esquerda.",
  "descending-colon": "Trecho do cólon que desce pelo lado esquerdo do abdome. A malha da fonte continua até perto da linha média, sem identificar o cólon sigmoide.",
  rectum: "Porção do intestino grosso que antecede o canal anal.",
  gallbladder: "Órgão que armazena e concentra a bile produzida pelo fígado.",
  "cystic-duct": "Ducto que liga a vesícula biliar às vias biliares.",
  "common-hepatic-duct": "Ducto formado pela união dos ductos hepáticos direito e esquerdo. A malha da fonte continua abaixo do ducto cístico, sem identificar o ducto colédoco.",
  "pancreatic-duct": "Ducto que leva a secreção exócrina do pâncreas ao duodeno. Pertence ao atlas independente e não se alinha ao pâncreas do HRA.",
  "pituitary-gland": "Glândula na base do encéfalo, ligada ao hipotálamo. Seus hormônios regulam outras glândulas. A malha não separa adeno-hipófise e neuro-hipófise.",
  "pineal-gland": "Pequena glândula do diencéfalo que secreta melatonina, associada ao ciclo de claro e escuro.",
  urethra: "Ducto que conduz urina e sêmen ao exterior. A malha mostra o trajeto no indivíduo masculino da fonte.",
  "corpus-cavernosum": "Tecido erétil do pênis. A fonte reúne os corpos dos dois lados em uma única seleção.",
  "corpus-spongiosum": "Tecido erétil que envolve parte da uretra.",
  "glans-penis": "Extremidade do pênis, formada pela expansão do corpo esponjoso.",
  "right-coronary-artery": "Artéria que nasce na aorta ascendente e irriga grande parte do lado direito do coração. A seleção reúne os ramos presentes na fonte.",
  "left-coronary-trunk": "Trecho inicial da coronária esquerda, antes dos ramos interventricular anterior e circunflexo.",
  "anterior-interventricular-branch": "Ramo da coronária esquerda que acompanha o sulco interventricular anterior.",
  "circumflex-branch": "Ramo da coronária esquerda que acompanha o sulco coronário em direção à face posterior do coração.",
  "brachiocephalic-trunk": "Primeiro ramo do arco da aorta. Divide-se em carótida comum e subclávia direitas.",
  "celiac-trunk": "Ramo da aorta abdominal cujas divisões irrigam fígado, estômago, baço e parte do pâncreas.",
  "superior-mesenteric-artery": "Ramo da aorta que irriga a maior parte do intestino delgado e a porção proximal do grosso. A malha mostra o tronco.",
  "inferior-mesenteric-artery": "Ramo da aorta que irriga a porção distal do intestino grosso.",
  "azygos-vein": "Veia que drena parte da parede torácica e desemboca na cava superior.",
  "hepatic-portal-vein": "Veia que leva ao fígado o sangue do trato digestório e do baço. A malha mostra o segmento disponível.",
  aorta: "Principal artéria da circulação sistêmica. A geometria reúne os elementos disponíveis na distribuição do BodyParts3D.",
  "pulmonary-trunk": "Vaso que sai do ventrículo direito em direção às artérias pulmonares.",
  "superior-vena-cava": "Veia que retorna sangue da cabeça, membros superiores e parte do tronco ao átrio direito.",
  "inferior-vena-cava": "Veia que retorna sangue da parte inferior do corpo ao átrio direito. A seleção reúne dois elementos da fonte.",
};

const bilateralDetails: Readonly<Record<string, string>> = {
  "upper-lung-lobe": "Região superior desse pulmão. A camada seleciona em conjunto os segmentos de referência desse lobo.",
  "middle-lung-lobe": "Lobo entre as fissuras horizontal e oblíqua do pulmão direito, separado dos lobos superior e inferior.",
  "lower-lung-lobe": "Região inferior desse pulmão, incluindo segmentos basais. A malha representa limites macroscópicos.",
  "main-bronchus": "Uma das duas vias principais que partem da bifurcação da traqueia. Conduz ar ao pulmão do mesmo lado.",
  "superior-lobar-bronchus": "Ramo de condução aérea associado ao lobo superior do pulmão desse lado.",
  "middle-lobar-bronchus": "Ramo que conduz ar ao lobo médio do pulmão direito.",
  "inferior-lobar-bronchus": "Ramo de condução aérea associado ao lobo inferior do pulmão desse lado.",
  "liver-lobe": "Divisão anatômica macroscópica do fígado. O modelo agrega as subdivisões atribuídas a esse lobo na segmentação HRA.",
  "kidney-capsule": "Envoltório fibroso externo do rim. Alterne a visibilidade para consultar o córtex e as estruturas internas.",
  "kidney-hilum": "Região medial de passagem de vasos e estruturas do sistema coletor renal.",
  "renal-cortex": "Camada periférica do rim que também se estende entre as pirâmides. O recorte agrega as colunas e o córtex externo.",
  "renal-papillae": "Grupo de extremidades das pirâmides renais, voltadas para os cálices menores.",
  "renal-pyramids": "Grupo de regiões cônicas da medula renal que conduzem o conteúdo dos ductos coletores aos ápices.",
  ureter: "Ducto muscular que liga a pelve renal à bexiga. O modelo mostra seu contorno macroscópico.",
  "renal-pelvis": "Espaço coletor que recebe urina dos cálices maiores e continua no ureter. A malha representa seu volume.",
  "major-calyces": "Grupo de espaços que recebem a urina dos cálices menores e convergem na pelve renal.",
  "minor-calyces": "Grupo de espaços que recebem urina das papilas renais.",
  "ureteral-orifice": "Abertura do ureter na bexiga, em um dos ângulos do trígono.",
  "thymus-lobe": "Um dos dois lobos macroscópicos do timo. A malha delimita o lobo junto ao mediastino anterior.",
  "palatine-tonsil": "Órgão linfoide situado na parede lateral da orofaringe.",
  ovary: "Gônada pélvica que produz oócitos e hormônios. A cena mostra a superfície macroscópica no referencial feminino.",
  "uterine-tube-infundibulum": "Extremidade afunilada da tuba, voltada para o ovário.",
  "uterine-tube-fimbriae": "Projeções na extremidade da tuba que ajudam a direcionar o oócito para sua abertura.",
  "uterine-tube-isthmus": "Segmento estreito da tuba, próximo ao útero.",
  "uterine-tube-ampulla": "Região mais larga da tuba, entre o infundíbulo e o istmo.",
  "pulmonary-artery": "Ramo que leva sangue do tronco pulmonar em direção ao pulmão desse lado. A cena mostra o trecho disponível.",
  "arytenoid-cartilage": "Cartilagem par apoiada sobre a cricóidea, onde se fixam ligamentos e músculos que movem as pregas vocais.",
  "corniculate-cartilage": "Pequena cartilagem par no ápice da cartilagem aritenóidea.",
  "parotid-gland": "Maior glândula salivar, à frente e abaixo da orelha.",
  "submandibular-gland": "Glândula salivar próxima à face medial da mandíbula.",
  "sublingual-gland": "Glândula salivar no assoalho da boca, abaixo da língua.",
  "superior-pulmonary-vein": "Veia que leva ao átrio esquerdo sangue oxigenado da região superior do pulmão desse lado.",
  "inferior-pulmonary-vein": "Veia que leva ao átrio esquerdo sangue oxigenado do lobo inferior do pulmão desse lado.",
  "renal-artery": "Ramo da aorta abdominal que leva sangue ao rim desse lado. A seleção reúne o tronco e as divisões presentes na fonte.",
  "renal-vein": "Veia que leva sangue do rim desse lado à cava inferior. A seleção reúne os trechos presentes na fonte.",
  "common-carotid-artery": "Artéria que sobe pelo pescoço e origina as carótidas interna e externa.",
  "subclavian-artery": "Artéria que segue em direção ao membro superior desse lado.",
  "common-iliac-artery": "Divisão terminal da aorta abdominal, que origina as ilíacas interna e externa.",
  "brachiocephalic-vein": "Veia formada pela jugular interna e pela subclávia. As duas braquiocefálicas formam a cava superior.",
  "internal-jugular-vein": "Veia do pescoço que drena o encéfalo e parte da face.",
  testis: "Gônada que produz espermatozoides e hormônios, sobretudo testosterona. A malha mostra a superfície macroscópica.",
  epididymis: "Estrutura junto ao testículo em que os espermatozoides amadurecem e ficam armazenados.",
  "deferent-duct": "Ducto muscular que leva espermatozoides do epidídimo em direção ao ducto ejaculatório.",
  "hepatic-duct": "Ducto que recolhe a bile da porção correspondente do fígado.",
  "adrenal-gland": "Glândula endócrina junto ao polo superior do rim. Córtex e medula têm funções distintas, tratadas no conteúdo e ausentes como camadas.",
};
const lobeDetails: Readonly<Record<string, string>> = {
  "caudate-lobe": "Região posterior do fígado, próxima à veia cava inferior.",
  "quadrate-lobe": "Região da face visceral entre a fossa da vesícula biliar e a fissura do ligamento redondo.",
};

function description(id: string): string {
  const text = details[id] ?? bilateralDetails[id.replace(/^(left|right)-/, "")] ?? lobeDetails[id];
  if (!text) throw new Error("Descrição anatômica ausente em " + id);
  return text;
}

function scienceFor(sourceId: string) {
  if (sourceId === "heart-male") return heartRef;
  if (sourceId === "lung-male") return lungRef;
  if (/bronchus|trachea|larynx/.test(sourceId)) return airwayRef;
  if (sourceId === "mouth-male") return esophagusRef;
  if (/liver|pancreas/.test(sourceId)) return liverRef;
  if (sourceId === "small-intestine-male") return intestineRef;
  if (/kidney/.test(sourceId)) return kidneyRef;
  if (/bladder|ureter/.test(sourceId)) return urineRef;
  if (/spleen|thymus|tonsil/.test(sourceId)) return lymphRef;
  if (sourceId === "prostate-male") return maleRef;
  return femaleRef;
}

const classLabels: Readonly<Record<string, string>> = {
  organ: "Órgão", region: "Região anatômica", group: "Grupo de estruturas",
  airway: "Via aérea", valve: "Válvula", duct: "Ducto", volume: "Volume de um espaço anatômico",
};
const dbclsNodeIds = new Set<string>(dbclsOrganStructures.map(([nodeId]) => nodeId));
const geometryNodes = selected.map(({ nodeId, name, kind, sourceId, term }): BiologicalNode => {
  const ref = sourceReference(sourceId);
  const children = selected.filter(record => record.parentId === nodeId).map(record => record.nodeId);
  // Próstata, vesículas seminais e segmentos do intestino delgado também são consultáveis no atlas BodyParts3D.
  const shared = dbclsNodeIds.has(nodeId);
  return {
    id: nodeId, name, domain: "anatomy", type: kind === "organ" ? "organ" : "anatomical_structure",
    // O crosswalk usa termos sem lateralidade para alguns pares renais.
    // O manifesto conserva esses termos de origem, que não equivalem aos nós lateralizados.
    ...(termCounts.get(term) === 1 ? { externalIds: ontology(term, ref) } : {}),
    relations: parts(nodeId, children),
    educationalContent: {
      summary: description(nodeId),
      characteristics: [classLabels[kind] + " · representação macroscópica de referência HRA"
        + (shared ? ", com outra malha no atlas independente BodyParts3D." : ".")],
      sources: [scienceFor(sourceId), ref, ...(shared ? [bodyParts] : [])], reviewStatus: "pending_review",
    },
  };
});
const dbclsScience: Readonly<Record<string, ScientificReference>> = {
  "bp3d-adrenal": adrenalRef, "bp3d-coronary-arteries": heartRef, "bp3d-upper-digestive": stomachRef,
  "bp3d-large-intestine": intestineRef, "bp3d-biliary": liverRef, "bp3d-testes": maleRef, "bp3d-male-ducts": maleRef,
  "bp3d-penile": maleRef,
};
const dbclsScienceByNode: Readonly<Record<string, ScientificReference>> = {
  esophagus: esophagusRef, "pituitary-gland": pituitaryRef, "pineal-gland": pinealRef,
};
const publishedIds = new Set<string>([...organs, ...geometryNodes].map(({ id }) => id));
const dbclsNodes = dbclsOrganStructures.filter(([nodeId]) => !publishedIds.has(nodeId))
  .map(([nodeId, name, objectName, assetId, scientificName, kind]): BiologicalNode => ({
    id: nodeId, name, scientificName, domain: "anatomy", type: kind === "organ" ? "organ" : "anatomical_structure",
    relations: [], externalIds: ontology(objectName.replace("_", ":"), bodyParts),
    educationalContent: {
      summary: description(nodeId), sources: [dbclsScienceByNode[nodeId] ?? dbclsScience[assetId] ?? vesselsRef, bodyParts],
      characteristics: ["Recorte macroscópico BodyParts3D no referencial nativo do atlas."], reviewStatus: "pending_review",
    },
  }));

export const internalOrganNodes: readonly BiologicalNode[] = [...systems, ...organs, ...geometryNodes, ...dbclsNodes];
