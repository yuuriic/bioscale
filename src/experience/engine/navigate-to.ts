import type { ExperienceRuntime } from "./create-experience";

/** O que `navigateTo` fez para chegar ao nó pedido. */
export type NavigationOutcome = "unchanged" | "returned" | "entered";

/**
 * Leva a experiência ao nó pedido sem criar um segundo estado de navegação
 * (ARCHITECTURE.md §24–25). Usada por entradas externas ao Engine — a URL e a
 * progressão guiada —, que dizem *onde* estar, não *como* chegar:
 *
 * - nó atual: nada muda;
 * - nó já presente no percurso da sessão: volta até ele
 *   (`returnToBreadcrumb`), preservando o percurso como ele foi feito;
 * - outro nó: entra nele (`enter`), que o acrescenta ao percurso.
 *
 * Toda mudança passa pelo ExperienceController; o nó precisa ter cena
 * (`enter` rejeita, sem mutação, um nó sem cena).
 */
export function navigateTo(
  runtime: Pick<ExperienceRuntime, "navigation" | "experience">,
  nodeId: string,
): NavigationOutcome {
  const { currentNode, history } = runtime.navigation.getState();
  if (currentNode === nodeId) {
    return "unchanged";
  }
  const index = history.lastIndexOf(nodeId);
  if (index >= 0) {
    runtime.experience.returnToBreadcrumb(index);
    return "returned";
  }
  runtime.experience.enter(nodeId);
  return "entered";
}
