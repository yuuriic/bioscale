import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { describeStructure } from "./exploration-view-model";
import { hiddenLayersOf, selectionCoverage } from "./selection-coverage";

const { graph, scenes, guided } = createApplicationExperience();
const coverage = (sceneId: string, nodeId: string) => selectionCoverage(graph, scenes.getScene(sceneId), nodeId);
const declaredIn = (sceneId: string) =>
  new Set(scenes.getScene(sceneId)!.assets.flatMap(({ objects = [] }) => objects.map(({ nodeId }) => nodeId)));

describe("selectionCoverage", () => {
  it("is the structure itself when the scene draws it", () => {
    expect(coverage("human", "left-femur")).toEqual({ kind: "direct", nodeIds: new Set(["left-femur"]) });
    expect(coverage("brain", "left-insula").kind).toBe(declaredIn("brain").has("left-insula") ? "direct" : "none");
  });

  it("gathers the bones of the pelvis, the disks and the regions of the spinal cord, which have no mesh of their own", () => {
    expect(coverage("human", "bony-pelvis")).toEqual({
      kind: "aggregated",
      nodeIds: new Set(["bony-pelvis", "sacrum", "coccyx", "ilium", "pubis", "ischium"]),
    });
    const disks = coverage("human", "intervertebral-disks");
    expect(disks.kind).toBe("aggregated");
    expect(disks.nodeIds.size).toBe(23);
    expect(coverage("central-nervous-system", "spinal-cord-thoracic").nodeIds.size).toBe(12);
  });

  it("highlights something for every structure a scene offers to be selected", () => {
    for (const { nodeId: sceneId } of scenes.scenes) {
      for (const nodeId of declaredIn(sceneId)) {
        const { kind, nodeIds } = coverage(sceneId, nodeId);
        expect(["direct", "aggregated", "partial"], `${sceneId}: ${nodeId}`).toContain(kind);
        expect(nodeIds.has(nodeId), `${sceneId}: ${nodeId}`).toBe(true);
      }
    }
  });

  it("only ever highlights what the scene draws", () => {
    for (const { nodeId: sceneId } of scenes.scenes) {
      const declared = declaredIn(sceneId);
      for (const { id } of graph.nodes) {
        const { kind, nodeIds } = coverage(sceneId, id);
        expect([...nodeIds].filter((nodeId) => !declared.has(nodeId)), `${sceneId}: ${id}`).toEqual([]);
        expect(nodeIds.size > 0, `${sceneId}: ${id}`).toBe(kind !== "none" && kind !== "scene");
      }
    }
  });

  it("does not light both sides for a bone of one side: the ilium of the scene is one object for the two", () => {
    expect(coverage("human", "left-hip-bone")).toEqual({ kind: "none", nodeIds: new Set() });
    expect(coverage("human", "right-hip-bone")).toEqual({ kind: "none", nodeIds: new Set() });
    expect(coverage("human", "ilium").kind).toBe("direct");
  });

  it("does not treat a neighbour, a container or an associate as a part", () => {
    // O encéfalo se conecta à medula; o tecido nervoso a compõe; nada disso é parte.
    expect(coverage("spinal-cord", "brainstem").kind).toBe("none");
    expect(coverage("spinal-cord", "nervous-tissue").kind).toBe("none");
  });

  it("says when only some of the parts are there, and when the scene is all about the structure", () => {
    expect(coverage("human", "skeletal-system").kind).toBe("partial");
    expect(coverage("skeletal-system", "skeletal-system")).toEqual({ kind: "scene", nodeIds: new Set() });
    expect(coverage("skeletal-system", "human").kind).toBe("scene");
    expect(coverage("anatomy", "anatomy").kind).toBe("scene");
    expect(coverage("dna", "dna").kind).toBe("scene");
  });

  it("has nothing to show without a scene", () => {
    expect(selectionCoverage(graph, undefined, "human")).toEqual({ kind: "none", nodeIds: new Set() });
  });

  it("keeps the highlights of the guided journeys exactly as they were: one structure each", () => {
    const highlights = guided.experiences.flatMap(({ steps }) =>
      steps.flatMap(({ sceneNodeId, highlight }) => (highlight === undefined ? [] : [{ sceneNodeId, highlight }])),
    );
    expect(highlights.length).toBeGreaterThan(0);
    for (const { sceneNodeId, highlight } of highlights) {
      expect(coverage(sceneNodeId, highlight)).toEqual({ kind: "direct", nodeIds: new Set([highlight]) });
    }
  });
});

describe("hiddenLayersOf and the text of the panel", () => {
  const { runtime } = createApplicationExperience();
  const human = scenes.getScene("human")!;
  const text = (nodeId: string) =>
    describeStructure(graph, scenes, nodeId, "human", true, runtime.layers.getState())?.highlight;

  it("names the opaque layer around the structure, and stops once it lets the structure show", () => {
    const { layers } = runtime;
    expect(hiddenLayersOf(human, layers.getState(), new Set(["left-femur"]))).toEqual({ hidden: [], concealedBy: "surface", all: true });
    expect(text("left-femur")).toBe("Está dentro da camada pele, que está opaca.");
    layers.setTransparent("surface", true);
    expect(text("left-femur")).toBeUndefined();
    layers.reset();
    layers.setVisibility("surface", false);
    expect(text("left-femur")).toBeUndefined();
    layers.reset();
    layers.isolateGroup("body-skeletal-system"); // a pele fica fora do isolamento
    expect(text("left-femur")).toBeUndefined();
    layers.reset();
  });

  it("names the layers that keep the structure out of sight, and stops once they show up", () => {
    runtime.layers.setTransparent("surface", true);
    runtime.layers.setVisibility("skeletal-hra", false);
    expect(hiddenLayersOf(human, runtime.layers.getState(), new Set(["left-femur"]))).toMatchObject({ all: true });
    expect(text("left-femur")).toMatch(/^Não está à vista: a camada .+ não aparece agora\.$/);
    runtime.layers.setVisibility("skeletal-hra", true);
    expect(text("left-femur")).toBeUndefined();
    expect(text("bony-pelvis")).toBe("Seleção de conjunto: 5 partes destacadas nesta cena.");
    runtime.layers.setVisibility("intervertebral-disks-hra", true);
    expect(text("intervertebral-disks")).toBe("Seleção de conjunto: 22 partes destacadas nesta cena.");
    expect(text("trachea")).toContain("Seleção de conjunto: 1 parte destacada nesta cena.");
    runtime.layers.isolate("surface");
    expect(text("left-femur")).toMatch(/^Não está à vista/);
    runtime.layers.clearIsolation();
  });

  it("tells when nothing, everything or only a part is highlighted", () => {
    expect(text("neuron")).toBe("Sem geometria nesta cena: nada é destacado.");
    expect(text("human")).toMatch(/^A cena inteira mostra esta estrutura/);
    expect(text("skeletal-system")).toMatch(/^Só parte desta estrutura está modelada/);
    expect(describeStructure(graph, scenes, "bony-pelvis", "human", true)?.exploration).toBe("represented");
    // O que aparece só em parte não é dito "não disponível"; o que não aparece, sim.
    expect(describeStructure(graph, scenes, "heart", "human", true)?.partlyShown).toBe(true);
    expect(describeStructure(graph, scenes, "nucleobase", "human", true)?.partlyShown).toBeUndefined();
    // Fora de uma seleção, não há destaque a explicar.
    expect(describeStructure(graph, scenes, "human", "human", false)?.highlight).toBeUndefined();
  });
});
