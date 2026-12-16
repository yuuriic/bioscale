"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/action/button";
import { CreditsSection } from "@/components/experience/exploration-panel";
import { Brand } from "@/components/ui/brand/brand";
import { applyGuidedStep, stepSubject } from "@/experience/guided/guided-experience";
import { explorePath, guidedPath, guidedStepIdFromHash } from "./experience-routes";
import {
  useBiologicalGraph,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
  useGuidedExperiences,
} from "./experience-runtime-provider";
import { guidedStepPath, resolveGuidedContinuation } from "./guided-continuation";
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
 *   A passagem entre jornadas abre uma entrada com o fragmento da primeira
 *   etapa do destino e preserva a etapa final na entrada anterior.
 * - "Encerrar jornada" troca para Explore Mode na cena atual, mantendo cena
 *   e pose: o usuário assume a câmera de onde a experiência a deixou.
 */
export function GuidedJourney({
  experienceId,
  routeId = experienceId,
  startStepId,
}: {
  readonly experienceId: string;
  readonly routeId?: string;
  readonly startStepId?: string | undefined;
}) {
  const router = useRouter();
  const runtime = useExperienceRuntime();
  const graph = useBiologicalGraph();
  const assets = useExperienceAssets();
  const scenes = useExperienceScenes();
  const guided = useGuidedExperiences();
  const experience = guided.getExperience(experienceId);
  const preceding = guided.getPrecedingExperience(experienceId);
  const lastPrecedingStep = resolveGuidedContinuation(guided, preceding)?.id === experienceId ? preceding?.steps.at(-1) : undefined;
  const previousJourneyHref = preceding && lastPrecedingStep ? guidedStepPath(preceding.id, lastPrecedingStep.id) : undefined;
  const continuation = resolveGuidedContinuation(guided, experience);
  const firstContinuingStep = continuation?.steps[0];
  const nextPath = continuation ? guidedPath(continuation.id) : undefined;
  const nextStepHref = continuation && firstContinuingStep ? guidedStepPath(continuation.id, firstContinuingStep.id) : undefined;
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const visibleIndex = useRef<number | "intro" | null>(null);
  const [reachedBoundary, setReachedBoundary] = useState(false);
  const advancing = useRef(false);
  const boundaryRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | "intro" | null>(null);
  const introRef = useRef<HTMLElement>(null);
  const sectionsRef = useRef<(HTMLElement | null)[]>([]);
  const outroRef = useRef<HTMLElement>(null);

  // Na entrada pela navegação interna, o Canvas ainda pode estar em outra cena.
  useLayoutEffect(() => {
    runtime.navigation.setMode("guided");
    if (experience === undefined) {
      return;
    }
    const hash = guidedStepIdFromHash(window.location.hash);
    const linked = experience.steps.findIndex((step) => step.id === hash);
    const index = linked >= 0 ? linked : experience.steps.findIndex((step) => step.id === startStepId);
    if (index >= 0) {
      const section = sectionsRef.current[index];
      section?.scrollIntoView({ block: "start", behavior: "instant" });
      section?.querySelector("h2")?.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    const firstVisible = experience.steps[Math.max(0, index)];
    if (firstVisible !== undefined) applyGuidedStep(runtime, firstVisible);
  }, [experience, runtime, startStepId]);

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
          setReachedBoundary(coversMiddle(boundaryRef.current));
          const index = sectionsRef.current.findIndex(coversMiddle);
          if (index >= 0) {
            visibleIndex.current = index;
          } else if (coversMiddle(introRef.current)) {
            visibleIndex.current = "intro";
          } else if (experience && coversMiddle(outroRef.current)) {
            visibleIndex.current = experience.steps.length - 1;
          }
          if (!pausedRef.current) setActiveIndex(visibleIndex.current);
        },
        { rootMargin: `-${middle}px 0px -${Math.max(0, height - middle - 1)}px 0px` },
      );
      for (const section of [introRef.current, ...sectionsRef.current, outroRef.current, boundaryRef.current]) {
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

  // Voltar/Avançar e links de etapa são navegações explícitas. A pausa
  // interrompe a sincronização por rolagem, sem prender a cena no histórico.
  useEffect(() => {
    const followFragment = () => {
      if (!pausedRef.current || window.location.pathname !== guidedPath(routeId)) return;
      const id = guidedStepIdFromHash(window.location.hash);
      const index = experience?.steps.findIndex(step => step.id === id) ?? -1;
      if (window.location.hash && index < 0) return;
      pausedRef.current = false;
      setPaused(false);
      setReachedBoundary(false);
      setActiveIndex(index < 0 ? "intro" : index);
    };
    window.addEventListener("hashchange", followFragment);
    return () => window.removeEventListener("hashchange", followFragment);
  }, [experience, routeId]);

  // Mudança de etapa: um comando discreto para o Engine e o fragmento da URL.
  useEffect(() => {
    const step = activeIndex === null ? undefined : experience?.steps[activeIndex === "intro" ? 0 : activeIndex];
    if (step === undefined || window.location.pathname !== guidedPath(routeId)) {
      return;
    }
    applyGuidedStep(runtime, step);
    if (activeIndex === "intro") {
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } else {
      // Sincroniza o roteador com a etapa observada mesmo se a navegação nativa
      // já aplicou o fragmento. Uma atualização anterior ainda pode estar pendente.
      window.history.replaceState(null, "", `#${encodeURIComponent(step.id)}`);
    }
  }, [runtime, experience, routeId, activeIndex]);

  useEffect(() => {
    if (nextPath !== undefined) router.prefetch(nextPath);
  }, [nextPath, router]);

  useEffect(() => {
    if (!reachedBoundary) {
      advancing.current = false;
      return;
    }
    if (paused || pausedRef.current || advancing.current || nextStepHref === undefined ||
      activeIndex !== (experience?.steps.length ?? 0) - 1 ||
      window.location.pathname !== guidedPath(routeId)) return;
    advancing.current = true;
    router.push(nextStepHref, { scroll: false });
  }, [activeIndex, experience?.steps.length, routeId, nextStepHref, paused, reachedBoundary, router]);

  if (experience === undefined) {
    return null;
  }
  const total = experience.steps.length;
  const entryIndex = Math.max(0, experience.steps.findIndex(({ id }) => id === startStepId));
  const currentStep = typeof activeIndex === "number" ? activeIndex : activeIndex === "intro" ? 0 : entryIndex;
  const activeStep = experience.steps[currentStep];
  const pausedBeforeEnd = paused && currentStep < total - 1;
  const setPlaybackPaused = (value: boolean) => {
    pausedRef.current = value;
    setPaused(value);
    if (!value) setActiveIndex(visibleIndex.current);
  };
  const resumeAtLinkedStep = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    // O destino do link ainda não cruzou o centro da tela. Não sincronizar
    // a etapa antiga ao sair da pausa, pois ela pode estar na fronteira.
    pausedRef.current = false;
    setPaused(false);
    setReachedBoundary(false);
  };

  return (
    <main className={styles.journey}>
      <p className={styles.srOnly} role="status">
        Etapa {currentStep + 1} de {total}. {activeStep?.title} {paused ? "Jornada pausada." : null}
      </p>
      <div className={styles.journeyControls} role="group" aria-label="Controles da jornada">
        <Button onClick={() => setPlaybackPaused(!paused)}>
          {paused ? "Retomar jornada" : "Pausar jornada"}
        </Button>
        {activeStep ? <Link href={explorePath(activeStep.sceneNodeId)}>Encerrar jornada</Link> : null}
      </div>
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
          {preceding && previousJourneyHref ? (
            <p className={styles.meta}>
              Continuação da jornada <Link href={previousJourneyHref} scroll={false}>{preceding.title}</Link>.
            </p>
          ) : null}
          <nav aria-label="Etapas da jornada">
            <ol className={styles.steps}>
              {experience.steps.map((step, index) => (
                <li key={step.id}>
                  <a href={`#${encodeURIComponent(step.id)}`} aria-current={index === currentStep ? "step" : undefined} onClick={resumeAtLinkedStep}>
                    {step.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <p className={styles.hint}>Role para avançar ou escolha uma etapa da lista.</p>
          {nextStepHref !== undefined ? <CreditsSection credits={describeCredits(assets)} /> : null}
        </div>
      </header>

      {experience.steps.map((step, index) => {
        const structure = describeStructure(graph, scenes, stepSubject(step), step.sceneNodeId, false);
        const scene = scenes.getScene(step.sceneNodeId);
        const previous = experience.steps[index - 1];
        const next = experience.steps[index + 1];
        const continues = index === total - 1 && nextStepHref !== undefined;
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
            <div className={styles.stepFrame} data-continuing={continues || undefined}>
              <article className={styles.card}>
                <StepText titleId={`${step.id}-title`}>
                  <p className={styles.eyebrow}>
                    Etapa {index + 1} de {total}
                  </p>
                  <h2 id={`${step.id}-title`} className={styles.stepTitle} tabIndex={-1}>
                    {step.title}
                  </h2>
                  <p className={styles.lead}>{step.lead}</p>
                  {structure?.summary ? (
                    <p>
                      <strong>{structure.name}.</strong> {structure.summary}
                    </p>
                  ) : null}
                  {structure?.scale ? <p className={styles.meta}>{structure.scale}</p> : null}
                  {scene?.assets.length ? <p className={styles.meta}>{describeRepresentation(scene)}</p> : null}
                  {structure ? <p className={styles.meta}>Conteúdo: {structure.reviewStatus}.</p> : null}
                </StepText>
                {previous || (preceding && previousJourneyHref) || next ? <p className={styles.actions}>
                  {previous ? (
                    <a href={`#${encodeURIComponent(previous.id)}`} aria-label={`Etapa anterior, ${previous.title}`} onClick={resumeAtLinkedStep}>Anterior</a>
                  ) : preceding && previousJourneyHref ? (
                    <Link href={previousJourneyHref} scroll={false} aria-label={"Jornada anterior, " + preceding.title}>Jornada anterior</Link>
                  ) : null}
                  {next ? <a href={`#${encodeURIComponent(next.id)}`} aria-label={`Próxima etapa, ${next.title}`} onClick={resumeAtLinkedStep}>Próxima</a> : null}
                </p> : null}
              </article>
            </div>
            {continues ? <div ref={boundaryRef} className={styles.continuationBoundary} aria-hidden="true" /> : null}
          </section>
        );
      })}
      {nextStepHref === undefined ? (
        <footer ref={outroRef} className={styles.outro} aria-labelledby="guided-completion">
          <h2 id="guided-completion" className={styles.stepTitle}>
            {pausedBeforeEnd ? "Jornada pausada" : "Jornada concluída"}
          </h2>
          {pausedBeforeEnd ? <p>Retome a jornada para acompanhar a etapa visível.</p> : experience.closing ? <p>{experience.closing}</p> : null}
          <CreditsSection credits={describeCredits(assets)} />
        </footer>
      ) : null}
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
