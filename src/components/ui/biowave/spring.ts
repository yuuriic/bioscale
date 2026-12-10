/**
 * Mola amortecida resolvida exatamente. A cada quadro, o afastamento `e` em
 * relação ao alvo e a velocidade `v` avançam por uma matriz de transição 2×2
 * calculada para o intervalo do quadro:
 *
 *   e' = ee·e + ev·v      v' = ve·e + vv·v
 *
 * Não há integração numérica aproximada: dois passos de 8 ms dão o mesmo que
 * um de 16 ms, e um quadro atrasado nunca torna o movimento instável.
 */
export interface SpringStep {
  readonly ee: number;
  readonly ev: number;
  readonly ve: number;
  readonly vv: number;
}

/** Transição de `seconds` para frequência natural `stiffness` e amortecimento `damping`. */
export function springStep(stiffness: number, damping: number, seconds: number): SpringStep {
  const decay = Math.exp(-Math.min(damping, 1) * stiffness * seconds);
  if (damping >= 1) {
    return {
      ee: decay * (1 + stiffness * seconds),
      ev: decay * seconds,
      ve: -decay * stiffness * stiffness * seconds,
      vv: decay * (1 - stiffness * seconds),
    };
  }
  const frequency = stiffness * Math.sqrt(1 - damping * damping);
  const cosine = Math.cos(frequency * seconds);
  const sine = Math.sin(frequency * seconds);
  const ratio = (damping * stiffness) / frequency;
  return {
    ee: decay * (cosine + ratio * sine),
    ev: (decay * sine) / frequency,
    ve: (-decay * stiffness * stiffness * sine) / frequency,
    vv: decay * (cosine - ratio * sine),
  };
}
