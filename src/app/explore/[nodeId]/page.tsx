import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createApplicationExperience } from "@/app/experience-config";
import { ExploreRoute } from "@/app/explore-route";
import { SiteHeader, type HeaderJourneys } from "@/app/site-header";

// Composição usada só para gerar as páginas: as mesmas cenas, grafo e jornadas da aplicação.
const { graph, scenes, guided } = createApplicationExperience();

/**
 * Jornadas do cabeçalho: as que passam pela cena da página; sem nenhuma, as
 * jornadas disponíveis, identificadas como tal (nunca uma jornada que não
 * contém a cena apresentada como se a contivesse).
 */
function journeysFor(nodeId: string): HeaderJourneys {
  const withScene = guided.getExperiencesWithScene(nodeId);
  const journeys = withScene.length > 0 ? withScene : guided.experiences;
  return {
    scope: withScene.length > 0 ? "scene" : "available",
    journeys: journeys.map(({ id, title }) => ({ id, title })),
  };
}

/** Só existem páginas para nós com cena; qualquer outro caminho é 404 (§25). */
export const dynamicParams = false;

export function generateStaticParams(): { nodeId: string }[] {
  return scenes.scenes.map(({ nodeId }) => ({ nodeId }));
}

interface ExplorePageProps {
  readonly params: Promise<{ nodeId: string }>;
}

export async function generateMetadata({ params }: ExplorePageProps): Promise<Metadata> {
  const node = graph.getNode((await params).nodeId);
  return node === undefined
    ? {}
    : { title: `${node.name} — BioScale`, description: node.educationalContent?.summary ?? undefined };
}

/** Explore Mode num nó com cena: a URL compartilhável da estrutura. */
export default async function ExplorePage({ params }: ExplorePageProps) {
  const { nodeId } = await params;
  const node = graph.getNode(nodeId);
  if (node === undefined || scenes.getScene(nodeId) === undefined) {
    notFound();
  }
  return (
    <main>
      <SiteHeader title={node.name} journeys={journeysFor(nodeId)} />
      <ExploreRoute nodeId={nodeId} />
    </main>
  );
}
