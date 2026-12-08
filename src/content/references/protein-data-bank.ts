import type { ScientificReference } from "@/biology/graph/scientific-reference";

/**
 * Entradas do arquivo do Protein Data Bank (wwPDB) usadas como fonte de dados
 * e de fatos medidos nas estruturas (cadeias, comprimentos, dimensões). Os
 * arquivos do arquivo PDB estão sob CC0 1.0; o DOI identifica a entrada, e a
 * citação registra os autores do depósito como constam nela.
 */
export const pdbEntry1kx5: ScientificReference = {
  id: "pdb-1kx5",
  citation:
    "Davey CA, Sargent DF, Luger K, Maeder AW, Richmond TJ. X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 Å Resolution. Protein Data Bank, entrada 1KX5 (revisão 1.3, 2023).",
  url: "https://www.rcsb.org/structure/1KX5",
  doi: "10.2210/pdb1kx5/pdb",
  accessedOn: "2026-12-08",
};

export const pdbEntry355d: ScientificReference = {
  id: "pdb-355d",
  citation:
    "Hu LD, Shui X, McFail-Isom L, Williams GG. The B-DNA dodecamer at high resolution. Protein Data Bank, entrada 355D (revisão 1.3, 2023).",
  url: "https://www.rcsb.org/structure/355D",
  doi: "10.2210/pdb355d/pdb",
  accessedOn: "2026-12-08",
};
