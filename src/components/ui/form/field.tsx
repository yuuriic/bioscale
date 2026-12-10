import { useId, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon/icon";
import { errorIcon } from "@/components/ui/icon/icons";
import styles from "./form.module.css";

/** Atributos que ligam um controle ao rótulo, à ajuda e ao erro do seu campo. */
export interface ControlProps {
  readonly id: string;
  readonly required?: true;
  readonly "aria-describedby"?: string;
  readonly "aria-invalid"?: true;
}

export interface FieldProps {
  readonly label: string;
  readonly hint?: string;
  /** Mensagem de validação: diz o que está errado e como corrigir. */
  readonly error?: string | undefined;
  readonly required?: boolean;
  /** Recebe os atributos do campo e devolve o controle. */
  readonly children: (control: ControlProps) => ReactNode;
}

/** Rótulo visível, ajuda e mensagem de validação em volta de um controle nativo. */
export function Field({ label, hint, error, required = false, children }: FieldProps) {
  const id = useId();
  const described = [hint === undefined ? undefined : `${id}-hint`, error === undefined ? undefined : `${id}-error`].filter(
    (name) => name !== undefined,
  );
  return (
    <div className={styles.field}>
      <Label htmlFor={id}>
        {label}
        {required ? <span className={styles.required}> (obrigatório)</span> : null}
      </Label>
      {hint === undefined ? null : (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {children({
        id,
        ...(required ? { required: true } : {}),
        ...(described.length > 0 ? { "aria-describedby": described.join(" ") } : {}),
        ...(error === undefined ? {} : { "aria-invalid": true }),
      })}
      {error === undefined ? null : (
        <p id={`${id}-error`} className={styles.error}>
          <Icon icon={errorIcon} size="small" label="Erro:" /> {error}
        </p>
      )}
    </div>
  );
}

export function Label({ htmlFor, children }: { readonly htmlFor: string; readonly children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={styles.label}>
      {children}
    </label>
  );
}
