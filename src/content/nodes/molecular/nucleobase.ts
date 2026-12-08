import type { BiologicalNode } from "@/biology/graph/biological-node";
import { medlinePlusDna } from "@/content/references/medlineplus";
import { openStaxBiologyDnaStructure } from "@/content/references/openstax";

/** As bases dos nucleotídeos do DNA, como parte estrutural da molécula. */
export const nucleobase: BiologicalNode = {
  id: "nucleobase",
  name: "Bases nitrogenadas",
  domain: "molecular",
  type: "molecular_structure",
  educationalContent: {
    summary:
      "As bases nitrogenadas — adenina (A), guanina (G), citosina (C) e timina (T) — são a parte de cada nucleotídeo que codifica a informação do DNA. Cada base se liga ao carbono 1′ do açúcar.",
    characteristics: [
      "Adenina e guanina são purinas, com dois anéis: um de seis átomos fundido a um de cinco. Citosina e timina são pirimidinas, menores, com um único anel de seis átomos.",
      "Na dupla hélice, cada base pareia com uma base complementar da fita oposta: adenina com timina e guanina com citosina, sempre uma purina com uma pirimidina.",
      "Os pares são estabilizados por ligações de hidrogênio: duas entre adenina e timina e três entre guanina e citosina.",
      "Os pares de bases ficam empilhados no interior da hélice, como os degraus de uma escada.",
    ],
    sources: [openStaxBiologyDnaStructure, medlinePlusDna],
    reviewStatus: "pending_review",
  },
  relations: [],
};
