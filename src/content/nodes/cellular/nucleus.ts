import type { BiologicalNode } from "@/biology/graph/biological-node";
import { medlinePlusCell } from "@/content/references/medlineplus";
import { neuroscienceOnlineCellTypes } from "@/content/references/neuroscience-online";
import { goNucleus } from "@/content/references/ontology-terms";
import { openStaxBiologyEukaryoticCells } from "@/content/references/openstax";

/**
 * Núcleo celular em geral, compartilhado por qualquer célula que o tenha. Não
 * há dimensão universal: o tamanho citado é o descrito para neurônios, como
 * característica com contexto, não como `scale` do nó.
 */
export const nucleus: BiologicalNode = {
  id: "nucleus",
  name: "Núcleo",
  domain: "cellular",
  type: "organelle",
  educationalContent: {
    summary:
      "O núcleo abriga o material hereditário da célula e é delimitado pelo envelope nuclear, que separa o DNA do restante da célula.",
    characteristics: [
      "Em geral, é a organela mais proeminente da célula.",
      "O envelope nuclear é uma membrana dupla formada por duas bicamadas fosfolipídicas.",
      "O nucleoplasma é o fluido semissólido do interior do núcleo, onde ficam a cromatina e o nucléolo.",
      "Em neurônios, o núcleo costuma ser grande, arredondado e central; seu diâmetro varia de 3 a 18 µm conforme o tamanho do neurônio.",
    ],
    sources: [medlinePlusCell, openStaxBiologyEukaryoticCells, neuroscienceOnlineCellTypes],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "nucleus", target: "chromosome", type: "contains" },
    { source: "nucleus", target: "nuclear-envelope", type: "has_part" },
    { source: "nucleus", target: "nucleolus", type: "has_part" },
    { source: "nucleus", target: "chromatin", type: "contains" },
  ],
  externalIds: [{ scheme: "GO", id: "GO:0005634", source: goNucleus }],
};
