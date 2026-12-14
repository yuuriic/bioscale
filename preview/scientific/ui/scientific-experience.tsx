"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { BioWave } from "@/components/ui/biowave/bio-wave";
import { Brand } from "@/components/ui/brand/brand";
import { HUMAN_STEPS, isScientificStep, RAT_STEP, SCIENTIFIC_ENTRIES, scientificPath } from "@/scientific/recovery";
import styles from "./scientific.module.css";

const ScientificViewer = dynamic(() => import("./scientific-viewer").then((module) => module.ScientificViewer), {
  loading: () => <p role="status" className={styles.viewerPending}>Preparando a visualização 3D…</p>,
});

export function ScientificExperience({ children }: { readonly children: ReactNode }) {
  const step = useSelectedLayoutSegment();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) headingRef.current?.focus();
    previousStep.current = step;
  }, [step]);
  if (!isScientificStep(step)) return children;

  const entry = SCIENTIFIC_ENTRIES[step];
  const comparison = step === RAT_STEP;
  const index = comparison ? -1 : HUMAN_STEPS.indexOf(step);
  const previous = HUMAN_STEPS[index - 1];
  const next = index >= 0 ? HUMAN_STEPS[index + 1] : undefined;
  return (
    <div className={styles.shell}>
      <BioWave interactive={false} />
      <header className={styles.header}>
        <Brand />
        <span>Revisão científica</span>
      </header>
      <nav className={styles.steps} aria-label="Etapas da revisão">
        <ol>
          {HUMAN_STEPS.map((id) => (
            <li key={id}>
              <Link href={scientificPath(id)} aria-current={id === step ? "step" : undefined}>
                {SCIENTIFIC_ENTRIES[id].title}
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
          <details key={step}>
            <summary>Fontes científicas e créditos</summary>
            {entry.attribution ? <p>{entry.attribution}</p> : null}
            <ul>
              {entry.sources.map(({ label, url }) => <li key={url}><a href={url}>{label}</a></li>)}
            </ul>
          </details>
          <nav className={styles.actions} aria-label="Navegação entre etapas">
            {comparison ? <Link href={scientificPath("motoneuronio")}>Voltar à etapa humana</Link> : null}
            {previous ? <Link href={scientificPath(previous)}>← Etapa anterior</Link> : null}
            {next ? <Link href={scientificPath(next)}>Próxima etapa →</Link> : null}
          </nav>
        </article>
        {entry.specimen !== "blocked" && (
          <ScientificViewer
            key={entry.specimen}
            title={entry.title}
            comparison={comparison}
            dnaOnly={step === "dna"}
          />
        )}
      </main>
    </div>
  );
}
