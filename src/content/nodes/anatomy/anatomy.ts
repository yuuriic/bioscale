import type { BiologicalNode } from "@/biology/graph/biological-node";
import { openStaxAnatomyStructuralOrganization } from "@/content/references/openstax";
import { bodyParts } from "./skeletal";

export const ANATOMY_NODE_ID = "anatomy";

export const anatomicalOrganization: BiologicalNode = {
  id: ANATOMY_NODE_ID,
  name: "Sistemas anatômicos humanos",
  domain: "anatomy",
  type: "anatomical_structure",
  educationalContent: {
    summary: "Órgãos e outras estruturas se organizam em sistemas que desempenham funções relacionadas. Algumas estruturas participam de mais de um sistema, como o pâncreas e as gônadas.",
    characteristics: [
      "Use as regiões para comparar posições relativas e os sistemas para investigar uma função. O recorte traz os elementos qualificados da referência BodyParts3D.",
      "A geometria representa posição e forma macroscópicas. As relações de irrigação, drenagem e inervação dependem de evidência anatômica.",
    ],
    sources: [openStaxAnatomyStructuralOrganization, bodyParts],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: ANATOMY_NODE_ID, type: "part_of", target: "human" },
    ...[
      "skeletal-system", "muscular-system", "nervous-system", "cardiovascular-system", "respiratory-system",
      "digestive-system", "urinary-system", "endocrine-system", "lymphatic-system", "reproductive-system",
    ].map((target) => ({ source: ANATOMY_NODE_ID, type: "has_part" as const, target })),
  ],
};
