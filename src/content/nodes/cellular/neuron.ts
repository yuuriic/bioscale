import type { BiologicalNode } from "@/biology/graph/biological-node";
import { clNeuron } from "@/content/references/ontology-terms";
import { openStaxAnatomyNervousTissue } from "@/content/references/openstax";

export const neuron: BiologicalNode = {
  id: "neuron",
  name: "Neurônio",
  domain: "cellular",
  type: "cell",
  educationalContent: {
    summary:
      "O corpo celular do neurônio abriga o núcleo e a maior parte das organelas. Um neurônio multipolar, como o motoneurônio desta jornada, tem um axônio e vários dendritos.",
    function: "Processa e transmite informação por meio de sinais elétricos e sinapses.",
    characteristics: [
      "Dendritos recebem informação de outros neurônios em regiões especializadas de contato chamadas sinapses.",
      "O axônio emerge do corpo celular e se projeta até as células-alvo, ramificando-se em terminais axonais.",
    ],
    sources: [openStaxAnatomyNervousTissue],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "neuron", target: "nucleus", type: "contains" },
    { source: "neuron", target: "neuronal-cell-body", type: "has_part" },
    { source: "neuron", target: "dendrite", type: "has_part" },
    { source: "neuron", target: "axon", type: "has_part" },
    { source: "neuron", target: "plasma-membrane", type: "has_part" },
    { source: "neuron", target: "mitochondrion", type: "contains" },
  ],
  externalIds: [{ scheme: "CL", id: "CL:0000540", source: clNeuron }],
};
