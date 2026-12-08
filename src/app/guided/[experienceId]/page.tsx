import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createApplicationExperience } from "@/app/experience-config";
import { GuidedJourney } from "@/app/guided-journey";

const { guided } = createApplicationExperience();

/** Só existem páginas para experiências registradas; qualquer outro caminho é 404. */
export const dynamicParams = false;

export function generateStaticParams(): { experienceId: string }[] {
  return guided.experiences.map(({ id }) => ({ experienceId: id }));
}

interface GuidedPageProps {
  readonly params: Promise<{ experienceId: string }>;
}

export async function generateMetadata({ params }: GuidedPageProps): Promise<Metadata> {
  const experience = guided.getExperience((await params).experienceId);
  return experience === undefined ? {} : { title: `${experience.title} — BioScale`, description: experience.description };
}

/** Guided Mode: uma experiência guiada percorrida por rolagem. */
export default async function GuidedPage({ params }: GuidedPageProps) {
  const { experienceId } = await params;
  if (guided.getExperience(experienceId) === undefined) {
    notFound();
  }
  return <GuidedJourney experienceId={experienceId} />;
}
