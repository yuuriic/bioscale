import type { BiologicalNode } from "@/biology/graph/biological-node";
import { goNuclearPore } from "@/content/references/ontology-terms";
import { openStaxBiologyEukaryoticCells } from "@/content/references/openstax";

export const nuclearPoreComplex: BiologicalNode = {
  id: "nuclear-pore-complex",
  name: "Complexo de poro nuclear",
  domain: "cellular",
  type: "cellular_structure",
  // Complexo proteico do núcleo (GO:0005643, "nuclear protein-containing complex").
  organizationLevel: "molecule",
  educationalContent: {
    summary:
      "O complexo de poro nuclear é um complexo de proteínas que forma uma abertura no envelope nuclear, onde as membranas nucleares interna e externa se unem.",
    characteristics: [
      "Os poros controlam a passagem de íons, moléculas e RNA entre o nucleoplasma e o citoplasma.",
    ],
    sources: [goNuclearPore, openStaxBiologyEukaryoticCells],
    reviewStatus: "pending_review",
  },
  relations: [],
  externalIds: [{ scheme: "GO", id: "GO:0005643", source: goNuclearPore }],
};
