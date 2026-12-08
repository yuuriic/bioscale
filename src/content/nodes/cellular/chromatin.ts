import type { BiologicalNode } from "@/biology/graph/biological-node";
import { medlinePlusChromosome } from "@/content/references/medlineplus";
import { goChromatin } from "@/content/references/ontology-terms";
import { openStaxBiologyEukaryoticCells } from "@/content/references/openstax";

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
      "O DNA se enrola em proteínas chamadas histonas.",
    ],
    sources: [goChromatin, openStaxBiologyEukaryoticCells, medlinePlusChromosome],
    reviewStatus: "pending_review",
  },
  relations: [{ source: "chromatin", target: "dna", type: "composed_of" }],
  externalIds: [{ scheme: "GO", id: "GO:0000785", source: goChromatin }],
};
