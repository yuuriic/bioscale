import { describe, expect, it } from "vitest";
import type { CameraState } from "@/experience/camera/camera-state";
import type { Vec3 } from "@/experience/scenes/scene-definition";
import { boxCorners, NO_INSETS, projectedBounds, type ViewArea, type ViewInsets } from "@/rendering/camera/framing";
import type { SceneSurvey } from "@/rendering/selection/scene-survey";
import { CameraDirector, HISTORY_LIMIT } from "./camera-director";
import { createApplicationExperience } from "./experience-config";
import { CLOSEST_SELECTION, fitScene, presetDistance, sceneCorners } from "./scene-framing";
import { EXPLORE_INSETS } from "./use-view-insets";

const DESKTOP = { width: 1440, height: 900 };

/** O diretor com a composição real; a medição da cena é a de uma caixa por estrutura. */
function setup({ insets = EXPLORE_INSETS.wide, viewport = DESKTOP }: { insets?: ViewInsets; viewport?: { width: number; height: number } } = {}) {
  const { runtime, scenes, graph } = createApplicationExperience();
  const director = new CameraDirector({ runtime, scenes, graph });
  director.setInsets(insets);
  director.setViewport(viewport);
  const survey = {
    ready: true,
    boxes: new Map<string, readonly Vec3[]>([
      ["spinal-cord", boxCorners([-0.02, 0.28, -0.08], [0.02, 0.75, 0])],
      ["heart", boxCorners([-0.03, 0.35, 0], [0.06, 0.46, 0.08])],
    ]),
    covered: false,
  };
  const measured: SceneSurvey = {
    complete: () => survey.ready,
    corners: (nodeIds) =>
      nodeIds === undefined ? boxCorners([-0.5, -0.9, -0.1], [0.5, 0.9, 0.1]) : [...nodeIds].flatMap((id) => survey.boxes.get(id) ?? []),
    covered: () => survey.covered,
  };
  director.setSurvey(measured);
  const area: ViewArea = { ...viewport, insets };
  return { runtime, scenes, director, survey, area, camera: () => runtime.camera.getState() };
}

const distance = ({ position, target }: Pick<CameraState, "position" | "target">) => presetDistance({ position, target });
const direction = (camera: Pick<CameraState, "position" | "target">) =>
  camera.position.map((value, i) => (value - camera.target[i]!) / distance(camera));

function expectInside(points: readonly Vec3[], camera: CameraState, { insets, ...area }: ViewArea) {
  const drawn = projectedBounds(points, camera, { ...area, insets });
  expect(drawn.left).toBeGreaterThanOrEqual(insets.left);
  expect(drawn.top).toBeGreaterThanOrEqual(insets.top);
  expect(drawn.right).toBeLessThanOrEqual(area.width - insets.right);
  expect(drawn.bottom).toBeLessThanOrEqual(area.height - insets.bottom);
}

