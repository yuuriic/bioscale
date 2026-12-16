import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Color } from "three";
import { describe, expect, it } from "vitest";
import { SELECTION_HIGHLIGHT } from "@/rendering/selection/selection-highlight";
import { createApplicationExperience } from "./experience-config";

const { scenes, assets } = createApplicationExperience();
const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));

/** Distância OKLab: 0,02 é o que se nota lado a lado. */
const MINIMUM_DISTANCE = 0.08;

/** Cores-base (lineares) declaradas pelos materiais de um GLB, sem decodificar a geometria. */
function baseColors(source: string): Color[] {
  const bytes = readFileSync(PUBLIC + source);
  const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString("utf8")) as {
    readonly materials: readonly { readonly pbrMetallicRoughness?: { readonly baseColorFactor?: number[] } }[];
  };
  return json.materials.map(({ pbrMetallicRoughness }) => {
    const [r = 1, g = 1, b = 1] = pbrMetallicRoughness?.baseColorFactor ?? [];
    return new Color().setRGB(r, g, b);
  });
}

function oklab({ r, g, b }: Color): readonly [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459255 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function distance(a: Color, b: Color): number {
  const [p, q] = [oklab(a), oklab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

describe("highlight contrast", () => {
  it("excludes only the unavailable human neuron from geometric checks", () => {
    expect(scenes.scenes.filter(({ assets }) => !assets.length).map(({ nodeId }) => nodeId)).toEqual(["neuron"]);
  });

  const measured = scenes.scenes.filter(({ assets }) => assets.length).map((scene) => {
    const descriptors = scene.assets.map(({ assetId }) => assets.getAsset(assetId)!);
    const palette = descriptors.flatMap(({ source }) => baseColors(source));
    const closest = (alternate: boolean) => {
      const { tint } = alternate ? SELECTION_HIGHLIGHT.alternate! : SELECTION_HIGHLIGHT;
      const color = new Color(tint!.color);
      return Math.min(...palette.flatMap((base) =>
        palette.map((other) => distance(base.clone().lerp(color, tint!.amount), other))));
    };
    return { nodeId: scene.nodeId, descriptors, flags: new Set(descriptors.map((d) => d.alternateHighlight === true)), closest };
  });

  it("keeps the selected color apart from every color of every scene", () => {
    for (const { nodeId, flags, closest } of measured) {
      expect(flags.size, nodeId).toBe(1); // uma só cor de destaque por cena
      expect(closest(flags.has(true)), nodeId).toBeGreaterThanOrEqual(MINIMUM_DISTANCE);
    }
  });

  it("uses the alternative only for assets that need it in at least one scene", () => {
    // The very same DNA is drawn first beside the histones, then alone.
    const requireAlternate = new Set(measured.filter(({ closest }) => closest(false) < MINIMUM_DISTANCE)
      .flatMap(({ descriptors }) => descriptors.map(d => d.assetId)));
    for (const { nodeId, descriptors } of measured) {
      for (const descriptor of descriptors) {
        expect(descriptor.alternateHighlight === true, nodeId).toBe(requireAlternate.has(descriptor.assetId));
      }
    }
  });
});
