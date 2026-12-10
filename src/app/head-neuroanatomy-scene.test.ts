import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { HEAD_NODE_ID } from "@/content/nodes/anatomy/head";
import { createApplicationExperience } from "./experience-config";
import { describeLayers, describeLayerStructures } from "./exploration-view-model";

function createHeadExperience() {
  const experience = createApplicationExperience({ initialNodeId: HEAD_NODE_ID, mode: "explore" });
  return { ...experience, scene: experience.scenes.getScene(HEAD_NODE_ID)! };
}

describe("regional head composition", () => {
  it("partitions the eleven original BodyParts3D assets without registering copies or HRA assets", () => {
    const { scene, assets } = createHeadExperience();
    expect(assets.assets).toHaveLength(115);
    expect(scene.assets).toHaveLength(11);
    const sources = scene.assets.map(({ assetId }) => assets.getAsset(assetId)!.source);
    expect(sources.every((source) => /\/bp3d-.*\.v1\.glb$/.test(source))).toBe(true);
    expect(new Set(sources).size).toBe(11);
    const expectedLayers = scene.layers.map(({ id }) => id).sort();
    for (const kind of ["system", "region"]) {
      const groups = scene.layerGroups!.filter((group) => group.kind === kind);
      expect(groups).toHaveLength(kind === "system" ? 4 : 3);
      expect(groups.flatMap(({ layerIds }) => layerIds).sort()).toEqual(expectedLayers);
    }
  });

  it("opens with four visible layers and under 4 MB of geometry", () => {
    const { runtime, scene, assets } = createHeadExperience();
    const visible = runtime.layers.getState().layers.filter((layer) => layer.visible).map(({ layerId }) => layerId);
    expect(visible).toEqual(["left-hemisphere", "right-hemisphere", "orbit-left", "orbit-right"]);
    const bytes = scene.assets.filter(({ layerId }) => visible.includes(layerId!)).reduce((total, { assetId }) => {
      const source = assets.getAsset(assetId)!.source;
      return total + statSync(fileURLToPath(new URL(`../../public${source}`, import.meta.url))).size;
    }, 0);
    // 2.472.056 B nos originais; a entrega usa as variantes comprimidas (ADR 0018).
    expect(bytes).toBe(966_864);
    expect(bytes).toBeLessThan(4_000_000);
  });

  it("notifies once per system change and isolates a region across systems without selecting hidden objects", () => {
    const { runtime, graph, scene } = createHeadExperience();
    const structures = describeLayerStructures(graph, scene);
    const view = () => describeLayers(scene, runtime.layers.getState(), structures);
    let notifications = 0;
    runtime.subscribe(() => { notifications++; });
    const { layers } = runtime;
    layers.showGroup("head-bones");
    expect(notifications).toBe(1);
    layers.showGroup("head-muscles");
    layers.setTransparent("orbit-left", true);
    expect(view().groups?.systems.find(({ id }) => id === "head-peripheral")?.transparent).toBe("mixed");
    layers.isolateGroup("head-orbits");
    expect(notifications).toBe(4);
    expect(view().layers.filter(({ structures: entries }) => entries?.length).map(({ id }) => id))
      .toEqual(["head", "orbit-left", "orbit-right"]);
    expect(view().layers.find(({ id }) => id === "orbit-left")?.structures).toContainEqual({
      nodeId: "left-trochlear-nerve", name: "Nervo troclear esquerdo (IV)",
    });
    layers.reset();
    expect(notifications).toBe(5);
    expect(view().isolatedGroupId).toBeUndefined();
    expect(view().layers.find(({ id }) => id === "head")?.structures).toBeUndefined();
  });

  it("declares the ipsilateral association from the scientific source and never creates a geometric scale transition", () => {
    const { graph, transitions } = createHeadExperience();
    for (const side of ["left", "right"]) {
      const nerve = `${side}-trochlear-nerve`;
      expect(graph.getOutgoingRelations(nerve)).toContainEqual({
        source: nerve, target: `${side}-superior-oblique`, type: "associated_with",
      });
      expect(graph.getNode(nerve)?.educationalContent?.sources.some(({ id }) => id === "ncbi-trochlear-nerve")).toBe(true);
    }
    expect(transitions.some(({ from, to }) => from === HEAD_NODE_ID || to === HEAD_NODE_ID ||
      (to === "nervous-tissue" && (from === "brain" || from === "peripheral-nervous-system")))).toBe(false);
  });

  it("keeps the last visible group when a collective operation would empty the scene", () => {
    const { scene, runtime } = createHeadExperience();
    const { layers } = runtime;
    layers.showGroup("head-bones");
    layers.hideGroup("head-central");
    layers.hideGroup("head-peripheral");
    const withSkull = layers.getState();
    const bones = describeLayers(scene, withSkull).groups?.systems.find(({ id }) => id === "head-bones");
    expect(bones).toMatchObject({ canHide: false, canRestore: false });
    layers.hideGroup("head-bones");
    layers.resetGroup("head-bones");
    expect(layers.getState()).toBe(withSkull);
    layers.reset();
    expect(layers.getState().layers.filter(({ visible }) => visible)).toHaveLength(4);
  });
});
