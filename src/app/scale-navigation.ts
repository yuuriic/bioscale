import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import { ORGANIZATION_LEVELS, organizationLevelOf } from "@/biology/graph/organization-level";
import { ANATOMY_NODE_ID } from "@/content/nodes/anatomy/anatomy";
import type { ScaleView } from "@/components/experience/exploration-views";
import type { NavigationState } from "@/experience/navigation/navigation-state";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import type { SceneTransition } from "@/experience/transitions/scene-transition";

/** As escalas do BioScale, do todo à parte. */
export const SCALES = ["Organismo", "Sistema", "Órgão", "Tecido", "Célula", "Organela", "Molécula"] as const;

/**
 * A escala de um nó é o seu nível de organização no grafo (organization-level.ts),
 * na mesma ordem de SCALES. O atlas integrado mostra o corpo inteiro, embora no
 * grafo seja um conjunto de estruturas.
 */
export function scaleOfNode(graph: BiologicalGraph, nodeId: string): number | undefined {
  if (nodeId === ANATOMY_NODE_ID) return 0;
  const node = graph.getNode(nodeId);
  const level = node === undefined ? undefined : organizationLevelOf(node);
  return level === undefined ? undefined : ORGANIZATION_LEVELS.indexOf(level);
}

export interface ScaleSources {
  readonly graph: BiologicalGraph;
  readonly scenes: SceneRegistry;
  readonly transitions: readonly SceneTransition[];
  /** Nome do destino, visto da cena atual. */
  readonly nameOf: (nodeId: string) => string;
}

/**
 * As escalas vistas a partir do que se explora (Bloco 09.2): a estrutura
 * selecionada ou, sem seleção, a cena atual. Só o que o BioScale declara: as
 * cenas do percurso da sessão, as transições entre cenas e as relações de
 * parte e todo do grafo. Uma escala sem cena ligada ao contexto fica
 * indisponível, mesmo que exista em outro percurso: o neurônio não é a célula
 * do fígado, e o fêmur não leva ao DNA pelo caminho do neurônio.
 *
 * - `current`: a escala da cena atual, quando o contexto é ela, ou está acima
 *   ou abaixo da estrutura selecionada;
 * - `context`: a escala da estrutura selecionada, com a cena dela, se houver;
 * - `available`: há cena ligada ao contexto; várias, quando há escolha;
 * - `unavailable`: nenhuma cena ligada ao contexto pelo grafo.
 */
export function describeScales(
  { graph, scenes, transitions, nameOf }: ScaleSources,
  { currentNode, history }: Pick<NavigationState, "currentNode" | "history">,
  selectedNodeId?: string,
): readonly ScaleView[] {
  const scaleOf = (nodeId: string) => scaleOfNode(graph, nodeId);
  const sceneScale = scaleOf(currentNode) ?? 0;
  const selected = selectedNodeId !== undefined && selectedNodeId !== currentNode ? selectedNodeId : undefined;
  const contextScale = selected === undefined ? undefined : scaleOf(selected);
  const context = contextScale === undefined ? currentNode : selected!;
  const focus = contextScale ?? sceneScale;
  const upward = (id: string) => [...transitions.filter(({ to }) => to === id).map(({ from }) => from), ...sceneWholesOf(graph, id)];
  const downward = (id: string) => [...transitions.filter(({ from }) => from === id).map(({ to }) => to), ...scenePartsOf(graph, id)];
  // Para cima, por onde se veio e, depois, o que contém o contexto. Para baixo, o que ele contém.
  const ancestors = [...reach(context, upward), ...(context === currentNode ? [] : [currentNode, ...reach(currentNode, upward)])];
  // Uma busca pode ter vindo de outro sistema: o percurso só ordena ancestrais válidos (integrado de 6461051, Codex).
  const valid = new Set(ancestors);
  const above = [...history.filter((id) => valid.has(id)).reverse(), ...ancestors];
  const below = reach(context, downward);
  const withScene = (id: string) => scenes.getScene(id) !== undefined;
  const destination = (id: string) => ({ nodeId: id, name: nameOf(id) });
  return SCALES.map((label, scale): ScaleView => {
    if (scale === focus && context !== currentNode) {
      return { label, state: "context", name: graph.getNode(context)?.name ?? context, destinations: withScene(context) ? [destination(context)] : [] };
    }
    if (scale === sceneScale) {
      return { label, state: "current", name: nameOf(currentNode), destinations: [destination(currentNode)] };
    }
    const found = [...new Set(scale < focus ? above : below)].filter((id) => id !== currentNode && scaleOf(id) === scale && withScene(id));
    // Acima, o lugar de onde se desceu, se há um; abaixo, tudo o que há para ver.
    const fromPath = scale < focus ? found.filter((id) => history.includes(id)).slice(0, 1) : [];
    const offered = fromPath.length > 0 ? fromPath : found;
    return { label, state: offered.length === 0 ? "unavailable" : "available", destinations: offered.map(destination) };
  });
}

const CONTAINING: ReadonlySet<string> = new Set(["has_part", "contains", "composed_of"]);

/** O que o grafo declara conter o nó. */
export const sceneWholesOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
  ...graph.getIncomingRelations(nodeId).filter(({ type, source }) =>
    CONTAINING.has(type) && !(source === "mitochondrion" && nodeId === "dna")).map(({ source }) => source),
  ...graph.getOutgoingRelations(nodeId).filter(({ type }) => type === "part_of").map(({ target }) => target),
];

/** O que o grafo declara estar contido no nó. */
export const scenePartsOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
  // A cena de DNA mostra o telômero nuclear de 6KE9, sem relação com o genoma mitocondrial.
  ...graph.getOutgoingRelations(nodeId).filter(({ type, target }) =>
    CONTAINING.has(type) && !(nodeId === "mitochondrion" && target === "dna")).map(({ target }) => target),
  ...graph.getIncomingRelations(nodeId).filter(({ type }) => type === "part_of").map(({ source }) => source),
];

/** Tudo o que se alcança de um nó, do mais próximo ao mais distante. */
function reach(start: string, next: (nodeId: string) => readonly string[]): readonly string[] {
  const seen = new Set([start]);
  const queue = [start];
  for (const nodeId of queue) {
    for (const other of next(nodeId)) {
      if (!seen.has(other)) {
        seen.add(other);
        queue.push(other);
      }
    }
  }
  return queue.slice(1);
}

/** Sistemas de que a estrutura faz parte, pelo grafo: os mais próximos dela. */
export function systemsOf(graph: BiologicalGraph, nodeId: string): readonly string[] {
  const isSystem = (id: string) => graph.getNode(id)?.type === "system";
  return isSystem(nodeId) ? [] : reach(nodeId, (id) => (isSystem(id) ? [] : sceneWholesOf(graph, id))).filter(isSystem);
}
