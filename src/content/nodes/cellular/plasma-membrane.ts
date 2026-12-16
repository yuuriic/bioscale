import type { BiologicalNode } from "@/biology/graph/biological-node";
import { goPlasmaMembrane } from "@/content/references/ontology-terms";
import { openStaxBiologyEukaryoticCells } from "@/content/references/openstax";

export const plasmaMembrane: BiologicalNode = {
  id: "plasma-membrane",
  name: "Membrana plasmática",
  domain: "cellular",
  type: "cellular_structure",
  // Limite da própria célula (GO:0005886), não organela.
  organizationLevel: "cell",
  educationalContent: {
    summary:
      "A membrana plasmática é uma bicamada fosfolipídica com proteínas associadas que envolve a célula e separa seu conteúdo do meio externo.",
    function: "Controla a passagem de moléculas orgânicas, íons, água e oxigênio para dentro e para fora da célula.",
    sources: [openStaxBiologyEukaryoticCells, goPlasmaMembrane],
    reviewStatus: "pending_review",
  },
  relations: [],
  externalIds: [{ scheme: "GO", id: "GO:0005886", source: goPlasmaMembrane }],
};
