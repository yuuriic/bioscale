import { internalBodyLayers } from "./internal-organs-scenes";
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
import { EXPLORE_INSETS } from "./use-view-insets";
import { NO_INSETS } from "@/rendering/camera/framing";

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

    expect(Object.keys(props ?? {}).sort()).toEqual([
      "assets",
      "camera",
      "interaction",
      "layers",
      "presentation",
      "scene",
      "selectedNodeIds",
      "transitions",
    ]);
    expect(props?.selectedNodeIds).toEqual(new Set());
    expect(props?.scene?.nodeId).toBe("human");
    // A mesma referência do registry: sem cópia, view nem memoização.
    expect(props?.scene).toBe(experience.scenes.getScene("human"));
    expect(Object.isFrozen(props?.scene)).toBe(true);
    // O estado imutável dos controllers, não cópias.
    expect(props?.camera).toBe(experience.runtime.camera.getState());
    expect(props?.layers).toBe(experience.runtime.layers.getState());
    expect(props?.layers.layers.map((layer) => layer.layerId)).toEqual([
      "surface",
      "central-nervous-system",
      "skeletal-hra",
      "intervertebral-disks-hra",
      ...internalBodyLayers.map(({ id }) => id),
    ]);
    // O catálogo da composição, na mesma instância.
    expect(props?.assets).toBe(experience.assets);
  });

  it("names the 3D view after the structure of the scene", () => {
    expect(renderBridge()?.presentation.label).toBe("Visualização 3D: Corpo humano");
  });

  it("tells the canvas what the interface covers, and where an anatomical model is facing", () => {
    expect(renderBridge()?.presentation).toMatchObject({
      animateCamera: false,
      insets: EXPLORE_INSETS.wide,
      compass: { label: expect.stringContaining("Orientação do modelo") },
    });

    received.length = 0;
    composition.prepare = ({ runtime }) => runtime.experience.enter("dna");
    expect(renderBridge()?.presentation.compass).toBeUndefined();
  });

  it("leaves the whole canvas and the interpolation to the narrative in Guided Mode", () => {
    composition.prepare = ({ runtime }) => runtime.navigation.setMode("guided");
    expect(renderBridge()?.presentation).toMatchObject({ animateCamera: true, insets: NO_INSETS, compass: undefined });
  });

  it("derives the interaction policy from the capabilities of the active scene", () => {
    const props = renderBridge();
    expect(props?.interaction).toMatchObject({ select: true, rotate: true, zoom: true });

    received.length = 0;
    composition.prepare = (experience) => ({
      ...experience,
      scenes: Object.freeze({
        scenes: experience.scenes.scenes,
        getScene: (nodeId: string) => {
          const scene = experience.scenes.getScene(nodeId);
          return scene && { ...scene, capabilities: [] };
        },
      }),
    });
    expect(renderBridge()?.interaction).toMatchObject({ select: false, rotate: false, zoom: false });
  });

  it("turns clicks into selection and gesture ends into one camera operation, never into navigation", () => {
    const props = renderBridge();
    const { runtime } = composition.last!;
    const navigation = runtime.navigation.getState();

    props?.interaction.onSelect("spinal-cord");
    expect(runtime.selection.getState()).toEqual({ selectedNodeId: "spinal-cord" });
    props?.interaction.onSelect(undefined);
    expect(runtime.selection.getState()).toEqual({});

    let notifications = 0;
    runtime.subscribe(() => {
      notifications += 1;
    });
    props?.interaction.onCameraChange([1, 0.5, 2], [0, 0.4, 0]);
    expect(runtime.camera.getState()).toMatchObject({ position: [1, 0.5, 2], target: [0, 0.4, 0] });
    expect(notifications).toBe(1);

    expect(runtime.navigation.getState()).toBe(navigation);
    runtime.camera.reset();
    expect(runtime.camera.getState()).toMatchObject({ position: [0, 0, 3], target: [0, 0, 0] });
  });

  it("passes the logical selection to be highlighted", () => {
    composition.prepare = ({ runtime }) => {
      runtime.selection.select("spinal-cord");
    };
    expect(renderBridge()?.selectedNodeIds).toEqual(new Set(["spinal-cord"]));
  });

  it("highlights the parts the scene draws of a selected set", () => {
    composition.prepare = ({ runtime }) => {
      runtime.selection.select("bony-pelvis");
    };
    expect(renderBridge()?.selectedNodeIds).toEqual(
      new Set(["bony-pelvis", "sacrum", "coccyx", "ilium", "pubis", "ischium"]),
    );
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
      expect(() => runtime.experience.enter("trigeminal-nerve")).toThrow(SceneNotAvailableError);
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
    expect(source).toMatch(
      /const \{ navigation, camera, layers, selection \} = useExperienceSnapshot\(\);/,
    );
    expect(source).toMatch(
      /const scene = useExperienceScenes\(\)\.getScene\(navigation\.currentNode\);/,
    );
    expect(source).toMatch(/const assets = useExperienceAssets\(\);/);
    expect(source).toMatch(/selectedNodeIds=\{selectedNodeIds\}/);
    expect(source).toMatch(/selectionCoverage\(graph, scene, selectedNodeId\)\.nodeIds/);
    // O rótulo da seleção é outro componente, que navega quando pedido.
    expect(source).toMatch(/<SelectionAnnotation nodeId=\{labelled\} \/>/);
    expect(source).toMatch(/interaction=\{interaction\}/);
  });

  it("writes only selection and the camera pose, never navigation, layers or presets, and keeps no state", () => {
    expect(source).toMatch(/runtime\.selection\.select\(nodeId\)/);
    expect(source).toMatch(/runtime\.selection\.clearSelection\(\)/);
    expect(source).toMatch(/runtime\.camera\.setPositionAndTarget\(position, target\)/);
    expect(source).not.toMatch(
      /\b(experience\.enter|returnToBreadcrumb|runtime\.layers|applyPreset|applyLayers|useState|useEffect|useReducer|useFrame|window)\b/,
    );
    // O enquadramento é do CameraDirector: a ponte só informa a área livre e o chama antes da pintura.
    expect(source.match(/director\.\w+/g)).toEqual([
      "director.isExplicit",
      "director.setViewport",
      "director.setSurvey",
      "director.setInsets",
      "director.settle",
    ]);
  });
});
