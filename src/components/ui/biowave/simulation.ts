import { targetOffset, type Pointer } from "./deformation";
import { rangeInRect, type Field } from "./field";
import type { BioWaveParameters } from "./parameters";
import { springStep } from "./spring";

/** Abaixo destes limites, invisíveis, um ponto é levado ao alvo exato e para. */
const REST_DISTANCE = 0.02;
const REST_SPEED = 0.6;

/** Um salto do cursor maior que esta fração do raio é percorrido em partes. */
const SUBSTEP_REACH = 1 / 3;
const MAX_SUBSTEPS = 8;

/** Retângulo da tela, em px de CSS. */
export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface StepResult {
  /** Ainda há pontos a caminho do alvo: é preciso outro quadro. */
  readonly moving: boolean;
  /** Área que mudou neste passo; `undefined` quando nada mudou. */
  readonly dirty: Rect | undefined;
}

/**
 * Estado móvel do BioWave. Só existem cálculos para os pontos ativos: os que
 * o cursor alcança e os que ainda voltam ao repouso. Todos os outros mantêm
 * deslocamento exatamente zero e não são visitados. As estruturas são
 * alocadas uma vez por campo; um passo não aloca por ponto.
 */
export interface Simulation {
  readonly field: Field;
  /** Deslocamento de cada ponto em relação ao repouso. */
  readonly offsetX: Float32Array;
  readonly offsetY: Float32Array;
  readonly activeCount: () => number;
  /** Avança `seconds`; `pointer` ausente leva todos os pontos ao repouso. */
  readonly step: (seconds: number, pointer: Pointer | undefined, parameters: BioWaveParameters) => StepResult;
  /** Volta ao repouso de imediato; `false` se já estava nele. */
  readonly reset: () => boolean;
}

export function createSimulation(field: Field): Simulation {
  const count = field.restX.length;
  const { restX, restY } = field;
  const offsetX = new Float32Array(count);
  const offsetY = new Float32Array(count);
  const velocityX = new Float32Array(count);
  const velocityY = new Float32Array(count);
  const isActive = new Uint8Array(count);
  const active = new Int32Array(count);
  const target = { x: 0, y: 0 };
  let activeCount = 0;
  let previous: Pointer | undefined;

  /** Ativa os pontos que o cursor alcança. */
  function activate({ x, y }: Pointer, radius: number): void {
    const range = rangeInRect(field, x - radius, y - radius, x + radius, y + radius);
    const squared = radius * radius;
    for (let line = range.firstLine; line <= range.lastLine; line++) {
      const first = line * field.samples;
      for (let index = first + range.firstSample; index <= first + range.lastSample; index++) {
        const dx = restX[index]! - x;
        const dy = restY[index]! - y;
        if (isActive[index] === 0 && dx * dx + dy * dy < squared) {
          isActive[index] = 1;
          active[activeCount++] = index;
        }
      }
    }
  }

  /** Um passo da mola de todos os pontos ativos; devolve quantos ainda se movem. */
  function relax(seconds: number, pointer: Pointer | undefined, parameters: BioWaveParameters): number {
    const { ee, ev, ve, vv } = springStep(parameters.stiffness, parameters.damping, seconds);
    const limit = parameters.amplitude;
    let kept = 0;
    let moving = 0;
    for (let position = 0; position < activeCount; position++) {
      const index = active[position]!;
      if (pointer === undefined) {
        target.x = 0;
        target.y = 0;
      } else {
        targetOffset(target, restX[index]!, restY[index]!, pointer, parameters);
      }
      const errorX = offsetX[index]! - target.x;
      const errorY = offsetY[index]! - target.y;
      const speedX = velocityX[index]!;
      const speedY = velocityY[index]!;
      let nextX = target.x + ee * errorX + ev * speedX;
      let nextY = target.y + ee * errorY + ev * speedY;
      let nextSpeedX = ve * errorX + vv * speedX;
      let nextSpeedY = ve * errorY + vv * speedY;
      const length = Math.hypot(nextX, nextY);
      if (length > limit) {
        // A amplitude é um limite: o ponto para nele, sem guardar velocidade para fora.
        nextX *= limit / length;
        nextY *= limit / length;
        nextSpeedX = 0;
        nextSpeedY = 0;
      }
      const settled =
        Math.abs(nextX - target.x) < REST_DISTANCE &&
        Math.abs(nextY - target.y) < REST_DISTANCE &&
        Math.abs(nextSpeedX) < REST_SPEED &&
        Math.abs(nextSpeedY) < REST_SPEED;
      offsetX[index] = settled ? target.x : nextX;
      offsetY[index] = settled ? target.y : nextY;
      velocityX[index] = settled ? 0 : nextSpeedX;
      velocityY[index] = settled ? 0 : nextSpeedY;
      if (settled && target.x === 0 && target.y === 0) {
        isActive[index] = 0;
        continue;
      }
      if (!settled) {
        moving++;
      }
      active[kept++] = index;
    }
    activeCount = kept;
    return moving;
  }

  /** Área dos pontos ativos, com folga para o deslocamento e as curvas vizinhas. */
  function activeArea(amplitude: number): Rect | undefined {
    if (activeCount === 0) {
      return undefined;
    }
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (let position = 0; position < activeCount; position++) {
      const index = active[position]!;
      const x = restX[index]!;
      const y = restY[index]!;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
    const margin = amplitude + field.step + 2;
    return { left: left - margin, top: top - margin, right: right + margin, bottom: bottom + margin };
  }

  function step(seconds: number, pointer: Pointer | undefined, parameters: BioWaveParameters): StepResult {
    let moving = 0;
    if (pointer === undefined) {
      const dirty = activeArea(parameters.amplitude);
      moving = relax(seconds, undefined, parameters);
      previous = undefined;
      return { moving: moving > 0, dirty };
    }
    // Um movimento rápido é percorrido em partes, para deixar rastro contínuo em vez de saltar.
    const from = previous ?? pointer;
    const distance = Math.hypot(pointer.x - from.x, pointer.y - from.y);
    const parts = Math.min(MAX_SUBSTEPS, Math.max(1, Math.ceil(distance / (parameters.radius * SUBSTEP_REACH))));
    let dirty: Rect | undefined;
    for (let part = 1; part <= parts; part++) {
      const fraction = part / parts;
      const at =
        part === parts
          ? pointer
          : { ...pointer, x: from.x + (pointer.x - from.x) * fraction, y: from.y + (pointer.y - from.y) * fraction };
      activate(at, parameters.radius);
      dirty = union(dirty, activeArea(parameters.amplitude));
      moving = relax(seconds / parts, at, parameters);
    }
    previous = pointer;
    return { moving: moving > 0, dirty };
  }

  function reset(): boolean {
    const moved = activeCount > 0;
    offsetX.fill(0);
    offsetY.fill(0);
    velocityX.fill(0);
    velocityY.fill(0);
    isActive.fill(0);
    activeCount = 0;
    previous = undefined;
    return moved;
  }

  return { field, offsetX, offsetY, activeCount: () => activeCount, step, reset };
}

export function union(a: Rect | undefined, b: Rect | undefined): Rect | undefined {
  if (a === undefined || b === undefined) {
    return a ?? b;
  }
  return {
    left: Math.min(a.left, b.left),
    top: Math.min(a.top, b.top),
    right: Math.max(a.right, b.right),
    bottom: Math.max(a.bottom, b.bottom),
  };
}
