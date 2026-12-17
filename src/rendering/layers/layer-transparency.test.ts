import { MeshStandardMaterial, ShaderChunk, ShaderLib } from "three";
import { describe, expect, it } from "vitest";
import {
  layerOpacity,
  resolveMaterialAppearance,
  shadeAsShell,
  SHELL_ALPHA,
  TRANSPARENT_LAYER_OPACITY,
} from "./layer-transparency";

describe("layerOpacity", () => {
  it("is full for an opaque layer, the chosen degree for a transparent one, and the default without a choice", () => {
    expect(layerOpacity({ transparent: false })).toBe(1);
    expect(layerOpacity({ transparent: false, opacity: 0.4 })).toBe(1);
    expect(layerOpacity({ transparent: true })).toBe(TRANSPARENT_LAYER_OPACITY);
    expect(layerOpacity({ transparent: true, opacity: 0.65 })).toBe(0.65);
  });
});

describe("resolveMaterialAppearance", () => {
  const original = { transparent: false, opacity: 1, depthWrite: true };

  it("is exactly the original at full opacity", () => {
    expect(resolveMaterialAppearance(original, 1)).toBe(original);
  });

  it("never writes depth below it, so that what is inside shows", () => {
    for (const opacity of [0.05, 0.3, 0.95]) {
      expect(resolveMaterialAppearance(original, opacity)).toEqual({ transparent: true, opacity, depthWrite: false });
    }
    expect(resolveMaterialAppearance({ ...original, opacity: 0.5 }, 0.5).opacity).toBe(0.25);
  });
});

describe("shell", () => {
  it("rewrites the alpha just before the fragment that outputs it, which the opaque material ignores", () => {
    const material = new MeshStandardMaterial();
    shadeAsShell(material);
    const shader = { ...ShaderLib.standard, uniforms: {} };
    material.onBeforeCompile(shader as never, undefined as never);
    const [before, after] = shader.fragmentShader.split("#include <opaque_fragment>");
    expect(after).toBeDefined();
    expect(before).toContain(`diffuseColor.a = ${SHELL_ALPHA};`);
    // Depois do mapa de normais e das luzes, de que a fórmula usa a normal.
    expect(before!.indexOf("diffuseColor.a =")).toBeGreaterThan(before!.indexOf("#include <normal_fragment_maps>"));
    // No material opaco, o Three.js troca o alfa por 1 nesse mesmo trecho.
    expect(ShaderChunk.opaque_fragment).toMatch(/#ifdef OPAQUE\s+diffuseColor\.a = 1\.0;/);
  });

  it("does not share the program of the ordinary material", () => {
    const [shell, plain] = [new MeshStandardMaterial(), new MeshStandardMaterial()];
    shadeAsShell(shell);
    expect(shell.customProgramCacheKey()).not.toBe(plain.customProgramCacheKey());
  });

  it("goes from invisible to opaque without a jump, and is always denser at the outline", () => {
    /** A mesma fórmula do GLSL, em JavaScript. */
    const alpha = (opacity: number, facing: number) => 1 - (1 - opacity) ** (0.5 + 2.1 * (1 - facing) ** 1.6);
    expect(SHELL_ALPHA).toBe("1.0 - pow(1.0 - diffuseColor.a, mix(0.5, 2.6, pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 1.6)))");
    for (const facing of [0, 0.5, 1]) {
      expect(alpha(0, facing)).toBe(0);
      expect(alpha(1, facing)).toBe(1);
      let previous = 0;
      for (let opacity = 0.05; opacity < 1; opacity += 0.05) {
        expect(alpha(opacity, facing)).toBeGreaterThan(previous);
        expect(alpha(opacity, 0)).toBeGreaterThan(alpha(opacity, 1));
        previous = alpha(opacity, facing);
      }
    }
  });
});
