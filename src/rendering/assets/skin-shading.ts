import { ShaderChunk, type Material } from "three";

/**
 * Aparência da pele vista de perto, sem textura: a superfície usada não tem
 * coordenadas para uma. É só apresentação, e não descreve a pele de ninguém.
 *
 * - espalhamento: a luz passa um pouco da borda da sombra, mais no vermelho,
 *   como em tecido vivo. Sem isso a pele parece argila ou plástico;
 * - variação: manchas largas e fracas de cor;
 * - relevo: rugas miúdas, de um milímetro, que somem quando o ponto da tela é
 *   maior do que elas e não viram chuvisco.
 */
const POINT = "varying vec3 vSkinPoint;";

const NOISE = /* glsl */ `
float skinHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1) * 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float skinNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(skinHash(i), skinHash(i + vec3(1, 0, 0)), f.x), mix(skinHash(i + vec3(0, 1, 0)), skinHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(skinHash(i + vec3(0, 0, 1)), skinHash(i + vec3(1, 0, 1)), f.x), mix(skinHash(i + vec3(0, 1, 1)), skinHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}`;

const COLOR = /* glsl */ `
float skinPatch = 0.6 * skinNoise(vSkinPoint * 26.0) + 0.4 * skinNoise(vSkinPoint * 85.0) - 0.5;
diffuseColor.rgb *= 1.0 + skinPatch * vec3(0.05, 0.13, 0.14);`;

const RELIEF = /* glsl */ `
{
  float size = length(fwidth(vSkinPoint));
  float near = 1.0 - smoothstep(0.0002, 0.0009, size);
  if (near > 0.0) {
    float height = 0.00009 * near * (skinNoise(vSkinPoint * 850.0) + 0.5 * skinNoise(vSkinPoint * 1900.0));
    vec3 dx = dFdx(-vViewPosition);
    vec3 dy = dFdy(-vViewPosition);
    vec3 r1 = cross(dy, normal);
    vec3 r2 = cross(normal, dx);
    float det = dot(dx, r1);
    normal = normalize(abs(det) * normal - sign(det) * (dFdx(height) * r1 + dFdy(height) * r2));
  }
}`;

/** A luz difusa de uma direção: a do Three.js e a que se espalha. */
export const DIRECT_DIFFUSE = "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );";
const SCATTERED_DIFFUSE = /* glsl */ `
vec3 skinWrap = vec3(0.42, 0.16, 0.1);
vec3 skinLight = saturate((dot(geometryNormal, directLight.direction) + skinWrap) / (1.0 + skinWrap)) * directLight.color;
reflectedLight.directDiffuse += skinLight * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );`;

export function shadeAsSkin(material: Material): void {
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${POINT}`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSkinPoint = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${POINT}\n${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${COLOR}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${RELIEF}`)
      .replace("#include <lights_physical_pars_fragment>", ShaderChunk.lights_physical_pars_fragment.replace(DIRECT_DIFFUSE, SCATTERED_DIFFUSE));
  };
  material.customProgramCacheKey = () => `${key} skin`;
}
