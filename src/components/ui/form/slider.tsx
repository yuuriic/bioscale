import { useId, type InputHTMLAttributes } from "react";
import { Label } from "./field";
import styles from "./form.module.css";

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type" | "value" | "min" | "max" | "onChange"> {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  /** Valor como se lê, com unidade: "130 px". Também é anunciado. */
  readonly format?: (value: number) => string;
  readonly onValue: (value: number) => void;
}

/** Intervalo numérico nativo: setas, Home, End, toque e arraste são os do navegador. */
export function Slider({ label, value, format = String, onValue, ...rest }: SliderProps) {
  const id = useId();
  return (
    <div className={styles.slider}>
      <Label htmlFor={id}>{label}</Label>
      <output htmlFor={id} className={styles.output}>
        {format(value)}
      </output>
      <input id={id} type="range" value={value} aria-valuetext={format(value)} onChange={(event) => onValue(event.currentTarget.valueAsNumber)} {...rest} />
    </div>
  );
}
