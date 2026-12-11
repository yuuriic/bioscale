import { describe, expect, it } from "vitest";
import { isLayerConcealed, isLayerRendered } from "./layer-visibility";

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

  it("ignores the transparency of the layer itself", () => {
    expect(isLayerRendered({ ...visible, transparent: true }, none)).toBe(true);
  });
});

describe("a layer inside another", () => {
  const inside = { layerId: "inside", visible: true, transparent: false, enclosedBy: "outer" };
  const within = (outer: Partial<typeof visible>, isolation = {}) => ({ layers: [{ ...visible, ...outer }, inside], ...isolation });

  it("is concealed while the enclosing one is shown and opaque, and only then", () => {
    expect(isLayerConcealed(inside, within({}))).toBe(true);
    expect(isLayerRendered(inside, within({}))).toBe(false);
    for (const outer of [{ transparent: true }, { visible: false }]) {
      expect(isLayerConcealed(inside, within(outer))).toBe(false);
      expect(isLayerRendered(inside, within(outer))).toBe(true);
    }
  });

  it("shows up when it, or its group, is isolated without the enclosing one", () => {
    expect(isLayerRendered(inside, within({}, { isolatedLayerId: "inside" }))).toBe(true);
    expect(isLayerRendered(inside, within({}, { isolatedGroup: { id: "system", layerIds: ["inside"] } }))).toBe(true);
    expect(isLayerRendered(inside, within({}, { isolatedGroup: { id: "region", layerIds: ["outer", "inside"] } }))).toBe(false);
  });

  it("is hidden, not concealed, when the user hid it", () => {
    const hiddenInside = { ...inside, visible: false };
    expect(isLayerConcealed(hiddenInside, within({}))).toBe(false);
    expect(isLayerRendered(hiddenInside, within({ transparent: true }))).toBe(false);
  });

  it("does not conceal the enclosing layer itself", () => {
    expect(isLayerConcealed(visible, within({}))).toBe(false);
    expect(isLayerRendered(visible, within({}))).toBe(true);
  });
});
