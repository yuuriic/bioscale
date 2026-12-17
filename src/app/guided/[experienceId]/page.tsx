import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createApplicationExperience } from "@/app/experience-config";
import { GuidedJourney } from "@/app/guided-journey";
import { guidedRouteAliases, resolveGuidedRoute } from "@/app/experience-routes";

const { guided } = createApplicationExperience();

/** Uma rota por jornada registrada, com endereços históricos como entradas equivalentes. */
export const dynamicParams = false;

export function generateStaticParams(): { experienceId: string }[] {
  return [...guided.experiences.map(({ id }) => id), ...guidedRouteAliases.keys()].map((experienceId) => ({ experienceId }));
}

interface GuidedPageProps {
  readonly params: Promise<{ experienceId: string }>;
}

export async function generateMetadata({ params }: GuidedPageProps): Promise<Metadata> {
  const target = resolveGuidedRoute((await params).experienceId);
  const experience = guided.getExperience(target.experienceId);
  return experience === undefined ? {} : { title: `${experience.title} — BioScale`, description: experience.description };
}

/** Guided Mode: uma experiência guiada percorrida por rolagem. */
export default async function GuidedPage({ params }: GuidedPageProps) {
  const { experienceId: routeId } = await params;
  const target = resolveGuidedRoute(routeId);
  if (guided.getExperience(target.experienceId) === undefined) {
    notFound();
  }
  return <GuidedJourney key={routeId} routeId={routeId} {...target} />;
}
