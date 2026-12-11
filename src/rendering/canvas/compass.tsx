import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import { Vector3 } from "three";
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

const CENTER = 40;
const REACH = 28;

/** Desenho do indicador de orientação, em SVG sobre o Canvas; o CompassDriver o posiciona. */
export function Compass({ label, directions, ref }: CompassDescription & { readonly ref: RefObject<SVGSVGElement | null> }) {
  return (
    <svg ref={ref} className={styles.compass} viewBox="0 0 80 80" role="img" aria-label={label}>
      {directions.map(({ letter }) => (
        <g key={letter} className={styles.direction}>
          <line x1={CENTER} y1={CENTER} x2={CENTER} y2={CENTER} />
          <g>
            <circle r={9} />
            <text dy="0.35em">{letter}</text>
          </g>
        </g>
      ))}
    </svg>
  );
}

/**
 * Gira o indicador com a câmera, nos quadros que outros pediram e sem passar
 * pelo React. Os sentidos que apontam para o fundo ficam apagados, e o que
 * está escondido pelo oposto some.
 */
export function CompassDriver({ compassRef, directions }: {
  readonly compassRef: RefObject<SVGSVGElement | null>;
  readonly directions: readonly CompassDirection[];
}) {
  useFrame(({ camera }) => {
    const groups = compassRef.current?.children;
    if (groups === undefined) {
      return;
    }
    const toCamera = camera.quaternion.clone().invert();
    const axis = new Vector3();
    directions.forEach(({ direction }, i) => {
      const group = groups[i];
      const [line, mark] = group?.children ?? [];
      axis.set(...direction).applyQuaternion(toCamera);
      const x = (CENTER + axis.x * REACH).toFixed(1);
      const y = (CENTER - axis.y * REACH).toFixed(1);
      line?.setAttribute("x2", x);
      line?.setAttribute("y2", y);
      mark?.setAttribute("transform", `translate(${x} ${y})`);
      group?.setAttribute("data-side", axis.z < -0.9 ? "hidden" : axis.z < -0.1 ? "back" : "front");
    });
  });
  return null;
}
