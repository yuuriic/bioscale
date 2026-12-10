/**
 * Deformação pedida pelo cursor: uma função de suporte compacto da distância,
 * exatamente zero a partir do raio. Duas parcelas:
 *
 * - lente: empurra os pontos para fora do cursor, como se algo aflorasse sob a
 *   superfície. `s (1 − s²)²`: nula no centro e na borda, com derivada também
 *   nula na borda, então não há degrau onde a deformação termina;
 * - arraste: desloca os pontos na direção do movimento, `(1 − s²)²`, e
 *   desaparece com o cursor parado.
 */
export interface Pointer {
  readonly x: number;
  readonly y: number;
  /** Velocidade suavizada, em px/s. */
  readonly velocityX: number;
  readonly velocityY: number;
}

/** Leva o pico de `s (1 − s²)²`, em s = 1/√5, a 1. */
const LENS_NORMALIZATION = (25 * Math.sqrt(5)) / 16;

/** Velocidade em que o arraste chega à metade do seu máximo. */
export const HALF_DRAG_SPEED = 900;

/** Influência radial na distância normalizada `s`; de 0 a 1. */
export function lensInfluence(s: number): number {
  if (s >= 1 || s <= 0) {
    return 0;
  }
  const falloff = 1 - s * s;
  return LENS_NORMALIZATION * s * falloff * falloff;
}

/** Influência do arraste na distância normalizada `s`; de 0 a 1. */
export function dragInfluence(s: number): number {
  if (s >= 1) {
    return 0;
  }
  const falloff = 1 - s * s;
  return falloff * falloff;
}

/** Fração do arraste para uma velocidade: cresce de 0 e nunca passa de 1. */
export function dragStrength(speed: number): number {
  return speed / (speed + HALF_DRAG_SPEED);
}

/**
 * Escreve em `out` o deslocamento alvo de um ponto em repouso. Zero exato fora
 * do raio; módulo nunca maior que `amplitude · intensity`.
 */
export function targetOffset(
  out: { x: number; y: number },
  restX: number,
  restY: number,
  pointer: Pointer,
  { radius, amplitude, intensity, drag }: { readonly radius: number; readonly amplitude: number; readonly intensity: number; readonly drag: number },
): void {
  out.x = 0;
  out.y = 0;
  const x = restX - pointer.x;
  const y = restY - pointer.y;
  const distance = Math.hypot(x, y);
  if (distance >= radius) {
    return;
  }
  const s = distance / radius;
  const limit = amplitude * intensity;
  if (distance > 0) {
    const lens = (limit * lensInfluence(s)) / distance;
    out.x = x * lens;
    out.y = y * lens;
  }
  const speed = Math.hypot(pointer.velocityX, pointer.velocityY);
  if (speed > 0 && drag > 0) {
    const pull = (limit * drag * dragInfluence(s) * dragStrength(speed)) / speed;
    out.x += pointer.velocityX * pull;
    out.y += pointer.velocityY * pull;
  }
  const length = Math.hypot(out.x, out.y);
  if (length > limit) {
    out.x *= limit / length;
    out.y *= limit / length;
  }
}
