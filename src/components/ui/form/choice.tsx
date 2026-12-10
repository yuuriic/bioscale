import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./form.module.css";

type ChoiceProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type" | "role"> & { readonly children: ReactNode };

export function Checkbox({ children, ...rest }: ChoiceProps) {
  return (
    <label className={styles.choice}>
      <input type="checkbox" {...rest} />
      <span>{children}</span>
    </label>
  );
}

/** Uma opção de um RadioGroup. */
export function Radio({ children, ...rest }: ChoiceProps) {
  return (
    <label className={styles.choice}>
      <input type="radio" {...rest} />
      <span>{children}</span>
    </label>
  );
}

export function RadioGroup({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.label}>{label}</legend>
      {children}
    </fieldset>
  );
}

/** Liga e desliga com efeito imediato; para escolhas que dependem de confirmação, use Checkbox. */
export function Switch({ children, ...rest }: ChoiceProps) {
  return (
    <label className={styles.choice}>
      <input type="checkbox" role="switch" className={styles.switch} {...rest} />
      <span>{children}</span>
    </label>
  );
}
