import type { ReactNode } from "react";
import type { ReviewStatus as ReviewStatusValue } from "@/biology/graph/educational-content";
import { scaleInterval, SCALE_UNIT_EXPONENTS, SCALE_UNITS, type Scale } from "@/biology/graph/scale";
import type { ScientificReference as Reference } from "@/biology/graph/scientific-reference";
import { TextLink } from "@/components/ui/action/link";
import { Badge, StatusIndicator } from "@/components/ui/info/info";
import type { Tone } from "@/components/ui/info/status";
import { rulerPosition } from "./scale-ruler";
import styles from "./science.module.css";

/*
 * Apresentação de informação científica. Estes componentes não classificam nem
 * medem nada: recebem o que o grafo e as cenas declaram e tornam explícito o
 * que costuma ficar implícito (escala, origem, revisão).
 */

export interface StructureLabelProps {
  readonly name: string;
  readonly scientificName?: string;
  /** Tipo e nível declarados: "Órgão · Anatomia". */
  readonly level: string;
}

export function StructureLabel({ name, scientificName, level }: StructureLabelProps) {
  return (
    <p className={styles.structure}>
      <span className={styles.name}>{name}</span>
      {scientificName === undefined ? null : (
        <i className={styles.scientificName} lang="la">
          {scientificName}
        </i>
      )}
      <span className={styles.level}>{level}</span>
    </p>
  );
}

export interface ScaleIndicatorProps {
  /** Níveis do maior ao menor: anatomia, histologia, célula, molécula. */
  readonly levels: readonly string[];
  readonly current: number;
  /** Medida declarada no grafo; sem ela, só o nível aparece. */
  readonly measure?: { readonly scale: Scale; readonly text: string } | undefined;
}

/** Em que nível da vida a estrutura está e, se declarada, quanto mede. */
export function ScaleIndicator({ levels, current, measure }: ScaleIndicatorProps) {
  return (
    <div className={styles.scale}>
      <ol className={styles.levels} aria-label="Nível biológico">
        {levels.map((level, index) => (
          <li key={level} aria-current={index === current ? "true" : undefined}>
            {level}
          </li>
        ))}
      </ol>
      {measure === undefined ? null : <ScaleRuler {...measure} />}
    </div>
  );
}

/** Régua logarítmica: cada intervalo de mesma largura é uma potência de dez. */
function ScaleRuler({ scale, text }: { readonly scale: Scale; readonly text: string }) {
  const { min, max } = scaleInterval(scale, "m");
  // O maior comprimento fica à esquerda, como o todo antes da parte.
  const start = rulerPosition(max);
  return (
    <div>
      <p className={styles.measure}>{text}</p>
      <div className={styles.ruler} aria-hidden="true">
        <span className={styles.interval} style={{ left: `${start}%`, width: `${rulerPosition(min) - start}%` }} />
        {SCALE_UNITS.map((unit) => (
          <span key={unit} className={styles.tick} style={{ left: `${rulerPosition(10 ** SCALE_UNIT_EXPONENTS[unit])}%` }}>
            1 {unit}
          </span>
        ))}
      </div>
    </div>
  );
}

const REVIEW_TONES: Readonly<Record<ReviewStatusValue, Tone>> = {
  draft: "warning",
  pending_review: "warning",
  approved: "success",
};

/** Situação da revisão científica. Só "approved" aparece como concluída. */
export function ReviewStatus({ status, children }: { readonly status: ReviewStatusValue; readonly children: ReactNode }) {
  return <StatusIndicator tone={REVIEW_TONES[status]}>{children}</StatusIndicator>;
}

export interface RepresentationIndicatorProps {
  /** Se as dimensões desenhadas são as reais, como declara a cena. */
  readonly toScale: boolean;
  /** Origem e limites da representação. */
  readonly children: ReactNode;
}

/** O que se vê é medida ou esquema, e de onde vem. */
export function RepresentationIndicator({ toScale, children }: RepresentationIndicatorProps) {
  return (
    <p className={styles.representation}>
      <Badge tone={toScale ? "success" : "warning"}>{toScale ? "Em escala real" : "Fora de escala"}</Badge> {children}
    </p>
  );
}

/** Uma fonte científica, com link quando há endereço. */
export function ScientificReference({ citation, url, doi, accessedOn }: Omit<Reference, "id">) {
  const href = url ?? (doi === undefined ? undefined : `https://doi.org/${doi}`);
  return (
    <p className={styles.reference}>
      {href === undefined ? citation : <TextLink href={href} external>{citation}</TextLink>}
      {accessedOn === undefined ? null : (
        <span className={styles.accessed}>
          {" "}
          Consulta em <time dateTime={accessedOn}>{accessedOn.split("-").reverse().join("/")}</time>.
        </span>
      )}
    </p>
  );
}

export interface AttributionProps {
  readonly title: string;
  readonly creators: string;
  readonly source: { readonly label: string; readonly url: string };
  readonly license?: { readonly label: string; readonly url: string };
  /** Modificações feitas pelo BioScale, exigidas por licenças CC BY. */
  readonly children?: ReactNode;
}

/** Crédito de um modelo ou imagem de terceiros. */
export function Attribution({ title, creators, source, license, children }: AttributionProps) {
  return (
    <p className={styles.reference}>
      <strong>{title}</strong>. {creators.replace(/\.$/, "")}. <TextLink href={source.url} external>{source.label}</TextLink>.
      {license === undefined ? null : (
        <>
          {" "}
          Licença: <TextLink href={license.url} external>{license.label}</TextLink>.
        </>
      )}
      {children === undefined ? null : <> {children}</>}
    </p>
  );
}
