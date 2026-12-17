import { internalBodyLayers } from "./internal-organs-scenes";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ExplorationPanelProps } from "@/components/experience/exploration-panel";
import type { ApplicationExperience } from "./experience-config";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { ExplorationInterface } from "./exploration-interface";

// Fluxos da interface com a composição real. O painel é substituído por um
// componente que registra as props, para invocar os comandos e verificar o
// estado do runtime (sem DOM).
const received = vi.hoisted(() => [] as ExplorationPanelProps[]);
vi.mock("@/components/experience/exploration-panel", () => ({
  ExplorationPanel: (props: ExplorationPanelProps) => {
    received.push(props);
    return null;
  },
}));

const composition = vi.hoisted(() => ({
  last: undefined as ApplicationExperience | undefined,
  /** Quando definida, a próxima montagem do Provider reutiliza esta composição. */
  reuse: undefined as ApplicationExperience | undefined,
}));
vi.mock("./experience-config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./experience-config")>();
  return {
    ...actual,
    createApplicationExperience: () => {
      composition.last = composition.reuse ?? actual.createApplicationExperience();
      return composition.last;
    },
  };
});

/** Renderiza a interface e devolve as props do painel e o runtime. */
function render() {
  received.length = 0;
  renderToString(createElement(ExperienceRuntimeProvider, null, createElement(ExplorationInterface)));
  return { props: received.at(-1)!, runtime: composition.last!.runtime, experience: composition.last! };
}

/** Lê as props atuais do painel para a mesma composição (novo render, mesmo estado). */
function propsFor(experience: ApplicationExperience): ExplorationPanelProps {
  composition.reuse = experience;
  try {
    received.length = 0;
    renderToString(createElement(ExperienceRuntimeProvider, null, createElement(ExplorationInterface)));
    return received.at(-1)!;
  } finally {
    composition.reuse = undefined;
  }
}

beforeEach(() => {
  received.length = 0;
  composition.reuse = undefined;
});

