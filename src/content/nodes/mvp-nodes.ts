import type { BiologicalNode } from "@/biology/graph/biological-node";
import { anatomicalOrganization } from "./anatomy/anatomy";
import { brain } from "./anatomy/brain";
import { centralNervousSystem } from "./anatomy/central-nervous-system";
import { head } from "./anatomy/head";
import { internalOrganNodes } from "./anatomy/internal-organs";
import { human } from "./anatomy/human";
import { nervousSystem } from "./anatomy/nervous-system";
import { neuralAnatomyNodes } from "./anatomy/neuroanatomy";
import { spinalCord } from "./anatomy/spinal-cord";
import { skeletalNodes } from "./anatomy/skeletal";
import { muscularNodes } from "./anatomy/muscular";
import { musculoskeletalSystem } from "./anatomy/musculoskeletal";
import { axon } from "./cellular/axon";
import { chromatin } from "./cellular/chromatin";
import { dendrite } from "./cellular/dendrite";
import { golgiApparatus } from "./cellular/golgi-apparatus";
import { mitochondrion } from "./cellular/mitochondrion";
import { neuroglia } from "./cellular/neuroglia";
import { neuron } from "./cellular/neuron";
import { neuronalCellBody } from "./cellular/neuronal-cell-body";
import { nuclearEnvelope } from "./cellular/nuclear-envelope";
import { nuclearPoreComplex } from "./cellular/nuclear-pore-complex";
import { nucleolus } from "./cellular/nucleolus";
import { nucleus } from "./cellular/nucleus";
import { plasmaMembrane } from "./cellular/plasma-membrane";
import { roughEndoplasmicReticulum } from "./cellular/rough-endoplasmic-reticulum";
import { nervousTissue } from "./histology/nervous-tissue";
import { chromosome } from "./molecular/chromosome";
import { histoneH2a, histoneH2b, histoneH3, histoneH4 } from "./molecular/core-histones";
import { dna } from "./molecular/dna";
import { nucleobase } from "./molecular/nucleobase";
import { nucleosome } from "./molecular/nucleosome";
import { sugarPhosphateBackbone } from "./molecular/sugar-phosphate-backbone";

/**
 * Nós biológicos do MVP (ARCHITECTURE.md §29), prontos para
 * `createBiologicalGraph`: a jornada educacional e as estruturas do sistema
 * nervoso central exploradas ao longo dela (a medula espinal), além das
 * células e partes de células representadas nas cenas de tecido nervoso e
 * de neurônio (glia, corpo celular, dendrito e axônio) e das estruturas
 * subcelulares das cenas do corpo celular e do núcleo (Bloco 05) e das
 * estruturas moleculares das cenas do nucleossomo e do DNA (Bloco 06B). A
 * ordem da jornada pertence à experiência; aqui há apenas o conjunto de nós e
 * suas relações declaradas.
 */
export const mvpBiologicalNodes: readonly BiologicalNode[] = [
  human,
  nervousSystem,
  centralNervousSystem,
  brain,
  spinalCord,
  nervousTissue,
  neuroglia,
  neuron,
  neuronalCellBody,
  dendrite,
  axon,
  plasmaMembrane,
  mitochondrion,
  roughEndoplasmicReticulum,
  golgiApparatus,
  nucleus,
  nuclearEnvelope,
  nuclearPoreComplex,
  nucleolus,
  chromatin,
  chromosome,
  dna,
  nucleosome,
  histoneH2a,
  histoneH2b,
  histoneH3,
  histoneH4,
  sugarPhosphateBackbone,
  nucleobase,
  ...skeletalNodes,
  ...muscularNodes,
  musculoskeletalSystem,
  ...neuralAnatomyNodes,
  head,
  ...internalOrganNodes,
  anatomicalOrganization,
];
