import type { ReactElement } from "react";
import type { BufferGeometry } from "three";
import { describe, expect, it } from "vitest";
import { contactShadowGeometry } from "./contact-shadow-geometry";
import { ContactShadow } from "./contact-shadow";

describe("contact shadow geometry", () => {
  const { positions, colors, index } = contactShadowGeometry();
  const vertices = positions.length / 3;

  it("is a flat disc of radius 1", () => {
    for (let i = 0; i < vertices; i++) {
      expect(positions[3 * i + 1]).toBe(0);
      expect(Math.hypot(positions[3 * i]!, positions[3 * i + 2]!)).toBeLessThanOrEqual(1 + 1e-6);
    }
    expect(Math.max(...index)).toBe(vertices - 1);
  });

  it("fades from the centre to nothing at the edge", () => {
    for (let i = 0; i < vertices; i++) {
      const radius = Math.hypot(positions[3 * i]!, positions[3 * i + 2]!);
      expect(colors[4 * i + 3]).toBeCloseTo((1 - radius * radius) ** 2, 5);
      expect([...colors.slice(4 * i, 4 * i + 3)]).toEqual([1, 1, 1]);
    }
  });

  it("faces up, so that it is not seen from below", () => {
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t]!, index[t + 1]!, index[t + 2]!].map((v) => [positions[3 * v]!, positions[3 * v + 2]!] as const);
      // Componente y do produto vetorial (b - a) × (c - a).
      const up = (b![1] - a![1]) * (c![0] - a![0]) - (b![0] - a![0]) * (c![1] - a![1]);
      expect(up).toBeGreaterThanOrEqual(-1e-9);
    }
  });
});

describe("ContactShadow", () => {
  // Sem hooks: o componente é chamado como função, e o elemento que devolve é inspecionado.
  type ShadowElement = ReactElement<{
    position: number[];
    scale: number[];
    renderOrder: number;
    raycast: () => unknown;
    geometry: BufferGeometry;
    children: ReactElement<Record<string, unknown>>;
  }>;
  const shadow = (strength: number) => ContactShadow({ center: [1, -2, 3], radii: [4, 5], opacity: 0.5, strength }) as ShadowElement;

  it("lies where the asset says, with the size it says", () => {
    expect(shadow(1).props.position).toEqual([1, -2, 3]);
    expect(shadow(1).props.scale).toEqual([4, 1, 5]);
  });

  it("takes no part in picking nor in depth, and is drawn before transparent anatomy", () => {
    const { raycast, renderOrder, children } = shadow(1).props;
    expect(raycast()).toBeNull();
    expect(renderOrder).toBeLessThan(0);
    expect(children.props).toMatchObject({ transparent: true, depthWrite: false, vertexColors: true, toneMapped: false });
  });

  it("shares one geometry, so that leaving and revisiting a scene leaves nothing behind on the GPU", () => {
    const { geometry } = shadow(1).props;
    expect(geometry.isBufferGeometry).toBe(true);
    expect(shadow(0.3).props.geometry).toBe(geometry);
    expect(geometry.getAttribute("position").itemSize).toBe(3);
    expect(geometry.getAttribute("color").itemSize).toBe(4);
    expect(geometry.getIndex()?.count).toBe(contactShadowGeometry().index.length);
  });

  it("fades with a transparent model", () => {
    const opacity = (strength: number) => shadow(strength).props.children.props.opacity as number;
    expect(opacity(1)).toBe(0.5);
    expect(opacity(0.3)).toBeCloseTo(0.15, 10);
  });
});