describe("ExplorationInterface flows", () => {
  it("consults a structure without navigating, then explores it through the ExperienceController", () => {
    const { props, runtime } = render();
    const navigation = runtime.navigation.getState();

    props.actions.onConsult("spinal-cord");
    expect(runtime.selection.getState()).toEqual({ selectedNodeId: "spinal-cord" });
    expect(runtime.navigation.getState()).toBe(navigation);

    props.actions.onExplore("spinal-cord");
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "spinal-cord", history: ["human"] });
    expect(runtime.selection.getState()).toEqual({});
    expect(runtime.layers.getState()).toEqual({ layers: [] });
    expect(runtime.camera.getState()).toMatchObject({ position: [0.527, 0.517, 0.488], target: [-0.003, 0.517, -0.042] });
  });

  it("does not navigate to a structure without a scene, and does not throw", () => {
    const { props, runtime } = render();
    for (const nodeId of ["trigeminal-nerve", "nervous-system", "missing"]) {
      expect(() => props.actions.onExplore(nodeId), nodeId).not.toThrow();
    }
    expect(runtime.navigation.getState().currentNode).toBe("human");
  });

  it("goes back and returns to breadcrumbs, keeping navigation, camera and layers coherent", () => {
    const { props, runtime, experience } = render();
    props.actions.onExplore("spinal-cord");
    props.actions.onBack();
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "human", history: [] });
    expect(runtime.layers.getState().layers.map((layer) => layer.layerId)).toEqual([
      "surface",
      "central-nervous-system",
      "skeletal-hra",
      "intervertebral-disks-hra",
      ...internalBodyLayers.map(({ id }) => id),
    ]);
    expect(runtime.camera.getState()).toMatchObject({ position: [0, 0, 3], target: [0, 0, 0] });

    props.actions.onExplore("spinal-cord");
    const crumbs = propsFor(experience).navigation.breadcrumbs;
    expect(crumbs.map((crumb) => crumb.nodeId)).toEqual(["human", "spinal-cord"]);
    // Bloco 09.2: o percurso em migalhas saiu da ficha; Voltar está na barra de escalas.
    expect(propsFor(experience).scales.back).toBe("Corpo humano");
    props.actions.onBack();
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "human", history: [] });
  });

  it("shows the selected structure, or the current one, with the right exploration state", () => {
    const { runtime, experience, props } = render();
    expect(props.structure).toMatchObject({ nodeId: "human", selected: false, exploration: "current" });

    runtime.selection.select("spinal-cord");
    expect(propsFor(experience).structure).toMatchObject({ nodeId: "spinal-cord", selected: true, exploration: "available" });

    runtime.selection.select("central-nervous-system");
    expect(propsFor(experience).structure).toMatchObject({ exploration: "available" });
    runtime.selection.select("trigeminal-nerve");
    expect(propsFor(experience).structure).toMatchObject({ exploration: "unavailable" });

    propsFor(experience).actions.onClearSelection();
    expect(runtime.selection.getState()).toEqual({});
  });

  // Bloco 09.2: a descida declarada pelas transições é oferecida na barra de escalas e na aba Cenas, não na ficha.
  const step = (props: ExplorationPanelProps, label: string) => props.scales.steps.find((scale) => scale.label === label);
  it("offers a direct route from the body to the spinal cord without changing selection", () => {
    const { runtime, experience, props } = render();
    expect(step(props, "Órgão")?.destinations).toContainEqual({ nodeId: "spinal-cord", name: "Medula espinal" });
    expect(props.scenes.context?.scenes.map(({ nodeId }) => nodeId)).toContain("spinal-cord");
    expect(runtime.selection.getState()).toEqual({});
    props.actions.onGoToScale("spinal-cord");
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "spinal-cord", history: ["human"] });
    expect(runtime.selection.getState()).toEqual({});
    expect(step(propsFor(experience), "Tecido")?.destinations).toEqual([{ nodeId: "nervous-tissue", name: "Tecido nervoso" }]);
  });

  // Bloco 09.2: a barra acompanha a seleção, e a aba Cenas também.
  it("follows the selection in the scale bar and in the scenes tab", () => {
    const { runtime, experience } = render();
    runtime.selection.select("spinal-cord");
    const props = propsFor(experience);
    expect(step(props, "Órgão")).toMatchObject({ state: "context", name: "Medula espinal" });
    expect(step(props, "Organismo")).toMatchObject({ state: "current" });
    expect(props.scenes.context).toMatchObject({ label: "Ligadas a Medula espinal" });
    expect(props.scenes.context?.scenes[0]).toMatchObject({ nodeId: "spinal-cord", current: false });
    // Voltar à escala da cena atual limpa a seleção (integrado de 6461051, Codex).
    props.actions.onGoToScale("human");
    expect(runtime.selection.getState()).toEqual({});
  });

  // Bloco 09.2: uma região escolhida leva a câmera até ela, sem navegar, selecionar nem mexer nas camadas.
  // O contexto que ela muda (sistemas e cenas) está em systems-panel-markup.test.ts e camera-director.test.ts.
  it("puts a region in focus through the camera director only", () => {
    const { runtime, experience } = render();
    runtime.experience.enter("anatomy");
    const others = [runtime.navigation.getState(), runtime.layers.getState(), runtime.selection.getState()];
    const before = runtime.camera.getState();
    propsFor(experience).actions.onFocusRegion("global-head");
    expect(runtime.camera.getState().position).not.toEqual(before.position);
    expect([runtime.navigation.getState(), runtime.layers.getState(), runtime.selection.getState()]).toEqual(others);
  });

  it("distinguishes the blocked neuron from the schematic cell body, to the nucleus and to the chromatin", () => {
    const { runtime, experience } = render();
    runtime.experience.enter("neuron");
    const atNeuron = propsFor(experience);
    // O corpo celular é parte do neurônio, no nível da célula; a cena dele é oferecida na aba Cenas.
    expect(atNeuron.scenes.context?.scenes.map(({ nodeId }) => nodeId)).toContain("neuronal-cell-body");
    expect(atNeuron.navigation.representationKind).toBe("Modelo 3D indisponível");
    expect(atNeuron.camera).toBeUndefined();
    expect(atNeuron.layers.empty).toBe(false);
    expect(atNeuron.scenes.comparisons).toEqual([
      { href: "/scientific/comparativo-rato", label: "Comparar com motoneurônio de rato" },
    ]);

    atNeuron.actions.onExplore("neuronal-cell-body");
    const atSoma = propsFor(experience);
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "neuronal-cell-body", history: ["human", "neuron"] });
    expect(atSoma.navigation.representationKind).toBe("Esquema do BioScale, fora de escala");
    expect(atSoma.scenes.comparisons?.[0]?.href).toBe("/scientific/hela");
    expect(step(atSoma, "Organela")?.destinations).toEqual([{ nodeId: "nucleus", name: "Núcleo" }]);

    atSoma.actions.onGoToScale("nucleus");
    const atNucleus = propsFor(experience);
    expect(runtime.navigation.getState().currentNode).toBe("nucleus");
    expect(atNucleus.navigation.breadcrumbs.map((crumb) => crumb.nodeId)).toEqual(["human", "neuron", "neuronal-cell-body", "nucleus"]);
    expect(step(atNucleus, "Molécula")?.destinations.map(({ nodeId }) => nodeId)).toContain("chromatin");

    atNucleus.actions.onBack();
    expect(runtime.navigation.getState().currentNode).toBe("neuronal-cell-body");
  });

  it("keeps structures drawn in the scene but without a scene informative, never explorable", () => {
    const { runtime, experience } = render();
    runtime.experience.enter("nucleus");
    for (const nodeId of ["nucleolus", "nuclear-envelope", "nuclear-pore-complex"]) {
      runtime.selection.select(nodeId);
      expect(propsFor(experience).structure, nodeId).toMatchObject({ nodeId, exploration: "represented" });
    }
    // Sem cena própria e sem desenho na cena do núcleo (Bloco 06B: o DNA ganhou cena).
    runtime.selection.select("nucleobase");
    expect(propsFor(experience).structure).toMatchObject({ exploration: "unavailable" });
    runtime.selection.select("dna");
    expect(propsFor(experience).structure).toMatchObject({ exploration: "available" });
    runtime.selection.select("chromosome");
    expect(propsFor(experience).structure).toMatchObject({ exploration: "available" });
    // Desde o Bloco 06A a cromatina tem cena própria: desenhada no núcleo, mas explorável.
    runtime.selection.select("chromatin");
    expect(propsFor(experience).structure).toMatchObject({ exploration: "available" });
    runtime.selection.select("neuronal-cell-body");
    expect(propsFor(experience).structure).toMatchObject({ exploration: "available" });
  });

  it("reaches the condensed chromosome from the chromatin through the graph, and returns", () => {
    const { runtime, experience } = render();
    runtime.experience.enter("nucleus");
    propsFor(experience).actions.onExplore("chromatin");
    const atChromatin = propsFor(experience);
    expect(atChromatin.navigation.representationKind).toBe("Esquema do BioScale, fora de escala");
    expect(experience.graph.getIncomingRelations("chromatin")).toContainEqual(expect.objectContaining({ source: "chromosome", type: "composed_of" }));
    atChromatin.actions.onConsult("chromosome");
    expect(propsFor(experience).structure).toMatchObject({ nodeId: "chromosome", exploration: "available" });
    expect(propsFor(experience).scenes.context?.scenes[0]).toMatchObject({ nodeId: "chromosome" });
    propsFor(experience).actions.onExplore("chromosome");
    const atChromosome = propsFor(experience);
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "chromosome", history: ["human", "nucleus", "chromatin"] });
    expect(experience.scenes.getScene("chromosome")?.representation).toMatchObject({ note: expect.stringMatching(/No núcleo em intérfase, a cromatina não forma esta estrutura/) });
    atChromosome.actions.onBack();
    expect(runtime.navigation.getState().currentNode).toBe("chromatin");
  });

  it("drives layers and the camera only through the permitted operations", () => {
    const { props, runtime } = render();
    props.actions.onSetTransparent("surface", true);
    props.actions.onSetVisibility("central-nervous-system", false);
    props.actions.onIsolate("surface");
    expect(runtime.layers.getState()).toEqual({
      layers: [
        { layerId: "surface", visible: true, transparent: true },
        { layerId: "central-nervous-system", visible: false, transparent: false, enclosedBy: "surface" },
        ...["skeletal-hra", "intervertebral-disks-hra", ...internalBodyLayers.map(({ id }) => id)]
          .map((layerId) => ({ layerId, visible: true, transparent: false, enclosedBy: "surface" })),
      ],
      isolatedLayerId: "surface",
    });
    props.actions.onIsolate(undefined);
    expect(runtime.layers.getState().isolatedLayerId).toBeUndefined();

    runtime.camera.setPositionAndTarget([1, 1, 1], [0, 0.5, 0]);
    props.actions.onResetCamera();
    expect(runtime.camera.getState()).toMatchObject({ position: [0, 0, 3], target: [0, 0, 0] });
  });

  it("controls the skin in one step, keeping the degree the user chose", () => {
    const { props, runtime } = render();
    const skin = () => runtime.layers.getState().layers.find(({ layerId }) => layerId === "surface");
    props.actions.onSeeThrough("surface");
    expect(skin()).toEqual({ layerId: "surface", visible: true, transparent: true });
    props.actions.onSetOpacity("surface", 0.6);
    props.actions.onSetVisibility("surface", false);
    props.actions.onSeeThrough("surface");
    expect(skin()).toEqual({ layerId: "surface", visible: true, transparent: true, opacity: 0.6 });
    props.actions.onSetOpacity("surface", 0);
    expect(skin()).toMatchObject({ visible: false });
    props.actions.onSetOpacity("surface", 1);
    expect(skin()).toEqual({ layerId: "surface", visible: true, transparent: false });
  });

  it("shows and hides everything at once, and restores what the scene opened with", () => {
    const { props, runtime } = render();
    const opened = { layers: runtime.layers.getState(), camera: runtime.camera.getState() };
    props.actions.onHideAll();
    expect(runtime.layers.getState().layers.filter(({ visible }) => visible).map(({ layerId }) => layerId)).toEqual(["surface"]);
    props.actions.onShowAll();
    const { layers } = runtime.layers.getState();
    expect(layers.every(({ visible }) => visible)).toBe(true);
    expect(layers.filter(({ transparent }) => transparent).map(({ layerId }) => layerId)).toEqual(["surface"]);

    runtime.selection.select("spinal-cord");
    runtime.layers.isolate("central-nervous-system");
    runtime.camera.setPositionAndTarget([1, 1, 1], [0, 0.5, 0]);
    props.actions.onRestore();
    expect(runtime.layers.getState()).toEqual(opened.layers);
    expect(runtime.selection.getState()).toEqual({});
    expect(runtime.camera.getState()).toMatchObject({ position: opened.camera.position, target: opened.camera.target });
  });

  it("goes to another scale through the path when the scene is in it, and deeper otherwise", () => {
    const { props, runtime } = render();
    props.actions.onGoToScale("spinal-cord");
    props.actions.onGoToScale("nervous-tissue");
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "nervous-tissue", history: ["human", "spinal-cord"] });
    props.actions.onGoToScale("human");
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "human", history: [] });
  });

  // Bloco 09.2: as dicas de gestos saíram da barra; os gestos e o teclado seguem as capacidades no Canvas.
  it("derives the layer controls from the scene capabilities", () => {
    const { props, runtime, experience } = render();
    expect(props.layers).toMatchObject({ canIsolate: true, canMakeTransparent: true });
    runtime.experience.enter("spinal-cord");
    expect(propsFor(experience).layers).toMatchObject({ layers: [], canIsolate: false });
  });
});