describe("opening of a scene", () => {
  it("frames the whole model in the usable area, in every scene and window", () => {
    const { wide, medium, short, narrow } = EXPLORE_INSETS;
    const layouts = [
      { viewport: DESKTOP, insets: wide }, { viewport: { width: 1920, height: 1080 }, insets: wide }, { viewport: { width: 1280, height: 400 }, insets: wide },
      { viewport: { width: 1024, height: 768 }, insets: medium }, { viewport: { width: 768, height: 1024 }, insets: medium },
      { viewport: { width: 844, height: 390 }, insets: short }, { viewport: { width: 390, height: 440 }, insets: narrow },
    ];
    for (const { viewport, insets } of layouts) {
      const { runtime, scenes, director, camera, area } = setup({ viewport, insets });
      for (const scene of scenes.scenes) {
        runtime.experience.enter(scene.nodeId);
        director.settle();
        expectInside(sceneCorners(scene), camera(), area);
      }
    }
    for (const viewport of [{ width: 390, height: 380 }, { width: 360, height: 360 }]) {
      const { runtime, scenes, director, camera, area } = setup({ viewport, insets: NO_INSETS });
      for (const scene of scenes.scenes) {
        runtime.experience.enter(scene.nodeId);
        director.settle();
        expectInside(sceneCorners(scene), camera(), area);
      }
    }
  });

  it("keeps the editorial direction and field of view of the preset", () => {
    const { runtime, scenes, director, camera } = setup();
    for (const scene of scenes.scenes) {
      runtime.experience.enter(scene.nodeId);
      director.settle();
      direction(camera()).forEach((value, i) => expect(value).toBeCloseTo(direction(scene.camera)[i]!, 6));
      expect(camera().fieldOfView).toBe(scene.camera.fieldOfView ?? 50);
    }
  });

  it("is not animated, and is settled only once", () => {
    const { director, camera } = setup();
    const opened = camera();
    expect(director.isExplicit(opened)).toBe(false);
    director.settle();
    expect(camera()).toBe(opened);
  });

  it("waits for the size of the canvas and leaves the preset alone without it", () => {
    const { runtime, scenes, graph } = createApplicationExperience();
    const director = new CameraDirector({ runtime, scenes, graph });
    director.settle();
    expect(runtime.camera.getState().position).toEqual([0, 0, 3]);
    director.setInsets(undefined); // estudo do catálogo: os presets como são
    director.setViewport(DESKTOP);
    expect(runtime.camera.getState().position).toEqual([0, 0, 3]);
  });

  it("follows the window while nobody touched the camera, and never afterwards", () => {
    const { runtime, scenes, director, camera } = setup();
    director.setViewport({ width: 1024, height: 768 });
    expect(camera()).toMatchObject(fitScene(scenes.getScene("human")!, { width: 1024, height: 768, insets: EXPLORE_INSETS.wide }));

    runtime.camera.setPositionAndTarget([1, 1, 1], [0, 0.2, 0]);
    const chosen = camera();
    director.setViewport(DESKTOP);
    director.settle();
    expect(camera()).toBe(chosen);
  });

  it("leaves the narrative framing of Guided Mode alone", () => {
    const { runtime, director, camera } = setup();
    runtime.navigation.setMode("guided");
    const { position, target } = runtime.camera.getState();
    director.setViewport({ width: 800, height: 600 });
    director.settle();
    director.frameModel();
    director.showView("back");
    expect(camera()).toMatchObject({ position, target });
  });
});

describe("what never moves the camera", () => {
  it("stays still through selection and every layer operation", () => {
    const { runtime, director, camera } = setup();
    runtime.camera.setPositionAndTarget([1, 0.2, 2], [0, 0.1, 0]);
    const chosen = camera();
    runtime.selection.select("spinal-cord");
    runtime.layers.setTransparent("surface", true);
    runtime.layers.setVisibility("surface", false);
    runtime.layers.isolate("central-nervous-system");
    runtime.layers.reset();
    runtime.selection.clearSelection();
    director.settle();
    expect(camera()).toBe(chosen);
  });
});

