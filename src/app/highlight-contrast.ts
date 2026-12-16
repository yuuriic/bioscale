import type { AssetDescriptor } from "@/assets/registry/asset-catalog";

/**
 * Recursos das cenas em que alguma estrutura já tem quase a cor do destaque:
 * o retículo endoplasmático do corpo celular e o envelope do núcleo e o DNA telomérico. O teste
 * mede essa distância em todas as cenas.
 */
const ALTERNATE: ReadonlySet<string> = new Set([
  "neuronal-soma-surface",
  "neuronal-soma-processes",
  "neuronal-soma-nucleus",
  "neuronal-soma-rough-er",
  "neuronal-soma-golgi",
  "neuronal-soma-mitochondria",
  "nucleus-envelope",
  "nucleus-chromatin",
  "nucleus-nucleolus",
  "nucleosome-6ke9-dna",
  "nucleosome-6ke9-histones",
]);

export function withHighlightContrast(descriptor: AssetDescriptor): AssetDescriptor {
  return ALTERNATE.has(descriptor.assetId) ? { ...descriptor, alternateHighlight: true } : descriptor;
}
