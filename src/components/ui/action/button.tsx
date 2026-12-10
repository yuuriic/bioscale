import type { ButtonHTMLAttributes } from "react";
import { classNames } from "@/components/ui/class-names";
import { Icon } from "@/components/ui/icon/icon";
import styles from "./button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonBase extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "type"> {
  readonly variant?: ButtonVariant;
  /** Trabalho em curso: o botão mantém o foco e o nome, e não repete a ação. */
  readonly loading?: boolean;
  readonly type?: "button" | "submit";
}

export interface ButtonProps extends ButtonBase {
  readonly size?: "medium" | "large";
  /** Caminho de icons.ts, antes do texto. */
  readonly icon?: string;
}

/**
 * Botão de ação. Uma tela tem no máximo uma ação `primary` por grupo;
 * `secondary` é o padrão; `ghost`, para ações de apoio; `danger`, para o que
 * não pode ser desfeito.
 */
export function Button({ variant = "secondary", size = "medium", icon, loading = false, type = "button", children, onClick, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(styles.button, styles[variant], styles[size])}
      {...busy(loading)}
      {...rest}
      onClick={loading ? undefined : onClick}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : icon === undefined ? null : <Icon icon={icon} size="small" />}
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonBase {
  readonly icon: string;
  /** Nome acessível; aparece também como dica do navegador. */
  readonly label: string;
}

/** Botão só com ícone, para ações conhecidas em espaço curto. */
export function IconButton({ variant = "ghost", icon, label, loading = false, type = "button", onClick, ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={classNames(styles.button, styles[variant], styles.square)}
      aria-label={label}
      title={label}
      {...busy(loading)}
      {...rest}
      onClick={loading ? undefined : onClick}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : <Icon icon={icon} />}
    </button>
  );
}

// `disabled` tiraria o foco no meio da ação; `aria-disabled` só a anuncia como indisponível.
const busy = (loading: boolean) => (loading ? ({ "aria-busy": true, "aria-disabled": true } as const) : {});
