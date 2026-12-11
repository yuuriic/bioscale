import type { LayerControllerState, LayerState } from "@/experience/layers/layer-state";

type Isolation = Pick<LayerControllerState, "isolatedLayerId" | "isolatedGroup">;

/**
 * Se uma layer deve ser renderizada, segundo o estado lógico (ARCHITECTURE.md
 * §17.4): precisa estar visível e, havendo isolamento, ser a layer isolada ou
 * pertencer ao grupo isolado (Bloco 07B.3).
 * Isolar uma layer oculta não a torna visível. A transparência é independente
 * da visibilidade e é interpretada nos materiais (layer-transparency.ts).
 */
function isShown(layer: LayerState, { isolatedLayerId, isolatedGroup }: Isolation): boolean {
  if (!layer.visible) {
    return false;
  }
  if (isolatedGroup !== undefined) {
    return isolatedGroup.layerIds.includes(layer.layerId);
  }
  return isolatedLayerId === undefined || isolatedLayerId === layer.layerId;
}

/**
 * A layer está visível, mas dentro de outra que aparece opaca: não seria
 * vista, então não é desenhada nem carregada. Basta a envolvente ficar
 * transparente, sumir ou ficar fora do isolamento para ela aparecer.
 */
export function isLayerConcealed(layer: LayerState, state: Isolation & Partial<Pick<LayerControllerState, "layers">>): boolean {
  const { enclosedBy } = layer;
  if (enclosedBy === undefined || !isShown(layer, state)) {
    return false;
  }
  const enclosing = state.layers?.find(({ layerId }) => layerId === enclosedBy);
  return enclosing !== undefined && !enclosing.transparent && isShown(enclosing, state);
}

/** Se a layer é desenhada agora: está visível, no isolamento e não encoberta. */
export function isLayerRendered(layer: LayerState, state: Isolation & Partial<Pick<LayerControllerState, "layers">>): boolean {
  return isShown(layer, state) && !isLayerConcealed(layer, state);
}
