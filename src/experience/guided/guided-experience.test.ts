import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createBiologicalGraph } from "@/biology/graph/biological-graph";
import type { BiologicalNode } from "@/biology/graph/biological-node";
import { createExperience } from "@/experience/engine/create-experience";
import { navigateTo } from "@/experience/engine/navigate-to";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { createSceneRegistry } from "@/experience/scenes/scene-registry";
import {
  createSceneTransitions,
  resolveSceneTransition,
  SceneTransitionValidationError,
  validateSceneTransitions,
} from "@/experience/transitions/scene-transition";
import {
  applyGuidedStep,
  createGuidedExperienceRegistry,
  GuidedExperienceValidationError,
  stepSubject,
  validateGuidedExperiences,
  type GuidedExperience,
} from "./guided-experience";

// Grafo e cenas neutros: `body` ⊃ `organ` ⊃ `cell`; `organ` aparece como
// objeto selecionável na cena `body`; `hidden` existe no grafo sem cena.
function node(id: string): BiologicalNode {
  return { id, name: id, domain: "anatomy", type: "organ", relations: [] };
}
const graph = createBiologicalGraph(["body", "organ", "cell", "hidden"].map(node));

function scene(nodeId: string, extra: Partial<SceneDefinition> = {}): SceneDefinition {
  return {
    nodeId,
    assets: [],
    camera: { position: [0, 0, 5], target: [0, 0, 0], fieldOfView: 50 },
    layers: [],
    capabilities: ["rotate", "zoom", "select"],
    representation: { kind: "schematic" },
    ...extra,
  };
}

const scenes = createSceneRegistry(
  [
    scene("body", {
      assets: [{ assetId: "surface", layerId: "surface" }, { assetId: "inner", objects: [{ name: "Organ", nodeId: "organ" }] }],
      layers: [{ id: "surface", label: "Superfície" }],
    }),
    scene("organ", { camera: { position: [1, 1, 1], target: [0, 0, 0] } }),
    scene("cell"),
  ],
  graph,
);

const JOURNEY: GuidedExperience = {
  id: "body-to-cell",
  title: "Do corpo à célula",
  description: "Uma trajetória de teste.",
  steps: [
    { id: "body", title: "Corpo", lead: "Comece pelo todo.", sceneNodeId: "body" },
    {
      id: "organ-inside",
      title: "Órgão",
      lead: "Olhe para dentro.",
      sceneNodeId: "body",
      subjectNodeId: "organ",
      camera: { position: [0, 1, 2], target: [0, 1, 0], fieldOfView: 30 },
      layers: [{ layerId: "surface", transparent: true }],
      highlight: "organ",
    },
    { id: "organ", title: "Órgão de perto", lead: "Aproxime-se.", sceneNodeId: "organ" },
    { id: "cell", title: "Célula", lead: "Desça mais uma escala.", sceneNodeId: "cell" },
  ],
};

const runtimeAt = (initialNodeId = "body") => createExperience({ graph, scenes, initialNodeId });

describe("navigateTo", () => {
  it("enters new nodes, returns along the session path, and leaves the current node alone", () => {
    const runtime = runtimeAt();
    expect(navigateTo(runtime, "body")).toBe("unchanged");
    expect(navigateTo(runtime, "organ")).toBe("entered");
    expect(navigateTo(runtime, "cell")).toBe("entered");
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "cell", history: ["body", "organ"] });
    expect(navigateTo(runtime, "body")).toBe("returned");
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "body", history: [] });
  });

  it("does not mutate anything for a node without a scene", () => {
    const runtime = runtimeAt();
    const before = runtime.navigation.getState();
    expect(() => navigateTo(runtime, "hidden")).toThrow();
    expect(runtime.navigation.getState()).toBe(before);
  });
});

