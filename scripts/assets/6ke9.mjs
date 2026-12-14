/** wwPDB coordinates for the reconstituted human telomeric nucleosome. */
export const TELOMERIC_NUCLEOSOME = {
  pdbId: "6KE9",
  title: "Crystal structure of the human telomeric nucleosome",
  revision: "1.2",
  sourceFile: "pdb_00006ke9_xyz_v1-2.cif.gz",
  sourceUrl: "https://files-versioned.wwpdb.org/pdb_versioned/data/entries/ke/pdb_00006ke9/pdb_00006ke9_xyz_v1-2.cif.gz",
  sourceGzipSha256: "0935c983d404d2d0247426c32fba3140d9bdb75e0a8c8d28675484d0a0961e6d",
  sourceSha256: "14405e431b16416a6e390aea0d0da94dc79e10e2e64c658930bae7367db1ce9d",
  expectedChains: {
    A: { residues: 95, atoms: 784 },
    B: { residues: 87, atoms: 703 },
    C: { residues: 103, atoms: 796 },
    D: { residues: 95, atoms: 745 },
    E: { residues: 96, atoms: 790 },
    F: { residues: 78, atoms: 619 },
    G: { residues: 105, atoms: 810 },
    H: { residues: 94, atoms: 735 },
    I: { residues: 145, atoms: 3061 },
    J: { residues: 145, atoms: 2878 },
  },
  expectedHetatm: 10,
  expectedPeptideLinks: 745,
  histones: {
    histone_h3: { chains: ["A", "E"], label: "histone H3.1", uniprot: "P68431" },
    histone_h4: { chains: ["B", "F"], label: "histone H4", uniprot: "P62805" },
    histone_h2a: { chains: ["C", "G"], label: "histone H2A type 1-B/E", uniprot: "P04908" },
    histone_h2b: { chains: ["D", "H"], label: "histone H2B type 1-K", uniprot: "O60814" },
  },
  dna: {
    strands: ["I", "J"],
    dyad: 0,
    expectedSequences: {
      I: "ATC" + "TTAGGG".repeat(23) + "TGAT",
      J: "ATCA" + "CCCTAA".repeat(23) + "GAT",
    },
    disruptedPairs: [
      -72, -68, -65, -64, -62, -61, -59, -57, -53, -40, -38, -34, -31, -30, -29, -26,
      -19, -16, -12, -5, -2, -1, 1, 7, 10, 12, 13, 14, 15, 16, 21, 24, 33, 54,
      55, 59, 60, 62, 68, 72,
    ].map((position) => `I:${position}–J:${-position}`),
    colors: [[0.12, 0.55, 0.61], [0.18, 0.29, 0.52], [0.59, 0.38, 0.22]],
  },
  outputs: {
    "nucleosome-6ke9-histones": {
      file: "public/assets/models/molecular/nucleosome/nucleosome-6ke9-histones.v2.glb",
      sha256: "e69bb58e9584a0d08876644a0315c9ffe924b31fc5fd305a63002b3fff509bea",
    },
    "nucleosome-6ke9-dna": {
      file: "public/assets/models/molecular/nucleosome/nucleosome-6ke9-dna.v1.glb",
      sha256: "b1e91cc5bb003dbf9fafe2233009399de3a973ffe3a7b2f276d7d893ec312dc3",
    },
  },
  copyright:
    "Derived from PDB 6KE9 (Soman A et al., Nucleic Acids Res. 2020;48:5383–5396; " +
    "doi:10.1093/nar/gkaa289; data doi:10.2210/pdb6ke9/pdb). PDB archive data: CC0 1.0. " +
    "BioScale rendering: angstroms to nanometers, rigid frame shared by both GLBs; " +
    "histone C-alpha traces, DNA C4' traces and base rings. Design colors are illustrative.",
};
