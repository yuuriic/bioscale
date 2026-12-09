import type { BiologicalNode } from "@/biology/graph/biological-node";
import type { ScientificReference } from "@/biology/graph/scientific-reference";
import { uberonMusculoskeletalSystem } from "@/content/references/uberon";
import { MUSCULAR_SYSTEM_ID } from "./muscular";
import { bodyParts, SKELETAL_SYSTEM_ID } from "./skeletal";

export const MUSCULOSKELETAL_SYSTEM_ID = "musculoskeletal-system";

const levers: ScientificReference = {
  id: "openstax-ap2-11-1",
  citation: "OpenStax. Anatomy and Physiology 2e. Section 11.1, Interactions of Skeletal Muscles, Their Fascicle Arrangement, and Their Lever Systems.",
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems",
  accessedOn: "2026-12-09",
};

/**
 * Sistema musculoesquelético (UBERON:0002204, "anatomical system that consists of the muscular and skeletal
 * systems"). É o nó científico da composição integrada do Bloco 07B.3: não é uma classificação nova, e a
 * cena só compõe os dois atlas BodyParts3D existentes.
 */
export const musculoskeletalSystem: BiologicalNode = {
  id: MUSCULOSKELETAL_SYSTEM_ID,
  name: "Sistema musculoesquelético",
  domain: "anatomy",
  type: "system",
  educationalContent: {
    summary:
      "Sistema anatômico formado pelos sistemas muscular e esquelético: os músculos esqueléticos tracionam os ossos para mover o esqueleto. Explore ossos e músculos juntos.",
    characteristics: [
      "Os ossos e os músculos desta composição vêm do mesmo modelo de corpo inteiro do BodyParts3D, no mesmo referencial, sem ajuste de posição.",
      "Reúne 198 ossos e 398 estruturas musculares (326 músculos); não é a anatomia humana completa.",
      "As ligações entre músculos e ossos mostradas no grafo vêm de fontes; nenhuma foi inferida da proximidade geométrica.",
    ],
    sources: [uberonMusculoskeletalSystem, levers, bodyParts],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: MUSCULOSKELETAL_SYSTEM_ID, target: SKELETAL_SYSTEM_ID, type: "has_part" },
    { source: MUSCULOSKELETAL_SYSTEM_ID, target: MUSCULAR_SYSTEM_ID, type: "has_part" },
  ],
  externalIds: [{ scheme: "UBERON", id: "UBERON:0002204", source: uberonMusculoskeletalSystem }],
};
