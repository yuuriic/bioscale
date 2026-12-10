import { describe, expect, it } from "vitest";
import type { Pointer } from "./deformation";
import { BIOWAVE_VARIANTS, createField } from "./field";
import { BIOWAVE_PRESETS, type BioWaveParameters } from "./parameters";
import { createSimulation, union, type Simulation } from "./simulation";

const WIDTH = 900;
const HEIGHT = 600;
const balanced = BIOWAVE_PRESETS.balanced;

const create = (parameters: BioWaveParameters = balanced) =>
  createSimulation(createField(WIDTH, HEIGHT, BIOWAVE_VARIANTS.current, parameters));

const at = (x: number, y: number, velocityX = 0, velocityY = 0): Pointer => ({ x, y, velocityX, velocityY });

/** Números reproduzíveis: o mesmo percurso em toda execução. */
function sequence(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function settle(simulation: Simulation, pointer: Pointer | undefined, parameters: BioWaveParameters = balanced, hertz = 60): number {
  for (let frame = 1; frame <= 20 * hertz; frame++) {
    if (!simulation.step(1 / hertz, pointer, parameters).moving) {
      return frame;
    }
  }
  return Infinity;
}

const largestOffset = ({ offsetX, offsetY }: Simulation) =>
  offsetX.reduce((largest, x, index) => Math.max(largest, Math.hypot(x, offsetY[index]!)), 0);

const atRest = ({ offsetX, offsetY }: Simulation) => offsetX.every((x) => x === 0) && offsetY.every((y) => y === 0);

/** Ponto mais próximo de uma posição da tela. */
function nearest({ field }: Simulation, x: number, y: number): number {
  let best = 0;
  let distance = Infinity;
  field.restX.forEach((restX, index) => {
    const found = Math.hypot(restX - x, field.restY[index]! - y);
    if (found < distance) {
      distance = found;
      best = index;
    }
  });
  return best;
}

describe("BioWave simulation", () => {
  it("does no work while the cursor is away", () => {
    const simulation = create();
    expect(simulation.step(1 / 60, undefined, balanced)).toEqual({ moving: false, dirty: undefined });
    expect(simulation.activeCount()).toBe(0);
  });

  it("moves only the points within the radius of the cursor: distant regions stay exactly at rest", () => {
    const simulation = create();
    const { field } = simulation;
    settle(simulation, at(450, 300));
    let moved = 0;
    field.restX.forEach((x, index) => {
      const distance = Math.hypot(x - 450, field.restY[index]! - 300);
      const offset = Math.hypot(simulation.offsetX[index]!, simulation.offsetY[index]!);
      if (distance >= balanced.radius) {
        expect(offset).toBe(0);
      } else if (offset > 1) {
        moved++;
      }
    });
    expect(moved).toBeGreaterThan(20);
  });

  it("visits only the active points", () => {
    const simulation = create();
    simulation.step(1 / 60, at(450, 300), balanced);
    expect(simulation.activeCount()).toBeGreaterThan(0);
    expect(simulation.activeCount()).toBeLessThan(simulation.field.restX.length / 10);
  });

  it("returns to rest with no residue after the cursor leaves", () => {
    for (const parameters of Object.values(BIOWAVE_PRESETS)) {
      const simulation = create(parameters);
      for (let x = 200; x < 700; x += 10) {
        simulation.step(1 / 60, at(x, 300, 600), parameters);
      }
      expect(atRest(simulation)).toBe(false);
      expect(settle(simulation, undefined, parameters)).toBeLessThan(60 * 3);
      expect(atRest(simulation)).toBe(true);
      expect(simulation.activeCount()).toBe(0);
      expect(simulation.step(1 / 60, undefined, parameters)).toEqual({ moving: false, dirty: undefined });
    }
  });

  it("stabilizes under a still cursor, without animating forever", () => {
    const simulation = create();
    expect(settle(simulation, at(450, 300))).toBeLessThan(60 * 3);
    const before = Float32Array.from(simulation.offsetX);
    simulation.step(1 / 60, at(450, 300), balanced);
    expect(simulation.offsetX).toEqual(before);
  });

  it("never exceeds the amplitude, over 1,000 movements and 100 entries and exits", () => {
    const random = sequence(8);
    for (const parameters of Object.values(BIOWAVE_PRESETS)) {
      const simulation = create(parameters);
      let x = WIDTH / 2;
      let y = HEIGHT / 2;
      for (let move = 1; move <= 1000; move++) {
        x = Math.min(WIDTH, Math.max(0, x + (random() - 0.5) * 240));
        y = Math.min(HEIGHT, Math.max(0, y + (random() - 0.5) * 240));
        const leaving = move % 10 === 0;
        simulation.step(1 / 60, leaving ? undefined : at(x, y, (random() - 0.5) * 4000, (random() - 0.5) * 4000), parameters);
        if (move % 25 === 0) {
          expect(largestOffset(simulation)).toBeLessThanOrEqual(parameters.amplitude * 1.0001);
        }
      }
      settle(simulation, undefined, parameters);
      expect(atRest(simulation)).toBe(true);
    }
  });

  it("looks the same at different refresh rates", () => {
    const trajectory = (hertz: number) => {
      const simulation = create();
      const point = nearest(simulation, 480, 320);
      const samples: number[] = [];
      for (let frame = 1; frame <= hertz; frame++) {
        simulation.step(1 / hertz, frame <= hertz / 2 ? at(450, 300) : undefined, balanced);
        if (frame % (hertz / 10) === 0) {
          samples.push(simulation.offsetX[point]!, simulation.offsetY[point]!);
        }
      }
      return samples;
    };
    const reference = trajectory(60);
    expect(reference.some((offset) => Math.abs(offset) > 3)).toBe(true);
    for (const hertz of [30, 120, 240]) {
      trajectory(hertz).forEach((offset, index) => expect(Math.abs(offset - reference[index]!)).toBeLessThan(0.1));
    }
  });

  it("survives a frame delayed by several seconds", () => {
    const simulation = create();
    simulation.step(1 / 60, at(450, 300, 3000, 0), balanced);
    simulation.step(5, at(100, 100), balanced);
    expect(largestOffset(simulation)).toBeLessThanOrEqual(balanced.amplitude);
    expect([...simulation.offsetX].every(Number.isFinite)).toBe(true);
    simulation.step(5, undefined, balanced);
    settle(simulation, undefined);
    expect(atRest(simulation)).toBe(true);
  });

  it("travels a fast jump in parts, so that it disturbs the lines along the way", () => {
    const simulation = create();
    simulation.step(1 / 60, at(150, 300), balanced);
    simulation.step(1 / 60, at(650, 300), balanced);
    const halfway = nearest(simulation, 400, 330);
    expect(Math.hypot(simulation.offsetX[halfway]!, simulation.offsetY[halfway]!)).toBeGreaterThan(0);
  });

  it("never lets deformed lines cross", () => {
    for (const parameters of Object.values(BIOWAVE_PRESETS)) {
      for (const variant of Object.values(BIOWAVE_VARIANTS)) {
        const simulation = createSimulation(createField(WIDTH, HEIGHT, variant, parameters));
        settle(simulation, at(450, 300), parameters);
        const { field, offsetX, offsetY } = simulation;
        const across = (index: number) =>
          (field.restY[index]! + offsetY[index]!) * field.cos - (field.restX[index]! + offsetX[index]!) * field.sin;
        for (let index = field.samples; index < field.restX.length; index++) {
          expect(across(index)).toBeGreaterThan(across(index - field.samples));
        }
      }
    }
  });

  it("reports the area that changed, large enough for every point that moved", () => {
    const simulation = create();
    const before = Float32Array.from(simulation.offsetX);
    const { dirty } = simulation.step(1 / 60, at(450, 300), balanced);
    expect(dirty).toBeDefined();
    simulation.offsetX.forEach((offset, index) => {
      if (offset !== before[index]) {
        expect(simulation.field.restX[index]! + offset).toBeGreaterThan(dirty!.left);
        expect(simulation.field.restX[index]! + offset).toBeLessThan(dirty!.right);
      }
    });
    expect(dirty!.right - dirty!.left).toBeLessThan(WIDTH);
  });

  it("resets at once, and says whether anything had moved", () => {
    const simulation = create();
    expect(simulation.reset()).toBe(false);
    simulation.step(1 / 60, at(450, 300), balanced);
    expect(simulation.reset()).toBe(true);
    expect(atRest(simulation)).toBe(true);
    expect(simulation.activeCount()).toBe(0);
  });

  it("joins areas", () => {
    const a = { left: 0, top: 0, right: 10, bottom: 10 };
    expect(union(undefined, undefined)).toBeUndefined();
    expect(union(a, undefined)).toBe(a);
    expect(union(a, { left: 5, top: -5, right: 20, bottom: 8 })).toEqual({ left: 0, top: -5, right: 20, bottom: 10 });
  });
});
