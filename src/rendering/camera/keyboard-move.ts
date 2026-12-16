import type { CameraMove } from "./move-camera";

const DIRECTIONS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

/**
 * Teclas sobre o modelo em foco (Bloco 09.2): o mesmo passo dos gestos, um
 * por toque. Setas giram; Shift e setas movem; + e − aproximam e afastam. Os
 * botões de girar, mover e aproximar saíram da barra da câmera: o teclado é a
 * alternativa aos gestos (WCAG 2.1.1 e 2.5.1).
 */
export function keyboardMove(key: string, shift: boolean): CameraMove | undefined {
  const step = DIRECTIONS[key];
  if (step !== undefined) return shift ? { shift: step } : { turn: step };
  if (key === "+" || key === "=") return { zoom: 1 };
  if (key === "-" || key === "_") return { zoom: -1 };
  return undefined;
}
