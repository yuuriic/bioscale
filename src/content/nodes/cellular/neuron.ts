import type { BiologicalNode } from "@/biology/graph/biological-node";
import { clNeuron } from "@/content/references/ontology-terms";
import { openStaxAnatomyCentralNervousSystem, openStaxAnatomyNervousTissue } from "@/content/references/openstax";

export const neuron: BiologicalNode = {
  id: "neuron",
  name: "Neurônio",
  domain: "cellular",
  type: "cell",
  educationalContent: {
    summary:
      // Bloco 10.1 (F05): o nó é genérico e aparece fora da jornada; o exemplo vem da OpenStax 13.2.
      "O corpo celular do neurônio abriga o núcleo e a maior parte das organelas. Neurônios multipolares, como os motoneurônios do corno anterior da medula espinal, têm um axônio e dois ou mais dendritos.",
    function: "Processa e transmite informação por meio de sinais elétricos e sinapses.",
    characteristics: [
      "Dendritos recebem informação de outros neurônios em regiões especializadas de contato chamadas sinapses.",
      "O axônio emerge do corpo celular e se projeta até as células-alvo, ramificando-se em terminais axonais.",
    ],
    sources: [openStaxAnatomyNervousTissue, openStaxAnatomyCentralNervousSystem],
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
