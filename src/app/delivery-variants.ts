import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import { MESHOPT_SOURCES } from "./meshopt-sources";

const COMPRESSED: ReadonlySet<string> = new Set(MESHOPT_SOURCES);

/** Modificação declarada no crédito de cada recurso entregue comprimido. */
export const MESHOPT_MODIFICATION =
  "Entrega comprimida com Meshopt: vértices e triângulos reordenados, posições idênticas e normais da iluminação quantizadas.";

/** Endereço da variante Meshopt de um GLB, no mesmo diretório e versão. */
export function meshoptSource(source: string): string {
  return source.replace(/\.(v\d+)\.glb$/, ".meshopt.$1.glb");
}

/** Endereço do original de um recurso entregue, comprimido ou não. */
export function originalSource(source: string): string {
  return source.replace(".meshopt.", ".");
}

/**
 * Entrega a variante comprimida dos recursos pesados (ADR 0018). Há um só
 * endereço por asset: o original permanece versionado como fonte da variante
 * e não é baixado nem usado como alternativa em caso de falha. A identidade
 * do asset não muda.
 */
export function withDeliveryVariant(descriptor: AssetDescriptor): AssetDescriptor {
  if (!COMPRESSED.has(descriptor.source)) {
    return descriptor;
  }
  return {
    ...descriptor,
    source: meshoptSource(descriptor.source),
    credit: {
      ...descriptor.credit,
      modifications: [...descriptor.credit.modifications, MESHOPT_MODIFICATION],
    },
  };
}
