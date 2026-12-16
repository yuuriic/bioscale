import type { BiologicalNode } from "@/biology/graph/biological-node";
import { neuroscienceOnlineCellTypes } from "@/content/references/neuroscience-online";
import { goNeuronalCellBody } from "@/content/references/ontology-terms";
import { openStaxAnatomyNervousTissue } from "@/content/references/openstax";

export const neuronalCellBody: BiologicalNode = {
  id: "neuronal-cell-body",
  name: "Corpo celular do neurônio",
  scientificName: "soma",
  domain: "cellular",
  type: "cellular_structure",
  // O corpo celular é parte da célula (GO:0043025, "cell body"), não organela.
  organizationLevel: "cell",
  educationalContent: {
    summary: "O corpo celular (soma) contém o núcleo e a maior parte das principais organelas do neurônio.",
    characteristics: [
      "O axônio parte do corpo celular numa região que se afina em direção à fibra, o cone de implantação.",
      "O potencial de ação é gerado na zona de disparo, formada pelo cone de implantação e pelo segmento inicial do axônio.",
      "O retículo endoplasmático rugoso, em lâminas com ribossomos, aparece ao microscópio óptico como substância de Nissl; sua aparência varia entre tipos de neurônio.",
      "O cone de implantação é livre de ribossomos e da maioria das outras organelas.",
    ],
    sources: [openStaxAnatomyNervousTissue, neuroscienceOnlineCellTypes],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "neuronal-cell-body", target: "nucleus", type: "contains" },
    { source: "neuronal-cell-body", target: "rough-endoplasmic-reticulum", type: "contains" },
    { source: "neuronal-cell-body", target: "golgi-apparatus", type: "contains" },
    { source: "neuronal-cell-body", target: "mitochondrion", type: "contains" },
  ],
  externalIds: [{ scheme: "GO", id: "GO:0043025", source: goNeuronalCellBody }],
};
