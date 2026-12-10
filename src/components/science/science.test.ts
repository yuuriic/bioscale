import { createElement, type ReactElement } from "react";
import { jsx } from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { rulerPosition } from "./scale-ruler";
import { Attribution, RepresentationIndicator, ReviewStatus, ScaleIndicator, ScientificReference, StructureLabel } from "./science";

const render = (element: ReactElement) => renderToStaticMarkup(element);

describe("scale ruler", () => {
  it("places each power of ten at the same distance from the next, from 10 m to 0.1 nm", () => {
    expect(rulerPosition(10)).toBe(0);
    expect(rulerPosition(1e-10)).toBe(100);
    const step = rulerPosition(0.1) - rulerPosition(1);
    for (let exponent = 1; exponent > -10; exponent--) {
      expect(rulerPosition(10 ** (exponent - 1)) - rulerPosition(10 ** exponent)).toBeCloseTo(step);
    }
  });

  it("keeps lengths outside the ruler at its ends", () => {
    expect(rulerPosition(1000)).toBe(0);
    expect(rulerPosition(1e-15)).toBe(100);
  });
});

describe("scientific components", () => {
  it("announces the current level, and shows a measure only when the graph declares one", () => {
    const levels = ["Anatomia", "Histologia", "Célula", "Molécula"];
    const bare = render(createElement(ScaleIndicator, { levels, current: 2 }));
    expect(bare.match(/aria-current="true"/g)).toHaveLength(1);
    expect(bare).toMatch(/aria-current="true">Célula/);
    expect(bare).not.toContain(" nm");
    const measured = render(
      createElement(ScaleIndicator, { levels, current: 3, measure: { scale: { dimension: "diameter", value: 2, unit: "nm" }, text: "2 nm de diâmetro" } }),
    );
    expect(measured).toContain("2 nm de diâmetro");
  });

  it("shows as concluded only what was approved", () => {
    const tone = (status: "draft" | "pending_review" | "approved") => render(jsx(ReviewStatus, { status, children: "x" }));
    expect(tone("draft")).toBe(tone("pending_review"));
    expect(tone("approved")).not.toBe(tone("draft"));
  });

  it("always says whether the representation is to scale", () => {
    expect(render(jsx(RepresentationIndicator, { toScale: true, children: "HRA" }))).toContain("Em escala real");
    expect(render(jsx(RepresentationIndicator, { toScale: false, children: "Esquema" }))).toContain("Fora de escala");
  });

  it("marks scientific names as Latin", () => {
    expect(render(createElement(StructureLabel, { name: "Fêmur", scientificName: "Femur", level: "Osso · Anatomia" }))).toMatch(/<i[^>]* lang="la">Femur<\/i>/);
  });

  it("links a source by address or by DOI, and cites the one that has neither", () => {
    expect(render(createElement(ScientificReference, { citation: "Artigo", doi: "10.1000/x" }))).toContain('href="https://doi.org/10.1000/x"');
    expect(render(createElement(ScientificReference, { citation: "Livro" }))).not.toContain("<a");
    expect(render(createElement(ScientificReference, { citation: "Atlas", url: "https://example.org", accessedOn: "2026-12-10" }))).toContain(
      '<time dateTime="2026-12-10">10/12/2026</time>',
    );
  });

  it("credits title, creators, source and license", () => {
    const markup = render(
      createElement(Attribution, {
        title: "Fêmur",
        creators: "Silva, J.",
        source: { label: "HRA", url: "https://example.org/hra" },
        license: { label: "CC BY 4.0", url: "https://example.org/by" },
      }),
    );
    expect(markup).toContain("Silva, J. <a");
    expect(markup.match(/<a /g)).toHaveLength(2);
    expect(markup).not.toContain("..");
  });
});
