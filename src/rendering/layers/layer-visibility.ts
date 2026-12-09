import type { LayerControllerState, LayerState } from "@/experience/layers/layer-state";

/**
 * Se uma layer deve ser renderizada, segundo o estado lógico (ARCHITECTURE.md
 * §17.4): precisa estar visível e, havendo isolamento, ser a layer isolada ou
 * pertencer ao grupo isolado (Bloco 07B.3).
 * Isolar uma layer oculta não a torna visível. A transparência é independente
 * da visibilidade e é interpretada nos materiais (layer-transparency.ts).
 */
export function isLayerRendered(
  layer: LayerState,
  isolation: Pick<LayerControllerState, "isolatedLayerId" | "isolatedGroup">,
): boolean {
  const { isolatedLayerId, isolatedGroup } = isolation;
  if (!layer.visible) {
    return false;
  }
  if (isolatedGroup !== undefined) {
    return isolatedGroup.layerIds.includes(layer.layerId);
  }
  return isolatedLayerId === undefined || isolatedLayerId === layer.layerId;
}
