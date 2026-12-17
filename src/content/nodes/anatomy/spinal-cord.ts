import type { BiologicalNode } from "@/biology/graph/biological-node";
import {
  openStaxAnatomyCentralNervousSystem,
  openStaxAnatomyNervousSystem,
} from "@/content/references/openstax";
import { uberonSpinalCord } from "@/content/references/uberon";
import { spinalRegionIds } from "./neuroanatomy";

// Identidade: a medula espinal, órgão do sistema nervoso central. Não é a
// coluna vertebral (ossos), o canal vertebral (o espaço que a contém) nem os
// nervos espinais, que pertencem ao sistema nervoso periférico.
export const spinalCord: BiologicalNode = {
  id: "spinal-cord",
  name: "Medula espinal",
  domain: "anatomy",
  type: "organ",
  externalIds: [{ scheme: "UBERON", id: "UBERON:0002240", source: uberonSpinalCord }],
  educationalContent: {
    summary:
      // Bloco 10.1 (F03): o tronco encefálico é parte do encéfalo (TA, UBERON:0002240). Redação pendente de especialista.
      "A medula espinal faz parte do sistema nervoso central e fica no canal vertebral. Na altura do forame magno, ela continua com o tronco encefálico, a parte do encéfalo mais próxima dela.",
    characteristics: [
      "Inclui segmentos cervicais, torácicos, lombares, sacrais e coccígeo. A referência HRA representa os 30 primeiros.",
      "Na pessoa adulta, a medula espinal é mais curta que a coluna vertebral. Segmentos medulares e vértebras com o mesmo nome podem estar em alturas diferentes.",
      "Em corte transversal, a substância cinzenta tem um contorno semelhante à letra H.",
    ],
    sources: [openStaxAnatomyNervousSystem, openStaxAnatomyCentralNervousSystem],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "spinal-cord", target: "nervous-tissue", type: "composed_of" },
    ...spinalRegionIds.map((target) => ({ source: "spinal-cord", target, type: "has_part" as const })),
  ],
};
