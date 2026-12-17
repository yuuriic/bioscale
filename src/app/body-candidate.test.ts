import { describe, expect, it } from "vitest";
import { createAssetCatalog } from "@/assets/registry/asset-catalog";
import { createBiologicalGraph } from "@/biology/graph/biological-graph";
import { mvpBiologicalNodes } from "@/content/nodes/mvp-nodes";
import { createGuidedExperienceRegistry } from "@/experience/guided/guided-experience";
import { createSceneRegistry } from "@/experience/scenes/scene-registry";
import { createSceneTransitions } from "@/experience/transitions/scene-transition";
import {
  BODY_CANDIDATE, withBodyCandidateAssets, withBodyCandidateJourneys, withBodyCandidateScenes, withBodyCandidateTransitions,
} from "./body-candidate";
import { assertSceneAssetsInCatalog, createApplicationExperience } from "./experience-config";

const product = createApplicationExperience();

describe("body candidate", () => {
  it("is off in the product, where it changes nothing", () => {
    expect(BODY_CANDIDATE).toBe(false);
    const { scenes: { scenes }, assets: { assets }, transitions, guided: { experiences } } = product;
    expect(withBodyCandidateScenes(scenes)).toBe(scenes);
    expect(withBodyCandidateAssets(assets)).toBe(assets);
    expect(withBodyCandidateTransitions(transitions)).toBe(transitions);
    expect(withBodyCandidateJourneys(experiences)).toBe(experiences);
    expect(assets.some(({ source }) => source.includes("/candidates/"))).toBe(false);
  });

  it("is a valid composition when on, with the other scenes untouched", () => {
    const graph = createBiologicalGraph(mvpBiologicalNodes);
    const scenes = createSceneRegistry(withBodyCandidateScenes(product.scenes.scenes, true), graph);
    const assets = createAssetCatalog(withBodyCandidateAssets(product.assets.assets, true));
    assertSceneAssetsInCatalog(scenes, assets);
    createSceneTransitions(withBodyCandidateTransitions(product.transitions, true), scenes);
    const guided = createGuidedExperienceRegistry(withBodyCandidateJourneys(product.guided.experiences, true), scenes, graph);
    const steps = guided.experiences[0]!.steps;
    expect(steps.map(({ id }) => id)).toEqual(product.guided.experiences[0]!.steps.map(({ id }) => id));
    expect(steps[1]).toMatchObject({ id: "medula-no-corpo", sceneNodeId: "human", lead: expect.stringContaining("não tem uma malha") });
    expect(steps[1]?.highlight).toBeUndefined();
    for (const scene of product.scenes.scenes) {
      if (scene.nodeId !== "human") expect(scenes.getScene(scene.nodeId)).toEqual(scene);
    }
  });

  it("does not mix the two anatomical references in the same body", () => {
    const body = withBodyCandidateScenes(product.scenes.scenes, true).find(({ nodeId }) => nodeId === "human")!;
    for (const { assetId } of body.assets) {
      expect(assetId).toMatch(/^bp3d-/);
    }
  });

  it("opens with the skin, which hides what is inside, and leaves the rest off", () => {
    const body = withBodyCandidateScenes(product.scenes.scenes, true).find(({ nodeId }) => nodeId === "human")!;
    for (const { id, enclosedBy, initiallyHidden } of body.layers) {
      expect(id === "surface" || enclosedBy === "surface" || initiallyHidden === true, id).toBe(true);
    }
  });
});
