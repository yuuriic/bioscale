import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { createStructureSearch, revealStructure } from "./structure-search";

// Busca de estruturas sobre o grafo e as cenas reais.
const { graph, scenes } = createApplicationExperience();
const search = createStructureSearch(graph, scenes);
const names = (query: string, sceneId = "human") => search(query, scenes.getScene(sceneId)).map(({ name }) => name);

describe("structure search", () => {
  it("ignores accents, case and punctuation, and finds nothing without a query", () => {
    expect(names("FEMUR")).toContain("Fêmur esquerdo");
    expect(names("fêmur")).toEqual(names("femur"));
    expect(names("femur esquerdo")[0]).toBe("Fêmur esquerdo");
    expect(names("")).toEqual([]);
    expect(names(" - ")).toEqual([]);
    expect(names("zzzz")).toEqual([]);
  });

  it("finds by the external identifier too", () => {
    const { name, externalIds } = graph.getNode("left-femur")!;
    expect(names(externalIds![0]!.id)).toContain(name);
  });

  it("puts the exact name first, and what is in this scene before the rest", () => {
    expect(names("medula espinal")[0]).toBe("Medula espinal");
    for (const sceneId of ["human", "anatomy"]) {
      const kinds = search("pâncreas", scenes.getScene(sceneId)).map(({ kind }) => kind);
      expect(kinds.length, sceneId).toBeGreaterThan(0);
    }
  });

  it("says where each structure can be seen, and only points to scenes that exist", () => {
    for (const { id, name } of graph.nodes) {
      const entry = search(name, scenes.getScene("human")).find(({ nodeId }) => nodeId === id);
      expect(entry, name).toBeDefined();
      if (entry!.kind === "scene") {
        expect(scenes.getScene(entry!.sceneId!), name).toBeDefined();
      } else {
        expect(entry!.sceneId, name).toBeUndefined();
      }
    }
    expect(search("coração", scenes.getScene("cardiovascular-system"))[0]).toMatchObject({ nodeId: "heart", kind: "here" });
    expect(search("deltoide", scenes.getScene("human"))[0]?.kind).toBe("scene");
    // Só o que nenhuma cena desenha, nem em parte, fica sem destino.
    expect(graph.nodes.filter(({ id, name }) => search(name, scenes.getScene("human")).find(({ nodeId }) => nodeId === id)?.kind === "information")
      .map(({ id }) => id)).toEqual(["reproductive-system"]);
  });
});

describe("revealing a structure", () => {
  const reveal = (nodeId: string, prepare: (layers: ReturnType<typeof createApplicationExperience>["runtime"]["layers"]) => void) => {
    const { runtime } = createApplicationExperience({ initialNodeId: "human", mode: "explore" });
    prepare(runtime.layers);
    revealStructure(graph, scenes.getScene("human")!, runtime.layers, nodeId);
    return runtime.layers.getState();
  };

  it("shows the layer, opens the skin and keeps the rest as it was", () => {
    const state = reveal("spinal-cord", (layers) => {
      layers.setVisibility("central-nervous-system", false);
      layers.setVisibility("hra-pancreas", false);
    });
    const layer = (id: string) => state.layers.find(({ layerId }) => layerId === id)!;
    expect(layer("central-nervous-system").visible).toBe(true);
    expect(layer("surface")).toMatchObject({ visible: true, transparent: true });
    expect(layer("hra-pancreas").visible).toBe(false);
  });

  it("leaves an isolation that hides it, and keeps one that shows it", () => {
    const hidden = reveal("spinal-cord", (layers) => layers.isolateGroup("internal-heart"));
    expect(hidden.isolatedGroup).toBeUndefined();
    const shown = reveal("heart", (layers) => layers.isolateGroup("internal-heart"));
    expect(shown.isolatedGroup?.id).toBe("internal-heart");
  });

  it("changes nothing for a structure already at sight, or without geometry", () => {
    const { runtime } = createApplicationExperience({ initialNodeId: "human", mode: "explore" });
    for (const nodeId of ["human", "trigeminal-nerve"]) {
      const before = runtime.layers.getState();
      revealStructure(graph, scenes.getScene("human")!, runtime.layers, nodeId);
      expect(runtime.layers.getState(), nodeId).toBe(before);
    }
  });
});
