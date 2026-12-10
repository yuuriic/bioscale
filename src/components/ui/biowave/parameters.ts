/**
 * Parâmetros do BioWave (docs/design/BIOWAVE.md). Dados puros: sem React, DOM
 * nem Canvas. Distâncias em px de CSS, ângulos em radianos, frequências em
 * rad/s.
 */
export interface BioWaveParameters {
  /** Espessura das linhas. */
  readonly lineWidth: number;
  /** Opacidade das linhas sobre o fundo, de 0 a 1. */
  readonly lineOpacity: number;
  /** Distância média entre linhas vizinhas em repouso. */
  readonly spacing: number;
  /** Ondulação das linhas em repouso: maior afastamento da linha reta. */
  readonly undulation: number;
  /** Maior deslocamento de um ponto sob o cursor. */
  readonly amplitude: number;
  /** Alcance do cursor: fora dele, nenhum ponto se move. */
  readonly radius: number;
  /** Fração da amplitude que o cursor pede, de 0 a 1. */
  readonly intensity: number;
  /** Quanto as linhas acompanham a direção do movimento, de 0 a 1. */
  readonly drag: number;
  /** Frequência natural da mola que leva cada ponto ao seu alvo. */
  readonly stiffness: number;
  /** Amortecimento relativo: 1 retorna sem ultrapassar o repouso; menor, oscila. */
  readonly damping: number;
}

export const BIOWAVE_PRESETS = {
  subtle: {
    lineWidth: 0.75,
    lineOpacity: 0.55,
    spacing: 18,
    undulation: 36,
    amplitude: 14,
    radius: 110,
    intensity: 0.8,
    drag: 0.2,
    stiffness: 15,
    damping: 0.85,
  },
  balanced: {
    lineWidth: 0.9,
    lineOpacity: 0.8,
    spacing: 15,
    undulation: 44,
    amplitude: 20,
    radius: 130,
    intensity: 0.85,
    drag: 0.3,
    stiffness: 13,
    damping: 0.68,
  },
  expressive: {
    lineWidth: 1,
    lineOpacity: 1,
    spacing: 12,
    undulation: 52,
    amplitude: 28,
    radius: 150,
    intensity: 0.95,
    drag: 0.4,
    stiffness: 11,
    damping: 0.5,
  },
} as const satisfies Record<string, BioWaveParameters>;

export type BioWavePreset = keyof typeof BIOWAVE_PRESETS;

/** O preset recomendado; os tokens `--biowave-*` de tokens.css têm os mesmos valores. */
export const RECOMMENDED_PRESET: BioWavePreset = "balanced";

/**
 * Limites em que a superfície continua legível e as linhas não se cruzam.
 * Um valor fora deles é trazido ao limite mais próximo.
 */
export const BIOWAVE_LIMITS: Readonly<Record<keyof BioWaveParameters, readonly [minimum: number, maximum: number]>> = {
  lineWidth: [0.25, 2],
  lineOpacity: [0, 1],
  spacing: [8, 40],
  undulation: [0, 60],
  amplitude: [0, 30],
  radius: [60, 200],
  intensity: [0, 1],
  drag: [0, 0.6],
  stiffness: [4, 30],
  damping: [0.3, 1],
};

/** Maior amplitude por raio sem que a deformação dobre uma linha sobre a vizinha. */
const MAX_AMPLITUDE_PER_RADIUS = 0.26;

export function clampParameters(parameters: BioWaveParameters): BioWaveParameters {
  const clamped = Object.fromEntries(
    Object.entries(BIOWAVE_LIMITS).map(([name, [minimum, maximum]]) => {
      const value = parameters[name as keyof BioWaveParameters];
      return [name, Number.isFinite(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum];
    }),
  ) as unknown as Record<keyof BioWaveParameters, number>;
  return { ...clamped, amplitude: Math.min(clamped.amplitude, clamped.radius * MAX_AMPLITUDE_PER_RADIUS) };
}
