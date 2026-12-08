import type { BiologicalNode } from "@/biology/graph/biological-node";
import {
  openStaxAnatomyCentralNervousSystem,
  openStaxAnatomyNervousSystem,
} from "@/content/references/openstax";
import { uberonSpinalCord } from "@/content/references/uberon";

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
      "A medula espinal faz parte do sistema nervoso central e fica na cavidade vertebral da coluna vertebral. O tronco encefálico a conecta ao encéfalo.",
    characteristics: [
      "É descrita em regiões cervical, torácica, lombar e sacral, nomeadas como as regiões da coluna vertebral.",
      "Não ocupa todo o comprimento da coluna vertebral: deixa de crescer significativamente depois do primeiro ou do segundo ano de vida, enquanto o esqueleto continua crescendo.",
      "Em corte transversal, a substância cinzenta tem um contorno semelhante à letra H.",
    ],
    sources: [openStaxAnatomyNervousSystem, openStaxAnatomyCentralNervousSystem],
    reviewStatus: "pending_review",
  },
  relations: [{ source: "spinal-cord", target: "nervous-tissue", type: "composed_of" }],
};
