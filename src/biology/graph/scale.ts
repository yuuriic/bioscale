/** Metadados aproximados de escala de uma estrutura (ARCHITECTURE.md §16). */
export const SCALE_UNITS = ["m", "cm", "mm", "µm", "nm"] as const;

export type ScaleUnit = (typeof SCALE_UNITS)[number];

/** Grandeza medida. Novas dimensões são adicionadas a esta lista. */
export const SCALE_DIMENSIONS = ["diameter", "length", "width", "thickness", "height"] as const;

export type ScaleDimension = (typeof SCALE_DIMENSIONS)[number];

interface ScaleMeasure {
  readonly dimension: ScaleDimension;
  readonly unit: ScaleUnit;
}

/** Valor único, ex.: 2 nm de diâmetro. */
export interface ScaleValue extends ScaleMeasure {
  readonly value: number;
  readonly min?: never;
  readonly max?: never;
}

/** Intervalo, para estruturas cuja dimensão varia. Exige `min < max`. */
export interface ScaleRange extends ScaleMeasure {
  readonly min: number;
  readonly max: number;
  readonly value?: never;
}

export type Scale = ScaleValue | ScaleRange;

export function isScaleRange(scale: Scale): scale is ScaleRange {
  return scale.value === undefined;
}

function isPositive(n: number): boolean {
  return Number.isFinite(n) && n > 0;
}

export function isValidScale(scale: Scale): boolean {
  if (!isScaleRange(scale)) {
    return isPositive(scale.value);
  }
  return isPositive(scale.min) && isPositive(scale.max) && scale.min < scale.max;
}

/**
 * Expoente decimal de cada unidade em relação ao metro (ARCHITECTURE.md §16).
 * As conversões são feitas por potências de dez exatas, sem acumular fatores
 * em ponto flutuante: 1,5 cm → 15 mm, 2 nm → 0,002 µm.
 */
export const SCALE_UNIT_EXPONENTS: Readonly<Record<ScaleUnit, number>> = Object.freeze({
  m: 0,
  cm: -2,
  mm: -3,
  "µm": -6,
  nm: -9,
});

export function isScaleUnit(unit: string): unit is ScaleUnit {
  return (SCALE_UNITS as readonly string[]).includes(unit);
}

/**
 * Converte um comprimento entre unidades. Rejeita valores não finitos e
 * unidades desconhecidas: uma conversão nunca produz NaN ou Infinity
 * silenciosamente.
 */
export function convertLength(value: number, from: ScaleUnit, to: ScaleUnit): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot convert a non-finite length (${value}).`);
  }
  if (!isScaleUnit(from) || !isScaleUnit(to)) {
    throw new RangeError(`Unknown length unit: ${isScaleUnit(from) ? to : from}.`);
  }
  const exponent = SCALE_UNIT_EXPONENTS[from] - SCALE_UNIT_EXPONENTS[to];
  // Dividir por uma potência de dez exata é mais preciso que multiplicar pelo inverso.
  return exponent >= 0 ? value * 10 ** exponent : value / 10 ** -exponent;
}

/** Intervalo de uma escala em uma unidade, normalizado como `{ min, max }`. */
export interface ScaleInterval {
  readonly min: number;
  readonly max: number;
  readonly unit: ScaleUnit;
}

/**
 * Expressa uma escala científica em outra unidade, preservando a dimensão real.
 * Um valor único vira um intervalo degenerado (`min === max`). Escalas
 * inválidas (§16: valores positivos e finitos, `min < max`) são rejeitadas.
 */
export function scaleInterval(scale: Scale, unit: ScaleUnit = scale.unit): ScaleInterval {
  if (!isValidScale(scale)) {
    throw new RangeError("Invalid scale: values must be positive, finite and ordered.");
  }
  const [min, max] = isScaleRange(scale) ? [scale.min, scale.max] : [scale.value, scale.value];
  return Object.freeze({
    min: convertLength(min, scale.unit, unit),
    max: convertLength(max, scale.unit, unit),
    unit,
  });
}
