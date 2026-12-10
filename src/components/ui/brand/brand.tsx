import { classNames } from "@/components/ui/class-names";
import styles from "./brand.module.css";
import { SMALL_SYMBOL_PATH, SYMBOL_PATH } from "./symbol";

export interface BrandSymbolProps {
  /** Lado do símbolo em px; até 24, usa o desenho simplificado. */
  readonly size: number;
  /** `brand`: Bio Teal do tema; `mono`: cor do texto em volta. */
  readonly tone?: "brand" | "mono";
}

/** Símbolo, decorativo: o nome do produto está sempre em texto ao lado. */
export function BrandSymbol({ size, tone = "brand" }: BrandSymbolProps) {
  return (
    <svg
      className={styles[tone]}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <path d={size <= 24 ? SMALL_SYMBOL_PATH : SYMBOL_PATH} fill="currentColor" />
    </svg>
  );
}

/** Composição horizontal: símbolo e nome, com o nome em texto de verdade. */
export function Brand({ size = "small", tone = "brand" }: { readonly size?: "small" | "large" | "display"; readonly tone?: "brand" | "mono" }) {
  return (
    <span className={classNames(styles.lockup, styles[size])}>
      <BrandSymbol size={size === "small" ? 22 : size === "large" ? 36 : 64} tone={tone} />
      BioScale
    </span>
  );
}
