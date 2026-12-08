import Link from "next/link";

/** Endereço sem estrutura explorável ou experiência guiada (§25). */
export default function NotFound() {
  return (
    <main style={{ position: "relative", padding: "12px 16px", font: "15px/1.45 system-ui, sans-serif", maxWidth: 520 }}>
      <h1 style={{ fontSize: 22 }}>Estrutura não encontrada</h1>
      <p>
        Este endereço não corresponde a uma estrutura com representação visual nem a uma experiência guiada do
        BioScale. Algumas estruturas, como o encéfalo, existem no conteúdo científico, mas ainda não têm cena.
      </p>
      <p>
        <Link href="/">Voltar ao corpo humano</Link>
      </p>
    </main>
  );
}
