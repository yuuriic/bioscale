import { MeshStandardMaterial, ShaderChunk, ShaderLib } from "three";
import { describe, expect, it } from "vitest";
import { shadeAsShell, SHELL_ALPHA } from "@/rendering/layers/layer-transparency";
import { DIRECT_DIFFUSE, shadeAsSkin } from "./skin-shading";

function compiled(material: MeshStandardMaterial) {
  const { vertexShader, fragmentShader } = ShaderLib.standard;
  const shader = { vertexShader, fragmentShader, uniforms: {} };
  material.onBeforeCompile(shader as never, undefined as never);
  return shader;
}

describe("skin shading", () => {
  it("finds in this version of Three.js everything it replaces", () => {
    expect(ShaderChunk.lights_physical_pars_fragment.split(DIRECT_DIFFUSE)).toHaveLength(2);
    const material = new MeshStandardMaterial();
    shadeAsSkin(material);
    const { vertexShader, fragmentShader } = compiled(material);
    expect(vertexShader).toContain("vSkinPoint = position;");
    expect(fragmentShader).not.toContain("#include <lights_physical_pars_fragment>");
    for (const piece of ["varying vec3 vSkinPoint;", "float skinNoise(vec3 p)", "skinPatch", "vec3 skinLight", "dFdx(height)"]) {
      expect(fragmentShader.split(piece).length, piece).toBeGreaterThan(1);
    }
    expect(fragmentShader).not.toContain(DIRECT_DIFFUSE);
  });

  it("keeps the shell it is added to, in a program of its own", () => {
    const [both, shell, plain] = [new MeshStandardMaterial(), new MeshStandardMaterial(), new MeshStandardMaterial()];
    shadeAsShell(both);
    shadeAsSkin(both);
    shadeAsShell(shell);
    expect(compiled(both).fragmentShader).toContain(SHELL_ALPHA);
    expect(new Set([both, shell, plain].map((material) => material.customProgramCacheKey())).size).toBe(3);
  });
});
