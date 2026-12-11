import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "@/app/experience-config";
import { hiddenLayersOf, selectionCoverage } from "@/app/selection-coverage";
import { SELECTION_HIGHLIGHT } from "@/rendering/selection/selection-highlight";
import { HIGHLIGHT_STUDIES, SELECTION_CASES } from "./highlight-studies";

describe("highlight lab", () => {
  it("starts with the highlight of the product", () => {
    expect(HIGHLIGHT_STUDIES.hybrid.profile).toBe(SELECTION_HIGHLIGHT);
    expect(Object.keys(HIGHLIGHT_STUDIES)[0]).toBe("hybrid");
  });

  it("compares selections that show what they say", () => {
    const { graph, scenes } = createApplicationExperience();
    for (const { id, scene: sceneId, nodeId, hide, surface } of SELECTION_CASES) {
      const { runtime } = createApplicationExperience();
      const scene = scenes.getScene(sceneId);
      expect(scene, id).toBeDefined();
      runtime.experience.enter(sceneId);
      if (hide !== undefined) runtime.layers.setVisibility(hide, false);
      if (surface !== undefined) runtime.layers.setTransparent("surface", surface === "transparent");
      const { kind, nodeIds } = selectionCoverage(graph, scene, nodeId);
      const { all, concealedBy } = hiddenLayersOf(scene!, runtime.layers.getState(), nodeIds);
      expect({ id, kind: kind === "none" ? "none" : "drawn", hidden: all, concealedBy }).toEqual({
        id,
        kind: id === "none" ? "none" : "drawn",
        hidden: id === "hidden" || id === "enclosed",
        concealedBy: id === "enclosed" ? "surface" : undefined,
      });
    }
  });
});
