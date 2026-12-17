import type { BiologicalNode } from "@/biology/graph/biological-node";
import { lugerNucleosomeCoreParticle1997 } from "@/content/references/literature";
import { openStaxBiologyDnaStructure } from "@/content/references/openstax";
import { pdbEntry6ke9, somanTelomericNucleosome2020 } from "@/content/references/protein-data-bank";

/**
 * Histonas centrais do octâmero do nucleossomo. O comprimento citado é o da
 * sequência depositada para a entidade no PDB 6KE9, não um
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
        // Bloco 10.1 (F01): as sequências depositadas começam depois da maior parte da cauda (UniProt × RCSB).
        `No PDB 6KE9, a sequência depositada da histona humana ${variant} tem ${residues} resíduos e não inclui a maior parte da cauda amino-terminal. Por isso, as caudas descritas acima não aparecem no modelo. As duas cópias podem ter regiões distintas com coordenadas disponíveis.`,
      ],
      sources: [openStaxBiologyDnaStructure, lugerNucleosomeCoreParticle1997, pdbEntry6ke9, somanTelomericNucleosome2020],
      reviewStatus: "pending_review",
    },
    relations: [],
  };
}

export const histoneH2a = coreHistone("H2A", 105);
export const histoneH2b = coreHistone("H2B", 95);
export const histoneH3 = coreHistone("H3", 96);
export const histoneH4 = coreHistone("H4", 87);
