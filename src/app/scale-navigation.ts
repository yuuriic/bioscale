import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { BiologicalNodeType } from "@/biology/graph/biological-node";
import { ANATOMY_NODE_ID } from "@/content/nodes/anatomy/anatomy";
import type { ScaleView } from "@/components/experience/exploration-views";
import type { NavigationState } from "@/experience/navigation/navigation-state";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import type { SceneTransition } from "@/experience/transitions/scene-transition";

/** As escalas do BioScale, do todo à parte. */
export const SCALES = ["Organismo", "Sistema", "Órgão", "Tecido", "Célula", "Organela", "Molécula"] as const;

const SCALE_OF_TYPE: Readonly<Record<BiologicalNodeType, number>> = {
  body: 0,
  system: 1,
  organ: 2,
  anatomical_structure: 2,
  tissue: 3,
  tissue_structure: 3,
  cell: 4,
  cellular_structure: 4,
  organelle: 5,
  chromosome: 6,
  dna: 6,
  protein: 6,
  molecule: 6,
  molecular_complex: 6,
  molecular_structure: 6,
};

export interface ScaleSources {
  readonly graph: BiologicalGraph;
  readonly scenes: SceneRegistry;
  readonly transitions: readonly SceneTransition[];
  /** Nome do destino, visto da cena atual. */
  readonly nameOf: (nodeId: string) => string;
}

/**
 * A posição da cena atual entre as escalas, e aonde se pode ir a partir dela.
 * Só o que o BioScale declara: as cenas do percurso da sessão, as transições
 * entre cenas e as relações de parte e todo do grafo. Uma escala sem cena
 * ligada à atual aparece como futura, mesmo que exista em outro percurso: o
 * neurônio não é a célula do fígado.
 */
export function describeScales(
  { graph, scenes, transitions, nameOf }: ScaleSources,
  { currentNode, history }: Pick<NavigationState, "currentNode" | "history">,
): readonly ScaleView[] {
  const scaleOf = (nodeId: string) => {
    const type = graph.getNode(nodeId)?.type;
    // O atlas integrado mostra o corpo inteiro, embora no grafo seja um conjunto de estruturas.
    if (nodeId === "chromatin") return SCALE_OF_TYPE.molecular_complex;
    return nodeId === ANATOMY_NODE_ID ? SCALE_OF_TYPE.body : type === undefined ? undefined : SCALE_OF_TYPE[type];
  };
  const current = scaleOf(currentNode) ?? 0;
  // Para cima, por onde se veio e, depois, o que contém a cena atual. Para baixo, o que ela contém.
  // Uma busca pode ter vindo de outro sistema. O histórico só ordena ancestrais válidos.
  const ancestors = reach(currentNode, (id) => [
    ...transitions.filter(({ to }) => to === id).map(({ from }) => from),
    ...wholesOf(graph, id),
  ]);
  const valid = new Set(ancestors);
  const above = [...history.filter(id => valid.has(id)).reverse(), ...ancestors];
  const below = reach(currentNode, (id) => [...transitions.filter(({ from }) => from === id).map(({ to }) => to), ...partsOf(graph, id)]);
  return SCALES.map((label, scale) => {
    if (scale === current) {
      return { label, state: "current", destinations: [{ nodeId: currentNode, name: nameOf(currentNode) }] };
    }
    const found = [...new Set(scale < current ? above : below)].filter((id) => scaleOf(id) === scale && scenes.getScene(id) !== undefined);
    // Acima, o lugar de onde se desceu; abaixo, tudo o que há para ver.
    const offered = scale < current ? found.slice(0, 1) : found;
    return { label, state: offered.length === 0 ? "future" : "available", destinations: offered.map((id) => ({ nodeId: id, name: nameOf(id) })) };
  });
}

const CONTAINING: ReadonlySet<string> = new Set(["has_part", "contains", "composed_of"]);

/** O que o grafo declara conter o nó. */
const wholesOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
  ...graph.getIncomingRelations(nodeId).filter(({ type, source }) =>
    CONTAINING.has(type) && !(source === "mitochondrion" && nodeId === "dna")).map(({ source }) => source),
  ...graph.getOutgoingRelations(nodeId).filter(({ type }) => type === "part_of").map(({ target }) => target),
];

/** O que o grafo declara estar contido no nó. */
const partsOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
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
  return isSystem(nodeId) ? [] : reach(nodeId, (id) => (isSystem(id) ? [] : wholesOf(graph, id))).filter(isSystem);
}
