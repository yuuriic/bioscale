import { errorIcon, infoIcon, successIcon, warningIcon } from "@/components/ui/icon/icons";

/** Sentido de uma informação. Cada um tem ícone e palavra: a cor só reforça. */
export type Tone = "info" | "success" | "warning" | "danger";

export const TONE_ICONS: Readonly<Record<Tone, string>> = {
  info: infoIcon,
  success: successIcon,
  warning: warningIcon,
  danger: errorIcon,
};

export const TONE_LABELS: Readonly<Record<Tone, string>> = {
  info: "Informação",
  success: "Concluído",
  warning: "Atenção",
  danger: "Erro",
};
