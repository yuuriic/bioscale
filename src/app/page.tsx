import { applicationStartFor, createApplicationExperience, INITIAL_NODE_ID } from "./experience-config";
import { ExploreRoute } from "./explore-route";
import { SiteHeader } from "./site-header";

const { guided } = createApplicationExperience(applicationStartFor({ mode: "explore", nodeId: INITIAL_NODE_ID }));
const [journey] = guided.experiences;

/** Início: Explore Mode no corpo humano, com acesso à jornada guiada. */
export default function HomePage() {
  return (
    <main>
      <SiteHeader title="Explore a vida em todas as escalas." journey={{ id: journey!.id, title: journey!.title }} />
      <ExploreRoute nodeId={INITIAL_NODE_ID} />
    </main>
  );
}
