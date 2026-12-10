"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./info.module.css";

export interface TooltipProps {
  readonly text: string;
  /** Recebe o atributo que liga o controle à dica e devolve o controle. */
  readonly children: (description: { readonly "aria-describedby": string }) => ReactNode;
}

/**
 * Dica curta ao apontar ou focar um controle. Complementa o nome do controle,
 * nunca o substitui. Segue WCAG 1.4.13: fica enquanto o cursor está sobre ela
 * e some com Esc, sem mover o foco.
 */
export function Tooltip({ text, children }: TooltipProps) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return (
    <span
      className={styles.tooltipAnchor}
      data-dismissed={dismissed || undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setDismissed(true);
        }
      }}
      onPointerEnter={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
    >
      {children({ "aria-describedby": id })}
      <span id={id} role="tooltip" className={styles.tooltip}>
        {text}
      </span>
    </span>
  );
}
