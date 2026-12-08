import type { BiologicalNode } from "@/biology/graph/biological-node";
import { goNeuronalCellBody } from "@/content/references/ontology-terms";
import { openStaxAnatomyNervousTissue } from "@/content/references/openstax";

export const neuronalCellBody: BiologicalNode = {
  id: "neuronal-cell-body",
  name: "Corpo celular do neurônio",
  scientificName: "soma",
  domain: "cellular",
  type: "cellular_structure",
  educationalContent: {
    summary: "O corpo celular (soma) contém o núcleo e a maior parte das principais organelas do neurônio.",
    characteristics: [
      "O axônio parte do corpo celular numa região que se afina em direção à fibra, o cone de implantação.",
      "O potencial de ação é gerado na zona de disparo, formada pelo cone de implantação e pelo segmento inicial do axônio.",
    ],
    sources: [openStaxAnatomyNervousTissue],
    reviewStatus: "pending_review",
  },
  relations: [{ source: "neuronal-cell-body", target: "nucleus", type: "contains" }],
  externalIds: [{ scheme: "GO", id: "GO:0043025", source: goNeuronalCellBody }],
};
