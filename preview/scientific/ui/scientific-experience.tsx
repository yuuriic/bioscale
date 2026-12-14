"use client";

import type { CellularModels } from "@/scientific/cellular";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { BioWave } from "@/components/ui/biowave/bio-wave";
import { Brand } from "@/components/ui/brand/brand";
import { REVIEW_STEPS, isScientificStep, RAT_STEP, SCIENTIFIC_ENTRIES, scientificPath } from "@/scientific/recovery";
import styles from "./scientific.module.css";

const ScientificViewer = dynamic(() => import("./scientific-viewer").then((module) => module.ScientificViewer), {
  loading: () => <p role="status" className={styles.viewerPending}>Preparando a visualização 3D…</p>,
});

const REVIEW_LABELS = { motoneuronio: "Motoneurônio", soma: "Soma", nucleo: "Núcleo", cromatina: "Cromatina", nucleossomo: "Nucleossomo", dna: "DNA" };
const COMPARISON_RETURN = { "comparativo-rato": "motoneuronio", cromossomo: "cromatina", hela: "soma" } as const;

export function ScientificExperience({ children, models }: { readonly children: ReactNode; readonly models: CellularModels }) {
  const step = useSelectedLayoutSegment();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus();
    previousStep.current = step;
  }, [step]);
  if (!isScientificStep(step)) return children;

  const entry = SCIENTIFIC_ENTRIES[step];
  const back = step === RAT_STEP || step === "cromossomo" || step === "hela" ? COMPARISON_RETURN[step] : undefined;
  const index = REVIEW_STEPS.findIndex(id => id === step);
  const previous = REVIEW_STEPS[index - 1];
  const next = index >= 0 ? REVIEW_STEPS[index + 1] : undefined;
  return (
    <div className={styles.shell}>
      <BioWave interactive={false} />
      <header className={styles.header}>
        <Brand />
        <span>Revisão científica</span>
      </header>
      <nav className={styles.steps} aria-label="Etapas da revisão">
        <ol>
          {REVIEW_STEPS.map((id) => (
            <li key={id}>
              <Link href={scientificPath(id)} aria-current={id === step ? "step" : undefined}>
                {REVIEW_LABELS[id]}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <main className={styles.content}>
        <article className={styles.info} aria-labelledby="scientific-title">
          <p className={styles.eyebrow}>{entry.scale}</p>
          <h1 ref={headingRef} id="scientific-title" tabIndex={-1}>{entry.title}</h1>
          <p className={styles.status}>{entry.status}</p>
          <p>{entry.description}</p>
          <h2>Contexto do modelo</h2>
          <p>{entry.limit}</p>
          {step === "motoneuronio" ? (
            <Link prefetch={false} href={scientificPath(RAT_STEP)}>Abrir comparação com rato</Link>
          ) : null}
          {(step === "soma" || step === "nucleo") && (
            <Link prefetch={false} href={scientificPath("hela")}>Comparar com uma célula HeLa</Link>
          )}
          {step === "cromatina" && (
            <Link prefetch={false} href={scientificPath("cromossomo")}>Comparar com o cromossomo em divisão</Link>
          )}
          {step === "hela" && <p>O núcleo começa oculto para revelar o nucléolo. Os cortes abaixo usam as mesmas coordenadas das superfícies.</p>}
          <details key={step}>
            <summary>Fontes científicas e créditos</summary>
            {entry.attribution ? <p>{entry.attribution}</p> : null}
            <ul>
              {entry.sources.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}
            </ul>
          </details>
          <nav className={styles.actions} aria-label="Navegação entre etapas">
            {back && <Link href={scientificPath(back)}>← {REVIEW_LABELS[back]}</Link>}
            {step === "hela" && <Link href={scientificPath("nucleo")}>Núcleo esquemático</Link>}
            {previous ? <Link href={scientificPath(previous)}>← Etapa anterior</Link> : null}
            {next ? <Link href={scientificPath(next)}>Próxima etapa →</Link> : null}
          </nav>
        </article>
        {entry.specimen !== "blocked" && (
          <ScientificViewer
            key={entry.specimen}
            title={entry.title}
            step={step}
            models={models}
          />
        )}
      </main>
    </div>
  );
}
