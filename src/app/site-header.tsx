import Link from "next/link";
import { Brand } from "@/components/ui/brand/brand";
import { guidedPath } from "./experience-routes";
import styles from "./site-header.module.css";

export interface HeaderJourney {
  readonly id: string;
  readonly title: string;
}

/**
 * Jornadas oferecidas no cabeçalho. `scene`: as que passam pela cena da página;
 * `available`: nenhuma passa por ela, então o cabeçalho lista as jornadas
 * disponíveis, sem sugerir que contenham a cena.
 */
export interface HeaderJourneys {
  readonly scope: "scene" | "available";
  readonly journeys: readonly HeaderJourney[];
}

/** Cabeçalho das páginas de Explore Mode: marca, título da página e acesso às jornadas guiadas. */
export function SiteHeader({ title, journeys }: { readonly title: string; readonly journeys: HeaderJourneys }) {
  const links = journeys.journeys.map((journey) => (
    <li key={journey.id}>
      <Link href={guidedPath(journey.id)}>{journey.title}</Link>
    </li>
  ));
  return (
    <header className={styles.header}>
      <p className={styles.brand}>
        <Link href="/">
          <Brand />
        </Link>
      </p>
      <h1 className={styles.title}>{title}</h1>
      {journeys.journeys.length === 1 && journeys.scope === "scene" ? (
        <p className={styles.journey}>
          <Link href={guidedPath(journeys.journeys[0]!.id)}>Jornada guiada: {journeys.journeys[0]!.title}</Link>
        </p>
      ) : journeys.journeys.length > 0 ? (
        <details className={styles.journeys}>
          <summary>{`${journeys.scope === "scene" ? "Jornadas guiadas que passam por esta cena" : "Jornadas guiadas disponíveis"} (${journeys.journeys.length})`}</summary>
          <ul>{links}</ul>
        </details>
      ) : null}
    </header>
  );
}
