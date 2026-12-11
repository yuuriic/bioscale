const SEGMENTS = 48;
const RINGS = 16;

/**
 * Disco de raio 1, deitado no plano xz e virado para cima, com opacidade que
 * parte de 1 no centro e chega a 0 na borda sem quina: o esfumado vem dos
 * vértices, sem textura nem shader próprio.
 */
export function contactShadowGeometry(): {
  readonly positions: Float32Array;
  /** RGBA: branco, com a opacidade no alfa. */
  readonly colors: Float32Array;
  readonly index: Uint16Array;
} {
  const vertices = (RINGS + 1) * SEGMENTS;
  const positions = new Float32Array(vertices * 3);
  const colors = new Float32Array(vertices * 4);
  const index = new Uint16Array(RINGS * SEGMENTS * 6);
  for (let ring = 0; ring <= RINGS; ring++) {
    const radius = ring / RINGS;
    for (let segment = 0; segment < SEGMENTS; segment++) {
      const vertex = ring * SEGMENTS + segment;
      const angle = (segment / SEGMENTS) * Math.PI * 2;
      positions.set([radius * Math.cos(angle), 0, radius * Math.sin(angle)], vertex * 3);
      colors.set([1, 1, 1, (1 - radius * radius) ** 2], vertex * 4);
    }
  }
  let next = 0;
  for (let ring = 0; ring < RINGS; ring++) {
    for (let segment = 0; segment < SEGMENTS; segment++) {
      const inner = ring * SEGMENTS + segment;
      const innerNext = ring * SEGMENTS + ((segment + 1) % SEGMENTS);
      const outer = inner + SEGMENTS;
      const outerNext = innerNext + SEGMENTS;
      index.set([inner, innerNext, outer, innerNext, outerNext, outer], next);
      next += 6;
    }
  }
  return { positions, colors, index };
}
