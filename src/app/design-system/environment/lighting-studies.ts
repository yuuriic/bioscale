import { CANDIDATE_LIGHTING } from "@/app/body-candidate";
import { SCIENTIFIC_LIGHTING, type LightingProfile } from "@/rendering/lighting/lighting-profile";

export interface LightingStudy {
  readonly label: string;
  readonly note: string;
  readonly profile: LightingProfile;
}

const CAMERA = "camera";

/** As configurações comparadas no Bloco 08C.2 (docs/rendering/LIGHTING.md). */
export const LIGHTING_STUDIES = {
  scientific: {
    label: "Científica neutra",
    note: "A do produto: cor fiel, volume legível de qualquer lado.",
    profile: SCIENTIFIC_LIGHTING,
  },
  studio: {
    label: "Estúdio anatômico (candidata)",
    note: "Em avaliação: contraluz e reflexos largos, com menos preenchimento. É a do corpo candidato.",
    profile: CANDIDATE_LIGHTING,
  },
  original: {
    label: "Original",
    note: "Até o Bloco 08B: luz parada na cena e curva ACES. Gire o modelo e veja as costas.",
    profile: {
      toneMapping: "aces",
      fill: { sky: "#ffffff", ground: "#ffffff", intensity: 0.4 },
      lights: [{ direction: [3, 5, 4], intensity: 1.2, space: "scene" }],
    },
  },
  soft: {
    label: "Estúdio suave",
    note: "Rejeitada: achata o volume e funde as bordas claras com o fundo.",
    profile: {
      toneMapping: "neutral",
      fill: { sky: "#ffffff", ground: "#b0b0b0", intensity: 0.9 },
      lights: [
        { direction: [-0.8, 0.9, 0.8], intensity: 1.5, space: CAMERA },
        { direction: [0.3, -0.1, 1], intensity: 0.5, space: CAMERA },
        { direction: [0.4, 0.5, -1], intensity: 0.7, space: CAMERA },
      ],
    },
  },
  depth: {
    label: "Profundidade acentuada",
    note: "Rejeitada: de 15% a 26% da imagem fica quase preta.",
    profile: {
      toneMapping: "neutral",
      fill: { sky: "#ffffff", ground: "#606060", intensity: 0.25 },
      lights: [
        { direction: [-0.8, 0.9, 0.8], intensity: 2.4, space: CAMERA },
        { direction: [0.3, -0.1, 1], intensity: 0.25, space: CAMERA },
        { direction: [0.4, 0.5, -1], intensity: 0.9, space: CAMERA },
      ],
    },
  },
} as const satisfies Record<string, LightingStudy>;

export type LightingStudyId = keyof typeof LIGHTING_STUDIES;

/** As luzes de um perfil pela função, como o laboratório as ajusta. */
export interface LightLevels {
  readonly key: number;
  readonly fill: number;
  readonly rim: number;
  readonly hemisphere: number;
  readonly environment: number;
}

const RIM_DIRECTION = [0.4, 0.5, -1] as const;

export function levelsOf({ lights, fill, environment }: LightingProfile): LightLevels {
  return {
    key: lights[0]?.intensity ?? 0,
    fill: lights[1]?.intensity ?? 0,
    rim: lights[2]?.intensity ?? 0,
    hemisphere: fill.intensity,
    environment: environment ?? 0,
  };
}

/** O perfil com outras intensidades; uma luz que ele não tem usa a direção da escolhida para o produto. */
export function withLevels(profile: LightingProfile, levels: LightLevels): LightingProfile {
  const [key, fill] = SCIENTIFIC_LIGHTING.lights;
  const direction = (index: number, missing: { readonly direction: LightingProfile["lights"][number]["direction"] }) =>
    profile.lights[index] ?? { direction: missing.direction, space: CAMERA };
  return {
    toneMapping: profile.toneMapping,
    fill: { ...profile.fill, intensity: levels.hemisphere },
    ...(levels.environment > 0 ? { environment: levels.environment } : {}),
    lights: [
      { ...direction(0, key!), intensity: levels.key },
      { ...direction(1, fill!), intensity: levels.fill },
      { ...direction(2, { direction: RIM_DIRECTION }), intensity: levels.rim },
    ],
  };
}
