/**
 * Geometria de repouso do BioWave: linhas contínuas, quase paralelas, com uma
 * ondulação que soma poucas senoides de comprimentos sem divisor comum — por
 * isso o desenho não se repete na tela. Determinística: a mesma área e os
 * mesmos parâmetros dão sempre as mesmas linhas.
 *
 * O campo usa um referencial próprio: `u` corre ao longo das linhas e `v`,
 * através delas. Cada linha é `v = i · espaçamento + D(u, v)`. Como a soma das
 * inclinações de D em v é menor que 1 (`crossSlope`), duas linhas nunca se
 * tocam.
 */
export interface FieldWave {
  /** Parte da ondulação total; os pesos de uma variação somam 1. */
  readonly weight: number;
  /** Comprimento de onda ao longo da linha. */
  readonly along: number;
  /** Comprimento de onda entre linhas: quanto menor, mais o espaçamento varia. */
  readonly across: number;
  readonly phase: number;
}

export interface FieldVariant {
  /** Inclinação das linhas em relação à horizontal. */
  readonly angle: number;
  /** Multiplica a ondulação pedida pelos parâmetros. */
  readonly undulation: number;
  readonly waves: readonly FieldWave[];
}

/** As três variações estudadas no 08A (docs/design/BIOWAVE-CONCEPT.md). */
export const BIOWAVE_VARIANTS = {
  /** Corrente: curvas de fluxo que se aproximam e se afastam. */
  current: {
    angle: -0.2,
    undulation: 1,
    waves: [
      { weight: 0.58, along: 1130, across: 610, phase: 0.6 },
      { weight: 0.29, along: 547, across: -830, phase: 2.1 },
      { weight: 0.13, along: 311, across: 463, phase: 4.4 },
    ],
  },
  /** Maré: ondas horizontais calmas, com espaçamento quase constante. */
  tide: {
    angle: 0,
    undulation: 0.7,
    waves: [
      { weight: 0.6, along: 709, across: 1511, phase: 0 },
      { weight: 0.28, along: 419, across: -1213, phase: 1.3 },
      { weight: 0.12, along: 233, across: 919, phase: 3.1 },
    ],
  },
  /** Fibra: feixe diagonal, lembrando um tecido. */
  fiber: {
    angle: -0.62,
    undulation: 0.55,
    waves: [
      { weight: 0.64, along: 937, across: 787, phase: 1.1 },
      { weight: 0.24, along: 503, across: -607, phase: 0.2 },
      { weight: 0.12, along: 271, across: 383, phase: 5.2 },
    ],
  },
} as const satisfies Record<string, FieldVariant>;

export type BioWaveVariant = keyof typeof BIOWAVE_VARIANTS;

export const RECOMMENDED_VARIANT: BioWaveVariant = "current";

/** Distância entre amostras de uma linha; curvas suaves entre elas (draw.ts). */
export const SAMPLE_STEP = 12;

/** Limite de memória e de custo: em telas enormes, as amostras se afastam. */
export const MAX_POINTS = 60_000;

/** Folga além das bordas, para que nenhuma linha comece dentro da tela. */
const OVERSCAN = 2;

export interface Field {
  readonly width: number;
  readonly height: number;
  readonly lines: number;
  readonly samples: number;
  readonly spacing: number;
  readonly step: number;
  /** Posições de repouso; o ponto `j` da linha `i` está em `i * samples + j`. */
  readonly restX: Float32Array;
  readonly restY: Float32Array;
  /** Maior afastamento de repouso, usado para achar as linhas perto de um ponto. */
  readonly undulation: number;
  readonly cos: number;
  readonly sin: number;
  /** Coordenadas (u, v) da primeira amostra da primeira linha. */
  readonly originU: number;
  readonly originV: number;
}

/** Ondulação em (u, v), de -1 a 1. */
export function undulationAt(waves: readonly FieldWave[], u: number, v: number): number {
  let sum = 0;
  for (const { weight, along, across, phase } of waves) {
    sum += weight * Math.sin(2 * Math.PI * (u / along + v / across) + phase);
  }
  return sum;
}

/** Maior variação do espaçamento, como fração dele. Abaixo de 1, linhas não se cruzam. */
export function crossSlope(variant: FieldVariant, undulation: number): number {
  const total = variant.waves.reduce((sum, { weight, across }) => sum + (weight * 2 * Math.PI) / Math.abs(across), 0);
  return total * undulation * variant.undulation;
}

export function createField(
  width: number,
  height: number,
  variant: FieldVariant,
  { spacing, undulation }: { readonly spacing: number; readonly undulation: number },
): Field {
  const cos = Math.cos(variant.angle);
  const sin = Math.sin(variant.angle);
  const reach = undulation * variant.undulation;
  // Metade da área no referencial das linhas, com folga para a ondulação.
  const halfU = (width * Math.abs(cos) + height * Math.abs(sin)) / 2;
  const halfV = (width * Math.abs(sin) + height * Math.abs(cos)) / 2 + reach;
  const halfLines = Math.ceil(halfV / spacing) + OVERSCAN;
  const lines = width > 0 && height > 0 ? 2 * halfLines + 1 : 0;
  const step = Math.max(SAMPLE_STEP, (lines * 2 * halfU) / MAX_POINTS);
  const halfSamples = Math.ceil((halfU + reach) / step) + OVERSCAN;
  const samples = lines > 0 ? 2 * halfSamples + 1 : 0;
  const originU = -halfSamples * step;
  const originV = -halfLines * spacing;
  const restX = new Float32Array(lines * samples);
  const restY = new Float32Array(lines * samples);
  for (let line = 0, index = 0; line < lines; line++) {
    const base = originV + line * spacing;
    for (let sample = 0; sample < samples; sample++, index++) {
      const u = originU + sample * step;
      const v = base + reach * undulationAt(variant.waves, u, base);
      restX[index] = width / 2 + u * cos - v * sin;
      restY[index] = height / 2 + u * sin + v * cos;
    }
  }
  return { width, height, lines, samples, spacing, step, restX, restY, undulation: reach, cos, sin, originU, originV };
}

export interface IndexRange {
  readonly firstLine: number;
  readonly lastLine: number;
  readonly firstSample: number;
  readonly lastSample: number;
}

/** Linhas e amostras que podem estar dentro de um retângulo da tela; vazio quando não há nenhuma. */
export function rangeInRect(field: Field, left: number, top: number, right: number, bottom: number): IndexRange {
  const { cos, sin, width, height, spacing, step, undulation, originU, originV } = field;
  const centerX = (left + right) / 2 - width / 2;
  const centerY = (top + bottom) / 2 - height / 2;
  const halfX = (right - left) / 2;
  const halfY = (bottom - top) / 2;
  const u = centerX * cos + centerY * sin;
  const v = centerY * cos - centerX * sin;
  const reachU = halfX * Math.abs(cos) + halfY * Math.abs(sin);
  const reachV = halfX * Math.abs(sin) + halfY * Math.abs(cos) + undulation;
  return {
    firstLine: Math.max(0, Math.floor((v - reachV - originV) / spacing)),
    lastLine: Math.min(field.lines - 1, Math.ceil((v + reachV - originV) / spacing)),
    firstSample: Math.max(0, Math.floor((u - reachU - originU) / step)),
    lastSample: Math.min(field.samples - 1, Math.ceil((u + reachU - originU) / step)),
  };
}
