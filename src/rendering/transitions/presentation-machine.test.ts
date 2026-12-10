import { describe, expect, it } from "vitest";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import type { SceneTransition } from "@/experience/transitions/scene-transition";
import { approachCamera, interpolateCamera, recedeCamera, FOCUS_DISTANCE_RATIO } from "@/rendering/camera/camera-motion";
import {
  PRESENTATION_TIMING as T,
  advance,
  initialPresentation,
  overlayOpacity,
  retarget,
  type Presentation,
} from "./presentation-machine";

// Cenas neutras: `outer` contém `inner` (transição declarada), `other` não tem transição.
const scene = (nodeId: string): SceneDefinition => ({
  nodeId,
  assets: [],
  camera: { position: [0, 0, 5], target: [0, 0, 0] },
  layers: [],
  capabilities: [],
  representation: { kind: "schematic" },
});
const OUTER = scene("outer");
const INNER = scene("inner");
const OTHER = scene("other");
const TRANSITIONS: readonly SceneTransition[] = [{ from: "outer", to: "inner", focus: [1, 2, 3] }];
const layers = (id: string): LayerControllerState => ({ layers: [{ layerId: id, visible: true, transparent: false }] });
const L_OUTER = layers("outer-layer");
const L_INNER = layers("inner-layer");
const L_OTHER = layers("other-layer");

const target = (state: Presentation, to: SceneDefinition, toLayers: LayerControllerState, previousLayers = state.displayedLayers, reducedMotion = false) =>
  retarget(state, { scene: to, layers: toLayers, previousLayers, transitions: TRANSITIONS, reducedMotion });

/** Avança a máquina em passos de 16 ms até `until`, como os frames do rendering. */
function run(state: Presentation, from: number, until: number, logical: { scene: SceneDefinition; layers: LayerControllerState }, pending = () => false, arrived = false) {
  let current = state;
  let opacity = 0;
  for (let now = from; now <= until; now += 16) {
    current = advance(current, { now, appliedOpacity: opacity, ...logical, transitions: TRANSITIONS, pending: pending(), arrived });
    const elapsed = current.startedAt === undefined ? 0 : now - current.startedAt;
    opacity = overlayOpacity(current.phase, current.fromOpacity === "current" ? opacity : current.fromOpacity, elapsed);
  }
  return { state: current, opacity };
}

