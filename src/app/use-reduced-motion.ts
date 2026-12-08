import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Preferência do sistema por movimento reduzido (ARCHITECTURE.md §28). No
 * servidor, e antes da hidratação, considera-se movimento normal; a troca de
 * cena e a câmera nunca dependem dela para o resultado final, só para a forma
 * de chegar a ele.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
