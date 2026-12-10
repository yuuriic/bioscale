/** Extremos da régua de escala, em potências de dez do metro: de 10 m a 0,1 nm. */
const LARGEST = 1;
const SMALLEST = -10;

/** Posição de um comprimento na régua logarítmica, de 0% (maior) a 100% (menor). */
export function rulerPosition(meters: number): number {
  const position = ((LARGEST - Math.log10(meters)) / (LARGEST - SMALLEST)) * 100;
  return Math.min(100, Math.max(0, position));
}
