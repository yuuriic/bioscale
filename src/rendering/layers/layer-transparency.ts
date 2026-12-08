/**
 * Política visual inicial da transparência lógica de uma layer
 * (ARCHITECTURE.md §13): pertence ao rendering, não ao domínio nem ao
 * Experience Engine, que só registram a intenção binária `transparent`.
 *
 * Uma layer transparente mostra seus materiais com 30% da opacidade original
 * e sem escrita no buffer de profundidade, para não ocultar o que está atrás.
 */
export const TRANSPARENT_LAYER_OPACITY = 0.3;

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
  layerTransparent: boolean,
): MaterialAppearance {
  if (!layerTransparent) {
    return original;
  }
  return {
    transparent: true,
    opacity: original.opacity * TRANSPARENT_LAYER_OPACITY,
    depthWrite: false,
  };
}
