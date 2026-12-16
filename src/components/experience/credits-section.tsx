import type { CreditView } from "./exploration-views";
import styles from "./credits-section.module.css";

/**
 * Créditos dos modelos 3D, recolhidos. A licença CC BY 4.0 dos modelos de
 * terceiros exige atribuição: até o ícone de informação que vai reunir fontes,
 * créditos e licenças (Bloco 09.2), eles ficam na aba Cenas e no painel da
 * jornada, nunca na ficha da estrutura.
 */
export function CreditsSection({ credits }: { readonly credits: readonly CreditView[] }) {
  return (
    <details className={styles.details}>
      <summary>Créditos dos modelos 3D</summary>
      <ul className={styles.list}>
        {credits.map((credit) => (
          <li key={credit.title} className={styles.credit}>
            <strong>{credit.title}</strong>
            <br />
            {credit.creators}. {credit.publisher}.{" "}
            <a href={credit.source.url} target="_blank" rel="noreferrer">
              {credit.source.label}
            </a>
            .{" "}
            {credit.license ? (
              <>
                Licença:{" "}
                <a href={credit.license.url} target="_blank" rel="noreferrer license">
                  {credit.license.label}
                </a>
                .
              </>
            ) : (
              "Obra original do BioScale; licença ainda não definida pelo proprietário."
            )}
            <br />
            {credit.origin === "bioscale"
              ? `Gerado pelo BioScale. ${credit.modifications.join(" ")}`.trim()
              : credit.modifications.length > 0
                ? `Modificações do BioScale: ${credit.modifications.join(" ")}`
                : "Arquivo original, sem modificações do BioScale."}
            {credit.notices.map((notice) => (
              <span key={notice}>
                <br />
                {notice}
              </span>
            ))}
          </li>
        ))}
      </ul>
    </details>
  );
}
