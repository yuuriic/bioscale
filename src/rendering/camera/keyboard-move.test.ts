import { describe, expect, it } from "vitest";
import { keyboardMove } from "./keyboard-move";
import { moveCamera } from "./move-camera";

describe("keyboardMove", () => {
  it("turns with the arrows, moves with Shift and the arrows, and zooms with plus and minus", () => {
    expect(keyboardMove("ArrowLeft", false)).toEqual({ turn: [-1, 0] });
    expect(keyboardMove("ArrowUp", false)).toEqual({ turn: [0, 1] });
    expect(keyboardMove("ArrowRight", true)).toEqual({ shift: [1, 0] });
    expect(keyboardMove("ArrowDown", true)).toEqual({ shift: [0, -1] });
    expect(keyboardMove("+", false)).toEqual({ zoom: 1 });
    expect(keyboardMove("=", false)).toEqual({ zoom: 1 });
    expect(keyboardMove("-", false)).toEqual({ zoom: -1 });
    for (const key of ["Tab", "Enter", " ", "a", "Escape"]) {
      expect(keyboardMove(key, false), key).toBeUndefined();
    }
  });

  it("moves the camera by the same step as the gestures, within the scene limits", () => {
    const preset = { position: [0, 0, 3], target: [0, 0, 0], minDistance: 1, maxDistance: 6 } as const;
    const camera = { position: [0, 0, 3], target: [0, 0, 0], fieldOfView: 50 } as const;
    const turned = moveCamera(camera, preset as never, keyboardMove("ArrowLeft", false)!);
    expect(turned.position[0]).not.toBeCloseTo(0);
    const closer = moveCamera(camera, preset as never, keyboardMove("+", false)!);
    expect(Math.hypot(...closer.position)).toBeLessThan(3);
  });
});
