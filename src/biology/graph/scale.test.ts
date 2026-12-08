import { describe, expect, it } from "vitest";
import {
  SCALE_UNITS,
  convertLength,
  isScaleUnit,
  isValidScale,
  scaleInterval,
  type Scale,
  type ScaleUnit,
} from "./scale";

// Convenção de escalas (ARCHITECTURE.md §16): a dimensão científica real é
// expressa em unidades físicas e convertida de forma determinística; ela não
// depende de Scene Units nem do enquadramento de nenhuma cena.

describe("convertLength", () => {
  it("converts exactly between every pair of units through powers of ten", () => {
    expect(convertLength(1.5, "cm", "mm")).toBe(15);
    expect(convertLength(2, "nm", "µm")).toBe(0.002);
    expect(convertLength(1, "m", "µm")).toBe(1_000_000);
    expect(convertLength(1283.29, "µm", "mm")).toBe(1.28329);
    expect(convertLength(1.8243, "m", "mm")).toBe(1824.3);
    expect(convertLength(0.5, "mm", "mm")).toBe(0.5);
  });

  it("round-trips without drift across the whole range of the MVP", () => {
    for (const from of SCALE_UNITS) {
      for (const to of SCALE_UNITS) {
        for (const value of [2, 1.5, 0.002, 1283.29, 1.8243]) {
          expect(convertLength(convertLength(value, from, to), to, from), `${value} ${from}→${to}`).toBeCloseTo(value, 12);
        }
      }
    }
  });

  it("rejects non-finite values and unknown units instead of producing NaN", () => {
    expect(() => convertLength(Number.NaN, "m", "mm")).toThrow(RangeError);
    expect(() => convertLength(Number.POSITIVE_INFINITY, "m", "mm")).toThrow(RangeError);
    expect(() => convertLength(1, "km" as ScaleUnit, "m")).toThrow(/Unknown length unit: km/);
    expect(() => convertLength(1, "m", "in" as ScaleUnit)).toThrow(/Unknown length unit: in/);
  });

  it("knows only the declared units", () => {
    expect(SCALE_UNITS.every(isScaleUnit)).toBe(true);
    expect(isScaleUnit("um")).toBe(false); // micrômetro é "µm"
    expect(isScaleUnit("SU")).toBe(false); // Scene Unit não é unidade física
  });
});

describe("scaleInterval", () => {
  it("normalizes a single value and a range, in the original or another unit", () => {
    const dna: Scale = { dimension: "diameter", value: 2, unit: "nm" };
    expect(scaleInterval(dna)).toEqual({ min: 2, max: 2, unit: "nm" });
    expect(scaleInterval(dna, "µm")).toEqual({ min: 0.002, max: 0.002, unit: "µm" });

    const range: Scale = { dimension: "length", min: 1.5, max: 3, unit: "cm" };
    expect(scaleInterval(range, "mm")).toEqual({ min: 15, max: 30, unit: "mm" });
  });

  it("rejects invalid scales: non-positive, non-finite or unordered", () => {
    const invalid: Scale[] = [
      { dimension: "length", value: 0, unit: "m" },
      { dimension: "length", value: -1, unit: "m" },
      { dimension: "length", value: Number.NaN, unit: "m" },
      { dimension: "length", min: 3, max: 3, unit: "m" },
      { dimension: "length", min: 4, max: 3, unit: "m" },
    ];
    for (const scale of invalid) {
      expect(isValidScale(scale)).toBe(false);
      expect(() => scaleInterval(scale)).toThrow(RangeError);
    }
  });

  it("returns frozen values: a conversion never alters the scientific scale", () => {
    const scale: Scale = { dimension: "length", min: 1, max: 2, unit: "mm" };
    const interval = scaleInterval(scale, "µm");
    expect(Object.isFrozen(interval)).toBe(true);
    expect(scale).toEqual({ dimension: "length", min: 1, max: 2, unit: "mm" });
  });
});
