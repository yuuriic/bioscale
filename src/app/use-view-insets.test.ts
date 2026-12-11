import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { NavigationMode } from "@/experience/navigation/navigation-state";
import { NO_INSETS } from "@/rendering/camera/framing";
import { EXPLORE_INSETS, useViewInsets } from "./use-view-insets";

// A área útil é um contrato entre a interface e a câmera: se o CSS mudar, o
// contrato muda junto.
const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
const panel = read("../components/experience/exploration-panel.module.css");

describe("EXPLORE_INSETS", () => {
  it("reserves the width of the exploration panel and its margins", () => {
    const wide = panel.slice(0, panel.indexOf("@media"));
    const pixels = (property: string) => Number(new RegExp(`^  ${property}: (\\d+)px;`, "m").exec(wide)?.[1]);
    expect(EXPLORE_INSETS).toEqual({ top: 108, right: pixels("width") + 2 * pixels("right"), bottom: 0, left: 0 });
  });

  it("is moved by the same amounts as the model-shaped opening of the background", () => {
    const backdrop = read("./experience-backdrop.module.css");
    expect(backdrop).toContain(`--model-center: calc(50svh + ${EXPLORE_INSETS.top / 2}px);`);
    expect(backdrop).toContain(`--model-shift: ${EXPLORE_INSETS.right / 2}px;`);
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
    expect(insetsFor("explore")).toBe(EXPLORE_INSETS);
    expect(insetsFor("guided")).toBe(NO_INSETS);
  });

  it("changes at the same width as the panel and the canvas", () => {
    const source = read("./use-view-insets.ts");
    expect(source).toContain('"(max-width: 640px)"');
    expect(panel).toContain("@media (max-width: 640px)");
    expect(read("../rendering/canvas/experience-canvas.module.css")).toContain("@media (max-width: 640px)");
  });
});
