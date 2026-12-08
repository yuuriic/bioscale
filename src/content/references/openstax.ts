import type { ScientificReference } from "@/biology/graph/scientific-reference";

const ANATOMY_AND_PHYSIOLOGY_2E =
  "Betts JG, Young KA, Wise JA, Johnson E, Poe B, Kruse DH, Korol O, Johnson JE, Womble M, DeSaix P. Anatomy and Physiology 2e. Houston (TX): OpenStax; 2022.";

const BIOLOGY_2E = "Clark MA, Douglas M, Choi J. Biology 2e. Houston (TX): OpenStax; 2018.";

export const openStaxAnatomyStructuralOrganization: ScientificReference = {
  id: "openstax-anatomy-physiology-2e-1-2",
  citation: `${ANATOMY_AND_PHYSIOLOGY_2E} Section 1.2, Structural Organization of the Human Body.`,
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/1-2-structural-organization-of-the-human-body",
  accessedOn: "2026-09-28",
};

export const openStaxAnatomyNervousSystem: ScientificReference = {
  id: "openstax-anatomy-physiology-2e-12-1",
  citation: `${ANATOMY_AND_PHYSIOLOGY_2E} Section 12.1, Basic Structure and Function of the Nervous System.`,
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/12-1-basic-structure-and-function-of-the-nervous-system",
  accessedOn: "2026-09-28",
};

export const openStaxAnatomyNervousTissue: ScientificReference = {
  id: "openstax-anatomy-physiology-2e-12-2",
  citation: `${ANATOMY_AND_PHYSIOLOGY_2E} Section 12.2, Nervous Tissue.`,
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/12-2-nervous-tissue",
  accessedOn: "2026-09-28",
};

export const openStaxAnatomyCentralNervousSystem: ScientificReference = {
  id: "openstax-anatomy-physiology-2e-13-2",
  citation: `${ANATOMY_AND_PHYSIOLOGY_2E} Section 13.2, The Central Nervous System.`,
  url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system",
  accessedOn: "2026-09-28",
};

export const openStaxBiologyEukaryoticCells: ScientificReference = {
  id: "openstax-biology-2e-4-3",
  citation: `${BIOLOGY_2E} Section 4.3, Eukaryotic Cells.`,
  url: "https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells",
  // Reconsultada no Bloco 05 para as estruturas do núcleo e as organelas.
  accessedOn: "2026-12-08",
};

export const openStaxBiologyEndomembraneSystem: ScientificReference = {
  id: "openstax-biology-2e-4-4",
  citation: `${BIOLOGY_2E} Section 4.4, The Endomembrane System and Proteins.`,
  url: "https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins",
  accessedOn: "2026-12-08",
};

export const openStaxBiologyDnaStructure: ScientificReference = {
  id: "openstax-biology-2e-14-2",
  citation: `${BIOLOGY_2E} Section 14.2, DNA Structure and Sequencing.`,
  url: "https://openstax.org/books/biology-2e/pages/14-2-dna-structure-and-sequencing",
  // Reconsultada no Bloco 06B para a dupla hélice e o nucleossomo.
  accessedOn: "2026-12-08",
};

export const openStaxBiologyCellDivision: ScientificReference = {
  id: "openstax-biology-2e-10-1",
  citation: `${BIOLOGY_2E} Section 10.1, Cell Division.`,
  url: "https://openstax.org/books/biology-2e/pages/10-1-cell-division",
  accessedOn: "2026-12-08",
};

export const openStaxBiologyCellCycle: ScientificReference = {
  id: "openstax-biology-2e-10-2",
  citation: `${BIOLOGY_2E} Section 10.2, The Cell Cycle.`,
  url: "https://openstax.org/books/biology-2e/pages/10-2-the-cell-cycle",
  accessedOn: "2026-12-08",
};
