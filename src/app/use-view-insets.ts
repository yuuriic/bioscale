import { useSyncExternalStore } from "react";
import type { NavigationMode } from "@/experience/navigation/navigation-state";
import { NO_INSETS, type ViewInsets } from "@/rendering/camera/framing";

/**
 * Faixas que o cabeçalho e o painel de exploração cobrem nas telas largas. Em
 * Guided Mode, o enquadramento já considera a narrativa; nas estreitas, o
 * próprio Canvas fica fora do painel (experience-canvas.module.css).
 */
export const EXPLORE_INSETS: ViewInsets = Object.freeze({ top: 108, right: 392, bottom: 0, left: 0 });

/** A mesma quebra do painel. */
const NARROW = "(max-width: 640px)";

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(NARROW);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useViewInsets(mode: NavigationMode): ViewInsets {
  const narrow = useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches, () => false);
  return narrow || mode === "guided" ? NO_INSETS : EXPLORE_INSETS;
}
