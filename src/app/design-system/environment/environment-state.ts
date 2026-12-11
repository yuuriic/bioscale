import type { MaterialStudy } from "@/app/anatomical-materials";
import { LIGHTING_STUDIES, type LightingStudyId } from "./lighting-studies";

/** O que o laboratório do ambiente compara. */
export interface EnvironmentState {
  readonly scene: string;
  readonly light: LightingStudyId;
  readonly contactShadow: boolean;
  readonly material: MaterialStudy;
}

/** Estado a partir do endereço; um valor ausente ou desconhecido vale o do produto. */
export function parseEnvironment(query: Readonly<Record<string, string | string[] | undefined>>): EnvironmentState {
  return {
    scene: typeof query.scene === "string" ? query.scene : "human",
    light: typeof query.light === "string" && Object.hasOwn(LIGHTING_STUDIES, query.light) ? (query.light as LightingStudyId) : "scientific",
    contactShadow: query.shadow !== "off",
    material: query.material === "original" || query.material === "natural" ? query.material : "scientific",
  };
}
