import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { Vector3 } from "three";
import type { ViewInsets } from "@/rendering/camera/framing";
import { visibleCorners } from "@/rendering/selection/scene-survey";
import styles from "./experience-canvas.module.css";

/** Distância do rótulo à estrutura e à borda da área livre, em px. */
const GAP = 10;

/** Lugar do rótulo da seleção, sobre o Canvas; o SelectionLabelDriver o posiciona e mostra. */
export function SelectionLabel({ ref, children }: { readonly ref: RefObject<HTMLDivElement | null>; readonly children: ReactNode }) {
  return (
    <div ref={ref} className={styles.selectionLabel} data-shown="false">
      {children}
    </div>
  );
}

export interface LabelArea {
  readonly width: number;
  readonly height: number;
  readonly insets: ViewInsets;
}

/**
 * Canto superior esquerdo do rótulo: centrado sobre a estrutura; sem espaço
 * em cima, ao lado dela e, por fim, embaixo; e sempre inteiro na área livre.
 */
export function placeLabel(
  structure: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number },
  label: { readonly width: number; readonly height: number },
  { width, height, insets }: LabelArea,
): { readonly x: number; readonly y: number } {
  const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, Math.max(low, high)));
  const left = insets.left + GAP;
  const right = width - insets.right - GAP - label.width;
  const top = insets.top + GAP;
  const bottom = height - insets.bottom - GAP - label.height;
  const x = clamp((structure.left + structure.right - label.width) / 2, left, right);
  const y = clamp((structure.top + structure.bottom - label.height) / 2, top, bottom);
  const above = structure.top - GAP - label.height;
  const below = structure.bottom + GAP;
  const after = structure.right + GAP;
  const before = structure.left - GAP - label.width;
  return above >= top ? { x, y: Math.min(above, Math.max(top, bottom)) }
    : after <= right ? { x: Math.max(after, left), y }
    : before >= left ? { x: Math.min(before, right), y }
    : { x, y: below <= bottom ? Math.max(below, top) : top };
}

/**
 * Prende o rótulo à estrutura selecionada, nos quadros que outros pediram e
 * sem passar pelo React. A caixa dela é medida quando a seleção, as camadas ou
 * o carregamento mudam; por quadro, só se projetam os cantos.
 */
export function SelectionLabelDriver({ labelRef, nodeIds, version, insets }: {
  readonly labelRef: RefObject<HTMLDivElement | null>;
  /** Estruturas selecionadas; vazio: sem rótulo. */
  readonly nodeIds: ReadonlySet<string>;
  /** Muda quando o que está à vista pode ter mudado. */
  readonly version: unknown;
  readonly insets: ViewInsets;
}) {
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const box = useRef<readonly Vector3[] | undefined>(undefined);
  useLayoutEffect(() => {
    box.current = undefined;
    invalidate();
  }, [nodeIds, version, insets, invalidate]);

  useFrame(({ camera, size }) => {
    const label = labelRef.current;
    if (label === null) {
      return;
    }
    box.current ??= nodeIds.size === 0 ? [] : boxOf(visibleCorners(scene, nodeIds));
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (const corner of box.current) {
      point.copy(corner).project(camera);
      if (point.z > 1) {
        continue; // atrás da câmera
      }
      const x = ((point.x + 1) / 2) * size.width;
      const y = ((1 - point.y) / 2) * size.height;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
    const inView = right > insets.left && left < size.width - insets.right && bottom > insets.top && top < size.height - insets.bottom;
    label.dataset.shown = String(inView);
    if (inView) {
      const { x, y } = placeLabel(
        { left, right, top, bottom },
        { width: label.offsetWidth, height: label.offsetHeight },
        { width: size.width, height: size.height, insets },
      );
      label.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
  });
  return null;
}

const point = new Vector3();

/** Os cantos da caixa que contém todos os pontos. */
function boxOf(points: readonly (readonly [number, number, number])[]): readonly Vector3[] {
  if (points.length === 0) {
    return [];
  }
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  for (const corner of points) {
    min.min(point.set(...corner));
    max.max(point);
  }
  return [min.x, max.x].flatMap((x) => [min.y, max.y].flatMap((y) => [min.z, max.z].map((z) => new Vector3(x, y, z))));
}
