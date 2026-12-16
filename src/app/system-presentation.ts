import { ANATOMY_NODE_ID } from "@/content/nodes/anatomy/anatomy";
import type { SystemAvailability, UnavailableSystemView } from "@/components/experience/exploration-views";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";

/**
 * Como a interface apresenta cada sistema: a cor que o identifica no painel e
 * o quanto dele a cena traz. Não é dado científico novo: resume, em uma frase,
 * o inventário de docs/anatomy/SYSTEMS-INVENTORY.md.
 */
export interface SystemPresentation {
  readonly color: string;
  readonly availability: SystemAvailability;
}

/** Próximas às dos modelos. O nome ao lado sempre identifica o sistema: a cor só ajuda a achá-lo. */
const COLORS = {
  skin: "#c9a084",
  nervous: "#c99a2e",
  skeletal: "#a8977a",
  muscular: "#a5483f",
  cardiovascular: "#b3263a",
  respiratory: "#c97f8c",
  digestive: "#b0683a",
  endocrine: "#8a6bb0",
  urinary: "#a0522d",
  lymphatic: "#5f8f4e",
  reproductive: "#b05f8f",
} as const;

const partial = (color: keyof typeof COLORS, note: string): SystemPresentation => ({
  color: COLORS[color],
  availability: { kind: "partial", note },
});

/** Por identificador do grupo de camadas. Nenhum sistema está completo hoje; o padrão é dizê-lo. */
const SYSTEMS: Readonly<Record<string, SystemPresentation>> = {
  "body-surface-system": partial("skin", "Só a superfície externa da pele, sem as suas camadas."),
  "body-nervous-system": partial("nervous", "Só a medula espinal. Encéfalo e nervos estão em outras cenas, de outro modelo anatômico."),
  "body-skeletal-system": partial("skeletal", "Só pelve, fêmures, patelas, tíbias, fíbulas e 22 discos, o que o HRA masculino publica. O esqueleto de 198 ossos está em outra cena, de outro modelo anatômico."),
  "internal-heart": partial("cardiovascular", "Câmaras e válvulas do coração. Os grandes vasos estão em outra cena, de outro modelo anatômico."),
  "internal-airways": partial("respiratory", "Laringe, traqueia, brônquios principais e pulmões. Falta a via aérea superior."),
  "internal-digestion": partial("digestive", "Glândulas salivares, fígado, pâncreas e intestino delgado. Faltam esôfago, estômago e intestino grosso, que estão em outra cena."),
  "internal-endocrine": partial("endocrine", "Só o pâncreas. Suprarrenais, hipófise e pineal estão em outras cenas."),
  "internal-urinary": partial("urinary", "Rins, ureteres e bexiga. Falta a uretra."),
  "internal-lymphatic": partial("lymphatic", "Tonsilas palatinas, timo e baço. Faltam vasos linfáticos e linfonodos."),
  "internal-reproductive": partial("reproductive", "Próstata e vias seminais. Testículos e pênis estão em outra cena."),
  "group-skeletal": partial("skeletal", "198 ossos. Faltam cóccix, hioide e ossículos da audição."),
  "group-muscular": partial("muscular", "326 músculos em 396 estruturas. Faltam, entre outros, o reto do abdome e o latíssimo do dorso."),
  "spinal-segmentation": partial("nervous", "A medula, por região. Faltam o encéfalo e as raízes nervosas."),
  "head-bones": partial("skeletal", "22 ossos do crânio e da face. Faltam os ossículos da audição."),
  "head-muscles": partial("muscular", "Músculos da órbita, da língua, do palato, da faringe e da laringe."),
  "head-central": partial("nervous", "Encéfalo. Falta a medula, que não existe neste modelo."),
  "head-peripheral": partial("nervous", "Só nervos e gânglios da órbita."),
  "female-reproductive": partial("reproductive", "Útero, tubas e ovários. Faltam vagina e órgãos externos."),
  "female-endocrine": partial("endocrine", "Só os ovários."),
  // Candidato de corpo (body-candidate.ts).
  "candidate-skeletal": partial("skeletal", "198 ossos, hioide, dentes, 23 discos e cartilagens costais. Faltam cóccix e ossículos da audição."),
  "candidate-muscular": partial("muscular", "326 músculos em 396 estruturas. Faltam, entre outros, o reto do abdome e o latíssimo do dorso."),
  "candidate-cns": partial("nervous", "Encéfalo. Este modelo não publica a medula."),
  "candidate-pns": partial("nervous", "Só nervos e gânglios da órbita."),
  "candidate-cardiovascular": partial("cardiovascular", "Coração, coronárias, aorta, cavas e ramos. Não é a rede completa."),
  "candidate-respiratory": partial("respiratory", "Laringe, traqueia e árvore brônquica. Este modelo não publica os pulmões."),
  "candidate-digestive": partial("digestive", "Glândulas submandibulares e sublinguais, fígado, pâncreas, esôfago, estômago, intestinos e vias biliares. Faltam as parótidas."),
  "candidate-endocrine": partial("endocrine", "Pâncreas, hipófise, pineal, suprarrenais e testículos. Faltam tireoide e paratireoides."),
  "candidate-urinary": partial("urinary", "Rins, ureteres, bexiga, vasos renais e uretra."),
  "candidate-lymphatic": partial("lymphatic", "Baço e timo. Faltam vasos linfáticos, linfonodos e tonsilas."),
  "candidate-reproductive": partial("reproductive", "Testículos, vias espermáticas, glândulas acessórias e pênis."),
  "global-skeletal": partial("skeletal", "198 ossos. Faltam cóccix, hioide e ossículos da audição."),
  "global-muscular": partial("muscular", "326 músculos em 396 estruturas. Faltam, entre outros, o reto do abdome e o latíssimo do dorso."),
  "global-cns": partial("nervous", "Encéfalo. A medula deste modelo não foi publicada."),
  "global-pns": partial("nervous", "Só nervos e gânglios da órbita."),
  "global-vascular": partial("cardiovascular", "Aorta, cavas, coronárias e ramos. Falta o coração, que está em outra cena."),
  "global-pulmonary": partial("cardiovascular", "Só as veias pulmonares."),
  "global-digestive": partial("digestive", "Esôfago, estômago, intestinos e vias biliares. Falta o fígado."),
  "global-endocrine": partial("endocrine", "Hipófise, pineal, suprarrenais e testículos. Faltam tireoide e paratireoides."),
  "global-urinary": partial("urinary", "Vasos renais e uretra. Faltam rins, ureteres e bexiga."),
  "global-reproductive": partial("reproductive", "Testículos, vias espermáticas, glândulas acessórias e pênis."),
};

