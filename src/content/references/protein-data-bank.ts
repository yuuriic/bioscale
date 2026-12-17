import type { ScientificReference } from "@/biology/graph/scientific-reference";

/**
 * Entradas do arquivo do Protein Data Bank (wwPDB) usadas como fonte de dados
 * e de fatos medidos nas estruturas (cadeias, comprimentos, dimensões). Os
 * arquivos do arquivo PDB estão sob CC0 1.0; o DOI identifica a entrada, e a
 * citação registra os autores do depósito como constam nela.
 */
export const pdbEntry6ke9: ScientificReference = {
  id: "pdb-6ke9",
  citation:
    "Soman A, Liew CW, Teo HL, Berezhnoy N, Korolev N, Rhodes D, Nordenskiöld L. Crystal structure of the human telomeric nucleosome. Protein Data Bank, entrada 6KE9 (revisão 1.2).",
  url: "https://www.rcsb.org/structure/6KE9",
  doi: "10.2210/pdb6ke9/pdb",
  accessedOn: "2026-12-14",
};

export const somanTelomericNucleosome2020: ScientificReference = {
  id: "soman-2020-telomeric-nucleosome",
  citation:
    "Soman A, Liew CW, Teo HL, Berezhnoy NV, Olieric V, Korolev N, Rhodes D, Nordenskiöld L. The human telomeric nucleosome displays distinct structural and dynamic properties. Nucleic Acids Res. 2020, 48, 5383–5396.",
  url: "https://doi.org/10.1093/nar/gkaa289",
  doi: "10.1093/nar/gkaa289",
  accessedOn: "2026-12-14",
};
