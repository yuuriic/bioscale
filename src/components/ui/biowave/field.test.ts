import { describe, expect, it } from "vitest";
import { dragInfluence, dragStrength, lensInfluence, targetOffset } from "./deformation";
import { BIOWAVE_VARIANTS, createField, crossSlope, MAX_POINTS, rangeInRect, undulationAt } from "./field";
import { BIOWAVE_LIMITS, BIOWAVE_PRESETS, clampParameters, RECOMMENDED_PRESET } from "./parameters";
import { springStep } from "./spring";

const balanced = BIOWAVE_PRESETS.balanced;
const variants = Object.entries(BIOWAVE_VARIANTS);

describe("BioWave parameters", () => {
  it("keeps every preset within the limits", () => {
    for (const preset of Object.values(BIOWAVE_PRESETS)) {
      expect(clampParameters(preset)).toEqual(preset);
    }
    expect(RECOMMENDED_PRESET).toBe("balanced");
  });

  it("brings values outside the limits to the nearest one, and an unreadable token to the minimum", () => {
    const extreme = clampParameters({ ...balanced, damping: 0, spacing: 1000, lineWidth: Number.NaN });
    expect(extreme).toMatchObject({
      damping: BIOWAVE_LIMITS.damping[0],
      spacing: BIOWAVE_LIMITS.spacing[1],
      lineWidth: BIOWAVE_LIMITS.lineWidth[0],
    });
  });

  it("keeps the amplitude proportional to the radius, so that a line never folds over its neighbor", () => {
    expect(clampParameters({ ...balanced, radius: 60, amplitude: 30 }).amplitude).toBeLessThan(16);
  });
});

describe("BioWave field", () => {
  it("is deterministic", () => {
    const create = () => createField(640, 400, BIOWAVE_VARIANTS.current, balanced);
    expect(create().restX).toEqual(create().restX);
    expect(create().restY).toEqual(create().restY);
  });

  it("covers the whole area in every variant", () => {
    for (const [, variant] of variants) {
      for (const [width, height] of [[1920, 1080], [390, 844], [320, 2000]] as const) {
        const field = createField(width, height, variant, balanced);
        // Cada canto fica entre a primeira e a última linha, e entre a primeira e a última amostra.
        for (const [x, y] of [[0, 0], [width, 0], [0, height], [width, height]] as const) {
          const u = (x - width / 2) * field.cos + (y - height / 2) * field.sin;
          const v = (y - height / 2) * field.cos - (x - width / 2) * field.sin;
          expect(Math.abs(u)).toBeLessThan(-field.originU);
          expect(Math.abs(v) + field.undulation).toBeLessThan(-field.originV);
        }
      }
    }
  });

  it("never lets two lines touch, at any allowed undulation", () => {
    for (const [, variant] of variants) {
      expect(crossSlope(variant, BIOWAVE_LIMITS.undulation[1])).toBeLessThan(1);
    }
  });

  it("uses waves that add up to the requested undulation", () => {
    for (const [, { waves }] of variants) {
      expect(waves.reduce((sum, { weight }) => sum + weight, 0)).toBeCloseTo(1);
      for (let u = -2000; u < 2000; u += 37) {
        expect(Math.abs(undulationAt(waves, u, u * 0.3))).toBeLessThanOrEqual(1);
      }
    }
  });

  it("is continuous: neighboring samples of a line are close", () => {
    const field = createField(800, 500, BIOWAVE_VARIANTS.current, balanced);
    for (let index = 1; index < field.restX.length; index++) {
      if (index % field.samples !== 0) {
        const distance = Math.hypot(field.restX[index]! - field.restX[index - 1]!, field.restY[index]! - field.restY[index - 1]!);
        expect(distance).toBeLessThan(field.step * 1.5);
      }
    }
  });

  it("is empty for an area without size, and limited for a huge one", () => {
    expect(createField(0, 0, BIOWAVE_VARIANTS.current, balanced).restX).toHaveLength(0);
    const huge = createField(7680, 4320, BIOWAVE_VARIANTS.current, { spacing: BIOWAVE_LIMITS.spacing[0], undulation: 40 });
    expect(huge.restX.length).toBeLessThan(MAX_POINTS * 1.1);
  });

  it("finds every point inside a rectangle", () => {
    for (const [name, variant] of variants) {
      const field = createField(900, 600, variant, balanced);
      for (const [left, top] of [[0, 0], [400, 250], [840, 540], [-200, 300]] as const) {
        const [right, bottom] = [left + 120, top + 90];
        const range = rangeInRect(field, left, top, right, bottom);
        field.restX.forEach((x, index) => {
          const y = field.restY[index]!;
          if (x >= left && x <= right && y >= top && y <= bottom) {
            const line = Math.floor(index / field.samples);
            const sample = index % field.samples;
            expect(line >= range.firstLine && line <= range.lastLine, name).toBe(true);
            expect(sample >= range.firstSample && sample <= range.lastSample, name).toBe(true);
          }
        });
      }
    }
  });
});

