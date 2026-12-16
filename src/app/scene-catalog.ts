import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { SceneEntryView, SceneGroupView, ScenesView } from "@/components/experience/exploration-views";
import type { LayerGroup, SceneDefinition } from "@/experience/scenes/scene-definition";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import type { SceneTransition } from "@/experience/transitions/scene-transition";
import { describeAnatomicalDestinations, sceneLabel, sceneNote } from "./exploration-view-model";
import { scaleOfNode } from "./scale-navigation";
import { regionScenesOf } from "./system-presentation";

/**
 * A aba Cenas (Bloco 09.2): as cenas do que se explora agora e, abaixo, todas,
 * em grupos. O contexto é a estrutura selecionada, a região em foco ou, sem
 * nenhuma das duas, a cena atual. Tudo vem do grafo, das transições declaradas
 * e dos atalhos editoriais entre modelos anatômicos; nenhuma cena é inventada.
 */
export interface SceneContext {
  readonly graph: BiologicalGraph;
  readonly scenes: SceneRegistry;
  readonly transitions: readonly SceneTransition[];
  readonly currentNodeId: string;
  readonly selectedNodeId?: string | undefined;
  /** A região em foco na cena atual. */
  readonly region?: LayerGroup | undefined;
}

/** Quantas cenas o contexto oferece, no máximo: o resto está nos grupos. */
const CONTEXT_LIMIT = 8;

const CONTAINING: ReadonlySet<string> = new Set(["has_part", "contains", "composed_of"]);

const wholesOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
  ...graph.getOutgoingRelations(nodeId).filter(({ type }) => type === "part_of").map(({ target }) => target),
  ...graph.getIncomingRelations(nodeId).filter(({ type }) => CONTAINING.has(type)).map(({ source }) => source),
];

const partsOf = (graph: BiologicalGraph, nodeId: string): readonly string[] => [
  ...graph.getOutgoingRelations(nodeId).filter(({ type }) => CONTAINING.has(type)).map(({ target }) => target),
  ...graph.getIncomingRelations(nodeId).filter(({ type }) => type === "part_of").map(({ source }) => source),
];

/** Do mais próximo ao mais distante, sem repetir. */
function reach(starts: readonly string[], next: (nodeId: string) => readonly string[]): readonly string[] {
  const seen = new Set(starts);
  const queue = [...starts];
  for (const nodeId of queue) {
    for (const other of next(nodeId)) {
      if (!seen.has(other)) {
        seen.add(other);
        queue.push(other);
      }
    }
  }
  return queue.slice(starts.length);
}

export function describeScenes(context: SceneContext): ScenesView {
  const { graph, scenes, currentNodeId } = context;
  const entry = (nodeId: string): SceneEntryView => ({
    nodeId,
    label: sceneLabel(graph, nodeId),
    note: sceneNote(scenes, currentNodeId, nodeId),
    current: nodeId === currentNodeId,
  });
  const offered = describeContext(context);
  const groups = groupScenes(graph, scenes);
  const anchor = offered?.ids[0] ?? currentNodeId;
  return {
    ...(offered === undefined ? {} : { context: { label: offered.label, scenes: offered.ids.map(entry) } }),
    groups: groups.map(({ id, label, nodeIds }) => ({
      id,
      label,
      scenes: nodeIds.map(entry),
      open: nodeIds.includes(anchor),
    } satisfies SceneGroupView)),
  };
}

