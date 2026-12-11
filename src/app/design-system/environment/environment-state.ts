import type { BioWavePreset } from "@/components/ui/biowave/parameters";
import type { MaterialStudy } from "@/app/anatomical-materials";
import { LIGHTING_STUDIES, type LightingStudyId } from "./lighting-studies";

export type Waves = "off" | BioWavePreset;

/** O que o laboratório do ambiente compara. */
export interface EnvironmentState {
  readonly scene: string;
  readonly waves: Waves;
  /** As ondas enfraquecem sob o modelo. */
  readonly mask: boolean;
  /** Ondas estáticas, como com movimento reduzido ou numa tela sem cursor. */
  readonly still: boolean;
  readonly light: LightingStudyId;
  readonly contactShadow: boolean;
  readonly material: MaterialStudy;
}

const WAVES: readonly Waves[] = ["off", "subtle", "balanced", "expressive"];

/** Estado a partir do endereço; um valor ausente ou desconhecido vale o do produto. */
export function parseEnvironment(query: Readonly<Record<string, string | string[] | undefined>>): EnvironmentState {
  const waves = WAVES.find((name) => name === query.waves);
  return {
    scene: typeof query.scene === "string" ? query.scene : "human",
    waves: waves ?? "balanced",
    mask: query.mask !== "off",
    still: query.still === "on",
    light: typeof query.light === "string" && Object.hasOwn(LIGHTING_STUDIES, query.light) ? (query.light as LightingStudyId) : "scientific",
    contactShadow: query.shadow !== "off",
    material: query.material === "original" || query.material === "natural" ? query.material : "scientific",
  };
}
