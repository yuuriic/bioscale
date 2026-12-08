import Link from "next/link";
import { guidedPath } from "./experience-routes";
import styles from "./site-header.module.css";

/** Cabeçalho das páginas de Explore Mode: marca, título da página e acesso à jornada guiada. */
export function SiteHeader({ title, journey }: { readonly title: string; readonly journey: { readonly id: string; readonly title: string } }) {
  return (
    <header className={styles.header}>
      <p className={styles.brand}>
        <Link href="/">BioScale</Link>
      </p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.journey}>
        <Link href={guidedPath(journey.id)}>Jornada guiada: {journey.title}</Link>
      </p>
    </header>
  );
}
