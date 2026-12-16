import { SELECTION_HIGHLIGHT, type HighlightProfile } from "@/rendering/selection/selection-highlight";

/** Estratégias de destaque comparadas no laboratório; a do produto é a híbrida. */
export const HIGHLIGHT_STUDIES = {
  hybrid: { label: "Híbrida: cor e contorno (a do produto)", profile: SELECTION_HIGHLIGHT },
  original: { label: "Original: luz azul", profile: { emissive: { color: 0x2f6bff, intensity: 0.55 } } },
  tint: { label: "Só a cor", profile: withoutOutline(SELECTION_HIGHLIGHT) },
  outline: { label: "Só o contorno", profile: { outline: { color: 0x0b3b38, width: 2 } } },
  fixed: { label: "Híbrida, sem a cor alternativa", profile: { ...SELECTION_HIGHLIGHT, alternate: SELECTION_HIGHLIGHT } },
} as const satisfies Record<string, { readonly label: string; readonly profile: HighlightProfile }>;

export type HighlightStudyId = keyof typeof HIGHLIGHT_STUDIES;

function withoutOutline({ tint, alternate }: HighlightProfile): HighlightProfile {
  return { ...(tint && { tint }), ...(alternate && { alternate: withoutOutline(alternate) }) };
}

/** Uma seleção a comparar: a cena, a estrutura e o que fazer com a superfície do corpo. */
export interface SelectionCase {
  readonly id: string;
  readonly label: string;
  readonly scene: string;
  readonly nodeId: string;
  readonly surface?: "transparent" | "opaque";
  /** Camada a ocultar. */
  readonly hide?: string;
}

export const SELECTION_CASES: readonly SelectionCase[] = [
  { id: "light", label: "Clara: fêmur esquerdo", scene: "skeletal-system", nodeId: "left-femur" },
  { id: "dark", label: "Escura: deltoide esquerdo", scene: "muscular-system", nodeId: "left-deltoid" },
  { id: "thin", label: "Fina: dendritos esquemáticos", scene: "neuronal-cell-body", nodeId: "dendrite" },
  { id: "nerve", label: "Fina: nervo trigêmeo", scene: "peripheral-nervous-system", nodeId: "trigeminal-nerve" },
  { id: "set", label: "Conjunto: ossos da mão", scene: "skeletal-system", nodeId: "hand-bones" },
  { id: "teal", label: "Cor próxima do destaque: complexo de Golgi", scene: "neuronal-cell-body", nodeId: "golgi-apparatus" },
  { id: "transparent", label: "Sob a pele transparente: medula", scene: "human", nodeId: "spinal-cord", surface: "transparent" },
  { id: "pelvis", label: "Sob a pele transparente: pelve", scene: "human", nodeId: "bony-pelvis", surface: "transparent" },
  { id: "disks", label: "Sob a pele transparente: discos", scene: "human", nodeId: "intervertebral-disks", surface: "transparent" },
  { id: "enclosed", label: "Dentro da pele opaca: medula", scene: "human", nodeId: "spinal-cord", surface: "opaque" },
  { id: "hidden", label: "Em camada oculta: pelve", scene: "human", nodeId: "bony-pelvis", surface: "transparent", hide: "skeletal-hra" },
  { id: "none", label: "Sem geometria na cena: nervo trigêmeo", scene: "human", nodeId: "trigeminal-nerve" },
];
