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

// Bloco 05: estruturas subcelulares, conferidas na API do OLS4 (GO release
// 2026-07-26). As definições oficiais do GO (CC BY 4.0) também sustentam
// parte do conteúdo educacional dos nós correspondentes.
export const goPlasmaMembrane = olsTerm("go", "GO", GENE_ONTOLOGY, "0005886", "plasma membrane");
export const goMitochondrion = olsTerm("go", "GO", GENE_ONTOLOGY, "0005739", "mitochondrion");
export const goRoughEndoplasmicReticulum = olsTerm("go", "GO", GENE_ONTOLOGY, "0005791", "rough endoplasmic reticulum");
export const goGolgiApparatus = olsTerm("go", "GO", GENE_ONTOLOGY, "0005794", "Golgi apparatus");
export const goNucleus = olsTerm("go", "GO", GENE_ONTOLOGY, "0005634", "nucleus");
export const goNuclearEnvelope = olsTerm("go", "GO", GENE_ONTOLOGY, "0005635", "nuclear envelope");
export const goNuclearPore = olsTerm("go", "GO", GENE_ONTOLOGY, "0005643", "nuclear pore");
export const goNucleolus = olsTerm("go", "GO", GENE_ONTOLOGY, "0005730", "nucleolus");
export const goChromatin = olsTerm("go", "GO", GENE_ONTOLOGY, "0000785", "chromatin");
export const goChromosome = olsTerm("go", "GO", GENE_ONTOLOGY, "0005694", "chromosome");

// Bloco 06B: conferido na API do OLS4 (termo não obsoleto).
export const goNucleosome = olsTerm("go", "GO", GENE_ONTOLOGY, "0000786", "nucleosome");
