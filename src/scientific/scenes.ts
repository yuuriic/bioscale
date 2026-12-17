import { createAssetCatalog, type AssetCredit, type AssetDescriptor } from "@/assets/registry/asset-catalog";
import type { CameraState } from "@/experience/camera/camera-state";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";

const PDB_CREDIT: AssetCredit = {
  origin: "third-party",
  title: "Human telomeric nucleosome (PDB 6KE9, revisão 1.2)",
  creators: ["Soman A", "Liew CW", "Teo HL", "Berezhnoy N", "Korolev N", "Rhodes D", "Nordenskiöld L"],
  publisher: "Worldwide Protein Data Bank",
  source: { label: "doi:10.2210/pdb6ke9/pdb", url: "https://doi.org/10.2210/pdb6ke9/pdb" },
  license: { label: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
  modifications: [
    "Visualização derivada dos átomos de referência, em nanômetros, com uma rotação e uma translação comuns às duas malhas. A compressão preserva cada coordenada de vértice.",
  ],
  notices: ["Artigo associado: doi:10.1093/nar/gkaa289. Histonas recombinantes e DNA telomérico de laboratório."],
};

const RAT_CREDIT: AssetCredit = {
  origin: "third-party",
  title: "Alvarez-Control-Cell-1 (NeuroMorpho.Org NMO_32021)",
  creators: ["Rotterman TM", "Nardelli P", "Cope TC", "Alvarez FJ"],
  publisher: "NeuroMorpho.Org (RRID:SCR_002145)",
  source: { label: "doi:10.1523/JNEUROSCI.4768-13.2014", url: "https://doi.org/10.1523/JNEUROSCI.4768-13.2014" },
  license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  modifications: [
    "Traçado SWC convertido em tubos em milímetros, com simplificação de trechos sem ramificação a 1,5 µm e cores ilustrativas do BioScale.",
  ],
  notices: [
    "Axônio incompleto na fonte. Cite também Tecuatl C, Ljungquist B, Ascoli GA. doi:10.1096/fba.2024-00048.",
  ],
};

const HISTONES = "nucleosome-6ke9-histones";
const DNA = "nucleosome-6ke9-dna";
const RAT = "rat-spinal-motoneuron";
const molecule = (assetId: string, version: number): AssetDescriptor => ({
  assetId,
  source: `/assets/models/molecular/nucleosome/${assetId}.meshopt.v${version}.glb`,
  format: "glb",
  credit: PDB_CREDIT,
});

export const SCIENTIFIC_ASSETS = createAssetCatalog([
  molecule(HISTONES, 2),
  molecule(DNA, 1),
  {
    assetId: RAT,
    source: "/assets/models/cellular/neuron/rat-spinal-motoneuron-nmo32021.v1.glb",
    format: "glb",
    credit: RAT_CREDIT,
  },
]);

const HISTONE_LAYER = "histones";
export const MOLECULAR_CAMERA: CameraState = { position: [4.4, 6.0, 19.5], target: [0, 0.05, 0], fieldOfView: 37 };
export const COMPARATIVE_CAMERA: CameraState = {
  position: [2.45, 0.34, 0.02], target: [-0.09, -0.05, 0.02], fieldOfView: 43,
};

const capabilities = ["rotate", "zoom", "select"] as const;

export const MOLECULAR_SCENE: SceneDefinition = {
  nodeId: "nucleosome",
  camera: MOLECULAR_CAMERA,
  assets: [
    { assetId: DNA, objects: [
      { name: "dna_strand_I", nodeId: "fita-i" },
      { name: "dna_strand_J", nodeId: "fita-j" },
      { name: "dna_bases", nodeId: "bases" },
    ] },
    { assetId: HISTONES, layerId: HISTONE_LAYER, objects: [
      { name: "histone_h2a", nodeId: "histone-h2a" },
      { name: "histone_h2b", nodeId: "histone-h2b" },
      { name: "histone_h3", nodeId: "histone-h3" },
      { name: "histone_h4", nodeId: "histone-h4" },
    ] },
  ],
  layers: [{ id: HISTONE_LAYER, label: "Histonas", initiallyHidden: true }],
  capabilities,
  representation: {
    kind: "molecular-structure",
    sceneUnit: { value: 1, unit: "nm" },
    origin: "PDB 6KE9. Cristalografia de raios X, 2,22 Å. Histonas humanas, DNA telomérico de laboratório.",
    note: "A vista do DNA retém a mesma conformação que o DNA apresenta no nucleossomo.",
  },
};

export const COMPARATIVE_SCENE: SceneDefinition = {
  nodeId: "rat-motoneuron-comparison",
  camera: COMPARATIVE_CAMERA,
  assets: [{
    assetId: RAT,
    objects: [
      { name: "neuron_soma", nodeId: "neuronal-cell-body" },
      { name: "neuron_dendrites", nodeId: "dendrite" },
      { name: "neuron_axon", nodeId: "axon" },
    ],
  }],
  layers: [],
  capabilities,
  representation: {
    kind: "reconstruction",
    sceneUnit: { value: 1, unit: "mm" },
    origin: "Rattus norvegicus, NMO_32021, medula espinal lombar.",
  },
};

const COMPARATIVE_PARTS = [
  { id: "neuronal-cell-body", label: "Corpo celular", description: "Região que abriga o núcleo e integra sinais recebidos." },
  { id: "dendrite", label: "Dendritos", description: "Prolongamentos ramificados que recebem contatos de outras células." },
  { id: "axon", label: "Axônio", description: "Prolongamento que conduz sinais. O depósito contém apenas o início do trajeto." },
] as const;

const DNA_PARTS = [
  { id: "fita-i", label: "Fita I", description: "Traçado experimental da fita rica em guanina, colorida em teal." },
  { id: "fita-j", label: "Fita J", description: "Traçado experimental da fita complementar, colorida em azul." },
  { id: "bases", label: "Bases", description: "Anéis das bases nitrogenadas. A malha preserva as posições medidas e omite ligações de hidrogênio." },
] as const;

const HISTONE_PARTS = [
  { id: "histone-h2a", label: "Histona H2A", description: "O par de cadeias C e G (UniProt P04908) compõe dois dímeros H2A–H2B." },
  { id: "histone-h2b", label: "Histona H2B", description: "O par de cadeias D e H (UniProt O60814) compõe os dímeros H2A–H2B." },
  { id: "histone-h3", label: "Histona H3.1", description: "O par de cadeias A e E (UniProt P68431) participa do tetrâmero central H3–H4." },
  { id: "histone-h4", label: "Histona H4", description: "O par de cadeias B e F (UniProt P62805) participa do tetrâmero central H3–H4." },
] as const;

export function visibleParts(rat: boolean, withHistones: boolean) {
  if (rat) return COMPARATIVE_PARTS;
  return withHistones ? [...DNA_PARTS, ...HISTONE_PARTS] : DNA_PARTS;
}

export function scientificLayers(rat: boolean, withHistones: boolean): LayerControllerState {
  return { layers: rat ? [] : [{ layerId: HISTONE_LAYER, transparent: false, visible: withHistones }] };
}
