import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { describeScales, SCALES, systemsOf } from "./scale-navigation";

const { graph, scenes, transitions } = createApplicationExperience();
const sources = { graph, scenes, transitions, nameOf: (nodeId: string) => graph.getNode(nodeId)?.name ?? nodeId };
const at = (currentNode: string, history: readonly string[] = [], selected?: string) => describeScales(sources, { currentNode, history }, selected);
const offered = (currentNode: string, history?: readonly string[], selected?: string) =>
  Object.fromEntries(at(currentNode, history, selected).map(({ label, destinations }) => [label, destinations.map(({ nodeId }) => nodeId)]));

describe("describeScales", () => {
  it("always shows the seven scales in order, with the scene in one of them", () => {
    for (const { nodeId } of scenes.scenes) {
      const view = at(nodeId);
      expect(view.map(({ label }) => label), nodeId).toEqual(SCALES);
      expect(view.filter(({ state }) => state === "current").map(({ destinations }) => destinations[0]!.nodeId), nodeId).toEqual([nodeId]);
    }
  });

  // Bloco 09.2: "future" passou a "unavailable", o nome do contrato novo da barra contextual.
  it("never offers a destination without a scene, and marks as unavailable a scale that has none", () => {
    for (const { nodeId } of scenes.scenes) {
      for (const { state, destinations } of at(nodeId)) {
        expect(state === "unavailable", nodeId).toBe(destinations.length === 0);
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
    // Sem percurso, todos os caminhos que o grafo e as transições declaram até a cena: com vários, a barra
    // oferece a escolha (Bloco 09.2; antes, só o primeiro).
    expect(offered("neuron")).toMatchObject({
      Organismo: ["human", "anatomy"], Órgão: ["spinal-cord", "brain", "head-neuroanatomy"], Tecido: ["nervous-tissue"],
    });
    // Com percurso, uma só subida nas escalas por onde ele passou: a do caminho feito.
    const path = ["human", "spinal-cord", "nervous-tissue", "neuron"];
    for (const [index, nodeId] of path.entries()) {
      const history = path.slice(0, index);
      for (const { label, destinations } of at(nodeId, history)) {
        const walked = history.filter((id) => at(id).find(({ state }) => state === "current")?.label === label);
        if (walked.length > 0) {
          expect(destinations.map(({ nodeId: id }) => id), `${nodeId} ${label}`).toEqual(walked.slice(-1));
        }
      }
    }
  });

  it("excludes unrelated search history from biological ancestors", () => {
    // Integrado de 6461051 (Codex): uma busca vinda de outro sistema não vira caminho para cima.
    // Adaptado: sem percurso, a barra agora oferece todos os caminhos; o que se compara é o percurso só com o ancestral.
    expect(offered("neuron", ["human", "digestive-system"])).toEqual(offered("neuron", ["human"]));
  });

  it("follows the selected structure, not only the scene", () => {
    // No corpo, o encéfalo selecionado é o contexto: a barra o marca no nível do órgão e desce pelo que o grafo liga a ele.
    const view = at("human", [], "brain");
    expect(view.find(({ state }) => state === "current")?.label).toBe("Organismo");
    const context = view.find(({ state }) => state === "context");
    expect(context).toMatchObject({ label: "Órgão", name: "Encéfalo", destinations: [{ nodeId: "brain" }] });
    expect(offered("human", [], "brain")).toMatchObject({ Tecido: ["nervous-tissue"] });
    // Um órgão sem caminho declarado até a célula não herda o do neurônio.
    expect(at("anatomy", [], "liver").filter(({ label }) => ["Tecido", "Célula", "Organela", "Molécula"].includes(label))
      .every(({ state }) => state === "unavailable")).toBe(true);
    // Sem seleção, ou com a própria cena selecionada, o contexto é a cena.
    expect(at("human", [], "human")).toEqual(at("human"));
  });

  it("does not take one organ down to the cell of another", () => {
    // O neurônio do BioScale é da medula e do encéfalo; nada o liga a estes.
    for (const nodeId of ["urinary-system", "digestive-system", "cardiovascular-system", "salivary-glands"]) {
      expect(offered(nodeId), nodeId).toMatchObject({ Tecido: [], Célula: [], Organela: [], Molécula: [] });
    }
    // O corpo celular é parte do neurônio, no nível da célula (Bloco 09.2).
    expect(offered("spinal-cord")).toMatchObject({ Tecido: ["nervous-tissue"], Célula: ["neuron", "neuronal-cell-body"] });
  });

  it("keeps the cell body, chromatin and chromosome out of the organelle level", () => {
    const levelOf = (nodeId: string) => at(nodeId).find(({ state }) => state === "current")?.label;
    expect(levelOf("neuronal-cell-body")).toBe("Célula");
    expect(levelOf("nucleus")).toBe("Organela");
    for (const nodeId of ["chromatin", "chromosome", "nucleosome", "dna"]) {
      expect(levelOf(nodeId), nodeId).toBe("Molécula");
    }
  });

  it("reads the integrated atlas as the whole body", () => {
    expect(at("anatomy").find(({ state }) => state === "current")?.label).toBe("Organismo");
    expect(offered("human")["Órgão"]).not.toContain("anatomy");
  });
});

  it("separates the nuclear telomere from the mitochondrial genome in both directions", () => {
    expect(offered("mitochondrion")["Molécula"]).toEqual([]);
    expect(offered("dna")["Organela"]).not.toContain("mitochondrion");
  });

describe("systemsOf", () => {
  it("finds the closest systems that contain a structure, and none for a system", () => {
    expect(systemsOf(graph, "spinal-cord")).toEqual(["central-nervous-system"]);
    expect(systemsOf(graph, "left-femur")).toContain("skeletal-system");
    expect(systemsOf(graph, "cardiovascular-system")).toEqual([]);
    expect(systemsOf(graph, "human")).toEqual([]);
  });
});
