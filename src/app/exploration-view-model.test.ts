import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import {
  describeCredits,
  describeDirectDestination,
  describeLayers,
  describeNavigation,
  describeRepresentation,
  describeScale,
  describeStructure,
} from "./exploration-view-model";

// Modelos da interface a partir da composição real da aplicação.
const { graph, scenes, assets, transitions } = createApplicationExperience();

describe("describeStructure", () => {
  it("describes the selected spinal cord with its declared relations and an available scene", () => {
    const view = describeStructure(graph, scenes, "spinal-cord", "human", true);
    expect(view).toMatchObject({
      nodeId: "spinal-cord",
      name: "Medula espinal",
      selected: true,
      level: "Órgão · Anatomia",
      exploration: "available",
      reviewStatus: "Fundamentado em fontes, aguardando revisão por especialista",
      scale: undefined,
    });
    expect(view?.relations).toEqual([
      { direction: "outgoing", phrase: "é composto(a) por", nodeId: "nervous-tissue", name: "Tecido nervoso" },
      { direction: "incoming", phrase: "tem como parte", nodeId: "central-nervous-system", name: "Sistema nervoso central" },
    ]);
    expect(view?.sources.every((source) => source.url?.startsWith("https://"))).toBe(true);
  });

  it("offers no visual exploration for structures without a scene, but keeps their information", () => {
    // O núcleo ganhou cena no Bloco 05; cromossomo e DNA continuam sem cena.
    // Núcleo (Bloco 05), cromatina e cromossomo (Bloco 06A) têm cena; o DNA ainda não.
    for (const nodeId of ["central-nervous-system", "brain", "dna"]) {
      const view = describeStructure(graph, scenes, nodeId, "human", true);
      expect(view?.exploration, nodeId).toBe("unavailable");
      expect(view?.summary, nodeId).toBeTruthy();
    }
  });

  it("tells apart structures drawn in the current scene without a scene of their own", () => {
    expect(describeStructure(graph, scenes, "dendrite", "neuron", true)?.exploration).toBe("represented");
    expect(describeStructure(graph, scenes, "golgi-apparatus", "neuronal-cell-body", true)?.exploration).toBe("represented");
    expect(describeStructure(graph, scenes, "golgi-apparatus", "nucleus", true)?.exploration).toBe("unavailable");
    expect(describeStructure(graph, scenes, "nucleus", "neuronal-cell-body", true)?.exploration).toBe("available");
  });

  it("marks the structure of the current scene as current, not explorable again", () => {
    expect(describeStructure(graph, scenes, "human", "human", false)?.exploration).toBe("current");
    expect(describeStructure(graph, scenes, "spinal-cord", "spinal-cord", true)?.exploration).toBe("current");
  });

  it("returns nothing for an unknown node", () => {
    expect(describeStructure(graph, scenes, "missing", "human", true)).toBeUndefined();
  });
});

describe("describeRepresentation", () => {
  it("identifies the change from the experimental reconstruction to the intracellular schematic", () => {
    expect(describeRepresentation(scenes.getScene("neuron"))).toBe(
      "Reconstrução de dados experimentais, em escala real: motoneurônio de rato (Rattus norvegicus), medula espinal lombar; NeuroMorpho.Org NMO_32021.",
    );
    const soma = describeRepresentation(scenes.getScene("neuronal-cell-body"));
    expect(soma).toMatch(/^Representação esquemática do BioScale, fora de escala\. /);
    expect(soma).toContain("não é o interior do motoneurônio reconstruído (NMO_32021)");
    expect(soma).toContain("corte ilustrativo");
    const nucleus = describeRepresentation(scenes.getScene("nucleus"));
    expect(nucleus).toContain("Núcleo em intérfase");
    expect(nucleus).toContain("não há cromossomos individualizados");
    expect(nucleus).toContain("corte ilustrativo");
    // O esquema do tecido continua sem nota, como antes.
    expect(describeRepresentation(scenes.getScene("nervous-tissue"))).toBe("Representação esquemática do BioScale, fora de escala.");
  });
});

describe("describeDirectDestination", () => {
  it("follows the declared descending transitions, never the ascending ones", () => {
    expect(describeDirectDestination(graph, transitions, "human")).toEqual({ nodeId: "spinal-cord", name: "Medula espinal" });
    expect(describeDirectDestination(graph, transitions, "neuron")).toEqual({ nodeId: "neuronal-cell-body", name: "Corpo celular do neurônio" });
    expect(describeDirectDestination(graph, transitions, "neuronal-cell-body")).toEqual({ nodeId: "nucleus", name: "Núcleo" });
    expect(describeDirectDestination(graph, transitions, "nucleus")).toEqual({ nodeId: "chromatin", name: "Cromatina" });
    // Condensação não é aproximação: nenhuma descida declarada parte da cromatina ou do cromossomo.
    expect(describeDirectDestination(graph, transitions, "chromatin")).toBeUndefined();
    expect(describeDirectDestination(graph, transitions, "chromosome")).toBeUndefined();
  });
});

