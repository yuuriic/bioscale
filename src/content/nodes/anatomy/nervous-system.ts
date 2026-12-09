import type { BiologicalNode } from "@/biology/graph/biological-node";
import { openStaxAnatomyNervousSystem } from "@/content/references/openstax";
import { uberonNervousSystem } from "@/content/references/uberon";
import { peripheralSystemId } from "./neuroanatomy";

export const nervousSystem: BiologicalNode = {
  id: "nervous-system",
  name: "Sistema nervoso",
  domain: "anatomy",
  type: "system",
  externalIds: [{ scheme: "UBERON", id: "UBERON:0001016", source: uberonNervousSystem }],
  educationalContent: {
    summary:
      "O sistema nervoso central é formado pelo encéfalo e pela medula espinal; o sistema nervoso periférico compreende todo o restante do sistema.",
    function: "Suas funções básicas são sensação, integração e resposta.",
    sources: [openStaxAnatomyNervousSystem],
    reviewStatus: "pending_review",
  },
  // O encéfalo é parte do sistema nervoso através do sistema nervoso central.
  relations: [
    { source: "nervous-system", target: "central-nervous-system", type: "has_part" },
    { source: "nervous-system", target: peripheralSystemId, type: "has_part" },
  ],
};
