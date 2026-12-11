import { useSyncExternalStore } from "react";
import type { NavigationMode } from "@/experience/navigation/navigation-state";
import { NO_INSETS, type ViewInsets } from "@/rendering/camera/framing";

/**
 * Faixas que a interface de exploração cobre, por tamanho de tela: as mesmas
 * de components/experience/explore-layout.css. Em Guided Mode, o enquadramento
 * já considera a narrativa; nas telas estreitas, o próprio Canvas fica fora do
 * painel (experience-canvas.module.css), e só a barra de câmera o cobre.
 */
export const EXPLORE_INSETS = {
  wide: Object.freeze({ top: 76, right: 376, bottom: 76, left: 320 }),
  medium: Object.freeze({ top: 108, right: 344, bottom: 76, left: 0 }),
  narrow: Object.freeze({ top: 0, right: 0, bottom: 60, left: 0 }),
  short: Object.freeze({ top: 56, right: 344, bottom: 64, left: 0 }),
} as const satisfies Readonly<Record<string, ViewInsets>>;

/** As quebras do CSS, da que prevalece para a que cede. */
const NARROW = "(max-width: 640px)";
const WIDE = "(min-width: 1180px)";
const SHORT = "(max-height: 480px)";

function subscribe(onChange: () => void): () => void {
  const queries = [NARROW, WIDE, SHORT].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

export function currentInsets(): ViewInsets {
  const matches = (query: string) => window.matchMedia(query).matches;
  if (matches(NARROW)) {
    return matches(SHORT) ? NO_INSETS : EXPLORE_INSETS.narrow;
  }
  return matches(WIDE) ? EXPLORE_INSETS.wide : matches(SHORT) ? EXPLORE_INSETS.short : EXPLORE_INSETS.medium;
}

export function useViewInsets(mode: NavigationMode): ViewInsets {
  const insets = useSyncExternalStore(subscribe, currentInsets, () => EXPLORE_INSETS.wide);
  return mode === "guided" ? NO_INSETS : insets;
}
