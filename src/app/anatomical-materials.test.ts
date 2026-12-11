import { describe, expect, it } from "vitest";
import { surfaceFinish } from "./anatomical-materials";

describe("anatomical material studies", () => {
  it("qualifies the HRA skin and named tendon slot separately", () => {
    expect(surfaceFinish("human-body-surface", "scientific")).toEqual({ roughness: 0.78, shell: true });
    expect(surfaceFinish("bp3d-muscles-leg", "scientific")).toEqual({
      roughness: 0.81,
      byMaterial: { "Tendão · cor ilustrativa": 0.93 },
    });
    expect(surfaceFinish("human-body-surface", "natural")).toEqual({ roughness: 0.58, shell: true });
  });

  it("preserves the original study and leaves unqualified assets to the source", () => {
    expect(surfaceFinish("human-body-surface", "original")).toBeUndefined();
    expect(surfaceFinish("human-intervertebral-disks-hra", "scientific")).toBeUndefined();
    expect(surfaceFinish("human-spinal-cord", "natural")).toBeUndefined();
    expect(surfaceFinish("unknown", "scientific")).toBeUndefined();
  });
});