describe("framing actions", () => {
  it("frames what is visible, keeping the direction of view, as an explicit and animated change", () => {
    const { runtime, director, camera, area } = setup();
    runtime.camera.setPositionAndTarget([0.2, 0.9, 0.2], [0, 0.8, 0]);
    const before = direction(camera());
    director.frameModel();
    direction(camera()).forEach((value, i) => expect(value).toBeCloseTo(before[i]!, 6));
    expectInside(boxCorners([-0.5, -0.9, -0.1], [0.5, 0.9, 0.1]), camera(), area);
    expect(director.isExplicit(camera())).toBe(true);
    expect(director.getState()).toMatchObject({ nodeId: "human", canReturn: true, message: "Modelo enquadrado." });
  });

  it("uses the known bounds of the scene while the models are loading, so the camera does not jump later", () => {
    const { runtime, scenes, director, survey, camera, area } = setup();
    survey.ready = false;
    runtime.camera.setPositionAndTarget([0, 0, 0.5], [0, 0, 0]);
    director.frameModel();
    expectInside(sceneCorners(scenes.getScene("human")!), camera(), area);
  });

  it("frames the selected structure, with context around it", () => {
    const { runtime, director, survey, camera, area } = setup();
    runtime.selection.select("spinal-cord");
    const before = distance(camera());
    director.frameSelection();
    const box = survey.boxes.get("spinal-cord")!;
    expectInside(box, camera(), area);
    expect(distance(camera())).toBeLessThan(before);
    const drawn = projectedBounds(box, camera(), area);
    expect((drawn.bottom - drawn.top) / (900 - 108)).toBeLessThan(0.86);
    expect((drawn.bottom - drawn.top) / (900 - 108)).toBeGreaterThan(0.45);
    expect(director.getState().message).toBe("Estrutura enquadrada.");
    expect(director.getState().structure?.nodeId).toBe("spinal-cord");
  });

  it("never comes closer than a fraction of the scene, however small the structure", () => {
    const { runtime, scenes, director, survey, camera } = setup();
    survey.boxes.set("spinal-cord", boxCorners([0, 0.5, 0], [0.0001, 0.5001, 0.0001]));
    runtime.selection.select("spinal-cord");
    director.frameSelection();
    expect(distance(camera())).toBeCloseTo(CLOSEST_SELECTION * presetDistance(scenes.getScene("human")!.camera));
  });

  it("says when other structures cover it, without changing any layer", () => {
    const { runtime, director, survey } = setup();
    runtime.layers.setTransparent("surface", true);
    survey.covered = true;
    const layers = runtime.layers.getState();
    runtime.selection.select("spinal-cord");
    director.frameSelection();
    expect(director.getState().message).toMatch(/coberta por outras/);
    expect(runtime.layers.getState()).toBe(layers);
  });

  it("does not move, and explains why, without geometry to frame", () => {
    const { runtime, director, survey, camera } = setup();
    const opened = camera();
    const { layers } = runtime;
    for (const [nodeId, prepare, reason] of [
      ["trigeminal-nerve", () => undefined, /não tem geometria própria/],
      ["spinal-cord", () => { survey.ready = false; }, /carregando/],
      ["spinal-cord", () => { survey.ready = true; survey.boxes.clear(); }, /dentro de uma camada opaca/],
      ["spinal-cord", () => { layers.setTransparent("surface", true); layers.setVisibility("central-nervous-system", false); }, /oculta/],
    ] as const) {
      prepare();
      runtime.selection.select(nodeId);
      director.frameSelection();
      expect(camera()).toBe(opened);
      expect(director.getState().message).toMatch(reason);
      expect(director.getState().canReturn).toBe(false);
    }
    runtime.selection.clearSelection();
    director.frameSelection();
    expect(camera()).toBe(opened);
  });

  it("turns to a view around the same target, at the same distance", () => {
    const { runtime, director, camera } = setup();
    runtime.camera.setPositionAndTarget([0.5, 0.6, 1.5], [0, 0.2, 0]);
    const before = distance(camera());
    for (const [view, expected] of [["front", [0, 0, 1]], ["back", [0, 0, -1]], ["left", [1, 0, 0]], ["right", [-1, 0, 0]]] as const) {
      director.showView(view);
      expect(camera().target).toEqual([0, 0.2, 0]);
      expect(distance(camera())).toBeCloseTo(before);
      direction(camera()).forEach((value, i) => expect(value).toBeCloseTo(expected[i]!, 6));
    }
    director.showView("top");
    expect(direction(camera())[1]).toBeGreaterThan(0.99);
    director.showView("bottom");
    expect(direction(camera())[1]).toBeLessThan(-0.99);
  });

  it("keeps the regional views that the scene declares", () => {
    const { runtime, scenes, director, camera } = setup();
    for (const nodeId of ["human", "anatomy"]) {
      runtime.experience.enter(nodeId);
      const groups = scenes.getScene(nodeId)!.layerGroups!.filter(({ focus }) => focus !== undefined);
      expect(groups.length).toBeGreaterThan(3);
      for (const { id, focus } of groups) {
        director.focusGroup(id);
        expect(camera()).toMatchObject({ position: focus!.position, target: focus!.target });
        expect(director.isExplicit(camera())).toBe(true);
      }
    }
    const last = camera();
    director.focusGroup("unknown");
    expect(camera()).toBe(last);
  });

  // Bloco 09.2: a região escolhida no painel fica em foco nesta cena, até restaurar a câmera ou trocar de cena.
  it("keeps a region in focus in its scene, until the camera is restored or the scene changes", () => {
    const { runtime, scenes, director, camera } = setup();
    runtime.experience.enter("anatomy");
    const head = scenes.getScene("anatomy")!.layerGroups!.find(({ id }) => id === "global-head")!;
    director.focusRegion(head.id);
    expect(director.getState()).toMatchObject({ nodeId: "anatomy", region: "global-head", message: "Região em foco: Cabeça e pescoço." });
    expect(camera()).toMatchObject({ position: head.focus!.position, target: head.focus!.target });
    director.showView("back");
    expect(director.getState().region).toBe("global-head");
    director.focusRegion(undefined);
    expect(director.getState().region).toBeUndefined();
    director.focusRegion("global-skeletal"); // um sistema não é região
    expect(director.getState().region).toBeUndefined();
    director.focusRegion(head.id);
    director.reset();
    expect(director.getState().region).toBeUndefined();
    // Bloco 10.2: o anúncio diz o que voltou. "Restaurar câmera" só mexe na câmera.
    expect(director.getState().message).toBe("Câmera restaurada.");
    director.reset("Visualização restaurada.");
    expect(director.getState().message).toBe("Visualização restaurada.");
    director.focusRegion(head.id);
    runtime.experience.enter("brain");
    director.frame();
    expect(director.getState()).toMatchObject({ nodeId: "brain" });
    expect(director.getState().region).toBeUndefined();
  });

  it("frames what is in focus: the selection at sight, the isolated region or the model", () => {
    const { runtime, scenes, director, survey } = setup();
    const framed = () => {
      director.frame();
      return director.getState().message;
    };
    expect(framed()).toBe("Modelo enquadrado.");
    // Dentro da pele opaca, a estrutura não está à vista.
    runtime.selection.select("spinal-cord");
    expect(framed()).toBe("Modelo enquadrado.");
    runtime.layers.setTransparent("surface", true);
    expect(framed()).toBe("Estrutura enquadrada.");
    expect(survey.ready).toBe(true);
    runtime.selection.clearSelection();
    const region = scenes.getScene("human")!.layerGroups!.find(({ id }) => id === "internal-thorax")!;
    runtime.layers.isolateGroup(region.id);
    expect(framed()).toBe(`Região enquadrada: ${region.label}.`);
    // Um sistema não declara vista própria.
    runtime.layers.isolateGroup("internal-heart");
    expect(framed()).toBe("Modelo enquadrado.");
  });

  it("restores the opening of the scene", () => {
    const { runtime, director, camera } = setup();
    const { position, target } = camera();
    runtime.camera.setPositionAndTarget([1, 1, 1], [0, 0.5, 0]);
    director.reset();
    expect(camera()).toMatchObject({ position, target });
    // E volta a acompanhar a janela.
    director.setViewport({ width: 800, height: 900 });
    expect(camera().position).not.toEqual(position);
  });
});

