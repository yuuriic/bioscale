import type { BiologicalNode } from "@/biology/graph/biological-node";
import { neuroscienceOnlineCellTypes } from "@/content/references/neuroscience-online";
import { goGolgiApparatus } from "@/content/references/ontology-terms";
import { openStaxBiologyEndomembraneSystem } from "@/content/references/openstax";

export const golgiApparatus: BiologicalNode = {
  id: "golgi-apparatus",
  name: "Complexo de Golgi",
  domain: "cellular",
  type: "organelle",
  educationalContent: {
    summary:
      "O complexo de Golgi é uma série de sacos membranosos achatados, as cisternas, em que proteínas e lipídios produzidos no retículo endoplasmático são modificados, separados e empacotados.",
    characteristics: [
      "A face cis, mais próxima do retículo endoplasmático, recebe vesículas; os produtos deixam a face trans em vesículas.",
      "Em células de mamíferos em intérfase, as pilhas do Golgi costumam se unir numa fita junto ao núcleo.",
    ],
    sources: [openStaxBiologyEndomembraneSystem, neuroscienceOnlineCellTypes, goGolgiApparatus],
    reviewStatus: "pending_review",
  },
  relations: [],
  externalIds: [{ scheme: "GO", id: "GO:0005794", source: goGolgiApparatus }],
};