describe("scene presentation", () => {
  it("shows the logical scene immediately on mount, without animation", () => {
    expect(initialPresentation(OUTER, L_OUTER)).toMatchObject({ displayed: OUTER, displayedLayers: L_OUTER, phase: "idle" });
  });

  it("descends with an approach to the declared focus, keeping the old scene and its layers until covered", () => {
    const state = target(initialPresentation(OUTER, L_OUTER), INNER, L_INNER);
    expect(state).toMatchObject({ displayed: OUTER, displayedLayers: L_OUTER, phase: "approach", focus: [1, 2, 3], startedAt: undefined });

    const logical = { scene: INNER, layers: L_INNER };
    expect(run(state, 0, T.approach - 20, logical).state.phase).toBe("approach");
    const covered = run(state, 0, T.approach + T.fadeOut + 40, logical);
    expect(covered.state).toMatchObject({ displayed: INNER, displayedLayers: L_INNER, phase: "loading", recedeFrom: undefined });
    expect(covered.opacity).toBe(1);
    const done = run(state, 0, T.approach + T.fadeOut + T.settle + T.fadeIn + 120, logical);
    expect(done.state).toMatchObject({ displayed: INNER, phase: "idle" });
    expect(done.opacity).toBe(0);
  });

  it("ascends without approach, and recedes from the focus in the scene it returns to", () => {
    const state = target(initialPresentation(INNER, L_INNER), OUTER, L_OUTER);
    expect(state).toMatchObject({ displayed: INNER, phase: "fade-out", focus: undefined });
    const covered = run(state, 0, T.fadeOut + 40, { scene: OUTER, layers: L_OUTER });
    expect(covered.state).toMatchObject({ displayed: OUTER, phase: "loading", recedeFrom: [1, 2, 3] });
  });

  it("uses a plain fade between scenes without a declared transition", () => {
    expect(target(initialPresentation(OUTER, L_OUTER), OTHER, L_OTHER)).toMatchObject({ phase: "fade-out", focus: undefined });
  });

  it("swaps at once when the user prefers reduced motion", () => {
    expect(target(initialPresentation(OUTER, L_OUTER), INNER, L_INNER, L_OUTER, true)).toEqual(initialPresentation(INNER, L_INNER));
  });

  it("stops the current transition when reduced motion is enabled after the scene swap", () => {
    const logical = { scene: INNER, layers: L_INNER };
    const moving = target(initialPresentation(OUTER, L_OUTER), INNER, L_INNER);
    const { state } = run(moving, 0, T.approach + T.fadeOut + T.settle + 200, logical);
    expect(state.phase).toBe("fade-in");
    expect(target(state, INNER, L_INNER, L_INNER, true)).toEqual(initialPresentation(INNER, L_INNER));
  });

  it("keeps the cover while the new scene loads, and never shows an empty frame", () => {
    let loading = true;
    const state = target(initialPresentation(OUTER, L_OUTER), OTHER, L_OTHER);
    const waiting = run(state, 0, T.fadeOut + T.settle + 2000, { scene: OTHER, layers: L_OTHER }, () => loading);
    expect(waiting.state.phase).toBe("loading");
    expect(waiting.opacity).toBe(1);
    loading = false;
    expect(run(waiting.state, 3000, 3000 + T.fadeIn + 60, { scene: OTHER, layers: L_OTHER }, () => loading).state.phase).toBe("idle");
  });

  it("cancels when the logical scene returns to the displayed one before it is covered", () => {
    const leaving = run(target(initialPresentation(OUTER, L_OUTER), INNER, L_INNER), 0, 300, { scene: INNER, layers: L_INNER }).state;
    expect(leaving.phase).toBe("approach");
    const back = target(leaving, OUTER, L_OUTER, L_INNER);
    expect(back).toMatchObject({ displayed: OUTER, displayedLayers: L_OUTER, phase: "fade-in", restoreCamera: true, fromOpacity: "current" });
    expect(run(back, 400, 400 + T.fadeIn + 60, { scene: OUTER, layers: L_OUTER }).state).toMatchObject({ displayed: OUTER, phase: "idle" });
  });

  it("follows the latest logical scene on rapid changes, without stacking transitions", () => {
    const first = target(initialPresentation(OUTER, L_OUTER), INNER, L_INNER);
    const second = target(first, OTHER, L_OTHER, L_INNER);
    expect(second).toMatchObject({ displayed: OUTER, displayedLayers: L_OUTER, phase: "fade-out", focus: undefined });
    const covered = run(second, 0, T.fadeOut + 40, { scene: OTHER, layers: L_OTHER });
    expect(covered.state).toMatchObject({ displayed: OTHER, displayedLayers: L_OTHER, phase: "loading" });
  });

  it("keeps approaching when only the destination layers change", () => {
    const approaching = target(initialPresentation(OUTER, L_OUTER), INNER, L_INNER);
    expect(target(approaching, INNER, layers("changed"), L_INNER)).toBe(approaching);
  });

  it("reverses an outgoing fade from the opacity already applied", () => {
    const leaving = run(target(initialPresentation(OUTER, L_OUTER), OTHER, L_OTHER), 0, 140, {
      scene: OTHER,
      layers: L_OTHER,
    });
    const back = target(leaving.state, OUTER, L_OUTER);
    const resumed = advance(back, {
      now: 160,
      appliedOpacity: leaving.opacity,
      scene: OUTER,
      layers: L_OUTER,
      transitions: TRANSITIONS,
      pending: false,
      arrived: false,
    });
    expect(resumed).toMatchObject({ phase: "fade-in", fromOpacity: leaving.opacity, restoreCamera: true });
    expect(leaving.opacity).toBeGreaterThan(0);
  });

  it("waits for every asset of a scene that loads fast, and opens a slow one with what has arrived", () => {
    const entering = target(initialPresentation(OUTER, L_OUTER), OTHER, L_OTHER);
    const logical = { scene: OTHER, layers: L_OTHER };
    const opened = T.fadeOut + T.cover;
    const waiting = run(entering, 0, opened - 40, logical, () => true, true);
    expect(waiting).toMatchObject({ state: { displayed: OTHER, phase: "loading" }, opacity: 1 });
    expect(run(entering, 0, opened + 80, logical, () => true, true).state.phase).toBe("fade-in");
    expect(run(entering, 0, opened + T.fadeIn + 120, logical, () => true, true)).toMatchObject({ state: { phase: "idle" }, opacity: 0 });
    // Com tudo carregado, não espera o limite.
    expect(run(entering, 0, T.fadeOut + T.settle + 60, logical).state.phase).toBe("fade-in");
  });

  it("replaces a loading destination without briefly revealing it", () => {
    const waiting = run(target(initialPresentation(OUTER, L_OUTER), OTHER, L_OTHER), 0, T.fadeOut + T.settle + 180, {
      scene: OTHER,
      layers: L_OTHER,
    }, () => true);
    const leaving = target(waiting.state, INNER, L_INNER);
    expect(leaving).toMatchObject({ displayed: OTHER, phase: "fade-out", fromOpacity: "current" });
    const changed = advance(leaving, {
      now: 800,
      appliedOpacity: waiting.opacity,
      scene: INNER,
      layers: L_INNER,
      transitions: TRANSITIONS,
      pending: true,
      arrived: false,
    });
    expect(overlayOpacity(changed.phase, changed.fromOpacity as number, 100)).toBe(1);
  });

  it("covers again from the current opacity when the scene changes during the fade-in", () => {
    const fading = run(target(initialPresentation(OUTER, L_OUTER), OTHER, L_OTHER), 0, T.fadeOut + T.settle + 200, { scene: OTHER, layers: L_OTHER });
    expect(fading.state.phase).toBe("fade-in");
    const again = target(fading.state, INNER, L_INNER, L_OTHER);
    expect(again).toMatchObject({ displayed: OTHER, displayedLayers: L_OTHER, phase: "fade-out", fromOpacity: "current" });
    const resumed = advance(again, { now: 9999, appliedOpacity: fading.opacity, scene: INNER, layers: L_INNER, transitions: TRANSITIONS, pending: false, arrived: false });
    expect(resumed.fromOpacity).toBe(fading.opacity);
  });

  it("tracks layer changes of the displayed scene without starting a transition", () => {
    const state = initialPresentation(OUTER, L_OUTER);
    const changed = layers("outer-layer-hidden");
    expect(target(state, OUTER, changed)).toEqual({ ...state, displayedLayers: changed });
    expect(target(state, OUTER, L_OUTER)).toBe(state);
  });

  it("computes the cover opacity for every phase", () => {
    expect(overlayOpacity("idle", 0, 100)).toBe(0);
    expect(overlayOpacity("approach", 0, 100)).toBe(0);
    expect(overlayOpacity("fade-out", 0.5, T.fadeOut / 2)).toBeCloseTo(0.75);
    expect(overlayOpacity("loading", 1, 5000)).toBe(1);
    expect(overlayOpacity("fade-in", 1, T.fadeIn)).toBe(0);
  });
});

