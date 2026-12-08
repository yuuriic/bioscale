import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createApplicationExperience } from "@/app/experience-config";
import { ExploreRoute } from "@/app/explore-route";
import { SiteHeader } from "@/app/site-header";

// Composição usada só para gerar as páginas: as mesmas cenas, grafo e jornadas da aplicação.
const { graph, scenes, guided } = createApplicationExperience();

/** Jornada oferecida no cabeçalho: a primeira que passa pela cena da página. */
function journeyFor(nodeId: string) {
  return (
    guided.experiences.find(({ steps }) => steps.some(({ sceneNodeId }) => sceneNodeId === nodeId)) ??
    guided.experiences[0]!
  );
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
  const journey = journeyFor(nodeId);
  return (
    <main>
      <SiteHeader title={node.name} journey={{ id: journey.id, title: journey.title }} />
      <ExploreRoute nodeId={nodeId} />
    </main>
  );
}
