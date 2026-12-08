import type { BiologicalNode } from "@/biology/graph/biological-node";
import { brain } from "./anatomy/brain";
import { centralNervousSystem } from "./anatomy/central-nervous-system";
import { human } from "./anatomy/human";
import { nervousSystem } from "./anatomy/nervous-system";
import { spinalCord } from "./anatomy/spinal-cord";
import { axon } from "./cellular/axon";
import { dendrite } from "./cellular/dendrite";
import { neuroglia } from "./cellular/neuroglia";
import { neuron } from "./cellular/neuron";
import { neuronalCellBody } from "./cellular/neuronal-cell-body";
import { nucleus } from "./cellular/nucleus";
import { nervousTissue } from "./histology/nervous-tissue";
import { chromosome } from "./molecular/chromosome";
import { dna } from "./molecular/dna";

/**
 * Nós biológicos do MVP (ARCHITECTURE.md §29), prontos para
 * `createBiologicalGraph`: a jornada educacional e as estruturas do sistema
 * nervoso central exploradas ao longo dela (a medula espinal), além das
 * células e partes de células representadas nas cenas de tecido nervoso e
 * de neurônio (glia, corpo celular, dendrito e axônio). A ordem da
 * jornada pertence à experiência; aqui há apenas o conjunto de nós e suas
 * relações declaradas.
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
  nucleus,
  chromosome,
  dna,
];
