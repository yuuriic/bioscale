import type { BiologicalNode, BiologicalNodeType } from "./biological-node";

/**
 * Níveis de organização biológica, do todo à parte. São os sete níveis da
 * navegação entre escalas (Organismo a Molécula). O nível não é o tipo da
 * entidade: o tipo diz o que ela é (uma estrutura celular, um complexo
 * molecular); o nível diz em que faixa da organização ela é estudada.
 */
export const ORGANIZATION_LEVELS = ["organism", "system", "organ", "tissue", "cell", "organelle", "molecule"] as const;

export type OrganizationLevel = (typeof ORGANIZATION_LEVELS)[number];

/**
 * Nível de cada tipo, quando o tipo basta para dizê-lo. `cellular_structure`
 * não basta: reúne partes da célula (corpo celular, axônio, membrana),
 * organelas e partes delas (retículo, envoltório nuclear) e material do núcleo
 * (cromatina). Cada nó desse tipo declara o próprio nível.
 *
 * O cromossomo fica no nível molecular: é uma molécula de DNA com as suas
 * proteínas. O Gene Ontology o classifica como organela sem membrana
 * (GO:0043232), mas o BioScale reserva "Organela" para os compartimentos da
 * célula, como nos livros-texto de que parte.
 */
const LEVEL_OF_TYPE: Readonly<Record<BiologicalNodeType, OrganizationLevel | undefined>> = {
  body: "organism",
  system: "system",
  organ: "organ",
  anatomical_structure: "organ",
  tissue: "tissue",
  tissue_structure: "tissue",
  cell: "cell",
  cellular_structure: undefined,
  organelle: "organelle",
  chromosome: "molecule",
  dna: "molecule",
  protein: "molecule",
  molecule: "molecule",
  molecular_complex: "molecule",
  molecular_structure: "molecule",
};

/** O tipo dispensa declarar o nível? */
export function typeHasOrganizationLevel(type: BiologicalNodeType): boolean {
  return LEVEL_OF_TYPE[type] !== undefined;
}

/** Nível declarado no nó ou, na falta dele, o do tipo. */
export function organizationLevelOf(node: Pick<BiologicalNode, "type" | "organizationLevel">): OrganizationLevel | undefined {
  return node.organizationLevel ?? LEVEL_OF_TYPE[node.type];
}
