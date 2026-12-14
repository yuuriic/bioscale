import type { LayerState } from "@/experience/layers/layer-state";

/**
 * Quanto o fundo recua sob o modelo. `quiet`: quase some, para que nenhuma
 * linha das ondas pareça parte do que está sendo mostrado.
 */
export type BackdropFocus = "standard" | "quiet";

/** Cenas de filamentos tão finos quanto as ondas, ou dispostos em linhas paralelas. */
export const FINE_STRUCTURE_SCENES: readonly string[] = [
  "nervous-tissue",
  "neuron",
  "chromatin",
  "peripheral-nervous-system",
  "head-neuroanatomy",
];

/** Estruturas finas e camadas transparentes, através das quais o fundo aparece, pedem um fundo mais quieto. */
export function backdropFocus(sceneNodeId: string, layers: readonly LayerState[]): BackdropFocus {
  const seenThrough = layers.some(({ visible, transparent }) => visible && transparent);
  return seenThrough || FINE_STRUCTURE_SCENES.includes(sceneNodeId) ? "quiet" : "standard";
}
