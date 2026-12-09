import type { ScientificReference } from "@/biology/graph/scientific-reference";

/**
 * Termos da UBERON (Uberon multi-species anatomy ontology) consultados no
 * Ontology Lookup Service do EMBL-EBI. Cada referência registra o termo
 * verificado: identificador, rótulo oficial e data de acesso.
 */
function uberonTerm(number: string, label: string): ScientificReference {
  const iri = `http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FUBERON_${number}`;
  return {
    id: `uberon-${number}`,
    citation: `Uberon multi-species anatomy ontology. ${label} (UBERON:${number}). EMBL-EBI Ontology Lookup Service (OLS4).`,
    url: `https://www.ebi.ac.uk/ols4/ontologies/uberon/classes/${iri}`,
    accessedOn: "2026-12-07",
  };
}

export const uberonNervousSystem = uberonTerm("0001016", "nervous system");
export const uberonCentralNervousSystem = uberonTerm("0001017", "central nervous system");
export const uberonBrain = uberonTerm("0000955", "brain");
export const uberonSpinalCord = uberonTerm("0002240", "spinal cord");
/** Consultado em 2026-12-08 (Bloco 03). */
export const uberonNeuralTissue: ScientificReference = { ...uberonTerm("0003714", "neural tissue"), accessedOn: "2026-12-08" };
/** Consultado em 2026-12-09 (Bloco 07B.3): "Anatomical system that consists of the muscular and skeletal systems." */
export const uberonMusculoskeletalSystem: ScientificReference = { ...uberonTerm("0002204", "musculoskeletal system"), accessedOn: "2026-12-09" };
