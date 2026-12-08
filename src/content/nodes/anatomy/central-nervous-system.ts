import type { BiologicalNode } from "@/biology/graph/biological-node";
import { openStaxAnatomyNervousSystem } from "@/content/references/openstax";
import { uberonCentralNervousSystem } from "@/content/references/uberon";

// Identidade: a divisão central do sistema nervoso (encéfalo e medula
// espinal), não o sistema nervoso inteiro.
export const centralNervousSystem: BiologicalNode = {
  id: "central-nervous-system",
  name: "Sistema nervoso central",
  domain: "anatomy",
  type: "system",
  externalIds: [{ scheme: "UBERON", id: "UBERON:0001017", source: uberonCentralNervousSystem }],
  educationalContent: {
    summary:
      "O sistema nervoso central (SNC) é formado pelo encéfalo e pela medula espinal; o restante do sistema nervoso constitui o sistema nervoso periférico.",
    characteristics: [
      "O encéfalo fica na cavidade craniana, e a medula espinal, na cavidade vertebral da coluna vertebral.",
    ],
    sources: [openStaxAnatomyNervousSystem],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "central-nervous-system", target: "brain", type: "has_part" },
    { source: "central-nervous-system", target: "spinal-cord", type: "has_part" },
  ],
};