function describeContext({ graph, scenes, transitions, currentNodeId, selectedNodeId, region }: SceneContext) {
  const hasScene = (nodeId: string) => scenes.getScene(nodeId) !== undefined && nodeId !== currentNodeId;
  const down = (nodeId: string) => [...transitions.filter(({ from }) => from === nodeId).map(({ to }) => to), ...partsOf(graph, nodeId)];
  const scale = (nodeId: string) => scaleOfNode(graph, nodeId) ?? 0;
  const unique = (ids: readonly string[]) => [...new Set(ids)].slice(0, CONTEXT_LIMIT);

  if (selectedNodeId !== undefined && selectedNodeId !== currentNodeId) {
    const name = graph.getNode(selectedNodeId)?.name ?? selectedNodeId;
    // A própria cena; depois, de perto para longe, o que ela contém e o que a contém (sem o corpo inteiro).
    const ids = unique([
      ...(hasScene(selectedNodeId) ? [selectedNodeId] : []),
      ...reach([selectedNodeId], down).filter(hasScene),
      ...reach([selectedNodeId], (id) => wholesOf(graph, id)).filter((id) => hasScene(id) && scale(id) > 0),
    ]);
    return { label: `Ligadas a ${name}`, ids };
  }
  if (region !== undefined) {
    const scene = scenes.getScene(currentNodeId);
    const nodes = scene === undefined ? [] : nodesOfRegion(scene, region);
    // A cena da mesma região do corpo, se houver; depois o mais específico: órgãos, depois sistemas.
    const same = regionScenesOf(region.id).filter(hasScene);
    const parts = [...new Set([...nodes.filter(hasScene), ...reach(nodes, (id) => wholesOf(graph, id)).filter(hasScene)])]
      .filter((id) => scale(id) > 0 && !same.includes(id))
      .sort((a, b) => scale(b) - scale(a));
    const ids = [...same, ...parts];
    return { label: `Na região ${region.label.toLocaleLowerCase("pt-BR")}`, ids: ids.slice(0, CONTEXT_LIMIT) };
  }
  const ids = unique([
    ...down(currentNodeId).filter(hasScene),
    ...describeAnatomicalDestinations(graph, scenes, currentNodeId).map(({ nodeId }) => nodeId),
  ]);
  return ids.length === 0 ? undefined : { label: "A partir desta cena", ids };
}

/** Os nós desenhados nas camadas de uma região. */
function nodesOfRegion(scene: SceneDefinition, region: LayerGroup): readonly string[] {
  const layers = new Set(region.layerIds);
  return [...new Set(scene.assets.flatMap(({ layerId, objects = [] }) =>
    layerId !== undefined && layers.has(layerId) ? objects.map(({ nodeId }) => nodeId) : []))];
}

/**
 * Todas as cenas, em grupos: o corpo inteiro; cada sistema, com as cenas dos
 * seus órgãos (o sistema mais amplo que o grafo declara); as regiões do corpo,
 * cenas sem sistema próprio; e, por último, do tecido à molécula, porque a
 * célula e as moléculas não pertencem a um sistema só.
 */
export function groupScenes(graph: BiologicalGraph, scenes: SceneRegistry) {
  const isSystem = (id: string) => graph.getNode(id)?.type === "system";
  const broadest = (id: string): string => {
    const whole = wholesOf(graph, id).find(isSystem);
    return whole === undefined ? id : broadest(whole);
  };
  const nearestSystem = (id: string) => reach([id], (other) => (isSystem(other) ? [] : wholesOf(graph, other))).find(isSystem);
  const groups = new Map<string, { id: string; label: string; nodeIds: string[] }>();
  const add = (id: string, label: string, nodeId: string) => {
    const group = groups.get(id) ?? { id, label, nodeIds: [] };
    group.nodeIds.push(nodeId);
    groups.set(id, group);
  };
  for (const { nodeId } of scenes.scenes) {
    const scale = scaleOfNode(graph, nodeId) ?? 0;
    if (scale === 0) {
      add("body", "Corpo inteiro", nodeId);
    } else if (scale >= 3) {
      add("micro", "Tecidos, células e moléculas", nodeId);
    } else {
      const system = isSystem(nodeId) ? nodeId : nearestSystem(nodeId);
      if (system === undefined) {
        add("regions", "Regiões do corpo", nodeId);
      } else {
        const top = broadest(system);
        add(top, graph.getNode(top)?.name ?? top, nodeId);
      }
    }
  }
  const order = (id: string) => (id === "body" ? 0 : id === "regions" ? 2 : id === "micro" ? 3 : 1);
  return [...groups.values()].sort((a, b) => order(a.id) - order(b.id));
}
