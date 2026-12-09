import type { BiologicalNode } from "@/biology/graph/biological-node";
import { medlinePlusChromosome } from "@/content/references/medlineplus";
import { goChromosome } from "@/content/references/ontology-terms";
import {
  openStaxBiologyCellCycle,
  openStaxBiologyCellDivision,
  openStaxBiologyEukaryoticCells,
} from "@/content/references/openstax";

export const chromosome: BiologicalNode = {
  id: "chromosome",
  name: "Cromossomo",
  domain: "molecular",
  type: "chromosome",
  educationalContent: {
    summary:
      "No núcleo, o DNA é empacotado em estruturas filamentosas chamadas cromossomos. Cada cromossomo é formado por DNA enrolado muitas vezes ao redor de proteínas chamadas histonas.",
    characteristics: [
      "Cromatina é o material que compõe os cromossomos, tanto condensados quanto descondensados.",
      "A condensação durante a divisão celular facilita distinguir cromossomos individuais ao microscópio óptico.",
      "Os cromossomos se condensam no início da mitose (prófase) e voltam a se descondensar no fim (telófase).",
      "Depois da replicação do DNA, cada cromossomo é formado por duas cromátides-irmãs, ligadas por proteínas chamadas coesinas e mais próximas no centrômero, que aparece como uma constrição.",
      "Condensadas e unidas, as cromátides-irmãs têm diâmetro de cerca de 1 µm e são visíveis ao microscópio óptico.",
      "Uma célula somática humana diploide típica tem 46 cromossomos no núcleo.",
    ],
    sources: [medlinePlusChromosome, openStaxBiologyEukaryoticCells, openStaxBiologyCellDivision, openStaxBiologyCellCycle],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "chromosome", target: "dna", type: "composed_of" },
    { source: "chromosome", target: "chromatin", type: "composed_of" },
  ],
  externalIds: [{ scheme: "GO", id: "GO:0005694", source: goChromosome }],
};
