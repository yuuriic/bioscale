import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { explorationLimits } from "./exploration-limits";
import { moveCamera, type CameraMove } from "./move-camera";

const preset = { position: [0, 1, 3] as const, target: [0, 1, 0] as const };
const distance = (pose: ReturnType<typeof moveCamera>) =>
  new Vector3(...pose.position).distanceTo(new Vector3(...pose.target));

/** Onde um ponto do mundo aparece na tela, em coordenadas normalizadas. */
function onScreen(pose: { position: readonly number[]; target: readonly number[] }, point: Vector3) {
  const camera = new PerspectiveCamera(50, 1, 0.01, 100);
  camera.position.fromArray(pose.position);
  camera.lookAt(new Vector3().fromArray(pose.target));
  camera.updateMatrixWorld();
  return point.clone().project(camera);
}

const repeat = (move: CameraMove, times: number) => {
  let pose: ReturnType<typeof moveCamera> = preset;
  for (let i = 0; i < times; i += 1) {
    pose = moveCamera(pose, preset, move);
  }
  return pose;
};

describe("moveCamera", () => {
  it("turns the model in the direction of the button, at the same distance and target", () => {
    const front = new Vector3(0, 1, 0.5);
    for (const [turn, axis] of [[[1, 0], "x"], [[0, 1], "y"]] as const) {
      const forward = moveCamera(preset, preset, { turn });
      const backward = moveCamera(preset, preset, { turn: [-turn[0], -turn[1]] });
      expect(onScreen(forward, front)[axis]).toBeGreaterThan(0.05);
      expect(onScreen(backward, front)[axis]).toBeLessThan(-0.05);
      expect(distance(forward)).toBeCloseTo(3);
      expect(forward.target).toEqual([0, 1, 0]);
    }
  });

  it("moves the model in the direction of the button, keeping the view direction", () => {
    const center = new Vector3(0, 1, 0);
    const right = moveCamera(preset, preset, { shift: [1, 0] });
    const up = moveCamera(preset, preset, { shift: [0, 1] });
    expect(onScreen(right, center).x).toBeGreaterThan(0.05);
    expect(onScreen(right, center).y).toBeCloseTo(0);
    expect(onScreen(up, center).y).toBeGreaterThan(0.05);
    expect(distance(up)).toBeCloseTo(3);
  });

  it("zooms towards the target and back to the same pose", () => {
    const closer = moveCamera(preset, preset, { zoom: 1 });
    expect(distance(closer)).toBeCloseTo(3 / 1.25);
    expect(distance(moveCamera(closer, preset, { zoom: -1 }))).toBeCloseTo(3);
  });

  it("respects the limits of the gestures in the scene and never crosses the poles", () => {
    const limits = explorationLimits(preset);
    expect(distance(repeat({ zoom: 1 }, 40))).toBeCloseTo(limits.minDistance);
    expect(distance(repeat({ zoom: -1 }, 40))).toBeCloseTo(limits.maxDistance);
    const shifted = repeat({ shift: [1, 1] }, 40);
    expect(new Vector3(...shifted.target).distanceTo(new Vector3(...limits.center))).toBeLessThanOrEqual(limits.maxTargetOffset + 1e-9);
    for (const turn of [[0, 1], [0, -1]] as const) {
      const pose = repeat({ turn }, 40);
      const { x, z } = new Vector3(...pose.position).sub(new Vector3(...pose.target));
      expect(Math.hypot(x, z)).toBeGreaterThan(0.1);
      expect(distance(pose)).toBeCloseTo(3);
    }
  });

  it("keeps a distance outside the limits until the zoom is asked for", () => {
    // Uma pose do Engine pode estar fora dos limites; girar não a corrige.
    const far = { position: [0, 1, 30] as const, target: [0, 1, 0] as const };
    expect(distance(moveCamera(far, preset, { turn: [1, 0] }))).toBeCloseTo(30);
  });
});