describe("camera history", () => {
  it("returns to the view before each action, one at a time, without navigating", () => {
    const { runtime, director, camera } = setup();
    const navigation = runtime.navigation.getState();
    const opened = camera();
    director.showView("back");
    const back = camera();
    director.showView("left");
    director.previous();
    expect(camera()).toMatchObject({ position: back.position, target: back.target });
    director.previous();
    expect(camera()).toMatchObject({ position: opened.position, target: opened.target });
    expect(director.getState().canReturn).toBe(false);
    director.previous();
    expect(camera()).toMatchObject({ position: opened.position, target: opened.target });
    expect(runtime.navigation.getState()).toBe(navigation);
  });

  it("holds a limited number of views", () => {
    const { director } = setup();
    for (let i = 0; i < 3 * HISTORY_LIMIT; i++) {
      director.showView(i % 2 === 0 ? "back" : "front");
    }
    let returned = 0;
    while (director.getState().canReturn) {
      director.previous();
      returned += 1;
    }
    expect(returned).toBe(HISTORY_LIMIT);
  });

  it("does not spend a view on an action that changes nothing", () => {
    const { director, camera } = setup();
    const opened = camera();
    director.frameModel();
    director.frameModel();
    director.frameModel();
    director.previous();
    expect(camera()).toMatchObject({ position: opened.position, target: opened.target });
    expect(director.getState().canReturn).toBe(false);
    director.reset();
    expect(director.getState().canReturn).toBe(false);
  });

  it("forgets the views of another scene", () => {
    const { runtime, director, camera } = setup();
    director.showView("back");
    runtime.experience.enter("spinal-cord");
    director.settle();
    const opened = camera();
    director.previous();
    expect(camera()).toBe(opened);
    director.showView("left");
    director.previous();
    expect(camera()).toMatchObject({ position: opened.position });
    expect(director.getState()).toMatchObject({ nodeId: "spinal-cord", canReturn: false });
  });

  it("tells whoever listens, and stops when they leave", () => {
    const { director } = setup();
    let calls = 0;
    const stop = director.subscribe(() => { calls += 1; });
    director.showView("back");
    expect(calls).toBe(1);
    stop();
    director.showView("front");
    expect(calls).toBe(1);
  });
});
