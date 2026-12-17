import type { GuidedExperience, GuidedExperienceRegistry } from "@/experience/guided/guided-experience";
import { guidedPath } from "./experience-routes";

export function guidedStepPath(experienceId: string, stepId: string): string {
  return guidedPath(experienceId) + "#" + encodeURIComponent(stepId);
}

/** Permite avançar até a primeira jornada de um ciclo e encerra a continuação nela. */
export function resolveGuidedContinuation(
  registry: Pick<GuidedExperienceRegistry, "getExperience">,
  experience: GuidedExperience | undefined,
): GuidedExperience | undefined {
  if (experience?.continuation === undefined) return undefined;
  const next = registry.getExperience(experience.continuation);
  const visited = new Set([experience.id]);
  let current = next;
  while (current !== undefined) {
    if (visited.has(current.id)) return current.id === experience.id ? undefined : next;
    visited.add(current.id);
    current = current.continuation === undefined ? undefined : registry.getExperience(current.continuation);
  }
  return next;
}
