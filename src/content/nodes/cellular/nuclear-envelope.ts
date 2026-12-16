import type { BiologicalNode } from "@/biology/graph/biological-node";
import { goNuclearEnvelope } from "@/content/references/ontology-terms";
import {
  openStaxBiologyEndomembraneSystem,
  openStaxBiologyEukaryoticCells,
} from "@/content/references/openstax";

/**
 * Envelope nuclear inteiro (GO:0005635). As membranas nucleares interna e
 * externa são descritas aqui, sem nós próprios: nenhuma cena as torna
 * selecionáveis separadamente.
 */
export const nuclearEnvelope: BiologicalNode = {
  id: "nuclear-envelope",
  name: "Envelope nuclear",
  domain: "cellular",
  type: "cellular_structure",
  // Parte do núcleo (GO:0005635, envoltório de organela).
  organizationLevel: "organelle",
  educationalContent: {
    summary:
      "O envelope nuclear é a membrana dupla que forma a parte mais externa do núcleo e separa seu conteúdo do citoplasma.",
    characteristics: [
      "É formado pelas membranas nucleares interna e externa, separadas pelo espaço perinuclear, de 20 a 40 nm de largura.",
      "É sustentado pela lâmina nuclear e contém complexos de poro nuclear, que regulam o transporte de moléculas.",
      "A membrana do retículo endoplasmático é contínua com o envelope nuclear.",
    ],
    sources: [openStaxBiologyEukaryoticCells, goNuclearEnvelope, openStaxBiologyEndomembraneSystem],
    reviewStatus: "pending_review",
  },
  relations: [{ source: "nuclear-envelope", target: "nuclear-pore-complex", type: "has_part" }],
  externalIds: [{ scheme: "GO", id: "GO:0005635", source: goNuclearEnvelope }],
};
