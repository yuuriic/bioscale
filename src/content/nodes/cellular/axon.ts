import type { BiologicalNode } from "@/biology/graph/biological-node";
import { goAxon } from "@/content/references/ontology-terms";
import { openStaxAnatomyNervousTissue } from "@/content/references/openstax";

export const axon: BiologicalNode = {
  id: "axon",
  name: "Axônio",
  domain: "cellular",
  type: "cellular_structure",
  // Parte da célula (prolongamento do neurônio, GO:0030424), não organela.
  organizationLevel: "cell",
  educationalContent: {
    summary: "O axônio é o prolongamento que propaga o impulso nervoso; em geral, cada neurônio tem um único axônio.",
    characteristics: [
      "Ramifica-se em terminais axonais, cada um terminando num bulbo sináptico junto à célula-alvo.",
      "No sistema nervoso central, a mielina que envolve muitos axônios é formada por oligodendrócitos; os intervalos entre os segmentos de mielina são os nós de Ranvier.",
    ],
    sources: [openStaxAnatomyNervousTissue],
    reviewStatus: "pending_review",
  },
  relations: [],
  externalIds: [{ scheme: "GO", id: "GO:0030424", source: goAxon }],
};
