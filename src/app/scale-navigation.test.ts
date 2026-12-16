import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { describeScales, SCALES, systemsOf } from "./scale-navigation";

const { graph, scenes, transitions } = createApplicationExperience();
const sources = { graph, scenes, transitions, nameOf: (nodeId: string) => graph.getNode(nodeId)?.name ?? nodeId };
const at = (currentNode: string, history: readonly string[] = []) => describeScales(sources, { currentNode, history });
const offered = (currentNode: string, history?: readonly string[]) =>
  Object.fromEntries(at(currentNode, history).map(({ label, destinations }) => [label, destinations.map(({ nodeId }) => nodeId)]));

describe("describeScales", () => {
  it("always shows the seven scales in order, with the scene in one of them", () => {
    for (const { nodeId } of scenes.scenes) {
      const view = at(nodeId);
      expect(view.map(({ label }) => label), nodeId).toEqual(SCALES);
      expect(view.filter(({ state }) => state === "current").map(({ destinations }) => destinations[0]!.nodeId), nodeId).toEqual([nodeId]);
    }
  });

  it("never offers a destination without a scene, and marks as future a scale that has none", () => {
    for (const { nodeId } of scenes.scenes) {
      for (const { state, destinations } of at(nodeId)) {
        expect(state === "future", nodeId).toBe(destinations.length === 0);
        for (const destination of destinations) {
          expect(scenes.getScene(destination.nodeId), `${nodeId} > ${destination.nodeId}`).toBeDefined();
        }
      }
    }
  });

  it("goes back up by the path, and offers one way up from a deep link", () => {
    expect(offered("neuron", ["human", "spinal-cord", "nervous-tissue"])).toMatchObject({
      Organismo: ["human"], Órgão: ["spinal-cord"], Tecido: ["nervous-tissue"], Célula: ["neuron"],
    });
    // Sem percurso, as transições declaradas até a cena, lidas ao contrário.
    expect(offered("neuron")).toMatchObject({ Organismo: ["human"], Órgão: ["spinal-cord"], Tecido: ["nervous-tissue"] });
    for (const { nodeId } of scenes.scenes) {
      const view = at(nodeId);
      const current = view.findIndex(({ state }) => state === "current");
      for (const { destinations } of view.slice(0, current)) {
        expect(destinations.length, nodeId).toBeLessThanOrEqual(1);
      }
    }
  });

  it("excludes unrelated search history from biological ancestors", () => {
    expect(offered("neuron", ["human", "digestive-system"])).toEqual(offered("neuron"));
  });

  it("does not take one organ down to the cell of another", () => {
    // O neurônio do BioScale é da medula e do encéfalo; nada o liga a estes.
    for (const nodeId of ["urinary-system", "digestive-system", "cardiovascular-system", "salivary-glands"]) {
      expect(offered(nodeId), nodeId).toMatchObject({ Tecido: [], Célula: [], Organela: [], Molécula: [] });
    }
    expect(offered("spinal-cord")).toMatchObject({ Tecido: ["nervous-tissue"], Célula: ["neuron", "neuronal-cell-body"] });
    expect(at("neuronal-cell-body").find(({ state }) => state === "current")?.label).toBe("Célula");
  });

  it("preserves mitochondrial DNA as knowledge without offering the nuclear telomere", () => {
    expect(graph.getOutgoingRelations("mitochondrion").some(r => r.target === "dna")).toBe(true);
    expect(offered("mitochondrion")["Molécula"]).toEqual([]);
  });

  it("reads the integrated atlas as the whole body", () => {
    expect(at("anatomy").find(({ state }) => state === "current")?.label).toBe("Organismo");
    expect(offered("human")["Órgão"]).not.toContain("anatomy");
  });
});

describe("systemsOf", () => {
  it("finds the closest systems that contain a structure, and none for a system", () => {
    expect(systemsOf(graph, "spinal-cord")).toEqual(["central-nervous-system"]);
    expect(systemsOf(graph, "left-femur")).toContain("skeletal-system");
    expect(systemsOf(graph, "cardiovascular-system")).toEqual([]);
    expect(systemsOf(graph, "human")).toEqual([]);
  });
});
