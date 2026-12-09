import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applicationStartFor, createApplicationExperience, INITIAL_NODE_ID } from "./experience-config";
import { explorePath, guidedPath, guidedStepIdFromHash, parseExperiencePath } from "./experience-routes";

// Deep linking (ARCHITECTURE.md §25, ADR 0005).
const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
const code = (path: string) => read(path).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

describe("experience URLs", () => {
  it("parses explore and guided paths, and treats anything else as Explore at the start node", () => {
    expect(parseExperiencePath("/explore/spinal-cord")).toEqual({ mode: "explore", nodeId: "spinal-cord" });
    expect(parseExperiencePath("/explore/spinal-cord/")).toEqual({ mode: "explore", nodeId: "spinal-cord" });
    expect(parseExperiencePath("/guided/do-corpo-ao-neuronio")).toEqual({ mode: "guided", experienceId: "do-corpo-ao-neuronio" });
    for (const path of ["/", "", null, undefined, "/explore", "/explore/a/b", "/elsewhere/x"]) {
      expect(parseExperiencePath(path), String(path)).toEqual({ mode: "explore", nodeId: undefined });
    }
    expect(parseExperiencePath("/explore/%E0%A4%A")).toEqual({ mode: "explore", nodeId: undefined });
  });

  it("builds the same paths it parses", () => {
    expect(parseExperiencePath(explorePath("nervous-tissue"))).toEqual({ mode: "explore", nodeId: "nervous-tissue" });
    expect(parseExperiencePath(guidedPath("do-corpo-ao-neuronio"))).toEqual({ mode: "guided", experienceId: "do-corpo-ao-neuronio" });
  });

  it("handles encoded and malformed guided step links without throwing", () => {
    expect(guidedStepIdFromHash("#tecido%2Dnervoso")).toBe("tecido-nervoso");
    expect(guidedStepIdFromHash("#%E0%A4%A")).toBeUndefined();
  });
});

describe("experience start from a URL", () => {
  it("starts Explore Mode directly in a node with a scene, without adding it to the session path", () => {
    const start = applicationStartFor(parseExperiencePath("/explore/neuron"));
    expect(start).toEqual({ initialNodeId: "neuron", mode: "explore" });
    const { runtime } = createApplicationExperience(start);
    expect(runtime.navigation.getState()).toEqual({ currentNode: "neuron", history: [], mode: "explore" });
    expect(runtime.camera.getState()).toMatchObject({ position: [3.67, 0.52, 0.02] });
  });

  it("falls back to the start node for nodes without a scene and unknown nodes", () => {
    for (const nodeId of ["trigeminal-nerve", "nervous-system", "missing"]) {
      expect(applicationStartFor({ mode: "explore", nodeId }), nodeId).toEqual({ initialNodeId: INITIAL_NODE_ID, mode: "explore" });
    }
  });

  it("starts Guided Mode at the scene of the first step, and unknown experiences in Explore Mode", () => {
    expect(applicationStartFor(parseExperiencePath("/guided/do-corpo-ao-neuronio"))).toEqual({ initialNodeId: "human", mode: "guided" });
    expect(applicationStartFor(parseExperiencePath("/guided/missing"))).toEqual({ initialNodeId: INITIAL_NODE_ID, mode: "explore" });
  });

  it("deep links the subcellular scenes and journey (Block 05) with an empty session path", () => {
    for (const nodeId of ["neuronal-cell-body", "nucleus"]) {
      const start = applicationStartFor(parseExperiencePath(`/explore/${nodeId}`));
      expect(start, nodeId).toEqual({ initialNodeId: nodeId, mode: "explore" });
      const { runtime, scenes } = createApplicationExperience(start);
      expect(runtime.navigation.getState(), nodeId).toEqual({ currentNode: nodeId, history: [], mode: "explore" });
      expect(runtime.camera.getState().position, nodeId).toEqual(scenes.getScene(nodeId)?.camera.position);
    }
    expect(applicationStartFor(parseExperiencePath("/guided/do-neuronio-ao-nucleo"))).toEqual({ initialNodeId: "neuron", mode: "guided" });
    for (const nodeId of ["chromatin", "chromosome"]) {
      const { runtime } = createApplicationExperience(applicationStartFor(parseExperiencePath(`/explore/${nodeId}`)));
      expect(runtime.navigation.getState(), nodeId).toEqual({ currentNode: nodeId, history: [], mode: "explore" });
    }
    // A jornada anterior mantém endereço e significado.
    expect(applicationStartFor(parseExperiencePath("/guided/do-corpo-ao-neuronio"))).toEqual({ initialNodeId: "human", mode: "guided" });
  });

  it("generates all thirty-two explore pages and preserves the three journeys", () => {
    const { scenes, guided } = createApplicationExperience();
    expect(scenes.scenes.map(({ nodeId }) => explorePath(nodeId))).toEqual([
      "/explore/human",
      "/explore/spinal-cord",
      "/explore/nervous-tissue",
      "/explore/neuron",
      "/explore/neuronal-cell-body",
      "/explore/nucleus",
      "/explore/chromatin",
      "/explore/chromosome",
      "/explore/nucleosome",
      "/explore/dna",
      "/explore/skeletal-system",
      "/explore/muscular-system",
      "/explore/musculoskeletal-system",
      "/explore/central-nervous-system",
      "/explore/brain",
      "/explore/peripheral-nervous-system",
      "/explore/head-neuroanatomy",
      "/explore/cardiovascular-system",
      "/explore/great-vessels",
      "/explore/respiratory-system",
      "/explore/digestive-system",
      "/explore/gastrointestinal-tract",
      "/explore/salivary-glands",
      "/explore/urinary-system",
      "/explore/endocrine-system",
      "/explore/adrenal-glands",
      "/explore/cranial-endocrine-glands",
      "/explore/lymphatic-system",
      "/explore/male-reproductive-system",
      "/explore/male-genital-organs",
      "/explore/female-reproductive-system",
      "/explore/anatomy",
    ]);
    expect(guided.experiences.map(({ id }) => guidedPath(id))).toEqual([
      "/guided/do-corpo-ao-neuronio",
      "/guided/do-neuronio-ao-nucleo",
      "/guided/do-corpo-ao-dna",
    ]);
    // A nova jornada segue a convenção de slugs das anteriores e começa no corpo.
    expect(applicationStartFor(parseExperiencePath("/guided/do-corpo-ao-dna"))).toEqual({ initialNodeId: "human", mode: "guided" });
  });

  it("deep links to each new context and restores its default layer configuration", () => {
    const expected = [
      ["central-nervous-system", ["cervical", "thoracic", "lumbar", "sacral"]],
      ["brain", ["left-hemisphere", "right-hemisphere", "cerebellum", "brainstem"]],
      ["peripheral-nervous-system", ["orbit-left", "orbit-right"]],
      ["head-neuroanatomy", ["left-hemisphere", "right-hemisphere", "orbit-left", "orbit-right"]],
    ] as const;
    for (const [nodeId, visible] of expected) {
      const start = applicationStartFor(parseExperiencePath(explorePath(nodeId)));
      const { runtime, scenes } = createApplicationExperience(start);
      expect(runtime.navigation.getState()).toEqual({ currentNode: nodeId, history: [], mode: "explore" });
      expect(runtime.camera.getState().target).toEqual(scenes.getScene(nodeId)?.camera.target);
      expect(runtime.layers.getState().layers.filter((layer) => layer.visible).map(({ layerId }) => layerId)).toEqual(visible);
    }
  });
});

