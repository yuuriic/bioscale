import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateSceneDefinitions } from "@/experience/scenes/scene-registry";
import { originalSource } from "./delivery-variants";
import { createApplicationExperience } from "./experience-config";
import { describeAnatomicalDestinations, describeLayers, describeLayerStructures } from "./exploration-view-model";
import { anatomySourceScenes } from "./global-anatomy-scene";

interface GlbFile { path: string; bytes: number; sha256: string }

const baseline = createApplicationExperience();
const globalScene = baseline.scenes.getScene("anatomy")!;
const layout = (id: string) => createApplicationExperience({ initialNodeId: id, mode: "explore" });
/** Camadas à vista quando a cena abre: nem ocultas nem dentro de outra opaca. */
const visibleIds = (id: string) => baseline.scenes.getScene(id)!.layers
  .filter(layer => !layer.initiallyHidden && layer.enclosedBy === undefined).map(layer => layer.id);

describe("global anatomy", () => {
  it("keeps the published inventory synchronized with the catalog, scenes and actual GLBs", () => {
    const inventory = JSON.parse(readFileSync(new URL("../../docs/anatomy/global-inventory.v1.json", import.meta.url), "utf8")) as {
      assets: (GlbFile & { id: string; reference: string; selectableNodes: string[]; original?: GlbFile })[];
      archived: GlbFile[];
      scenes: { id: string; assets: string[]; references: string[] }[];
    };
    expect(inventory.assets.map(asset => asset.id).sort()).toEqual(baseline.assets.assets.map(asset => asset.assetId).sort());
    expect(inventory.scenes.map(scene => scene.id).sort()).toEqual(baseline.scenes.scenes.map(scene => scene.nodeId).sort());
    for (const asset of inventory.assets) {
      expect(asset.path, asset.id).toBe("public" + baseline.assets.getAsset(asset.id)!.source);
      // A variante de entrega (ADR 0018) guarda o registro do original que a gerou.
      expect(asset.original?.path ?? asset.path, asset.id).toBe(originalSource(asset.path));
    }
    for (const file of [...inventory.assets, ...inventory.assets.flatMap(({ original }) => original ?? []), ...inventory.archived]) {
      const bytes = readFileSync(new URL("../../" + file.path, import.meta.url));
      expect(bytes.length, file.path).toBe(file.bytes);
      expect(createHash("sha256").update(bytes).digest("hex"), file.path).toBe(file.sha256);
    }
    const byId = new Map(inventory.assets.map(asset => [asset.id, asset]));
    for (const scene of inventory.scenes) {
      const definition = baseline.scenes.getScene(scene.id)!;
      expect(scene.assets).toEqual(definition.assets.map(asset => asset.assetId));
      expect(scene.references.sort()).toEqual([...new Set(scene.assets.map(id => byId.get(id)!.reference))].sort());
      for (const asset of definition.assets) {
        const rows = byId.get(asset.assetId)!.selectableNodes;
        for (const object of asset.objects ?? []) expect(rows, asset.assetId).toContain(object.nodeId);
      }
    }
  });

  it("references the exact union of the qualified BodyParts3D views without duplicating catalog files", () => {
    expect(baseline.assets.assets).toHaveLength(112);
    const byId = new Map(anatomySourceScenes.flatMap(id => baseline.scenes.getScene(id)!.assets.map(asset => [asset.assetId, asset] as const)));
    expect(globalScene.assets.map(({ assetId }) => assetId).sort()).toEqual([...byId.keys()].sort());
    expect(globalScene.assets).toHaveLength(50);
    for (const asset of globalScene.assets) {
      expect(asset.assetId.startsWith("bp3d-"), asset.assetId).toBe(true);
      expect(asset.objects, asset.assetId).toEqual(byId.get(asset.assetId)?.objects);
    }
    const ids = globalScene.assets.flatMap(a => a.objects?.map(object => object.nodeId) ?? []);
    expect(new Set(ids).size).toBe(727);
    expect(globalScene.layerGroups?.filter(g => g.kind === "region").flatMap(g => g.layerIds).sort())
      .toEqual(globalScene.layers.map(layer => layer.id).sort());
  });

  it("opens with every layer showing, and leaves both HRA individuals independent", () => {
    const visible = visibleIds("anatomy");
    expect(visible).toEqual(globalScene.layers.map(({ id }) => id));
    const bytes = globalScene.assets
      .reduce((sum, { assetId }) => sum + statSync(new URL(
        "../../public" + baseline.assets.getAsset(assetId)!.source, import.meta.url,
      )).size, 0);
    // O custo de abrir com tudo ligado, nas variantes comprimidas (ADR 0018 e 0033).
    expect(bytes).toBe(29_638_788);
    expect(visibleIds("human")).toEqual(["surface"]);
    const human = baseline.scenes.getScene("human")!;
    expect(human.layers.map(l => l.id).filter(id => id.startsWith("hra-"))).toHaveLength(22);
    expect(human.assets.some(a => /bp3d|ovary|uterus|uterine-tube/.test(a.assetId))).toBe(false);
    expect(baseline.scenes.getScene("female-reproductive-system")!.assets.every(a => /^hra-(ovary|uterus|uterine-tube)/.test(a.assetId))).toBe(true);
  });

  it("only permits explicit sharing among systems, not duplicated regions", () => {
    const invalid = { ...globalScene, sharedSystemLayerIds: [] };
    const codes = validateSceneDefinitions([invalid], baseline.graph);
    expect(codes.map(c => c.code)).toEqual(Array.from({ length: 4 }, () => "overlapping_layer_groups"));
    const groups = globalScene.layerGroups!;
    const region = groups.find(g => g.kind === "region")!;
    expect(validateSceneDefinitions([{ ...globalScene, layerGroups: [...groups, { ...region, id: "other" }] }], baseline.graph)
      .every(c => c.code === "overlapping_layer_groups" && c.kind === "region")).toBe(true);
    const unknown = [...globalScene.sharedSystemLayerIds!, "not-a-system-layer"];
    expect(validateSceneDefinitions([{ ...globalScene, sharedSystemLayerIds: unknown }], baseline.graph)).toContainEqual({
      code: "invalid_shared_system_layer", nodeId: "anatomy", layerId: "not-a-system-layer",
    });
  });

  it("changes a whole group at once and restores its opening", () => {
    const { runtime, graph, scenes } = layout("anatomy");
    const scene = scenes.getScene("anatomy")!;
    const view = () => describeLayers(scene, runtime.layers.getState(), describeLayerStructures(graph, scene));
    let events = 0;
    runtime.subscribe(() => { events++; });
    const layers = runtime.layers;
    layers.hideGroup("global-muscular");
    expect(events).toBe(1);
    const system = () => view().groups!.systems.find(group => group.id === "global-muscular")!;
    expect(system().visibleCount).toBe(0);
    layers.showGroup("global-muscular");
    expect(events).toBe(2);
    expect(system().visibleCount).toBe(15);
    layers.setTransparent("shoulder-arm", true);
    expect(system().transparent).toBe("mixed");
    layers.resetGroup("global-muscular");
    expect(system().visibleCount).toBe(15);
    expect(system().transparent).toBe(false);
  });

  it("treats actions on a shared layer as one state with last explicit action taking effect", () => {
    const { runtime, scenes } = layout("human");
    const scene = scenes.getScene("human")!;
    const state = () => describeLayers(scene, runtime.layers.getState());
    const systems = () => state().groups!.systems;
    const pancreas = () => state().layers.find(({ id }) => id === "hra-pancreas")!;
    runtime.layers.hideGroup("internal-digestion");
    expect(pancreas().visible).toBe(false);
    runtime.layers.showGroup("internal-endocrine");
    expect(pancreas().visible).toBe(true);
    expect(systems().find(g => g.id === "internal-digestion")?.visibleCount).toBe(1);
    runtime.layers.setGroupTransparent("internal-digestion", true);
    expect(systems().find(g => g.id === "internal-endocrine")?.transparent).toBe(true);
    runtime.layers.isolateGroup("internal-endocrine");
    expect(state().isolatedGroupId).toBe("internal-endocrine");
    runtime.layers.hideGroup("internal-digestion");
    expect(pancreas().visible).toBe(false);
    expect(state().isolatedGroupId).toBeUndefined();
    runtime.layers.reset();
    expect(state().layers.every(l => l.visible)).toBe(true);
    expect(scene.assets.filter(a => a.assetId === "hra-pancreas")).toHaveLength(1);
  });

  it("parcels the selection view by effective isolation and maintains camera reset", () => {
    const { runtime, graph, scenes } = layout("anatomy");
    const scene = scenes.getScene("anatomy")!;
    const initial = runtime.camera.getState();
    const structures = describeLayerStructures(graph, scene);
    const projection = () => describeLayers(scene, runtime.layers.getState(), structures);
    const regional = scene.layerGroups!.find(group => group.id === "global-pelvis")!;
    runtime.layers.showGroup(regional.id);
    runtime.layers.isolateGroup(regional.id);
    const visible = projection().layers.filter(layer => (layer.structures?.length ?? 0) > 0);
    expect(visible.length).toBeGreaterThan(1);
    expect(visible.every(layer => regional.layerIds.includes(layer.id))).toBe(true);
    expect(runtime.camera.getState()).toBe(initial);
    runtime.camera.setPositionAndTarget(regional.focus!.position, regional.focus!.target);
    expect(runtime.camera.getState().target).toEqual(regional.focus!.target);
    runtime.camera.reset();
    expect(runtime.camera.getState()).toBe(initial);
  });

  it("links the reference contexts without transitions or changes to the existing journeys", () => {
    const { graph, scenes, guided, transitions } = baseline;
    expect(describeAnatomicalDestinations(graph, scenes, "human")).toContainEqual({
      nodeId: "anatomy", label: "Atlas integrado (outro modelo anatômico)",
    });
    expect(describeAnatomicalDestinations(graph, scenes, "anatomy")).toContainEqual({
      nodeId: "female-reproductive-system", label: "Sistema reprodutor feminino (referência feminina)",
    });
    expect(describeAnatomicalDestinations(graph, scenes, "anatomy")?.some(d => d.nodeId === "human")).toBe(true);
    expect(transitions.some(t => t.from === "anatomy" || t.to === "anatomy")).toBe(false);
    expect(guided.experiences.map(j => j.id)).toEqual(["do-corpo-ao-dna"]);
  });
});
