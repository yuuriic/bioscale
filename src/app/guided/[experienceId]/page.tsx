import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createApplicationExperience } from "@/app/experience-config";
import { guidedRouteAliases, resolveGuidedRoute } from "@/app/experience-routes";
import { GuidedJourney } from "@/app/guided-journey";

const { guided } = createApplicationExperience();

/** Só existem páginas para experiências registradas, e para os endereços antigos delas; qualquer outro caminho é 404. */
export const dynamicParams = false;

export function generateStaticParams(): { experienceId: string }[] {
  return [...guided.experiences.map(({ id }) => id), ...guidedRouteAliases.keys()].map((experienceId) => ({ experienceId }));
}

interface GuidedPageProps {
  readonly params: Promise<{ experienceId: string }>;
}

export async function generateMetadata({ params }: GuidedPageProps): Promise<Metadata> {
  const experience = guided.getExperience(resolveGuidedRoute((await params).experienceId).experienceId);
  return experience === undefined ? {} : { title: `${experience.title} — BioScale`, description: experience.description };
}

/** Guided Mode: uma experiência guiada percorrida por rolagem. */
export default async function GuidedPage({ params }: GuidedPageProps) {
  const { experienceId, startStepId } = resolveGuidedRoute((await params).experienceId);
  if (guided.getExperience(experienceId) === undefined) {
    notFound();
  }
  return <GuidedJourney experienceId={experienceId} startStepId={startStepId} />;
}
