import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { StructureSearchEntry } from "@/components/experience/exploration-views";
import type { ExperienceRuntime } from "@/experience/engine/create-experience";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import { isLayerConcealed, isLayerRendered } from "@/rendering/layers/layer-visibility";
import { selectionCoverage } from "./selection-coverage";

/** Sem acentos, maiúsculas nem pontuação: "Fêmur" e "femur" são a mesma busca. */
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Busca das estruturas do grafo pelo nome, pelo nome científico ou pelo
 * identificador externo. Cada resultado diz onde a estrutura pode ser vista: na
 * cena atual, em outra, ou em nenhuma. O índice só é feito na primeira busca.
 */
export function createStructureSearch(graph: BiologicalGraph, scenes: SceneRegistry) {
  let index: ReturnType<typeof indexStructures> | undefined;
  return (query: string, current: SceneDefinition | undefined): readonly StructureSearchEntry[] => {
    const terms = query.split(/\s+/).map(normalize).filter((term) => term !== "");
    if (terms.length === 0) {
      return [];
    }
    index ??= indexStructures(graph, scenes);
    const whole = terms.join("");
    return index
      .filter(({ texts }) => terms.every((term) => texts.some((text) => text.includes(term))))
      .map(({ nodeId, name, texts, sceneId }) => {
        const here = nodeId === current?.nodeId || shows(graph, current, nodeId);
        const entry: StructureSearchEntry = here
          ? { nodeId, name, kind: "here" }
          : sceneId === undefined ? { nodeId, name, kind: "information" } : { nodeId, name, kind: "scene", sceneId };
        // O nome igual ao pedido vem antes; depois, o que começa por ele; e, entre iguais, o que está mais à mão.
        const rank = (texts.includes(whole) ? 0 : texts[0]!.startsWith(terms[0]!) ? 3 : 6) + (here ? 0 : sceneId === undefined ? 2 : 1);
        return { entry, rank };
      })
      .sort((a, b) => a.rank - b.rank)
      .map(({ entry }) => entry);
  };
}

/** Se a cena desenha a estrutura, ou as partes dela. */
function shows(graph: BiologicalGraph, scene: SceneDefinition | undefined, nodeId: string): boolean {
  if (scene === undefined || !scene.capabilities.includes("select")) {
    return false;
  }
  const { kind, nodeIds } = selectionCoverage(graph, scene, nodeId);
  return nodeIds.size > 0 || kind === "scene";
}

function indexStructures(graph: BiologicalGraph, scenes: SceneRegistry) {
  /** A primeira cena que desenha cada estrutura. */
  const drawnIn = new Map<string, string>();
  for (const { nodeId: sceneId, assets, capabilities } of scenes.scenes) {
    if (capabilities.includes("select")) {
      for (const { nodeId } of assets.flatMap(({ objects = [] }) => objects)) {
        drawnIn.set(nodeId, drawnIn.get(nodeId) ?? sceneId);
      }
    }
  }
  /** Um músculo pode só existir pelas suas porções, e o crânio, pelos seus ossos. */
  const showing = (nodeId: string) => drawnIn.get(nodeId) ?? scenes.scenes.find((scene) => shows(graph, scene, nodeId))?.nodeId;
  return graph.nodes
    .map(({ id, name, scientificName, externalIds = [] }) => ({
      nodeId: id,
      name,
      texts: [name, scientificName ?? "", ...externalIds.map((external) => external.id)].map(normalize),
      sceneId: scenes.getScene(id) === undefined ? showing(id) : id,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

/** Deixa à vista as camadas que desenham a estrutura, e só muda as que a escondem. */
export function revealStructure(graph: BiologicalGraph, scene: SceneDefinition, layers: ExperienceRuntime["layers"], nodeId: string): void {
  const { nodeIds } = selectionCoverage(graph, scene, nodeId);
  const drawing = new Set(scene.assets.flatMap(({ layerId, objects = [] }) =>
    layerId !== undefined && objects.some((object) => nodeIds.has(object.nodeId)) ? [layerId] : []));
  const hidden = () => {
    const state = layers.getState();
    return state.layers.filter((layer) => drawing.has(layer.layerId) && !isLayerRendered(layer, state));
  };
  hidden().filter(({ visible }) => !visible).forEach(({ layerId }) => layers.setVisibility(layerId, true));
  if (hidden().some((layer) => !isLayerConcealed(layer, layers.getState()))) {
    layers.clearIsolation();
  }
  for (const { enclosedBy } of hidden()) {
    if (enclosedBy !== undefined) {
      layers.setTransparent(enclosedBy, true);
    }
  }
}
