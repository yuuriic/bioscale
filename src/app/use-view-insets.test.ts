import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { NavigationMode } from "@/experience/navigation/navigation-state";
import { NO_INSETS } from "@/rendering/camera/framing";
import { currentInsets, EXPLORE_INSETS, useViewInsets } from "./use-view-insets";

// A área útil é um contrato entre a interface e a câmera: se o CSS mudar, o
// contrato muda junto.
const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
const panel = read("../components/experience/exploration-panel.module.css");
const layout = read("../components/experience/explore-layout.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** As variáveis do CSS em uma janela, com as regras que valem nela, na ordem da folha. */
function layoutAt(width: number, height: number) {
  const shown = (query: string) => [...query.matchAll(/\((max|min)-(width|height): (\d+)px\)/g)].every(([, bound, side, value]) => {
    const size = side === "width" ? width : height;
    return bound === "max" ? size <= Number(value) : size >= Number(value);
  });
  const side = (name: string) => [...layout.matchAll(/(?:@media ([^{]+) \{\s*)?:root \{([^}]*)\}/g)]
    .filter(([, query]) => query === undefined || shown(query))
    .flatMap(([, , body]) => new RegExp(`--explore-${name}: (\\d+)px`).exec(body!)?.[1] ?? [])
    .map(Number).at(-1);
  return { top: side("top"), right: side("right"), bottom: side("bottom"), left: side("left") };
}

/** Janelas representativas e a faixa que cada uma deve usar. */
const WINDOWS = [
  [1440, 900, EXPLORE_INSETS.wide],
  [1180, 400, EXPLORE_INSETS.wide],
  [1179, 900, EXPLORE_INSETS.medium],
  [641, 481, EXPLORE_INSETS.medium],
  [844, 390, EXPLORE_INSETS.short],
  [640, 900, EXPLORE_INSETS.narrow],
  [320, 256, NO_INSETS],
] as const;

describe("EXPLORE_INSETS", () => {
  it.each(WINDOWS)("is what the stylesheet reserves in a window of %d by %d px", (width, height, insets) => {
    expect(layoutAt(width, height)).toEqual(insets);
  });

  it("is moved by the same amounts as the model-shaped opening of the background", () => {
    const backdrop = read("./experience-backdrop.module.css");
    expect(backdrop).toContain("--model-center: calc(50svh + (var(--explore-top) - var(--explore-bottom)) / 2);");
    expect(backdrop).toContain("--model-shift: calc((var(--explore-right) - var(--explore-left)) / 2);");
  });

  it("is chosen by the same breakpoints as the stylesheet", () => {
    for (const [width, height, insets] of WINDOWS) {
      vi.stubGlobal("window", {
        matchMedia: (query: string) => ({
          matches: [...query.matchAll(/(max|min)-(width|height): (\d+)px/g)].every(([, bound, side, value]) => {
            const size = side === "width" ? width : height;
            return bound === "max" ? size <= Number(value) : size >= Number(value);
          }),
        }),
      });
      expect(currentInsets(), `${width}x${height}`).toEqual(insets);
    }
    vi.unstubAllGlobals();
  });
});

describe("useViewInsets", () => {
  const insetsFor = (mode: NavigationMode) => {
    let insets;
    renderToString(createElement(() => {
      insets = useViewInsets(mode);
      return null;
    }));
    return insets;
  };

  it("applies to Explore Mode only: the journey has its own framing", () => {
    expect(insetsFor("explore")).toBe(EXPLORE_INSETS.wide);
    expect(insetsFor("guided")).toBe(NO_INSETS);
  });

  it("changes at the same width as the panel and the canvas", () => {
    const source = read("./use-view-insets.ts");
    expect(source).toContain('"(max-width: 640px)"');
    expect(panel).toContain("@media (max-width: 640px)");
    expect(read("../rendering/canvas/experience-canvas.module.css")).toContain("@media (max-width: 640px)");
  });
});
