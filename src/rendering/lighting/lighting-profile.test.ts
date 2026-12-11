import { describe, expect, it } from "vitest";
import { SCIENTIFIC_LIGHTING } from "./lighting-profile";

const { toneMapping, fill, lights } = SCIENTIFIC_LIGHTING;
const isGrey = (color: string) => /^#([\da-f]{2})\1\1$/.test(color);

/** Luz que chega a uma superfície voltada para `normal`, em múltiplos da que reproduz a cor do material. */
function exposure(normal: readonly [number, number, number]): number {
  const dot = (a: readonly number[], b: readonly number[]) => a.reduce((sum, value, i) => sum + value * b[i]!, 0);
  const direct = lights.reduce(
    (sum, { direction, intensity }) => sum + intensity * Math.max(0, dot(normal, direction) / Math.hypot(...direction)),
    0,
  );
  const grey = (color: string) => (Number.parseInt(color.slice(1, 3), 16) / 255) ** 2.2;
  const weight = (normal[1] + 1) / 2;
  return (direct + fill.intensity * (grey(fill.sky) * weight + grey(fill.ground) * (1 - weight))) / Math.PI;
}

describe("scientific lighting", () => {
  it("is neutral: only grey light and a curve that keeps the colours of the materials", () => {
    expect(toneMapping).toBe("neutral");
    expect([fill.sky, fill.ground].every(isGrey)).toBe(true);
  });

  it("follows the point of view, so that no side of a model is left without shading", () => {
    expect(lights.length).toBeGreaterThan(0);
    expect(lights.every(({ space }) => space === "camera")).toBe(true);
    expect(lights.every(({ direction }) => direction[2] > 0)).toBe(true);
  });

  it("neither blows out the lit side nor leaves the far side black", () => {
    const lit = exposure([-0.55, 0.62, 0.56]);
    const front = exposure([0, 0, 1]);
    const grazing = exposure([1, 0, 0]);
    expect(lit).toBeLessThan(0.95);
    expect(front).toBeGreaterThan(0.45);
    expect(front).toBeLessThan(lit);
    expect(grazing).toBeGreaterThan(0.05);
    // A borda mais escura que a frente é o que separa o modelo do fundo claro.
    expect(grazing).toBeLessThan(front / 2);
  });
});
