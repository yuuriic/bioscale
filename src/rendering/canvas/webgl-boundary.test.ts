import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WebGLBoundary, WebGLUnavailable } from "./webgl-boundary";

// O comportamento no navegador (sem WebGL 2) é ensaiado fora do Vitest; sem DOM, a regra do boundary é exercitada direto.
describe("WebGLBoundary", () => {
  it("shows the canvas while nothing fails", () => {
    expect(renderToString(createElement(WebGLBoundary, null, "modelo"))).toBe("modelo");
  });

  it("replaces only the canvas with an announced message when it fails", () => {
    const boundary = new WebGLBoundary({ children: "modelo" });
    boundary.state = WebGLBoundary.getDerivedStateFromError();
    expect(boundary.render()).toEqual(createElement(WebGLUnavailable));
    expect(renderToString(createElement(WebGLUnavailable))).toMatch(
      /<p role="alert"[^>]*>A visualização 3D não está disponível/,
    );
  });
});
