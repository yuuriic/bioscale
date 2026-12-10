import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Estrutura não encontrada — BioScale" };

/** Endereço sem estrutura explorável ou experiência guiada (§25). */
export default function NotFound() {
  return (
    <main
      style={{
        position: "relative",
        boxSizing: "border-box",
        maxWidth: 520,
        // Acima do painel de exploração, que no celular cobre a base da tela.
        maxHeight: "56svh",
        overflowY: "auto",
        padding: "12px 16px",
        font: "15px/1.45 system-ui, sans-serif",
        // No celular, o modelo passa por trás: só o texto o cobre, e mantém o contraste.
        background: "rgba(255, 255, 255, 0.9)",
      }}
    >
      <h1 style={{ fontSize: 22 }}>Estrutura não encontrada</h1>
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
