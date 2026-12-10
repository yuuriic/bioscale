import { readFileSync } from "node:fs";
import type { RootState } from "@react-three/fiber";
import { describe, expect, it, vi } from "vitest";
import { redrawOnContextRestored } from "./context-recovery";

// A queda real do processo de vídeo é ensaiada fora do Vitest, no navegador.
describe("redrawOnContextRestored", () => {
  it("asks for one frame when the context comes back, and none when it is lost", () => {
    const domElement = new EventTarget();
    const invalidate = vi.fn();
    redrawOnContextRestored({ gl: { domElement }, invalidate } as unknown as RootState);

    domElement.dispatchEvent(new Event("webglcontextlost"));
    expect(invalidate).not.toHaveBeenCalled();

    domElement.dispatchEvent(new Event("webglcontextrestored"));
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it("is connected to the single Canvas", () => {
    const canvas = readFileSync(new URL("./experience-canvas.tsx", import.meta.url), "utf8");
    expect(canvas).toMatch(/<Canvas\b[^<]*\bonCreated=\{redrawOnContextRestored\}/);
  });
});
