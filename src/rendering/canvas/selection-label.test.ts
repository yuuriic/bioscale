import { describe, expect, it } from "vitest";
import { placeLabel } from "./selection-label";

const area = { width: 1000, height: 800, insets: { top: 80, right: 300, bottom: 80, left: 200 } };
const label = { width: 120, height: 40 };
const box = (left: number, right: number, top: number, bottom: number) => ({ left, right, top, bottom });

describe("placeLabel", () => {
  it("sits above the structure, centered on it", () => {
    expect(placeLabel(box(400, 500, 300, 500), label, area)).toEqual({ x: 390, y: 250 });
  });

  it("moves beside the structure when there is no room above, and below as the last resort", () => {
    const tall = { top: 60, bottom: 600 };
    expect(placeLabel(box(400, 500, tall.top, tall.bottom), label, area)).toEqual({ x: 510, y: 310 });
    expect(placeLabel(box(450, 650, tall.top, tall.bottom), label, area)).toEqual({ x: 320, y: 310 });
    expect(placeLabel(box(230, 680, tall.top, tall.bottom), label, area)).toEqual({ x: 395, y: 610 });
  });

  it("stays whole inside the free area, wherever the structure is", () => {
    for (const structure of [
      box(-500, 2000, -500, 2000), box(0, 10, 0, 10), box(990, 1000, 790, 800), box(200, 210, 400, 410), box(400, 500, 900, 950),
    ]) {
      const { x, y } = placeLabel(structure, label, area);
      expect(x).toBeGreaterThanOrEqual(200);
      expect(x + label.width).toBeLessThanOrEqual(700);
      expect(y).toBeGreaterThanOrEqual(80);
      expect(y + label.height).toBeLessThanOrEqual(720);
    }
  });

  it("still answers when the free area is smaller than the label", () => {
    const tiny = { width: 100, height: 60, insets: { top: 20, right: 10, bottom: 20, left: 10 } };
    expect(placeLabel(box(0, 100, 0, 60), label, tiny)).toEqual({ x: 20, y: 30 });
  });
});
