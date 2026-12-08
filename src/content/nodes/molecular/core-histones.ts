import type { BiologicalNode } from "@/biology/graph/biological-node";
import { lugerNucleosomeCoreParticle1997 } from "@/content/references/literature";
import { openStaxBiologyDnaStructure } from "@/content/references/openstax";
import { pdbEntry1kx5 } from "@/content/references/protein-data-bank";

/**
 * Histonas centrais do octâmero do nucleossomo. O comprimento citado é o da
 * cadeia depositada na estrutura 1KX5 (histonas de Xenopus laevis), não um
 * valor universal: variantes e espécies diferem.
 */
function coreHistone(variant: "H2A" | "H2B" | "H3" | "H4", residues: number): BiologicalNode {
  return {
    id: `histone-${variant.toLowerCase()}`,
    name: `Histona ${variant}`,
    domain: "molecular",
    type: "protein",
    educationalContent: {
      summary: `A histona ${variant} é uma das quatro histonas centrais; duas moléculas de ${variant} integram o octâmero de histonas de cada nucleossomo.`,
      characteristics: [
        "As histonas centrais são proteínas conservadas na evolução e ricas em aminoácidos básicos.",
        "As interações entre histonas e entre histonas e DNA dependem do domínio de dobra de histona e de elementos estruturais que se estendem a partir dele.",
        "A cauda amino-terminal passa sobre e entre as voltas do DNA enrolado no octâmero.",
        `Na estrutura 1KX5, de histonas da rã Xenopus laevis, cada cadeia de ${variant} tem ${residues} aminoácidos.`,
      ],
      sources: [openStaxBiologyDnaStructure, lugerNucleosomeCoreParticle1997, pdbEntry1kx5],
      reviewStatus: "pending_review",
    },
    relations: [],
  };
}

export const histoneH2a = coreHistone("H2A", 128);
export const histoneH2b = coreHistone("H2B", 125);
export const histoneH3 = coreHistone("H3", 135);
export const histoneH4 = coreHistone("H4", 102);
