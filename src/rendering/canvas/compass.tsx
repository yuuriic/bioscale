import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { type Quaternion, Vector3 } from "three";
import styles from "./experience-canvas.module.css";

/** Um sentido do espaço da cena e a letra que o identifica. */
export interface CompassDirection {
  readonly letter: string;
  readonly direction: readonly [x: number, y: number, z: number];
}

export interface CompassDescription {
  readonly label: string;
  readonly directions: readonly CompassDirection[];
}

/** Do centro à marca, em unidades do indicador (80 de lado). */
const REACH = 28;

/** Desenho do indicador de orientação, sobre o Canvas; o CompassDriver o posiciona. */
export function Compass({ label, directions, ref }: CompassDescription & { readonly ref: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={ref} className={styles.compass} role="img" aria-label={label}>
      {directions.map(({ letter }) => (
        <span key={letter} className={styles.direction}>
          <span className={styles.arm} />
          <span className={styles.mark}>{letter}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Gira o indicador com a câmera, nos quadros que outros pediram e sem passar
 * pelo React. Os sentidos que apontam para o fundo ficam apagados, e o que
 * está escondido pelo oposto some. Só muda `transform` e `opacity` de
 * elementos com camada própria: repintá-lo a cada quadro custava mais ao
 * processo da GPU que desenhar o corpo.
 */
export function CompassDriver({ compassRef, directions }: {
  readonly compassRef: RefObject<HTMLDivElement | null>;
  readonly directions: readonly CompassDirection[];
}) {
  const drawn = useRef<{ readonly element: HTMLDivElement; readonly directions: unknown; readonly rotation: Quaternion } | null>(null);
  useFrame(({ camera }) => {
    const element = compassRef.current;
    if (element === null) {
      return;
    }
    const last = drawn.current;
    if (last?.element === element && last.directions === directions && last.rotation.equals(camera.quaternion)) {
      return;
    }
    drawn.current = { element, directions, rotation: camera.quaternion.clone() };
    const toCamera = camera.quaternion.clone().invert();
    const axis = new Vector3();
    directions.forEach(({ direction }, i) => {
      const group = element.children[i] as HTMLElement | undefined;
      const [arm, mark] = (group?.children ?? []) as Iterable<HTMLElement>;
      if (group === undefined || arm === undefined || mark === undefined) {
        return;
      }
      axis.set(...direction).applyQuaternion(toCamera);
      const x = axis.x * REACH;
      const y = -axis.y * REACH;
      arm.style.transform = `rotate(${Math.atan2(y, x).toFixed(4)}rad) scaleX(${(Math.hypot(x, y) / REACH).toFixed(4)})`;
      mark.style.transform = `translate(calc(${x.toFixed(1)} * var(--compass-unit)), calc(${y.toFixed(1)} * var(--compass-unit)))`;
      group.dataset.side = axis.z < -0.9 ? "hidden" : axis.z < -0.1 ? "back" : "front";
    });
  });
  return null;
}
