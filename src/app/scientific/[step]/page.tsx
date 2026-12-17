import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { WaveBackdrop } from "@/app/experience-backdrop";
import { Brand } from "@/components/ui/brand/brand";
import { cellularModels } from "@/scientific/cellular";
import { ALL_STEPS, isScientificStep, RAT_STEP, SCIENTIFIC_ENTRIES } from "@/scientific/recovery";
import { ScientificViewer } from "@scientific-ui/scientific-viewer";
import styles from "@scientific-ui/scientific.module.css";
import { explorePath } from "@/app/experience-routes";

const destinations = {
  motoneuronio: "neuron", soma: "neuronal-cell-body", nucleo: "nucleus",
  cromatina: "chromatin", cromossomo: "chromosome", nucleossomo: "nucleosome", dna: "dna",
} as const;

type Props = { params: Promise<{ step: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ALL_STEPS.map((step) => ({ step }));

export async function generateMetadata({ params }: Props) {
  const { step } = await params;
  if (!isScientificStep(step)) notFound();
  return { title: SCIENTIFIC_ENTRIES[step].title + " | BioScale" };
}

export default async function Comparison({ params }: Props) {
  const { step } = await params;
  if (!isScientificStep(step)) notFound();
  if (step !== "hela" && step !== RAT_STEP) redirect(explorePath(destinations[step]));
  const entry = SCIENTIFIC_ENTRIES[step];
  return (
    <div className={styles.shell}>
      <WaveBackdrop layout="explore" focus="none" interactive={false} />
      <header className={styles.header}>
        <Brand />
        <Link href="/">Voltar ao corpo humano</Link>
      </header>
      <main className={styles.content}>
        <article className={styles.info}>
          <p className={styles.eyebrow}>{entry.scale}</p>
          <h1>{entry.title}</h1>
          <p className={styles.status}>{entry.status}</p>
          <p>{entry.description}</p>
          <h2>Contexto do modelo</h2>
          <p>{entry.limit}</p>
          {step === "hela" && <p>O núcleo começa oculto para revelar o nucléolo. Os cortes abaixo seguem as mesmas coordenadas das superfícies.</p>}
          <nav className={styles.actions} aria-label="Voltar à exploração">
            {step === "hela" ? <>
              <Link href="/explore/neuronal-cell-body">Corpo celular</Link>
              <Link href="/explore/nucleus">Núcleo esquemático</Link>
            </> : <Link href="/explore/neuron">Motoneurônio humano</Link>}
          </nav>
          <details>
            <summary>Fontes científicas e créditos</summary>
            <p>{entry.attribution}</p>
            <ul>{entry.sources.map(({ label, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
          </details>
        </article>
        <ScientificViewer key={step} title={entry.title} step={step} models={cellularModels()} />
      </main>
    </div>
  );
}
