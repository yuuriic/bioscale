import type { BiologicalNode } from "@/biology/graph/biological-node";
import { cremerChromosomeTerritories2010 } from "@/content/references/literature";
import { medlinePlusChromosome } from "@/content/references/medlineplus";
import { goChromatin } from "@/content/references/ontology-terms";
import {
  openStaxBiologyCellCycle,
  openStaxBiologyDnaStructure,
  openStaxBiologyEukaryoticCells,
} from "@/content/references/openstax";

/**
 * Cromatina (GO:0000785): o material dos cromossomos, distinto deles e do DNA.
 * Domínio celular, como no GO (estrutura anatômica celular); a escala
 * molecular começa nos nós `chromosome` e `dna`.
 */
export const chromatin: BiologicalNode = {
  id: "chromatin",
  name: "Cromatina",
  domain: "cellular",
  type: "cellular_structure",
  educationalContent: {
    summary:
      "A cromatina é o complexo organizado de DNA e proteínas armazenado no núcleo, que forma os cromossomos.",
    characteristics: [
      "Enquanto a célula não se prepara para se dividir, os cromossomos não são visíveis nem distinguíveis uns dos outros ao microscópio.",
      "O DNA se enrola em proteínas chamadas histonas, formando nucleossomos, a unidade mais básica desse empacotamento.",
      "Durante a intérfase, o DNA nuclear permanece numa configuração de cromatina semicondensada.",
      "Na intérfase, a cromatina de cada cromossomo ocupa uma região própria do núcleo, o território cromossômico; essa organização foi demonstrada em todos os eucariotos estudados.",
    ],
    sources: [
      goChromatin,
      openStaxBiologyEukaryoticCells,
      medlinePlusChromosome,
      openStaxBiologyCellCycle,
      cremerChromosomeTerritories2010,
      openStaxBiologyDnaStructure,
    ],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "chromatin", target: "dna", type: "composed_of" },
    { source: "chromatin", target: "nucleosome", type: "composed_of" },
  ],
  externalIds: [{ scheme: "GO", id: "GO:0000785", source: goChromatin }],
};
