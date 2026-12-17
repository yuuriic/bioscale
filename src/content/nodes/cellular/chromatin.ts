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
 * Domínio celular, como no GO (estrutura anatômica celular, GO:0110165). Não
 * é organela: na navegação entre escalas, fica no nível molecular, com o
 * cromossomo, o nucleossomo e o DNA (organization-level.ts).
 */
export const chromatin: BiologicalNode = {
  id: "chromatin",
  name: "Cromatina",
  domain: "cellular",
  type: "cellular_structure",
  // DNA com as suas proteínas: material do núcleo, não organela. O nível é o molecular.
  organizationLevel: "molecule",
  educationalContent: {
    summary:
      "A cromatina é o complexo organizado de DNA e proteínas armazenado no núcleo, que forma os cromossomos.",
    characteristics: [
      "Na intérfase, a microscopia óptica sem marcação específica não distingue os cromossomos individuais como as estruturas condensadas da mitose.",
      "O DNA se enrola em proteínas chamadas histonas, formando nucleossomos, a unidade mais básica desse empacotamento.",
      "Durante a intérfase, a cromatina tem regiões com diferentes graus de compactação.",
      "Em células humanas na intérfase, cada cromossomo ocupa preferencialmente uma região do núcleo, chamada território cromossômico. Esses territórios podem ser visualizados por hibridização fluorescente in situ (FISH).",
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
