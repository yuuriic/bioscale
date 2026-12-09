import { describe, expect, it } from "vitest";
import { isLayerRendered } from "./layer-visibility";

// Estados neutros: não representam camadas científicas.
const visible = { layerId: "outer", visible: true, transparent: false };
const hidden = { layerId: "inner", visible: false, transparent: false };
const none = {};

describe("isLayerRendered", () => {
  it("renders a visible layer when nothing is isolated", () => {
    expect(isLayerRendered(visible, none)).toBe(true);
  });

  it("does not render a hidden layer", () => {
    expect(isLayerRendered(hidden, none)).toBe(false);
  });

  it("renders only the isolated layer while isolation is active", () => {
    expect(isLayerRendered(visible, { isolatedLayerId: "outer" })).toBe(true);
    expect(isLayerRendered(visible, { isolatedLayerId: "other" })).toBe(false);
  });

  it("does not make an isolated hidden layer visible", () => {
    expect(isLayerRendered(hidden, { isolatedLayerId: "inner" })).toBe(false);
  });

  it("renders only the layers of an isolated group, and never a hidden one", () => {
    const group = { isolatedGroup: { id: "group", layerIds: ["outer", "inner"] } };
    expect(isLayerRendered(visible, group)).toBe(true);
    expect(isLayerRendered(hidden, group)).toBe(false);
    expect(isLayerRendered(visible, { isolatedGroup: { id: "other", layerIds: ["inner"] } })).toBe(false);
  });

  it("ignores logical transparency for now", () => {
    expect(isLayerRendered({ ...visible, transparent: true }, none)).toBe(true);
  });
});
