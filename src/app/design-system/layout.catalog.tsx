import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/ui/brand/brand";
import { ThemeScope } from "@/components/ui/theme/theme-scope";
import styles from "./catalog.module.css";
import { ThemeSwitch } from "./theme-switch";

export const metadata: Metadata = { title: "Design System · BioScale", robots: { index: false } };

/** Catálogo do Design System: só em desenvolvimento (next.config.ts) e fora da navegação do produto. */
export default function CatalogLayout({ children }: { readonly children: ReactNode }) {
  return (
    <ThemeScope className={styles.catalog}>
      <header className={styles.bar}>
        <Link href="/design-system" className={styles.brandLink}>
          <Brand />
        </Link>
        <nav aria-label="Catálogo" className={styles.barLinks}>
          <Link href="/design-system">Componentes</Link>
          <Link href="/design-system/biowave">BioWave</Link>
          <Link href="/design-system/environment">Ambiente 3D</Link>
          <Link href="/design-system/materials">Materiais</Link>
          <Link href="/design-system/human-surface">Superfície humana</Link>
          <Link href="/design-system/highlight">Destaque</Link>
          <Link href="/design-system/camera">Câmera</Link>
        </nav>
        <ThemeSwitch />
      </header>
      {children}
    </ThemeScope>
  );
}