describe("camera commands", () => {
  it("frames, turns, returns and restores without navigating, selecting or touching the layers", () => {
    const { props, runtime } = render();
    runtime.layers.isolateGroup("internal-thorax");
    const others = [runtime.navigation.getState(), runtime.layers.getState(), runtime.selection.getState()];
    const opened = runtime.camera.getState();
    props.actions.onShowView!("back");
    expect(runtime.camera.getState().position[2]).toBeCloseTo(-3);
    props.actions.onShowView!("front");
    expect(runtime.camera.getState().position[2]).toBeCloseTo(opened.position[2]);
    props.actions.onFrame!();
    expect(runtime.camera.getState().position).not.toEqual(opened.position);
    props.actions.onResetCamera();
    expect(runtime.camera.getState()).toEqual(opened);
    expect([runtime.navigation.getState(), runtime.layers.getState(), runtime.selection.getState()]).toEqual(others);
  });

  // Bloco 09.2: o botão "Ver através" saiu da ficha; ela diz que a pele encobre, e o controle da pele resolve.
  it("says that the skin hides the selected structure, until it is seen through", () => {
    const { props, experience } = render();
    experience.runtime.selection.select("spinal-cord");
    expect(propsFor(experience).structure?.highlight).toMatch(/dentro da camada pele, que está opaca/);
    props.actions.onSeeThrough("surface");
    expect(propsFor(experience).structure?.highlight ?? "").not.toMatch(/opaca/);
    expect(() => props.actions.onFrame!()).not.toThrow();
  });
});

