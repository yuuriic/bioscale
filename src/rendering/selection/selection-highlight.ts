/**
 * Política visual do destaque da seleção (ARCHITECTURE.md §17.7, ADR 0028): a
 * seleção lógica é do SelectionController; a aparência é do rendering.
 *
 * As estruturas selecionadas recebem duas marcas. A cor: o material é levado
 * para o teal do BioScale, e volta exatamente ao que era. E a forma: um
 * contorno fino em volta da silhueta, para que a seleção não dependa só da
 * cor. A luz, a rugosidade, a transparência e a geometria continuam as do
 * modelo.
 */
export interface OutlineStyle {
  readonly color: number;
  /** Em pixels CSS, qualquer que seja a distância da câmera. */
  readonly width: number;
}

export interface HighlightProfile {
  /** Cor para a qual a cor-base vai, e quanto dela (0 a 1). */
  readonly tint?: { readonly color: number; readonly amount: number };
  /** Luz própria somada ao material. */
  readonly emissive?: { readonly color: number; readonly intensity: number };
  readonly outline?: OutlineStyle;
  /** O que usam os recursos declarados com `alternateHighlight`. */
  readonly alternate?: HighlightProfile;
}

/**
 * O teal 500 do BioScale. Onde as cores do modelo se confundem com ele, o
 * recurso declara a alternativa, azul; a escolha é fixa e verificada contra
 * as cores de cada cena (docs/rendering/ANATOMICAL-HIGHLIGHT.md).
 */
export const SELECTION_HIGHLIGHT: HighlightProfile = {
  tint: { color: 0x248e88, amount: 0.85 },
  outline: { color: 0x0b3b38, width: 0.75 },
  alternate: {
    tint: { color: 0x2f6bff, amount: 0.85 },
    outline: { color: 0x14306e, width: 0.75 },
  },
};

export interface AssetSelection {
  /** BiologicalNodes a destacar: o selecionado ou, num conjunto, as suas partes. */
  readonly nodeIds: ReadonlySet<string>;
  /** Recebe o resultado de um clique; ausente quando a cena não permite seleção. */
  readonly onPick: ((nodeId: string | undefined) => void) | undefined;
  readonly profile: HighlightProfile;
}
