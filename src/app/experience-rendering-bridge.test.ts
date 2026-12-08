import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SceneNotAvailableError } from "@/experience/engine/experience-controller";
import type { ExperienceCanvasProps } from "@/rendering/canvas/experience-canvas";
import type { ApplicationExperience } from "./experience-config";
import { ExperienceRenderingBridge } from "./experience-rendering-bridge";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";

// O Canvas R3F real exige WebGL; aqui ele é substituído por um componente que
// apenas registra as props recebidas (ARCHITECTURE.md §17.4).
const received = vi.hoisted(() => [] as ExperienceCanvasProps[]);
vi.mock("@/rendering/canvas/experience-canvas", () => ({
  ExperienceCanvas: (props: ExperienceCanvasProps) => {
    received.push(props);
    return null;
  },
}));

// A composição real, opcionalmente preparada antes da renderização, ou
// substituída para simular estados que a composição não produz.
const composition = vi.hoisted(() => ({
  prepare: undefined as ((experience: ApplicationExperience) => ApplicationExperience | void) | undefined,
  last: undefined as ApplicationExperience | undefined,
}));
vi.mock("./experience-config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./experience-config")>();
  return {
    ...actual,
    createApplicationExperience: () => {
      const created = actual.createApplicationExperience();
      const experience = composition.prepare?.(created) ?? created;
      composition.last = experience;
      return experience;
    },
  };
});

function renderBridge(): ExperienceCanvasProps | undefined {
  renderToString(createElement(ExperienceRuntimeProvider, null, createElement(ExperienceRenderingBridge)));
  expect(received).toHaveLength(1);
  return received[0];
}

beforeEach(() => {
  received.length = 0;
  composition.prepare = undefined;
  composition.last = undefined;
});

describe("ExperienceRenderingBridge", () => {
  it("passes the active scene, the camera, the layers and the catalog, exactly as the composition holds them", () => {
    const props = renderBridge();
    const experience = composition.last!;

    expect(Object.keys(props ?? {}).sort()).toEqual(["assets", "camera", "layers", "scene"]);
    expect(props?.scene?.nodeId).toBe("human");
    // A mesma referência do registry: sem cópia, view nem memoização.
    expect(props?.scene).toBe(experience.scenes.getScene("human"));
    expect(Object.isFrozen(props?.scene)).toBe(true);
    // O estado imutável dos controllers, não cópias.
    expect(props?.camera).toBe(experience.runtime.camera.getState());
    expect(props?.layers).toBe(experience.runtime.layers.getState());
    expect(props?.layers).toEqual({ layers: [{ layerId: "surface", visible: true, transparent: false }] });
    // O catálogo da composição, na mesma instância.
    expect(props?.assets).toBe(experience.assets);
  });

  it("passes the logical camera of the scene, and its later state after direct changes", () => {
    const initial = renderBridge();
    expect(initial?.camera).toEqual({ position: [0, 0, 3], target: [0, 0, 0], fieldOfView: 50 });
    expect(initial?.camera.position).toEqual(composition.last?.scenes.getScene("human")?.camera.position);

    received.length = 0;
    composition.prepare = ({ runtime }) => {
      runtime.camera.setTarget([0, 0.5, 0]);
      runtime.layers.setTransparent("surface", true);
    };
    const changed = renderBridge();
    expect(changed?.camera.target).toEqual([0, 0.5, 0]);
    expect(changed?.camera).toBe(composition.last?.runtime.camera.getState());
    expect(changed?.layers.layers[0]?.transparent).toBe(true);
  });

  it("always has a scene for the current node of the application composition", () => {
    composition.prepare = ({ runtime }) => {
      runtime.experience.enter("human");
      // Um nó sem cena é recusado sem mudar nada; o runtime não navega por fora.
      expect(() => runtime.experience.enter("brain")).toThrow(SceneNotAvailableError);
    };
    const props = renderBridge();
    expect(composition.last?.runtime.navigation.getState().currentNode).toBe("human");
    expect(props?.scene).toBe(composition.last?.scenes.getScene("human"));
  });

  it("passes an undefined scene, without throwing or correcting, when a registry lacks the current node", () => {
    // Estado que a composição da aplicação não produz: um registry sem a cena
    // do nó atual. A ponte não falha nem inventa uma cena.
    composition.prepare = (experience) => ({
      ...experience,
      scenes: Object.freeze({ scenes: [], getScene: () => undefined }),
    });

    let props: ExperienceCanvasProps | undefined;
    expect(() => {
      props = renderBridge();
    }).not.toThrow();
    expect("scene" in (props ?? {})).toBe(true);
    expect(props?.scene).toBeUndefined();
    expect(props?.layers).toBe(composition.last?.runtime.layers.getState());
  });

  it("requires the ExperienceRuntimeProvider", () => {
    expect(() => renderToString(createElement(ExperienceRenderingBridge))).toThrow(
      /must be used within an ExperienceRuntimeProvider/,
    );
  });
});

describe("rendering bridge structure", () => {
  const source = readFileSync(
    fileURLToPath(new URL("./experience-rendering-bridge.tsx", import.meta.url)),
    "utf8",
  );

  it("lives in the application layer and derives the active scene directly", () => {
    expect(source).toMatch(/^"use client";/);
    expect(source).toMatch(/const \{ navigation, camera, layers \} = useExperienceSnapshot\(\);/);
    expect(source).toMatch(
      /const scene = useExperienceScenes\(\)\.getScene\(navigation\.currentNode\);/,
    );
    expect(source).toMatch(/const assets = useExperienceAssets\(\);/);
    expect(source).toMatch(
      /return <ExperienceCanvas scene=\{scene\} camera=\{camera\} layers=\{layers\} assets=\{assets\} \/>;/,
    );
  });

  it("does not connect selection, nor keep state, memoize, synchronize or write back", () => {
    expect(source).not.toMatch(
      /\b(selection|useState|useEffect|useReducer|useMemo|useCallback|useFrame|window|setPosition|setTarget|applyPreset)\b/,
    );
  });
});
