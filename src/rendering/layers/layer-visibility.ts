import type { LayerState } from "@/experience/layers/layer-state";

/**
 * Se uma layer deve ser renderizada, segundo o estado lógico (ARCHITECTURE.md
 * §17.4): precisa estar visível e, havendo isolamento, ser a layer isolada.
 * Isolar uma layer oculta não a torna visível. A transparência é independente
 * da visibilidade e é interpretada nos materiais (layer-transparency.ts).
 */
export function isLayerRendered(layer: LayerState, isolatedLayerId: string | undefined): boolean {
  return layer.visible && (isolatedLayerId === undefined || isolatedLayerId === layer.layerId);
}
