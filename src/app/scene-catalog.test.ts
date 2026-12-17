import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { describeScenes } from "./scene-catalog";

const { graph, scenes, transitions } = createApplicationExperience();
const regionOf = (sceneId: string, groupId: string) => scenes.getScene(sceneId)?.layerGroups?.find(({ id }) => id === groupId);

it("keeps the nuclear telomere out of the mitochondrial scene context", () => {
  const base = { graph, scenes, transitions };
  const fromOrganelle = describeScenes({ ...base, currentNodeId: "neuronal-cell-body", selectedNodeId: "mitochondrion" });
  expect(fromOrganelle.context?.scenes.map(({ nodeId }) => nodeId)).not.toContain("dna");
  const fromTelomere = describeScenes({ ...base, currentNodeId: "dna" });
  expect(fromTelomere.context?.scenes.map(({ nodeId }) => nodeId) ?? []).not.toContain("mitochondrion");
  expect(graph.getOutgoingRelations("mitochondrion").map(({ target }) => target)).toContain("dna");
});

describe("scenes offered for a region in focus", () => {
  // Bloco 09.2: a cabeça do corpo HRA e a do atlas não trazem o encéfalo; a cena da cabeça traz.
  it.each([["human", "internal-head"], ["anatomy", "global-head"]])("offers the head scene first for the head of %s", (sceneId, groupId) => {
    const region = regionOf(sceneId, groupId);
    expect(region, groupId).toBeDefined();
    const view = describeScenes({ graph, scenes, transitions, currentNodeId: sceneId, region });
    expect(view.context?.label).toBe("Na região cabeça e pescoço");
    expect(view.context?.scenes[0]?.nodeId).toBe("head-neuroanatomy");
    expect(new Set(view.context?.scenes.map(({ nodeId }) => nodeId)).size).toBe(view.context?.scenes.length);
  });

  it("offers only the scenes of the region's own structures when no other scene covers it", () => {
    const region = regionOf("anatomy", "global-thorax");
    const view = describeScenes({ graph, scenes, transitions, currentNodeId: "anatomy", region });
    expect(view.context?.scenes.map(({ nodeId }) => nodeId)).not.toContain("head-neuroanatomy");
  });
});
