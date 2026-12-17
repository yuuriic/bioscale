import type { Material } from "three";

/**
 * Política visual inicial da transparência lógica de uma layer
 * (ARCHITECTURE.md §13): pertence ao rendering, não ao domínio nem ao
 * Experience Engine, que só registram a intenção `transparent` e, quando o
 * usuário o escolhe, o grau.
 *
 * Sem grau escolhido, uma layer transparente mostra seus materiais com 30% da
 * opacidade original. Nenhuma escreve no buffer de profundidade, para não
 * ocultar o que está atrás.
 */
export const TRANSPARENT_LAYER_OPACITY = 0.3;

/** Opacidade com que uma layer aparece, de 0 a 1. */
export function layerOpacity({ transparent, opacity }: { readonly transparent: boolean; readonly opacity?: number | undefined }): number {
  return transparent ? (opacity ?? TRANSPARENT_LAYER_OPACITY) : 1;
}

/**
 * Opacidade de um ponto do envoltório translúcido, pela inclinação da
 * superfície: como uma casca fina, deixa ver através onde é vista de frente e
 * se fecha no contorno. Vai sem salto de invisível a opaca.
 */
export const SHELL_ALPHA = /* glsl */ `1.0 - pow(1.0 - diffuseColor.a, mix(0.5, 2.6, pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 1.6)))`;

/** Depois do que está dentro e antes do contorno da seleção. */
export const SHELL_RENDER_ORDER = 0.5;

/** Só o material transparente guarda o alfa; no opaco o Three.js o troca por 1. */
export function shadeAsShell(material: Material): void {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `diffuseColor.a = ${SHELL_ALPHA};\n#include <opaque_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "shell";
}

/** As propriedades de material que a transparência de layer altera. */
export interface MaterialAppearance {
  readonly transparent: boolean;
  readonly opacity: number;
  readonly depthWrite: boolean;
}

/**
 * Aparência de um material conforme a transparência da sua layer. Sem
 * transparência, é exatamente a aparência original (reversível); com ela, a
 * opacidade original é atenuada pela política, preservando a proporção de
 * materiais que já eram translúcidos.
 */
export function resolveMaterialAppearance(
  original: MaterialAppearance,
  opacity: number,
): MaterialAppearance {
  if (opacity >= 1) {
    return original;
  }
  return {
    transparent: true,
    opacity: original.opacity * opacity,
    depthWrite: false,
  };
}
