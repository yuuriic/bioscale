import Link from "next/link";
import { Brand } from "@/components/ui/brand/brand";
import { guidedPath } from "./experience-routes";
import styles from "./site-header.module.css";

export interface HeaderJourney {
  readonly id: string;
  readonly title: string;
}

/** Cabeçalho das páginas de Explore Mode: marca, título da página e acesso à jornada guiada. */
export function SiteHeader({ title, journey }: { readonly title: string; readonly journey?: HeaderJourney | undefined }) {
  return (
    <header className={styles.header}>
      <p className={styles.brand}>
        <Link href="/">
          <Brand />
        </Link>
      </p>
      <h1 className={styles.title}>{title}</h1>
      {journey ? (
        <p className={styles.journey}>
          <Link href={guidedPath(journey.id)}>Jornada: {journey.title}</Link>
        </p>
      ) : null}
    </header>
  );
}
