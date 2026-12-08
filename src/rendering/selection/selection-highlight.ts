/**
 * Política visual do destaque da seleção (ARCHITECTURE.md §17.7): a seleção
 * lógica é do SelectionController; a aparência é do rendering.
 *
 * O destaque soma uma emissão azul moderada aos materiais próprios dos
 * objetos que representam o BiologicalNode selecionado. Não troca o
 * material, não altera cor-base, transparência nem geometria, e não exige
 * pós-processamento: a leitura anatômica é preservada e a operação é
 * reversível.
 */
export const SELECTION_EMISSIVE_COLOR = 0x2f6bff;
export const SELECTION_EMISSIVE_INTENSITY = 0.55;

export interface AssetSelection {
  /** Seleção lógica atual, ou nenhuma. */
  readonly selectedNodeId: string | undefined;
  /** Recebe o resultado de um clique; ausente quando a cena não permite seleção. */
  readonly onPick: ((nodeId: string | undefined) => void) | undefined;
}
