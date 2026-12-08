import type { NavigationMode } from "@/experience/navigation/navigation-state";

/**
 * URLs da experiência (ARCHITECTURE.md §25):
 *
 * - `/` e `/explore/<nodeId>`: Explore Mode no nó, que precisa ter cena;
 * - `/guided/<experienceId>` e `/guided/<experienceId>#<stepId>`: Guided Mode
 *   numa experiência guiada, na etapa do fragmento (ou na primeira).
 *
 * A URL identifica onde a experiência está, não como se chegou lá: câmera,
 * seleção e layers não são serializadas, e o percurso da sessão (breadcrumbs)
 * continua sendo do Engine.
 */
export const explorePath = (nodeId: string) => `/explore/${encodeURIComponent(nodeId)}`;
export const guidedPath = (experienceId: string) => `/guided/${encodeURIComponent(experienceId)}`;
export const guidedStepIdFromHash = (hash: string) => safeDecode(hash.slice(1));

export type ExperienceRoute =
  | { readonly mode: "explore"; readonly nodeId: string | undefined }
  | { readonly mode: "guided"; readonly experienceId: string };

/** Interpreta o caminho (sem fragmento); caminhos desconhecidos são Explore no nó inicial. */
export function parseExperiencePath(pathname: string | null | undefined): ExperienceRoute {
  const [, section, id] = /^\/(explore|guided)\/([^/]+)\/?$/.exec(pathname ?? "") ?? [];
  const decoded = id === undefined ? undefined : safeDecode(id);
  if (section === "guided" && decoded !== undefined) {
    return { mode: "guided", experienceId: decoded };
  }
  return { mode: "explore", nodeId: section === "explore" ? decoded : undefined };
}

export const routeMode = (route: ExperienceRoute): NavigationMode => route.mode;

function safeDecode(value: string): string | undefined {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}
