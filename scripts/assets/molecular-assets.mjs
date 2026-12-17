// Manifesto das estruturas moleculares experimentais usadas pelo BioScale
// (docs/ASSETS.md). Usado por `prepare-molecular-structure.mjs`.
//
// A fonte é o arquivo VERSIONADO do arquivo do wwPDB (o conteúdo de uma versão
// não muda); o SHA-256 vale para o mmCIF descomprimido, idêntico ao servido
// por files.rcsb.org na data da consulta (2026-12-08). Os arquivos de origem
// não são versionados no repositório: o pipeline recebe o caminho local.

import { TELOMERIC_NUCLEOSOME } from "./6ke9.mjs";

const PDB_LICENSE =
  "PDB archive data are available under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/); " +
  "the wwPDB encourages attribution to the original authors.";

export const MOLECULAR_STRUCTURES = {
  "6ke9": TELOMERIC_NUCLEOSOME,
  "1kx5": {
    pdbId: "1KX5",
    title: "X-ray structure of the nucleosome core particle, NCP147, at 1.9 Å resolution",
    sourceUrl:
      "https://files-versioned.wwpdb.org/pdb_versioned/data/entries/kx/pdb_00001kx5/pdb_00001kx5_xyz_v1-3.cif.gz",
    sourceFile: "pdb_00001kx5_xyz_v1-3.cif.gz",
    sourceGzipSha256: "a8fa3d8942f94ec03b11b089d0a3e55d8cf02dbf1134b6773444ac86f1c306f8",
    /** mmCIF descomprimido (versão 1.3 do modelo, 2023-08-16). */
    sourceSha256: "a55dc600553caf7b7b14f217768fed1566c5101ab0543dc86895224238b284a0",
    revision: "1.3",
    /** Registros ATOM esperados por cadeia (auth_asym_id): resíduos e átomos. */
    expectedChains: {
      A: { residues: 135, atoms: 1074 },
      B: { residues: 102, atoms: 792 },
      C: { residues: 128, atoms: 978 },
      D: { residues: 122, atoms: 949 },
      E: { residues: 135, atoms: 1074 },
      F: { residues: 102, atoms: 792 },
      G: { residues: 128, atoms: 978 },
      H: { residues: 122, atoms: 949 },
      I: { residues: 147, atoms: 3011 },
      J: { residues: 147, atoms: 3010 },
    },
    expectedHetatm: 3148,
    /** Cadeias de cada histona, conforme as entidades do PDB (H3: P84233; H4: P62799; H2A.1: P06897; H2B.2: P02281). */
    histones: {
      histone_h3: { chains: ["A", "E"], label: "histone H3" },
      histone_h4: { chains: ["B", "F"], label: "histone H4" },
      histone_h2a: { chains: ["C", "G"], label: "histone H2A.1" },
      histone_h2b: { chains: ["D", "H"], label: "histone H2B.2" },
    },
    /**
     * Fitas do DNA de 147 pb; o par central (díade) é I:0–J:0 e I:n pareia com
     * J:−n. Os 147 pares são complementares; um deles (T53–A−53) está fora da
     * geometria de Watson–Crick nesta estrutura (N1–N3 de 4,20 Å).
     */
    dna: { strands: ["I", "J"], dyad: 0, disruptedPairs: ["I:53–J:-53"] },
    outputs: {
      "nucleosome-1kx5-histones": {
        file: "public/assets/models/molecular/nucleosome/nucleosome-1kx5-histones.v1.glb",
        sha256: "88145f28e16bf2e5dcaca369e938ebda4ae1cae91d31ed82791d86d41cedfad1",
      },
      "nucleosome-1kx5-dna": {
        file: "public/assets/models/molecular/nucleosome/nucleosome-1kx5-dna.v1.glb",
        sha256: "9156a2fd7f6721042be8ada2a047fd20a887fd0535989ba20dfd0f1a519a9525",
      },
    },
    copyright:
      "Derived from PDB 1KX5 (Davey CA, Sargent DF, Luger K, Maeder AW, Richmond TJ. J Mol Biol 2002;319:1097-1113, " +
      "doi:10.1016/S0022-2836(02)00386-8; data doi:10.2210/pdb1kx5/pdb). " +
      PDB_LICENSE +
      " Visual representation by BioScale: coordinates converted from angstroms to nanometers and rigidly moved " +
      "(centered on the histone octamer, superhelix axis along +Z, dyad along +Y); histones drawn as tubes through " +
      "the C-alpha atoms, thicker in annotated alpha helices; DNA drawn as tubes through the C4' atoms, " +
      "sugar-to-base bonds and base-ring slabs. Water and ions omitted.",
  },
  "355d": {
    pdbId: "355D",
    title: "The B-DNA dodecamer at high resolution",
    sourceUrl:
      "https://files-versioned.wwpdb.org/pdb_versioned/data/entries/55/pdb_0000355d/pdb_0000355d_xyz_v1-3.cif.gz",
    sourceFile: "pdb_0000355d_xyz_v1-3.cif.gz",
    sourceGzipSha256: "d192ed716e8d29fcc382e4d4d9a6586a7137840ff10df0de33c891aff344aa8c",
    /** mmCIF descomprimido (versão 1.3 do modelo, 2023-08-02). */
    sourceSha256: "3ece94f6336cca257dad896539980b1582425dc0f8d05c65fef7c678fe12696d",
    revision: "1.3",
    expectedChains: {
      A: { residues: 12, atoms: 243 },
      B: { residues: 12, atoms: 243 },
    },
    expectedHetatm: 174,
    /** d(CGCGAATTCGCG)₂: A:i pareia com B:(25 − i). */
    dna: { strands: ["A", "B"], pairOffset: 25, disruptedPairs: [] },
    outputs: {
      "dna-355d-strand-a": {
        file: "public/assets/models/molecular/dna/dna-355d-strand-a.v1.glb",
        sha256: "d5e64e1050b4622f3eda6501c54088644c3a3d87df017877d8c38ff425574ee4",
      },
      "dna-355d-strand-b": {
        file: "public/assets/models/molecular/dna/dna-355d-strand-b.v1.glb",
        sha256: "e4159cdc5ec9af697589728916f12532b24ee09198c01bfd69998e2e0de717b0",
      },
    },
    copyright:
      "Derived from PDB 355D (Shui X, McFail-Isom L, Hu GG, Williams LD. Biochemistry 1998;37:8341-8355, " +
      "doi:10.1021/bi973073c; data doi:10.2210/pdb355d/pdb). " +
      PDB_LICENSE +
      " Visual representation by BioScale: coordinates converted from angstroms to nanometers and rigidly moved " +
      "(centered, helix axis along +Y with the 5' end of chain A at the top); covalent bonds of the sugar-phosphate " +
      "backbone drawn as sticks, deoxyribose and base rings as slabs, phosphorus atoms as spheres. Water, sodium, " +
      "magnesium and spermine omitted; hydrogen bonds are not drawn.",
  },
};