describe("route pages and synchronization", () => {
  it("generates explore pages only for nodes with a scene, and 404s everything else", () => {
    const page = code("./explore/[nodeId]/page.tsx");
    expect(page).toMatch(/export const dynamicParams = false;/);
    expect(page).toMatch(/return scenes\.scenes\.map\(\(\{ nodeId \}\) => \(\{ nodeId \}\)\);/);
    expect(page).toMatch(/if \(node === undefined \|\| scenes\.getScene\(nodeId\) === undefined\) \{\s*notFound\(\);/);
    const guided = code("./guided/[experienceId]/page.tsx");
    expect(guided).toMatch(/export const dynamicParams = false;/);
    expect(guided).toMatch(/notFound\(\);/);
  });

  it("follows the URL through navigateTo and pushes the URL when the Engine moves, without state of its own", () => {
    const route = code("./explore-route.tsx");
    expect(route).toMatch(/runtime\.navigation\.setMode\("explore"\);/);
    expect(route).toMatch(/navigateTo\(runtime, nodeId\);/);
    expect(route).toMatch(/const live = runtime\.navigation\.getState\(\)\.currentNode;\s*if \(live !== nodeId\) \{\s*router\.push\(explorePath\(live\), \{ scroll: false \}\);/);
    expect(route).not.toMatch(/\b(useState|useReducer|enter\(|back\(|returnToBreadcrumb)\b/);
  });

  it("drives the guided journey by discrete steps, keeping the fragment without history entries", () => {
    const journey = code("./guided-journey.tsx");
    expect(journey).toMatch(/runtime\.navigation\.setMode\("guided"\);/);
    expect(journey).toMatch(/new IntersectionObserver\(/);
    expect(journey).toMatch(/const height = document\.documentElement\.clientHeight;/);
    expect(journey).toMatch(/addEventListener\("resize", observe\)/);
    expect(journey).toMatch(/applyGuidedStep\(runtime, step\);/);
    expect(journey).toMatch(/window\.history\.replaceState\(null, "", `#\$\{step\.id\}`\);/);
    expect(journey).not.toMatch(/\b(pushState|preventDefault|wheel|addEventListener\("scroll"|requestAnimationFrame|gsap|lenis)\b/i);
  });

  it("renders the Explore page and header on the server with the node name and the journey link", () => {
    expect(code("./page.tsx")).toMatch(/<ExploreRoute nodeId=\{INITIAL_NODE_ID\} \/>/);
    expect(code("./explore/[nodeId]/page.tsx")).toMatch(/<SiteHeader title=\{node\.name\}/);
    // O cabeçalho oferece as jornadas que passam pela cena; sem nenhuma, as disponíveis,
    // identificadas como tal. Nunca a primeira jornada como substituta (Bloco 06C).
    const page = code("./explore/[nodeId]/page.tsx");
    expect(page).toMatch(/guided\.getExperiencesWithScene\(nodeId\)/);
    expect(page).toMatch(/scope: withScene\.length > 0 \? "scene" : "available"/);
    expect(page).not.toMatch(/experiences\[0\]/);
    expect(code("./page.tsx")).toMatch(/guided\.getExperiencesWithScene\(INITIAL_NODE_ID\)/);
  });

  it("links the end of the first journey to the start of the second, and back", () => {
    const journey = code("./guided-journey.tsx");
    expect(journey).toMatch(/guided\.getPrecedingExperience\(experienceId\)/);
    expect(journey).toMatch(/<Link href=\{guidedPath\(continuation\.id\)\}/);
    expect(journey).toMatch(/<Link href=\{guidedPath\(preceding\.id\)\}/);
    expect(journey).toMatch(/experience\.closing \?/);
  });
});
