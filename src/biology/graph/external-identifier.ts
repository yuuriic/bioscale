import type { ScientificReference } from "./scientific-reference";

/**
 * Ontologias externas reconhecidas: UBERON (anatomia, usada pelo Human
 * Reference Atlas), FMA (Foundational Model of Anatomy), CL (Cell Ontology, tipos celulares) e GO (Gene Ontology,
 * componente celular, para partes de células).
 */
export const EXTERNAL_IDENTIFIER_SCHEMES = ["UBERON", "CL", "GO", "FMA"] as const;

export type ExternalIdentifierScheme = (typeof EXTERNAL_IDENTIFIER_SCHEMES)[number];

const ID_PATTERNS: Readonly<Record<ExternalIdentifierScheme, RegExp>> = {
  UBERON: /^UBERON:\d{7}$/,
  CL: /^CL:\d{7}$/,
  GO: /^GO:\d{7}$/,
  FMA: /^FMA:[1-9]\d*$/,
};

/**
 * Correspondência de um BiologicalNode com um termo de ontologia externa
 * (ARCHITECTURE.md §7). O BioScale não depende da ontologia: o termo é um
 * identificador científico adicional, nunca a identidade do nó, de um asset
 * ou de um objeto renderizado. `source` registra onde a correspondência foi
 * verificada.
 */
export interface ExternalIdentifier {
  readonly scheme: ExternalIdentifierScheme;
  /** CURIE do termo, ex.: `UBERON:0002240`. */
  readonly id: string;
  readonly source: ScientificReference;
}

/** `true` quando o esquema é conhecido e o id segue o formato do esquema. */
export function isValidExternalIdentifier({ scheme, id }: ExternalIdentifier): boolean {
  const pattern = (ID_PATTERNS as Readonly<Record<string, RegExp | undefined>>)[scheme];
  return pattern !== undefined && pattern.test(id);
}
