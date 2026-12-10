import styles from "./icon.module.css";

export interface IconProps {
  /** Um dos caminhos de icons.ts. */
  readonly icon: string;
  readonly size?: "small" | "medium" | "large";
  /**
   * Nome do ícone quando ele aparece sem texto. Ausente, o ícone é
   * decorativo: o texto ou o controle ao lado já diz o que ele significa.
   */
  readonly label?: string;
}

/** Ícone na cor do texto em volta. */
export function Icon({ icon, size = "medium", label }: IconProps) {
  return (
    <svg
      className={styles[size]}
      viewBox="0 0 24 24"
      focusable="false"
      {...(label === undefined ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
    >
      <path d={icon} />
    </svg>
  );
}
