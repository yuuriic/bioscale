import type { BiologicalNode } from "@/biology/graph/biological-node";
import { neuroscienceOnlineCellTypes } from "@/content/references/neuroscience-online";
import { goRoughEndoplasmicReticulum } from "@/content/references/ontology-terms";
import { openStaxBiologyEndomembraneSystem } from "@/content/references/openstax";

/**
 * Região do retículo endoplasmático com ribossomos aderidos (GO:0005791). É o
 * que a cena do corpo celular desenha como substância de Nissl; o retículo
 * endoplasmático como um todo (liso e rugoso) não é um nó próprio enquanto
 * nenhuma cena o representar.
 */
export const roughEndoplasmicReticulum: BiologicalNode = {
  id: "rough-endoplasmic-reticulum",
  name: "Retículo endoplasmático rugoso",
  domain: "cellular",
  type: "cellular_structure",
  // Região do retículo endoplasmático (GO:0005791), uma organela.
  organizationLevel: "organelle",
  educationalContent: {
    summary:
      "O retículo endoplasmático rugoso tem ribossomos aderidos à face voltada para o citoplasma, que lhe dão aspecto granuloso. Participa da síntese e da modificação de proteínas.",
    characteristics: [
      "Sua membrana é contínua com o envelope nuclear.",
      "Vesículas formadas no retículo endoplasmático levam seu conteúdo à face cis do complexo de Golgi.",
      "No corpo celular do neurônio, o retículo rugoso em lâminas com ribossomos aparece ao microscópio óptico como substância de Nissl, cuja aparência varia entre tipos de neurônio.",
      "Está presente em dendritos grandes, mas não nos pequenos; além do segmento inicial, o axônio não tem retículo endoplasmático rugoso.",
    ],
    sources: [openStaxBiologyEndomembraneSystem, neuroscienceOnlineCellTypes, goRoughEndoplasmicReticulum],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "rough-endoplasmic-reticulum", target: "nuclear-envelope", type: "connected_to" },
    { source: "rough-endoplasmic-reticulum", target: "golgi-apparatus", type: "associated_with" },
  ],
  externalIds: [{ scheme: "GO", id: "GO:0005791", source: goRoughEndoplasmicReticulum }],
};