describe("camera motion", () => {
  const start = { position: [0, 0, 10] as const, target: [0, 0, 0] as const, fieldOfView: 50 };
  const end = { position: [4, 4, 4] as const, target: [1, 1, 1] as const, fieldOfView: 40 };

  it("approaches a focus keeping the viewing direction, ending close to it", () => {
    expect(approachCamera(start, [2, 0, 0], 0)).toEqual(start);
    const near = approachCamera(start, [2, 0, 0], 1);
    expect(near.target).toEqual([2, 0, 0]);
    expect(near.position[0]).toBeCloseTo(2);
    expect(near.position[2]).toBeCloseTo(10 * FOCUS_DISTANCE_RATIO);
  });

  it("recedes from a focus and ends exactly at the logical pose", () => {
    expect(recedeCamera(end, [0, 0, 0], 1)).toEqual(end);
    expect(recedeCamera(end, [0, 0, 0], 0).target).toEqual([0, 0, 0]);
  });

  it("interpolates position, target and field of view", () => {
    expect(interpolateCamera(start, end, 0)).toEqual(start);
    expect(interpolateCamera(start, end, 1)).toEqual(end);
    expect(interpolateCamera(start, end, 0.5).fieldOfView).toBe(45);
  });

  it("orbits between opposite views without getting closer than the intended endpoints", () => {
    const behind = { ...start, position: [0, 0, -4] as const };
    for (const progress of [0.25, 0.5, 0.75]) {
      const pose = interpolateCamera(start, behind, progress);
      expect(Math.hypot(...pose.position)).toBeCloseTo(10 - 6 * progress);
    }
  });
});
