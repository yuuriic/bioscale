import type { BiologicalNode } from "@/biology/graph/biological-node";
import { goDendrite } from "@/content/references/ontology-terms";
import { openStaxAnatomyNervousTissue } from "@/content/references/openstax";

export const dendrite: BiologicalNode = {
  id: "dendrite",
  name: "Dendrito",
  domain: "cellular",
  type: "cellular_structure",
  // Parte da célula (prolongamento do neurônio, GO:0030425), não organela.
  organizationLevel: "cell",
  educationalContent: {
    summary:
      "Dendritos são prolongamentos do neurônio que recebem informação de outros neurônios em regiões especializadas de contato, as sinapses.",
    characteristics: [
      "Neurônios multipolares, a maioria dos neurônios, têm um axônio e dois ou mais dendritos, geralmente muitos mais.",
    ],
    sources: [openStaxAnatomyNervousTissue],
    reviewStatus: "pending_review",
  },
  relations: [],
  externalIds: [{ scheme: "GO", id: "GO:0030425", source: goDendrite }],
};
