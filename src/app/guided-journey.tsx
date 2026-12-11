"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CreditsSection } from "@/components/experience/exploration-panel";
import { Brand } from "@/components/ui/brand/brand";
import { applyGuidedStep, stepSubject } from "@/experience/guided/guided-experience";
import { BackgroundSwitch } from "./background-preference";
import { explorePath, guidedPath, guidedStepIdFromHash } from "./experience-routes";
import {
  useBiologicalGraph,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
  useGuidedExperiences,
} from "./experience-runtime-provider";
import { describeCredits, describeRepresentation, describeStructure } from "./exploration-view-model";
import styles from "./guided-journey.module.css";

/**
 * Experiência guiada percorrida por rolagem (ARCHITECTURE.md §12, ADR 0006).
 *
 * - Rolagem nativa, sem bloquear nem substituir o scroll do navegador: cada
 *   etapa é uma seção da página, e a etapa ativa é a que cruza o meio da tela
 *   (IntersectionObserver). Teclado, toque e leitores de tela usam a página
 *   normalmente; os links "Anterior"/"Próxima" levam às seções.
 * - A etapa ativa é progresso narrativo da página, não estado do Engine. Só a
 *   mudança de etapa — discreta — passa ao Engine, por `applyGuidedStep`
 *   (cena, enquadramento, layers e destaque); nada é escrito por frame de
 *   rolagem. A transição visual entre cenas é do rendering.
 * - O fragmento da URL (`#etapa`) acompanha a etapa ativa sem criar entradas
 *   no histórico; abrir a página com um fragmento começa naquela etapa.
 * - "Explorar esta cena" troca para Explore Mode na cena atual, mantendo cena
 *   e pose: o usuário assume a câmera de onde a experiência a deixou.
 */
