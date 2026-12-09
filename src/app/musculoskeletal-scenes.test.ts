import { describe, expect, it } from "vitest";
import { validateSceneDefinitions } from "@/experience/scenes/scene-registry";
import { createApplicationExperience } from "./experience-config";
import { describeLayers, describeLayerStructures } from "./exploration-view-model";

const integrated = "musculoskeletal-system";

describe("production musculoskeletal composition", () => {
  it("reuses the 24 catalog assets, with independent system and region partitions", () => {
    const { scenes, assets } = createApplicationExperience();
    const scene = scenes.getScene(integrated)!;
    const atlases = ["skeletal-system", "muscular-system"].flatMap((id) => scenes.getScene(id)!.assets);
    expect(scene.assets).toEqual(atlases);
    expect(new Set(scene.assets.map(({ assetId }) => assets.getAsset(assetId)?.source)).size).toBe(24);
    expect(scene.layerGroups?.filter(({ kind }) => kind === "system").map(({ layerIds }) => layerIds.length)).toEqual([9, 15]);
    expect(scene.layerGroups?.filter(({ kind }) => kind === "region")).toHaveLength(8);
    for (const kind of ["system", "region"]) {
      expect(scene.layerGroups?.filter((group) => group.kind === kind).flatMap(({ layerIds }) => [...layerIds]).sort())
        .toEqual(scene.layers.map(({ id }) => id).sort());
    }
    expect(scene.layers.filter(({ initiallyHidden }) => initiallyHidden).map(({ id }) => id)).toEqual([
      "head", "back-deep", "thoracic-wall", "forearm-deep",
    ]);
  });

  it("validates group membership before creating a scene", () => {
    const { graph, scenes } = createApplicationExperience();
    const scene = scenes.getScene(integrated)!;
    const sameSystem = { ...scene.layerGroups![0]!, id: "clone" };
    const group = { ...sameSystem, id: "invalid", layerIds: ["missing"] };
    const issues = validateSceneDefinitions([{ ...scene, layerGroups: [...scene.layerGroups!, sameSystem, group] }], graph);
    expect(issues).toContainEqual({ code: "invalid_layer_group", nodeId: integrated, groupId: "invalid" });
    expect(issues).toContainEqual({
      code: "overlapping_layer_groups", nodeId: integrated, kind: "system", layerId: "region-skull",
    });
  });

  it("notifies once per group action and restores defaults without touching other systems", () => {
    const { runtime } = createApplicationExperience({ initialNodeId: integrated, mode: "explore" });
    const layers = runtime.layers;
    let notices = 0;
    runtime.subscribe(() => { notices++; });
    const visible = () => layers.getState().layers.filter(({ visible }) => visible).length;
    expect(visible()).toBe(20);
    layers.hideGroup("group-muscular");
    expect(visible()).toBe(9);
    expect(notices).toBe(1);
    layers.isolateGroup("group-muscular");
    layers.isolate("thigh");
    expect(layers.getState().isolatedGroup).toBeUndefined();
    expect(layers.getState().isolatedLayerId).toBeUndefined();
    expect(notices).toBe(1);
    layers.showGroup("group-muscular");
    expect(visible()).toBe(20);
    layers.showGroup("group-muscular", true);
    expect(visible()).toBe(24);
    layers.setGroupTransparent("group-muscular", true);
    expect(layers.getState().layers.filter(({ transparent }) => transparent)).toHaveLength(15);
    layers.resetGroup("group-muscular");
    expect(visible()).toBe(20);
    expect(layers.getState().layers.every(({ transparent }) => !transparent)).toBe(true);
    expect(notices).toBe(5);
  });

  it("reports mixed transparency and exposes only structures in visible layers under isolation", () => {
    const { runtime, scenes, graph } = createApplicationExperience({ initialNodeId: integrated, mode: "explore" });
    const scene = scenes.getScene(integrated);
    const structures = describeLayerStructures(graph, scene);
    const view = () => describeLayers(scene, runtime.layers.getState(), structures);
    runtime.layers.setTransparent("thigh", true);
    expect(view().groups?.systems.find(({ id }) => id === "group-muscular")?.transparent).toBe("mixed");
    runtime.layers.isolateGroup("group-hands");
    expect(view().layers.filter(({ structures }) => structures?.length).map(({ id }) => id)).toEqual(["region-hand-bones", "hand"]);
    runtime.layers.hideGroup("group-hands");
    expect(view().isolatedGroupId).toBeUndefined();
    expect(view().layers.some(({ structures }) => (structures?.length ?? 0) > 0)).toBe(true);
    runtime.layers.reset();
    expect(view().layers.find(({ id }) => id === "forearm-deep")?.structures).toBeUndefined();
  });
});
