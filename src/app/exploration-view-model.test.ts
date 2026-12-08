import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import {
  describeCredits,
  describeLayers,
  describeNavigation,
  describeScale,
  describeStructure,
} from "./exploration-view-model";

// Modelos da interface a partir da composição real da aplicação.
const { graph, scenes, assets } = createApplicationExperience();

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
    for (const nodeId of ["central-nervous-system", "brain", "nucleus"]) {
      const view = describeStructure(graph, scenes, nodeId, "human", true);
      expect(view?.exploration, nodeId).toBe("unavailable");
      expect(view?.summary, nodeId).toBeTruthy();
    }
  });

  it("marks the structure of the current scene as current, not explorable again", () => {
    expect(describeStructure(graph, scenes, "human", "human", false)?.exploration).toBe("current");
    expect(describeStructure(graph, scenes, "spinal-cord", "spinal-cord", true)?.exploration).toBe("current");
  });

  it("returns nothing for an unknown node", () => {
    expect(describeStructure(graph, scenes, "missing", "human", true)).toBeUndefined();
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
    ]);
    const thirdParty = credits.filter((credit) => credit.origin === "third-party");
    expect(thirdParty.slice(0, 2).every((credit) => credit.creators === "Kristen Browne, Heidi Schlehlein")).toBe(true);
    expect(thirdParty.every((credit) => credit.license?.label === "CC BY 4.0")).toBe(true);
    expect(credits.filter((credit) => credit.origin === "bioscale").every((credit) => credit.license === undefined)).toBe(true);
  });
});
