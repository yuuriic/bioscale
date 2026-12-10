import { rangeInRect } from "./field";
import { BIOWAVE_LIMITS } from "./parameters";
import type { Rect, Simulation } from "./simulation";

export interface LineStyle {
  readonly color: string;
  readonly lineWidth: number;
  readonly lineOpacity: number;
}

/** O que o desenho usa do contexto 2D. */
export type WaveContext = Pick<
  CanvasRenderingContext2D,
  | "beginPath"
  | "clearRect"
  | "clip"
  | "globalAlpha"
  | "lineWidth"
  | "moveTo"
  | "quadraticCurveTo"
  | "rect"
  | "restore"
  | "save"
  | "setTransform"
  | "stroke"
  | "strokeStyle"
>;

/**
 * Desenha as linhas inteiras ou só as que passam por `area`. Um trecho é
 * apagado e redesenhado dentro de um recorte alinhado aos pixels da tela, com
 * as mesmas curvas do desenho completo, sem emenda visível.
 */
export function drawLines(
  context: WaveContext,
  simulation: Simulation,
  style: LineStyle,
  pixelRatio: number,
  area?: Rect,
): void {
  const { field } = simulation;
  const snap = (value: number, round: (value: number) => number) => round(value * pixelRatio) / pixelRatio;
  const left = area === undefined ? 0 : Math.max(0, snap(area.left, Math.floor));
  const top = area === undefined ? 0 : Math.max(0, snap(area.top, Math.floor));
  const right = area === undefined ? field.width : Math.min(field.width, snap(area.right, Math.ceil));
  const bottom = area === undefined ? field.height : Math.min(field.height, snap(area.bottom, Math.ceil));
  if (right <= left || bottom <= top) {
    return;
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.save();
  context.beginPath();
  context.rect(left, top, right - left, bottom - top);
  context.clip();
  context.clearRect(left, top, right - left, bottom - top);
  context.strokeStyle = style.color;
  context.lineWidth = style.lineWidth;
  context.globalAlpha = style.lineOpacity;
  context.beginPath();
  tracePath(context, simulation, left, top, right, bottom);
  context.stroke();
  context.restore();
}

/**
 * Cada linha é uma sequência de curvas quadráticas entre os pontos médios das
 * amostras, com a amostra como ponto de controle: suave em toda a extensão.
 */
function tracePath(
  context: WaveContext,
  { field, offsetX, offsetY }: Simulation,
  left: number,
  top: number,
  right: number,
  bottom: number,
): void {
  const { restX, restY, samples } = field;
  // Um ponto de fora da área pode ter sido trazido para dentro dela pela deformação.
  const reach = field.step + BIOWAVE_LIMITS.amplitude[1];
  const range = rangeInRect(field, left - reach, top - reach, right + reach, bottom + reach);
  if (range.lastSample - range.firstSample < 2) {
    return;
  }
  for (let line = range.firstLine; line <= range.lastLine; line++) {
    const first = line * samples;
    let index = first + range.firstSample;
    const last = first + range.lastSample;
    let x = restX[index]! + offsetX[index]!;
    let y = restY[index]! + offsetY[index]!;
    let nextX = restX[index + 1]! + offsetX[index + 1]!;
    let nextY = restY[index + 1]! + offsetY[index + 1]!;
    context.moveTo((x + nextX) / 2, (y + nextY) / 2);
    for (index += 1; index < last; index++) {
      x = nextX;
      y = nextY;
      nextX = restX[index + 1]! + offsetX[index + 1]!;
      nextY = restY[index + 1]! + offsetY[index + 1]!;
      context.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
    }
  }
}
