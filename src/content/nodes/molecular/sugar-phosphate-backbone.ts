import type { BiologicalNode } from "@/biology/graph/biological-node";
import { openStaxBiologyDnaStructure } from "@/content/references/openstax";

/** Parte estrutural de cada fita do DNA, não uma molécula independente. */
export const sugarPhosphateBackbone: BiologicalNode = {
  id: "sugar-phosphate-backbone",
  name: "Esqueleto açúcar-fosfato",
  domain: "molecular",
  type: "molecular_structure",
  educationalContent: {
    summary:
      "O esqueleto açúcar-fosfato é a parte de cada fita do DNA formada pelos açúcares (desoxirribose) e grupos fosfato dos nucleotídeos, ligados em sequência.",
    characteristics: [
      "O fosfato ligado ao carbono 5′ do açúcar de um nucleotídeo forma uma ligação com a hidroxila do carbono 3′ do açúcar do nucleotídeo seguinte: a ligação fosfodiéster 5′–3′.",
      "Por isso cada fita tem direção: uma extremidade 5′, com fosfato livre, e uma extremidade 3′, com hidroxila livre.",
      "Na dupla hélice, o esqueleto das duas fitas fica do lado de fora, e as bases ficam empilhadas do lado de dentro.",
      "Os grupos fosfato dão ao DNA carga negativa.",
    ],
    sources: [openStaxBiologyDnaStructure],
    reviewStatus: "pending_review",
  },
  relations: [],
};