describe("BioWave deformation", () => {
  const still = { x: 0, y: 0, velocityX: 0, velocityY: 0 };
  const offset = (x: number, y: number, pointer: typeof still = still) => {
    const out = { x: 0, y: 0 };
    targetOffset(out, x, y, pointer, balanced);
    return out;
  };

  it("has no influence at or beyond the radius", () => {
    for (const distance of [balanced.radius, balanced.radius + 0.001, balanced.radius * 4]) {
      expect(offset(distance, 0, { ...still, velocityX: 5000 })).toEqual({ x: 0, y: 0 });
    }
  });

  it("is limited by amplitude times intensity", () => {
    const limit = balanced.amplitude * balanced.intensity;
    for (let x = -150; x <= 150; x += 3) {
      for (let y = -150; y <= 150; y += 3) {
        const { x: dx, y: dy } = offset(x, y, { ...still, velocityX: 9000, velocityY: -4000 });
        expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(limit * 1.000001);
      }
    }
  });

  it("is continuous, and vanishes smoothly at the radius", () => {
    let previous = offset(0.001, 0).x;
    for (let x = 0.5; x < balanced.radius + 10; x += 0.5) {
      const current = offset(x, 0).x;
      expect(Math.abs(current - previous)).toBeLessThan(0.5);
      previous = current;
    }
    expect(lensInfluence(0.999)).toBeLessThan(1e-4);
    expect(dragInfluence(0.999)).toBeLessThan(1e-4);
  });

  it("pushes the lines away from the cursor, by the same amount in every direction", () => {
    expect(offset(40, 0).x).toBeGreaterThan(0);
    expect(offset(-40, 0).x).toBeCloseTo(-offset(40, 0).x);
    expect(offset(0, 40).y).toBeCloseTo(offset(40, 0).x);
    expect(offset(0, 0)).toEqual({ x: 0, y: 0 });
  });

  it("follows the direction of the movement, and not a still cursor", () => {
    const right = offset(0, 40, { ...still, velocityX: 1200 });
    expect(right.x).toBeGreaterThan(0);
    expect(offset(0, 40).x).toBeCloseTo(0);
    expect(dragStrength(0)).toBe(0);
    expect(dragStrength(1e9)).toBeLessThanOrEqual(1);
  });

  it("peaks inside the radius", () => {
    expect(lensInfluence(1 / Math.sqrt(5))).toBeCloseTo(1);
    expect(dragInfluence(0)).toBe(1);
  });
});

describe("BioWave spring", () => {
  const compose = (a: ReturnType<typeof springStep>, b: ReturnType<typeof springStep>) => ({
    ee: b.ee * a.ee + b.ev * a.ve,
    ev: b.ee * a.ev + b.ev * a.vv,
    ve: b.ve * a.ee + b.vv * a.ve,
    vv: b.ve * a.ev + b.vv * a.vv,
  });

  it("is exact: two half steps equal a whole one", () => {
    for (const damping of [0.3, 0.68, 1]) {
      const half = springStep(13, damping, 1 / 120);
      const whole = springStep(13, damping, 1 / 60);
      const composed = compose(half, half);
      for (const term of ["ee", "ev", "ve", "vv"] as const) {
        expect(composed[term]).toBeCloseTo(whole[term], 10);
      }
    }
  });

  it("never gains energy, whatever the interval", () => {
    for (const damping of [BIOWAVE_LIMITS.damping[0], 0.68, 1]) {
      for (const seconds of [0, 1 / 240, 1 / 60, 0.1, 1, 60]) {
        const { ee } = springStep(BIOWAVE_LIMITS.stiffness[1], damping, seconds);
        expect(Math.abs(ee)).toBeLessThanOrEqual(1);
      }
    }
    expect(springStep(13, 0.68, 0)).toEqual({ ee: 1, ev: 0, ve: -0, vv: 1 });
    expect(Math.abs(springStep(13, 0.68, 60).ee)).toBeLessThan(1e-12);
  });

  it("overshoots only when underdamped", () => {
    const passes = (damping: number) => Array.from({ length: 200 }, (_, i) => springStep(13, damping, i / 100).ee).some((ee) => ee < -1e-6);
    expect(passes(1)).toBe(false);
    expect(passes(0.68)).toBe(true);
  });
});