export function GuidedJourney({ experienceId }: { readonly experienceId: string }) {
  const runtime = useExperienceRuntime();
  const graph = useBiologicalGraph();
  const assets = useExperienceAssets();
  const scenes = useExperienceScenes();
  const guided = useGuidedExperiences();
  const experience = guided.getExperience(experienceId);
  const preceding = guided.getPrecedingExperience(experienceId);
  const continuation = experience?.continuation === undefined ? undefined : guided.getExperience(experience.continuation);
  const [activeIndex, setActiveIndex] = useState<number | "intro" | null>(null);
  const introRef = useRef<HTMLElement>(null);
  const sectionsRef = useRef<(HTMLElement | null)[]>([]);
  const outroRef = useRef<HTMLElement>(null);

  // Na entrada pela navegação interna, o Canvas ainda pode estar em outra cena.
  useEffect(() => {
    runtime.navigation.setMode("guided");
    if (experience === undefined) {
      return;
    }
    const id = guidedStepIdFromHash(window.location.hash);
    const index = experience.steps.findIndex((step) => step.id === id);
    if (index >= 0) {
      sectionsRef.current[index]?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    const firstVisible = experience.steps[Math.max(0, index)];
    if (firstVisible !== undefined) applyGuidedStep(runtime, firstVisible);
  }, [experience, runtime]);

  // rootMargin em porcentagem se refere à largura, inclusive nos lados
  // verticais. Use uma faixa de 1 px no meio da altura do viewport.
  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      const height = document.documentElement.clientHeight;
      const middle = Math.floor(height / 2);
      observer = new IntersectionObserver(
        () => {
          const coversMiddle = (section: HTMLElement | null) => {
            if (!section) return false;
            const { top, bottom } = section.getBoundingClientRect();
            return top <= middle && bottom > middle;
          };
          const index = sectionsRef.current.findIndex(coversMiddle);
          if (index >= 0) {
            setActiveIndex(index);
          } else if (coversMiddle(introRef.current)) {
            setActiveIndex("intro");
          } else if (experience && coversMiddle(outroRef.current)) {
            setActiveIndex(experience.steps.length - 1);
          }
        },
        { rootMargin: `-${middle}px 0px -${Math.max(0, height - middle - 1)}px 0px` },
      );
      for (const section of [introRef.current, ...sectionsRef.current, outroRef.current]) {
        if (section) observer.observe(section);
      }
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      window.removeEventListener("resize", observe);
      observer?.disconnect();
    };
  }, [experience]);

  // Mudança de etapa: um comando discreto para o Engine e o fragmento da URL.
  useEffect(() => {
    const step = activeIndex === null ? undefined : experience?.steps[activeIndex === "intro" ? 0 : activeIndex];
    if (step === undefined) {
      return;
    }
    applyGuidedStep(runtime, step);
    if (activeIndex === "intro") {
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } else if (window.location.hash !== `#${step.id}`) {
      window.history.replaceState(null, "", `#${step.id}`);
    }
  }, [runtime, experience, activeIndex]);

  if (experience === undefined) {
    return null;
  }
  const total = experience.steps.length;
  const currentStep = typeof activeIndex === "number" ? activeIndex : 0;

  return (
    <main className={styles.journey}>
      <p className={styles.srOnly} role="status">
        Etapa {currentStep + 1} de {total}. {experience.steps[currentStep]?.title}
      </p>
      <header ref={introRef} className={styles.intro}>
        <div className={styles.introText}>
          <p className={styles.brand}>
            <Link href="/">
              <Brand />
            </Link>{" "}
            · Jornada guiada
          </p>
          <h1 className={styles.title}>{experience.title}</h1>
          <p>{experience.description}</p>
          {preceding ? (
            <p className={styles.meta}>
              Continuação da jornada <Link href={guidedPath(preceding.id)}>{preceding.title}</Link>.
            </p>
          ) : null}
          <nav aria-label="Etapas da jornada">
            <ol className={styles.steps}>
              {experience.steps.map((step, index) => (
                <li key={step.id}>
                  <a href={`#${step.id}`} aria-current={index === currentStep ? "step" : undefined}>
                    {step.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <p className={styles.hint}>Role para avançar ou escolha uma etapa da lista.</p>
          <BackgroundSwitch />
        </div>
      </header>

      {experience.steps.map((step, index) => {
        const structure = describeStructure(graph, scenes, stepSubject(step), step.sceneNodeId, false);
        const previous = experience.steps[index - 1];
        const next = experience.steps[index + 1];
        return (
          <section
            key={step.id}
            id={step.id}
            ref={(element) => {
              sectionsRef.current[index] = element;
            }}
            className={styles.step}
            aria-labelledby={`${step.id}-title`}
          >
            <article className={styles.card}>
              <StepText titleId={`${step.id}-title`}>
                <p className={styles.eyebrow}>
                  Etapa {index + 1} de {total}
                </p>
                <h2 id={`${step.id}-title`} className={styles.stepTitle}>
                  {step.title}
                </h2>
                <p className={styles.lead}>{step.lead}</p>
                {structure?.summary ? (
                  <p>
                    <strong>{structure.name}.</strong> {structure.summary}
                  </p>
                ) : null}
                {structure?.scale ? <p className={styles.meta}>{structure.scale}</p> : null}
                <p className={styles.meta}>{describeRepresentation(scenes.getScene(step.sceneNodeId))}</p>
                {structure ? <p className={styles.meta}>Conteúdo: {structure.reviewStatus}.</p> : null}
              </StepText>
              <p className={styles.actions}>
                {previous ? <a href={`#${previous.id}`} aria-label={`Etapa anterior, ${previous.title}`}>Anterior</a> : null}
                {next ? <a href={`#${next.id}`} aria-label={`Próxima etapa, ${next.title}`}>Próxima</a> : null}
                <Link href={explorePath(step.sceneNodeId)} className={styles.explore}>
                  Explorar esta cena
                </Link>
              </p>
            </article>
          </section>
        );
      })}
      <footer ref={outroRef} className={styles.outro}>
        {continuation ? (
          <p>
            Continue na próxima jornada:{" "}
            <Link href={guidedPath(continuation.id)} className={styles.explore}>
              {continuation.title}
            </Link>
          </p>
        ) : null}
        {experience.closing ? <p>{experience.closing}</p> : null}
        <CreditsSection credits={describeCredits(assets)} />
      </footer>
    </main>
  );
}

/**
 * Texto de uma etapa. No celular ele rola dentro do cartão, e só então recebe
 * foco, para poder ser rolado pelo teclado.
 */
function StepText({ titleId, children }: { readonly titleId: string; readonly children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (element === null) {
      return;
    }
    const observer = new ResizeObserver(() => setScrolls(element.scrollHeight > element.clientHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={styles.cardContent}
      {...(scrolls ? { tabIndex: 0, role: "group", "aria-labelledby": titleId } : {})}
    >
      {children}
    </div>
  );
}
