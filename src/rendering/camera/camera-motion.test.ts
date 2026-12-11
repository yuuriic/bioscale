import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { CameraState } from "@/experience/camera/camera-state";
import { orbitCamera, orbitDuration } from "./camera-motion";

const pose = (position: CameraState["position"], target: CameraState["target"] = [0, 0, 0]): CameraState => ({
  position,
  target,
  fieldOfView: 50,
});
const distance = ({ position, target }: CameraState) => new Vector3(...position).distanceTo(new Vector3(...target));
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

describe("orbitCamera", () => {
  it("starts and ends exactly at the two poses", () => {
    const [from, to] = [pose([0, 0, 3]), pose([3, 0, 0], [0, 1, 0])];
    expect(orbitCamera(from, to, 0)).toBe(from);
    expect(orbitCamera(from, to, 1)).toBe(to);
  });

  it("goes around the model instead of through it", () => {
    // Da frente para as costas: uma reta entre as poses passaria pelo alvo.
    for (const t of STEPS) {
      expect(distance(orbitCamera(pose([0, 0, 3]), pose([0, 0, -3]), t))).toBeCloseTo(3);
    }
  });

  it("turns by the shorter side", () => {
    // De 170° a -170°: 20° por trás do modelo, e não 340° pela frente.
    const at = (degrees: number) => pose([3 * Math.sin((degrees * Math.PI) / 180), 0, 3 * Math.cos((degrees * Math.PI) / 180)]);
    for (const t of STEPS) {
      expect(orbitCamera(at(170), at(-170), t).position[2]).toBeLessThan(0);
    }
  });

  it("never goes over the poles, so the model is never upside down", () => {
    const top = pose([0, 3 * Math.cos(0.05), 3 * Math.sin(0.05)]);
    for (const to of [pose([0, -3 * Math.cos(0.05), 3 * Math.sin(0.05)]), pose([0, 0, -3]), pose([3, 0, 0])]) {
      for (const t of STEPS) {
        const { position, target } = orbitCamera(top, to, t);
        expect(Math.hypot(position[0] - target[0], position[2] - target[2])).toBeGreaterThan(0.1);
      }
    }
  });

  it("changes the distance and the target steadily", () => {
    const [from, to] = [pose([0, 0, 4]), pose([1, 0, 1], [1, 0, 0])];
    const distances = STEPS.map((t) => distance(orbitCamera(from, to, t)));
    expect(distances.every((value, i) => i === 0 || value <= distances[i - 1]! + 1e-9)).toBe(true);
    expect(orbitCamera(from, to, 0.5).target).toEqual([0.5, 0, 0]);
  });
});

describe("orbitDuration", () => {
  it("is short for an adjustment and longer for a large change, within fixed limits", () => {
    const front = pose([0, 0, 3]);
    const nudge = orbitDuration(front, pose([0, 0, 2.9]));
    const quarter = orbitDuration(front, pose([3, 0, 0]));
    const half = orbitDuration(front, pose([0, 0, -3]));
    expect(nudge).toBeGreaterThanOrEqual(320);
    expect(nudge).toBeLessThan(360);
    expect(quarter).toBeGreaterThan(nudge);
    expect(half).toBeGreaterThan(quarter);
    expect(orbitDuration(front, pose([0, 0, -300], [50, 0, 0]))).toBe(800);
  });
});
