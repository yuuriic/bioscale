import type { BiologicalNode } from "@/biology/graph/biological-node";
import { brain } from "./anatomy/brain";
import { centralNervousSystem } from "./anatomy/central-nervous-system";
import { human } from "./anatomy/human";
import { nervousSystem } from "./anatomy/nervous-system";
import { spinalCord } from "./anatomy/spinal-cord";
import { neuron } from "./cellular/neuron";
import { nucleus } from "./cellular/nucleus";
import { nervousTissue } from "./histology/nervous-tissue";
import { chromosome } from "./molecular/chromosome";
import { dna } from "./molecular/dna";

/**
 * Nós biológicos do MVP (ARCHITECTURE.md §29), prontos para
 * `createBiologicalGraph`: a jornada educacional e as estruturas do sistema
 * nervoso central exploradas ao longo dela (a medula espinal). A ordem da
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
  neuron,
  nucleus,
  chromosome,
  dna,
];