describe("guided experience contract", () => {
  it("accepts a journey over available scenes and freezes it", () => {
    const registry = createGuidedExperienceRegistry([JOURNEY], scenes, graph);
    const stored = registry.getExperience("body-to-cell")!;
    expect(stored.steps.map((step) => step.id)).toEqual(["body", "organ-inside", "organ", "cell"]);
    expect(Object.isFrozen(stored.steps[1])).toBe(true);
    expect(Object.isFrozen(stored.steps[1]?.camera?.position)).toBe(true);
    expect(stepSubject(stored.steps[1]!)).toBe("organ");
    expect(stepSubject(stored.steps[0]!)).toBe("body");
  });

  it("reports steps that would promise unavailable visuals or broken references", () => {
    const broken: GuidedExperience = {
      id: "Bad Id",
      title: "x",
      description: "",
      steps: [
        { id: "a", title: "A", lead: "a", sceneNodeId: "hidden" },
        { id: "a", title: "", lead: "b", sceneNodeId: "body", subjectNodeId: "missing" },
        {
          id: "c",
          title: "C",
          lead: "c",
          sceneNodeId: "body",
          camera: { position: [0, 0, 0], target: [0, 0, 0], fieldOfView: 50 },
          layers: [{ layerId: "nope", visible: false }],
          highlight: "cell",
        },
      ],
    };
    expect(validateGuidedExperiences([broken], scenes, graph).map((issue) => issue.code)).toEqual([
      "invalid_id",
      "empty_text",
      "unknown_scene",
      "duplicate_step",
      "empty_text",
      "unknown_subject",
      "invalid_camera",
      "unknown_layer",
      "highlight_not_selectable",
    ]);
    expect(() => createGuidedExperienceRegistry([broken], scenes, graph)).toThrow(GuidedExperienceValidationError);
    expect(validateGuidedExperiences([JOURNEY, JOURNEY], scenes, graph)).toEqual([
      { code: "duplicate_experience", experienceId: "body-to-cell" },
    ]);
    expect(validateGuidedExperiences([{ ...JOURNEY, steps: [] }], scenes, graph)).toEqual([
      { code: "empty_experience", experienceId: "body-to-cell" },
    ]);
  });

  it("links a journey to its continuation and finds the preceding one, without merging them", () => {
    const deeper: GuidedExperience = {
      id: "cell-to-inside",
      title: "Da célula ao interior",
      description: "Continuação de teste.",
      steps: [{ id: "cell", title: "Célula", lead: "Retome da célula.", sceneNodeId: "cell" }],
      closing: "Fim de teste.",
    };
    const registry = createGuidedExperienceRegistry([{ ...JOURNEY, continuation: deeper.id }, deeper], scenes, graph);

    expect(registry.getExperience("body-to-cell")?.continuation).toBe("cell-to-inside");
    expect(registry.getExperience("cell-to-inside")?.closing).toBe("Fim de teste.");
    expect(registry.getPrecedingExperience("cell-to-inside")?.id).toBe("body-to-cell");
    expect(registry.getPrecedingExperience("body-to-cell")).toBeUndefined();
    // Cada jornada mantém as próprias etapas: a ligação não as funde.
    expect(registry.getExperience("body-to-cell")?.steps).toHaveLength(JOURNEY.steps.length);
    expect(Object.isFrozen(registry.getExperience("body-to-cell"))).toBe(true);
  });

  it("lists the journeys that show a scene, in registration order, and none for a scene no journey shows", () => {
    const deeper: GuidedExperience = {
      id: "cell-to-inside",
      title: "Da célula ao interior",
      description: "Continuação de teste.",
      steps: [{ id: "cell", title: "Célula", lead: "Retome da célula.", sceneNodeId: "cell" }],
    };
    const registry = createGuidedExperienceRegistry([JOURNEY, deeper], scenes, graph);
    expect(registry.getExperiencesWithScene("cell").map(({ id }) => id)).toEqual(["body-to-cell", "cell-to-inside"]);
    expect(registry.getExperiencesWithScene("body").map(({ id }) => id)).toEqual(["body-to-cell"]);
    // "organ" aparece como assunto e destaque, mas como cena só numa etapa da primeira jornada.
    expect(registry.getExperiencesWithScene("organ").map(({ id }) => id)).toEqual(["body-to-cell"]);
    expect(registry.getExperiencesWithScene("hidden")).toEqual([]);
    expect(Object.isFrozen(registry.getExperiencesWithScene("cell"))).toBe(true);
  });

  it("rejects a continuation that is unregistered or the journey itself, and a blank closing", () => {
    expect(validateGuidedExperiences([{ ...JOURNEY, continuation: "missing" }], scenes, graph)).toEqual([
      { code: "unknown_continuation", experienceId: "body-to-cell", continuation: "missing" },
    ]);
    expect(validateGuidedExperiences([{ ...JOURNEY, continuation: "body-to-cell" }], scenes, graph)).toEqual([
      { code: "unknown_continuation", experienceId: "body-to-cell", continuation: "body-to-cell" },
    ]);
    expect(validateGuidedExperiences([{ ...JOURNEY, closing: "  " }], scenes, graph)).toEqual([
      { code: "empty_text", experienceId: "body-to-cell" },
    ]);
  });
});

