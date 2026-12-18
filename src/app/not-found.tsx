import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Estrutura não encontrada — BioScale" };

/** Endereço sem estrutura explorável ou experiência guiada (§25). */
export default function NotFound() {
  return (
    <main className={styles.main} data-page="not-found">
      <h1 className={styles.title}>Estrutura não encontrada</h1>
      <p>
        Este endereço não corresponde a uma estrutura com representação visual nem a uma experiência guiada do
        BioScale.
      </p>
      <p>
        <Link href="/">Voltar ao corpo humano</Link>
      </p>
    </main>
  );
}
