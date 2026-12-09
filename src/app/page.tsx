import { applicationStartFor, createApplicationExperience, INITIAL_NODE_ID } from "./experience-config";
import { ExploreRoute } from "./explore-route";
import { SiteHeader } from "./site-header";

const { guided } = createApplicationExperience(applicationStartFor({ mode: "explore", nodeId: INITIAL_NODE_ID }));
/** Jornadas que começam pelo corpo humano, a cena desta página. */
const journeys = guided.getExperiencesWithScene(INITIAL_NODE_ID).map(({ id, title }) => ({ id, title }));

/** Início: Explore Mode no corpo humano, com acesso às jornadas guiadas que passam por ele. */
export default function HomePage() {
  return (
    <main>
      <SiteHeader title="Explore a vida em todas as escalas." journeys={{ scope: "scene", journeys }} />
      <ExploreRoute nodeId={INITIAL_NODE_ID} />
    </main>
  );
}
