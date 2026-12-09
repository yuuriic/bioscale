import type { BiologicalNode } from "@/biology/graph/biological-node";
import { bodyParts } from "./skeletal";

export const HEAD_NODE_ID = "head-neuroanatomy";

const headTerm = {
  id: "uberon-head",
  citation: "Uberon. Head (UBERON:0000033).",
  url: "https://amigo.geneontology.org/amigo/term/UBERON:0000033",
  accessedOn: "2026-12-09",
};

export const head: BiologicalNode = {
  id: HEAD_NODE_ID,
  name: "Neuroanatomia da cabeça",
  type: "anatomical_structure",
  domain: "anatomy",
  externalIds: [{ scheme: "UBERON", id: "UBERON:0000033", source: headTerm }],
  educationalContent: {
    summary: "A cabeça reúne o encéfalo, protegido pelo crânio, e as órbitas, que abrigam os olhos, seus músculos e nervos.",
    characteristics: [
      "Mostre o crânio e torne-o transparente para reconhecer a posição do encéfalo e dos nervos orbitários.",
      "O recorte contém parte da musculatura da cabeça e dos nervos das órbitas. Os trajetos nervosos representam apenas os segmentos disponíveis.",
    ],
    sources: [headTerm, bodyParts, {
      id: "openstax-ap2-skull",
      citation: "OpenStax. Anatomy and Physiology 2e. §7.2 The Skull.",
      url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull",
      accessedOn: "2026-12-09",
    }],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: HEAD_NODE_ID, target: "human", type: "part_of" },
    { source: HEAD_NODE_ID, target: "skull", type: "has_part" },
    { source: HEAD_NODE_ID, target: "brain", type: "contains" },
    { source: HEAD_NODE_ID, target: "left-ciliary-ganglion", type: "contains" },
    { source: HEAD_NODE_ID, target: "right-ciliary-ganglion", type: "contains" },
  ],
};
