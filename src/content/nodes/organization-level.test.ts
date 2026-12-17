import { describe, expect, it } from "vitest";
import { mvpBiologicalNodes } from "./mvp-nodes";
import { organizationLevelOf } from "@/biology/graph/organization-level";

const levelOf = (id: string) => organizationLevelOf(mvpBiologicalNodes.find((node) => node.id === id)!);

describe("organizationLevelOf", () => {
  it("gives every node of the dataset a level", () => {
    for (const node of mvpBiologicalNodes) {
      expect(organizationLevelOf(node), node.id).toBeDefined();
    }
  });

  it("separates parts of the cell, organelles and the material of the nucleus", () => {
    for (const id of ["neuronal-cell-body", "axon", "dendrite", "plasma-membrane"]) expect(levelOf(id), id).toBe("cell");
    for (const id of ["nucleus", "nucleolus", "mitochondrion", "golgi-apparatus", "rough-endoplasmic-reticulum", "nuclear-envelope"]) {
      expect(levelOf(id), id).toBe("organelle");
    }
    for (const id of ["chromatin", "chromosome", "nucleosome", "dna", "nuclear-pore-complex"]) expect(levelOf(id), id).toBe("molecule");
  });
});
