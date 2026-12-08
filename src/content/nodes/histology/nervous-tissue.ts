import type { BiologicalNode } from "@/biology/graph/biological-node";
import {
  openStaxAnatomyNervousSystem,
  openStaxAnatomyNervousTissue,
  openStaxAnatomyCentralNervousSystem,
} from "@/content/references/openstax";
import { uberonNeuralTissue } from "@/content/references/uberon";

export const nervousTissue: BiologicalNode = {
  id: "nervous-tissue",
  name: "Tecido nervoso",
  domain: "histology",
  type: "tissue",
  educationalContent: {
    summary: "O tecido nervoso é composto por dois tipos de células: neurônios e células da glia.",
    characteristics: [
      "Está presente tanto no sistema nervoso central quanto no periférico.",
      "Na medula espinal, a substância cinzenta reúne corpos celulares, prolongamentos e glia. Na substância branca predominam feixes de axônios, muitos deles mielinizados.",
    ],
    sources: [openStaxAnatomyNervousTissue, openStaxAnatomyNervousSystem, openStaxAnatomyCentralNervousSystem],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "nervous-tissue", target: "neuron", type: "composed_of" },
    { source: "nervous-tissue", target: "neuroglia", type: "composed_of" },
  ],
  externalIds: [{ scheme: "UBERON", id: "UBERON:0003714", source: uberonNeuralTissue }],
};
