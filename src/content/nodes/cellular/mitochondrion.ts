import type { BiologicalNode } from "@/biology/graph/biological-node";
import { neuroscienceOnlineCellTypes } from "@/content/references/neuroscience-online";
import { goMitochondrion } from "@/content/references/ontology-terms";
import { openStaxBiologyEukaryoticCells } from "@/content/references/openstax";

export const mitochondrion: BiologicalNode = {
  id: "mitochondrion",
  name: "Mitocôndria",
  domain: "cellular",
  type: "organelle",
  educationalContent: {
    summary:
      "Mitocôndrias são organelas ovais delimitadas por membrana dupla, responsáveis pela produção de ATP, a principal molécula transportadora de energia da célula.",
    characteristics: [
      "Têm DNA e ribossomos próprios.",
      "Ocorrem em números, formas e tamanhos variados no citoplasma de praticamente todas as células eucarióticas.",
      "No neurônio, distribuem-se por todo o citoplasma e são especialmente abundantes nas especializações pré-sinápticas.",
    ],
    sources: [openStaxBiologyEukaryoticCells, goMitochondrion, neuroscienceOnlineCellTypes],
    reviewStatus: "pending_review",
  },
  relations: [{ source: "mitochondrion", target: "dna", type: "contains" }],
  externalIds: [{ scheme: "GO", id: "GO:0005739", source: goMitochondrion }],
};