export function systemPresentation(groupId: string): SystemPresentation | undefined {
  return SYSTEMS[groupId];
}

/**
 * Cenas onde está o que falta a um grupo nesta cena: o resto do sistema, de
 * outro modelo anatômico ou de outro recorte. Elas não se sobrepõem a esta;
 * são abertas à parte, com o aviso do modelo (Bloco 09.2).
 */
const ELSEWHERE: Readonly<Record<string, readonly string[]>> = {
  "body-nervous-system": ["brain", "peripheral-nervous-system"],
  "body-skeletal-system": ["skeletal-system"],
  "internal-heart": ["great-vessels"],
  "internal-digestion": ["gastrointestinal-tract"],
  "internal-endocrine": ["adrenal-glands", "cranial-endocrine-glands"],
  "internal-reproductive": ["male-genital-organs"],
  "spinal-segmentation": ["brain"],
  "head-central": ["spinal-cord"],
  "global-cns": ["spinal-cord"],
  "global-vascular": ["cardiovascular-system"],
  "global-digestive": ["digestive-system"],
  "global-urinary": ["urinary-system"],
  "candidate-cns": ["spinal-cord"],
  "candidate-respiratory": ["respiratory-system"],
  "candidate-lymphatic": ["lymphatic-system"],
};

export function elsewhereOf(groupId: string): readonly string[] {
  return ELSEWHERE[groupId] ?? [];
}

/**
 * Cenas da mesma parte do corpo que uma região, em outro modelo: o que a aba
 * Cenas oferece primeiro quando a região está em foco (Bloco 09.2). A cabeça
 * do corpo HRA e do atlas não traz o encéfalo; a cena da cabeça traz.
 */
const REGION_SCENES: Readonly<Record<string, readonly string[]>> = {
  "internal-head": ["head-neuroanatomy"],
  "global-head": ["head-neuroanatomy"],
  "group-head-neck": ["head-neuroanatomy"],
};

export function regionScenesOf(groupId: string): readonly string[] {
  return REGION_SCENES[groupId] ?? [];
}

/**
 * Nas cenas do corpo inteiro, os sistemas que o modelo delas não traz, e as
 * cenas que os mostram. Não são indisponíveis: estão em outra cena.
 */
const UNAVAILABLE: Readonly<Record<string, readonly (Omit<UnavailableSystemView, "elsewhere"> & { readonly scenes: readonly string[] })[]>> = {
  human: [
    { id: "muscular", label: "Muscular", note: "Este modelo não publica músculos. O atlas muscular está em outra cena, de outro modelo anatômico.", scenes: ["muscular-system", "musculoskeletal-system"] },
  ],
  [ANATOMY_NODE_ID]: [
    { id: "respiratory", label: "Respiratório", note: "Este modelo não publica os pulmões. O sistema respiratório está em outra cena, de outro modelo anatômico.", scenes: ["respiratory-system"] },
    { id: "lymphatic", label: "Linfático", note: "Os órgãos linfáticos estão em outra cena, de outro modelo anatômico.", scenes: ["lymphatic-system"] },
  ],
};

/** Um sistema só falta se a cena não tem um grupo com o seu nome. */
export function unavailableSystems(
  { nodeId, layerGroups = [] }: SceneDefinition,
  label: (sceneId: string) => { readonly nodeId: string; readonly label: string } | undefined = () => undefined,
): readonly UnavailableSystemView[] {
  return (UNAVAILABLE[nodeId] ?? [])
    .filter(({ label: name }) => !layerGroups.some((group) => group.kind === "system" && group.label === name))
    .map(({ scenes, ...system }) => ({ ...system, elsewhere: scenes.flatMap((id) => label(id) ?? []) }));
}
