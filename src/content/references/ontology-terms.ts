import type { ScientificReference } from "@/biology/graph/scientific-reference";

/**
 * Termos da Cell Ontology (CL) e da Gene Ontology (GO, componente celular)
 * consultados no Ontology Lookup Service do EMBL-EBI. Cada referência
 * registra o termo verificado: identificador, rótulo oficial e data de acesso.
 */
function olsTerm(ontology: "cl" | "go", prefix: "CL" | "GO", name: string, number: string, label: string): ScientificReference {
  const iri = `http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252F${prefix}_${number}`;
  return {
    id: `${ontology}-${number}`,
    citation: `${name}. ${label} (${prefix}:${number}). EMBL-EBI Ontology Lookup Service (OLS4).`,
    url: `https://www.ebi.ac.uk/ols4/ontologies/${ontology}/classes/${iri}`,
    accessedOn: "2026-12-08",
  };
}

const CELL_ONTOLOGY = "Cell Ontology";
const GENE_ONTOLOGY = "Gene Ontology";

export const clNeuron = olsTerm("cl", "CL", CELL_ONTOLOGY, "0000540", "neuron");
export const clGlialCell = olsTerm("cl", "CL", CELL_ONTOLOGY, "0000125", "glial cell");
export const goNeuronalCellBody = olsTerm("go", "GO", GENE_ONTOLOGY, "0043025", "neuronal cell body");
export const goDendrite = olsTerm("go", "GO", GENE_ONTOLOGY, "0030425", "dendrite");
export const goAxon = olsTerm("go", "GO", GENE_ONTOLOGY, "0030424", "axon");