describe("applyGuidedStep", () => {
  const [body, organInside, organ, cell] = JOURNEY.steps as [
    (typeof JOURNEY.steps)[number],
    (typeof JOURNEY.steps)[number],
    (typeof JOURNEY.steps)[number],
    (typeof JOURNEY.steps)[number],
  ];

  it("frames, adjusts layers and highlights within the same scene, without navigating", () => {
    const runtime = runtimeAt();
    applyGuidedStep(runtime, organInside);
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "body", history: [] });
    expect(runtime.camera.getState()).toEqual({ position: [0, 1, 2], target: [0, 1, 0], fieldOfView: 30 });
    expect(runtime.layers.getState().layers).toEqual([{ layerId: "surface", visible: true, transparent: true }]);
    expect(runtime.selection.getState()).toEqual({ selectedNodeId: "organ" });
  });

  it("restores the scene state when going back to a plain step of the same scene", () => {
    const runtime = runtimeAt();
    applyGuidedStep(runtime, organInside);
    applyGuidedStep(runtime, body);
    expect(runtime.camera.getState()).toEqual({ position: [0, 0, 5], target: [0, 0, 0], fieldOfView: 50 });
    expect(runtime.layers.getState().layers).toEqual([{ layerId: "surface", visible: true, transparent: false }]);
    expect(runtime.selection.getState()).toEqual({});
  });

  it("progresses forward by entering scenes and backward along the session path", () => {
    const runtime = runtimeAt();
    for (const step of [body, organInside, organ, cell]) {
      applyGuidedStep(runtime, step);
    }
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "cell", history: ["body", "organ"] });
    applyGuidedStep(runtime, organ);
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "organ", history: ["body"] });
    expect(runtime.camera.getState()).toMatchObject({ position: [1, 1, 1], target: [0, 0, 0] });
    applyGuidedStep(runtime, body);
    expect(runtime.navigation.getState()).toMatchObject({ currentNode: "body", history: [] });
  });

  it("is idempotent: applying the same step twice changes nothing the second time", () => {
    const runtime = runtimeAt();
    applyGuidedStep(runtime, organInside);
    const states = [runtime.navigation.getState(), runtime.camera.getState(), runtime.layers.getState(), runtime.selection.getState()];
    const changes: number[] = [];
    const unsubscribe = runtime.subscribe(() => changes.push(1));
    applyGuidedStep(runtime, organInside);
    unsubscribe();
    expect([runtime.navigation.getState(), runtime.camera.getState(), runtime.layers.getState(), runtime.selection.getState()]).toEqual(states);
    expect(runtime.navigation.getState()).toBe(states[0]);
    expect(changes).toEqual([]);
  });

  it("requires a complete framing (with field of view) on steps that declare one", () => {
    const partial = { ...JOURNEY, steps: [{ ...organInside, camera: { position: [0, 1, 2], target: [0, 1, 0] } }] } as unknown as GuidedExperience;
    expect(validateGuidedExperiences([partial], scenes, graph)).toEqual([
      { code: "invalid_camera", experienceId: "body-to-cell", stepId: "organ-inside" },
    ]);
  });
});

describe("scene transitions contract", () => {
  const transitions = createSceneTransitions(
    [
      { from: "body", to: "organ", focus: [0, 1, 0] },
      { from: "organ", to: "cell", focus: [0.2, 0, 0] },
    ],
    scenes,
  );

  it("resolves a declaration in both directions, and nothing for undeclared pairs", () => {
    expect(resolveSceneTransition(transitions, "body", "organ")).toEqual({ transition: transitions[0], direction: "descend" });
    expect(resolveSceneTransition(transitions, "organ", "body")).toEqual({ transition: transitions[0], direction: "ascend" });
    expect(resolveSceneTransition(transitions, "body", "cell")).toBeUndefined();
    expect(Object.isFrozen(transitions[0]?.focus)).toBe(true);
  });

  it("validates scenes, direction-agnostic duplicates and the focus point", () => {
    expect(
      validateSceneTransitions(
        [
          { from: "body", to: "hidden", focus: [0, 0, 0] },
          { from: "cell", to: "cell", focus: [0, 0, 0] },
          { from: "body", to: "organ", focus: [0, 0, 0] },
          { from: "organ", to: "body", focus: [0, Number.NaN, 0] },
        ],
        scenes,
      ),
    ).toEqual([
      { code: "unknown_scene", nodeId: "hidden" },
      { code: "same_scene", nodeId: "cell" },
      { code: "duplicate_transition", from: "organ", to: "body" },
      { code: "invalid_focus", from: "organ", to: "body" },
    ]);
    expect(() => createSceneTransitions([{ from: "x", to: "body", focus: [0, 0, 0] }], scenes)).toThrow(
      SceneTransitionValidationError,
    );
  });

  it("knows nothing about timing, easing, scroll or rendering", () => {
    const source = readFileSync(fileURLToPath(new URL("../transitions/scene-transition.ts", import.meta.url)), "utf8");
    const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(code).not.toMatch(/\b(duration|easing|ease|scroll|three|gsap|requestAnimationFrame|setTimeout)\b/i);
  });
});
