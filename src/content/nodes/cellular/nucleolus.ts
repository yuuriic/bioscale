import type { BiologicalNode } from "@/biology/graph/biological-node";
import { neuroscienceOnlineCellTypes } from "@/content/references/neuroscience-online";
import { goNucleolus } from "@/content/references/ontology-terms";
import { openStaxBiologyEukaryoticCells } from "@/content/references/openstax";

export const nucleolus: BiologicalNode = {
  id: "nucleolus",
  name: "Nucléolo",
  domain: "cellular",
  type: "organelle",
  educationalContent: {
    summary:
      "O nucléolo é uma região densa do núcleo, rica em RNA e proteínas, onde o RNA ribossômico se associa a proteínas para formar as subunidades dos ribossomos.",
    characteristics: [
      "Não é delimitado por membrana e não é visto durante a mitose.",
      "Um núcleo pode ter um ou mais nucléolos.",
      "Em neurônios, é descrito como uma inclusão proeminente, com cerca de um terço do tamanho do núcleo.",
    ],
    sources: [openStaxBiologyEukaryoticCells, goNucleolus, neuroscienceOnlineCellTypes],
    reviewStatus: "pending_review",
  },
  relations: [],
  externalIds: [{ scheme: "GO", id: "GO:0005730", source: goNucleolus }],
};
