import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { isLayerConcealed, isLayerRendered } from "@/rendering/layers/layer-visibility";

/**
 * O que a cena tem para mostrar de uma estrutura selecionada:
 * - `direct`: objetos declarados como a própria estrutura;
 * - `aggregated`: todas as partes dela (a pelve óssea é formada pelos ossos);
 * - `partial`: só algumas das partes;
 * - `scene`: a cena inteira a mostra, ou mostra parte dela, e nada se distingue
 *   do resto;
 * - `none`: nenhuma geometria.
 */
export interface SelectionCoverage {
  readonly kind: "direct" | "aggregated" | "partial" | "scene" | "none";
  /** BiologicalNodes a destacar; vazio quando nada deve ser destacado. */
  readonly nodeIds: ReadonlySet<string>;
}

const NOTHING: ReadonlySet<string> = new Set<string>();

const partsOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
  ...graph.getOutgoingRelations(nodeId).filter(({ type }) => type === "has_part").map(({ target }) => target),
  ...graph.getIncomingRelations(nodeId).filter(({ type }) => type === "part_of").map(({ source }) => source),
];

const wholesOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
  ...graph.getIncomingRelations(nodeId).filter(({ type }) => type === "has_part").map(({ source }) => source),
  ...graph.getOutgoingRelations(nodeId).filter(({ type }) => type === "part_of").map(({ target }) => target),
];

const declaredIn = (scene: SceneDefinition) =>
  new Set(scene.assets.flatMap(({ objects = [] }) => objects.map(({ nodeId }) => nodeId)));

/**
 * Reúne a estrutura e as suas partes, seguindo só as relações de parte e todo
 * do grafo, e fica com as que a cena desenha. Nenhuma relação é inferida: uma
 * estrutura que se conecta a outra, se associa a ela ou a contém não é parte.
 */
export function selectionCoverage(
  graph: BiologicalGraph,
  scene: SceneDefinition | undefined,
  nodeId: string,
): SelectionCoverage {
  if (scene === undefined) {
    return { kind: "none", nodeIds: NOTHING };
  }
  const declared = declaredIn(scene);
  const closure = new Set<string>();
  const visit = (id: string) => {
    if (!closure.has(id)) {
      closure.add(id);
      partsOf(graph, id).forEach(visit);
    }
  };
  visit(nodeId);

  // Um objeto só para os dois lados (o ílio do corpo) é parte dos dois ossos do
  // quadril: ele só entra quando ambos estão no conjunto.
  const bothSides = (id: string) => {
    const wholes = wholesOf(graph, id);
    return wholes.every((whole) => {
      const mirror = mirrored(whole);
      return mirror === undefined || !wholes.includes(mirror) || (closure.has(whole) && closure.has(mirror));
    });
  };
  const drawn = (id: string) => declared.has(id) && (id === nodeId || bothSides(id));
  const nodeIds = new Set([...closure].filter(drawn));
  if (nodeId === scene.nodeId && drawn(nodeId)) {
    return { kind: "direct", nodeIds: new Set([nodeId]) };
  }
  if (nodeIds.size === 0 && !closure.has(scene.nodeId)) {
    return { kind: "none", nodeIds: NOTHING };
  }
  if (!drawn(nodeId) && (closure.has(scene.nodeId) || (nodeIds.size > 1 && nodeIds.size === declared.size))) {
    return { kind: "scene", nodeIds: NOTHING };
  }
  if (nodeIds.size === 1 && nodeIds.has(nodeId)) {
    return { kind: "direct", nodeIds };
  }
  const covered = (id: string): boolean => {
    if (drawn(id)) {
      return true;
    }
    const parts = partsOf(graph, id);
    return parts.length > 0 && parts.every(covered);
  };
  return { kind: covered(nodeId) ? "aggregated" : "partial", nodeIds };
}

function mirrored(nodeId: string): string | undefined {
  const side = /^(left|right)-(.+)$/.exec(nodeId);
  return side === null ? undefined : `${side[1] === "left" ? "right" : "left"}-${side[2]}`;
}

/**
 * Das layers que desenham alguma das estruturas, as que estão ocultas e a que
 * encobre as demais, por estar opaca em volta delas. `all`: nenhuma à vista.
 */
export function hiddenLayersOf(
  scene: SceneDefinition,
  layers: LayerControllerState,
  nodeIds: ReadonlySet<string>,
): { readonly hidden: readonly string[]; readonly concealedBy: string | undefined; readonly all: boolean } {
  let rendered = false;
  let concealedBy: string | undefined;
  const hidden = new Set<string>();
  for (const { layerId, objects = [] } of scene.assets) {
    if (!objects.some(({ nodeId }) => nodeIds.has(nodeId))) {
      continue;
    }
    const layer = layers.layers.find((candidate) => candidate.layerId === layerId);
    if (layerId === undefined || layer === undefined || isLayerRendered(layer, layers)) {
      rendered = true;
    } else if (isLayerConcealed(layer, layers)) {
      concealedBy = layer.enclosedBy;
    } else {
      hidden.add(layerId);
    }
  }
  const labels = new Map(scene.layers.map(({ id, label }) => [id, label]));
  return {
    hidden: [...hidden].map((id) => labels.get(id) ?? id),
    concealedBy,
    all: !rendered && (hidden.size > 0 || concealedBy !== undefined),
  };
}