describe("structure search", () => {
  const find = (experience: ApplicationExperience, query: string) =>
    propsFor(experience).search(query).find(({ name }) => name.toLowerCase() === query.toLowerCase())!;

  it("shows a structure of the scene without leaving it, changing only the layers that hide it", () => {
    const { props, experience } = render();
    const { runtime } = experience;
    runtime.layers.setVisibility("central-nervous-system", false);
    const entry = find(experience, "Medula espinal");
    expect(entry).toMatchObject({ nodeId: "spinal-cord", kind: "here" });
    props.actions.onFind(entry);
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "human", history: [] });
    expect(runtime.selection.getState().selectedNodeId).toBe("spinal-cord");
    const state = runtime.layers.getState().layers;
    expect(state.find(({ layerId }) => layerId === "surface")?.transparent).toBe(true);
    expect(state.every(({ visible }) => visible)).toBe(true);
    expect(propsFor(experience).structure?.highlight ?? "").not.toMatch(/opaca/);
  });

  it("goes to the scene that draws a structure of another one, and selects it there", () => {
    const { props, experience } = render();
    const entry = propsFor(experience).search("deltoide").find(({ kind }) => kind === "scene")!;
    props.actions.onFind(entry);
    expect(experience.runtime.navigation.getState()).toMatchObject({ currentNode: entry.sceneId, history: ["human"] });
    expect(experience.runtime.selection.getState().selectedNodeId).toBe(entry.nodeId);
  });

  it("only consults a structure that no scene draws", () => {
    const { props, experience } = render();
    const entry = propsFor(experience).search("sistema reprodutor").find(({ kind }) => kind === "information");
    expect(entry).toBeDefined();
    props.actions.onFind(entry!);
    expect(experience.runtime.navigation.getState().currentNode).toBe("human");
    expect(propsFor(experience).structure).toMatchObject({ nodeId: entry!.nodeId, selected: true });
  });
});

describe("exploration interface structure", () => {
  const source = readFileSync(fileURLToPath(new URL("./exploration-interface.tsx", import.meta.url)), "utf8");
  const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

  it("navigates only through the ExperienceController and keeps no state of its own", () => {
    expect(code).toMatch(/runtime\.experience\.enter\(nodeId\)/);
    expect(code).toMatch(/runtime\.experience\.back\(\)/);
    // Bloco 09.2: o percurso em migalhas saiu do painel; o retorno pelo percurso é o de navigateTo (returnToBreadcrumb).
    expect(code).toMatch(/navigateTo\(runtime, nodeId\)/);
    expect(code).not.toMatch(/\b(useState|useReducer|useEffect|applyLayers|applyPreset|navigation\.navigate)\b/);
  });

  it("is mounted once, in the root layout, next to the rendering bridge", () => {
    const layout = readFileSync(fileURLToPath(new URL("./layout.tsx", import.meta.url)), "utf8");
    expect(layout.match(/<ExplorationInterface \/>/g)).toHaveLength(1);
    expect(layout).toMatch(/<ExperienceRenderingBridge \/>[\s\S]*<ExplorationInterface \/>[\s\S]*<\/ExperienceRuntimeProvider>/);
  });
});