describe("describeScale", () => {
  it("formats values and ranges in Portuguese", () => {
    expect(describeScale({ dimension: "diameter", value: 2, unit: "nm" })).toBe("Diâmetro: 2 nm");
    expect(describeScale({ dimension: "length", min: 1.5, max: 3, unit: "cm" })).toBe("Comprimento: 1,5–3 cm");
  });
});

describe("describeNavigation", () => {
  it("lists the session path, marking the current position, and whether back is possible", () => {
    const { runtime } = createApplicationExperience();
    expect(describeNavigation(graph, runtime.navigation.getState())).toEqual({
      locationName: "Corpo humano",
      breadcrumbs: [{ index: 0, nodeId: "human", name: "Corpo humano", current: true }],
      canGoBack: false,
    });
    runtime.experience.enter("spinal-cord");
    expect(describeNavigation(graph, runtime.navigation.getState())).toEqual({
      locationName: "Medula espinal",
      breadcrumbs: [
        { index: 0, nodeId: "human", name: "Corpo humano", current: false },
        { index: 1, nodeId: "spinal-cord", name: "Medula espinal", current: true },
      ],
      canGoBack: true,
    });
  });
});

describe("describeLayers", () => {
  it("joins the layer state with the scene labels and capabilities", () => {
    const { runtime } = createApplicationExperience();
    runtime.layers.setTransparent("surface", true);
    runtime.layers.isolate("central-nervous-system");
    expect(describeLayers(scenes.getScene("human"), runtime.layers.getState())).toEqual({
      layers: [
        { id: "surface", label: "Superfície", visible: true, transparent: true, isolated: false },
        {
          id: "central-nervous-system",
          label: "Sistema nervoso central (medula espinal)",
          visible: true,
          transparent: false,
          isolated: true,
        },
      ],
      canIsolate: true,
      canMakeTransparent: true,
      isolatedLayerId: "central-nervous-system",
    });
  });

  it("offers no layer controls for a scene without layers or capabilities", () => {
    expect(describeLayers(scenes.getScene("spinal-cord"), { layers: [] })).toEqual({
      layers: [],
      canIsolate: false,
      canMakeTransparent: false,
      isolatedLayerId: undefined,
    });
  });
});

describe("describeCredits", () => {
  it("lists every asset of the catalog with its verified attribution", () => {
    const credits = describeCredits(assets);
    expect(credits.map((credit) => credit.title)).toEqual([
      "3D Reference Organ for Skin, Male v1.4",
      "3D Reference Organ for Spinal Cord, Male v1.1",
      "Tecido nervoso, esquema do BioScale: neurônios",
      "Tecido nervoso, esquema do BioScale: células da glia e mielina",
      "Tecido nervoso, esquema do BioScale: axônios",
      "Alvarez-Control-Cell-1 (NeuroMorpho.Org NMO_32021)",
      "Corpo celular neuronal, esquema do BioScale: membrana plasmática",
      "Corpo celular neuronal, esquema do BioScale: início dos dendritos e do axônio",
      "Corpo celular neuronal, esquema do BioScale: núcleo",
      "Corpo celular neuronal, esquema do BioScale: retículo endoplasmático rugoso",
      "Corpo celular neuronal, esquema do BioScale: complexo de Golgi",
      "Corpo celular neuronal, esquema do BioScale: mitocôndrias",
      "Núcleo em intérfase, esquema do BioScale: envelope nuclear e poros",
      "Núcleo em intérfase, esquema do BioScale: cromatina",
      "Núcleo em intérfase, esquema do BioScale: nucléolo",
      "Cromatina em intérfase, esquema do BioScale: territórios cromossômicos",
      "Cromossomo condensado, esquema do BioScale: cromátides-irmãs",
    ]);
    const thirdParty = credits.filter((credit) => credit.origin === "third-party");
    expect(thirdParty.slice(0, 2).every((credit) => credit.creators === "Kristen Browne, Heidi Schlehlein")).toBe(true);
    expect(thirdParty.every((credit) => credit.license?.label === "CC BY 4.0")).toBe(true);
    expect(credits.filter((credit) => credit.origin === "bioscale").every((credit) => credit.license === undefined)).toBe(true);
  });
});
