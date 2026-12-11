import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./button";
import styles from "./group.module.css";

/** Botão de dois estados; `mixed` quando só parte do que ele controla está ligada. */
export function ToggleButton({ pressed, ...rest }: Omit<ButtonProps, "aria-pressed" | "loading"> & { readonly pressed: boolean | "mixed" }) {
  return <Button aria-pressed={pressed} {...rest} />;
}

/** Ações relacionadas, com um nome comum anunciado por leitores de tela. */
export function ButtonGroup({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={styles.group}>
      {children}
    </div>
  );
}

export interface SegmentedControlProps<T extends string> {
  readonly label: string;
  readonly name: string;
  readonly value: T;
  readonly options: readonly { readonly value: T; readonly label: string }[];
  readonly onChange: (value: T) => void;
  /** As opções dividem a largura disponível, mais juntas. */
  readonly fill?: boolean;
}

/**
 * Escolha de uma entre poucas opções curtas, sempre visíveis. É um grupo de
 * rádios nativos: setas, Tab e leitores de tela funcionam como em qualquer
 * formulário.
 */
export function SegmentedControl<T extends string>({ label, name, value, options, onChange, fill = false }: SegmentedControlProps<T>) {
  return (
    <fieldset className={styles.segments} data-fill={fill || undefined}>
      <legend className={styles.legend}>{label}</legend>
      {options.map((option) => (
        <label key={option.value} className={styles.segment}>
          <input type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
