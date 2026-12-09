import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { BiologicalDomain, BiologicalNodeType } from "@/biology/graph/biological-node";
import type { BiologicalRelationType } from "@/biology/graph/biological-relation";
import type { ReviewStatus } from "@/biology/graph/educational-content";
import { isScaleRange, type Scale, type ScaleDimension } from "@/biology/graph/scale";
import type {
  BreadcrumbView,
  CreditView,
  LayersView,
  NavigationView,
  StructureView,
} from "@/components/experience/exploration-views";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { NavigationState } from "@/experience/navigation/navigation-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import type { SceneTransition } from "@/experience/transitions/scene-transition";

/**
 * Tradução do grafo, das cenas e do snapshot para os modelos da interface
 * (src/components/experience). Funções puras, sem React: a interface não
 * consulta o grafo nem o registry diretamente.
 */

const TYPE_LABELS: Readonly<Record<BiologicalNodeType, string>> = {
  body: "Corpo",
  system: "Sistema",
  organ: "Órgão",
  anatomical_structure: "Estrutura anatômica",
  tissue: "Tecido",
  tissue_structure: "Estrutura tecidual",
  cell: "Célula",
  cellular_structure: "Estrutura celular",
  organelle: "Organela",
  chromosome: "Cromossomo",
  dna: "DNA",
  protein: "Proteína",
  molecule: "Molécula",
  molecular_complex: "Complexo molecular",
  molecular_structure: "Estrutura molecular",
};

const DOMAIN_LABELS: Readonly<Record<BiologicalDomain, string>> = {
  anatomy: "Anatomia",
  histology: "Histologia",
  cellular: "Biologia celular",
  molecular: "Biologia molecular",
};

/** Relação declarada lida a partir da origem: "<origem> <frase> <destino>". */
const RELATION_PHRASES: Readonly<Record<BiologicalRelationType, string>> = {
  contains: "contém",
  has_part: "tem como parte",
  part_of: "faz parte de",
  composed_of: "é composto(a) por",
  connected_to: "conecta-se a",
  associated_with: "associa-se a",
  transitions_to: "transiciona para",
};

const REVIEW_LABELS: Readonly<Record<ReviewStatus, string>> = {
  draft: "Rascunho, ainda sem fontes completas",
  pending_review: "Fundamentado em fontes, aguardando revisão por especialista",
  approved: "Revisado por especialista",
};

const DIMENSION_LABELS: Readonly<Record<ScaleDimension, string>> = {
  diameter: "Diâmetro",
  length: "Comprimento",
  width: "Largura",
  thickness: "Espessura",
  height: "Altura",
};

const numberFormat = new Intl.NumberFormat("pt-BR");

export function describeScale(scale: Scale): string {
  const value = isScaleRange(scale)
    ? `${numberFormat.format(scale.min)}–${numberFormat.format(scale.max)}`
    : numberFormat.format(scale.value);
  return `${DIMENSION_LABELS[scale.dimension]}: ${value} ${scale.unit}`;
}

const nameOf = (graph: BiologicalGraph, nodeId: string) => graph.getNode(nodeId)?.name ?? nodeId;

export function describeNavigation(graph: BiologicalGraph, navigation: NavigationState): NavigationView {
  const path = [...navigation.history, navigation.currentNode];
  const breadcrumbs: BreadcrumbView[] = path.map((nodeId, index) => ({
    index,
    nodeId,
    name: nameOf(graph, nodeId),
    current: index === path.length - 1,
  }));
  return {
    locationName: nameOf(graph, navigation.currentNode),
    breadcrumbs,
    canGoBack: navigation.history.length > 0,
  };
}

export function describeLayers(
  scene: SceneDefinition | undefined,
  state: LayerControllerState,
): LayersView {
  const labels = new Map(scene?.layers.map((layer) => [layer.id, layer.label]));
  return {
    layers: state.layers.map(({ layerId, visible, transparent }) => ({
      id: layerId,
      label: labels.get(layerId) ?? layerId,
      visible,
      transparent,
      isolated: state.isolatedLayerId === layerId,
    })),
    canIsolate: scene?.capabilities.includes("isolate") ?? false,
    canMakeTransparent: scene?.capabilities.includes("transparent") ?? false,
    isolatedLayerId: state.isolatedLayerId,
  };
}

/**
 * Destino de escala menor oferecido diretamente na cena atual: a primeira
 * transição declarada que parte dela (ARCHITECTURE.md §15). A transição diz
 * que a cena desce visualmente para a outra; não é uma relação biológica.
 */
export function describeDirectDestination(
  graph: BiologicalGraph,
  transitions: readonly SceneTransition[],
  currentNodeId: string,
): { readonly nodeId: string; readonly name: string } | undefined {
  const transition = transitions.find(({ from }) => from === currentNodeId);
  return transition === undefined ? undefined : { nodeId: transition.to, name: nameOf(graph, transition.to) };
}

/**
 * Modelos anatômicos com cena própria e o referencial de cada um. O corpo vem do HRA (Visible Human Male);
 * os atlas esquelético e muscular, do mesmo modelo de corpo inteiro do BodyParts3D (ADR 0011 e 0012).
 */
const ANATOMICAL_MODELS: Readonly<Record<string, { readonly reference: "hra" | "bodyparts3d"; readonly label: string }>> = {
  human: { reference: "hra", label: "corpo humano" },
  "skeletal-system": { reference: "bodyparts3d", label: "atlas esquelético" },
  "muscular-system": { reference: "bodyparts3d", label: "atlas muscular" },
};

/**
 * Atalhos entre modelos anatômicos ligados por uma relação declarada no grafo (em qualquer sentido). Não é
 * uma descida de escala: o rótulo diz se a troca muda de modelo ou continua no mesmo atlas.
 */
export function describeAnatomicalDestinations(
  graph: BiologicalGraph,
  scenes: SceneRegistry,
  currentNodeId: string,
): NavigationView["relatedDestinations"] {
  const current = ANATOMICAL_MODELS[currentNodeId];
  if (current === undefined) return [];
  const related = new Set([
    ...graph.getOutgoingRelations(currentNodeId).map(({ target }) => target),
    ...graph.getIncomingRelations(currentNodeId).map(({ source }) => source),
  ]);
  return Object.entries(ANATOMICAL_MODELS)
    .filter(([nodeId]) => nodeId !== currentNodeId && related.has(nodeId) && scenes.getScene(nodeId) !== undefined)
    .map(([nodeId, model]) => ({
      nodeId,
      label: model.reference !== current.reference
        ? `${nodeId === "human" ? "Ir ao" : "Explorar"} ${model.label} (outro modelo anatômico)`
        : `Ver o ${model.label} (mesmo modelo BodyParts3D)`,
    }));
}

/**
 * Estrutura exibida no painel: a selecionada, ou a da cena atual. As relações
 * são as declaradas no grafo, de saída e de entrada, lidas sem inferir
 * inversos. A exploração depende apenas de existir cena para o nó; uma
 * estrutura sem cena própria, mas desenhada como objeto da cena atual, é
 * identificada como tal.
 */
export function describeStructure(
  graph: BiologicalGraph,
  scenes: SceneRegistry,
  nodeId: string,
  currentNodeId: string,
  selected: boolean,
): StructureView | undefined {
  const node = graph.getNode(nodeId);
  if (node === undefined) {
    return undefined;
  }
  const content = node.educationalContent;
  const outgoing = graph.getOutgoingRelations(nodeId).map((relation) => ({
    direction: "outgoing" as const,
    phrase: RELATION_PHRASES[relation.type],
    nodeId: relation.target,
    name: nameOf(graph, relation.target),
  }));
  const incoming = graph.getIncomingRelations(nodeId).map((relation) => ({
    direction: "incoming" as const,
    phrase: RELATION_PHRASES[relation.type],
    nodeId: relation.source,
    name: nameOf(graph, relation.source),
  }));
  return {
    nodeId,
    name: node.name,
    selected,
    level: `${TYPE_LABELS[node.type]} · ${DOMAIN_LABELS[node.domain]}`,
    summary: content?.summary,
    characteristics: content?.characteristics ?? [],
    scale: node.scale ? describeScale(node.scale) : undefined,
    relations: [...outgoing, ...incoming],
    sources: (content?.sources ?? []).map(({ citation, url }) => ({ citation, url })),
    reviewStatus: content ? REVIEW_LABELS[content.reviewStatus] : undefined,
    exploration:
      nodeId === currentNodeId
        ? "current"
        : scenes.getScene(nodeId) !== undefined
          ? "available"
          : isObjectOfScene(scenes.getScene(currentNodeId), nodeId)
            ? "represented"
            : "unavailable",
  };
}

const isObjectOfScene = (scene: SceneDefinition | undefined, nodeId: string) =>
  scene?.assets.some(({ objects = [] }) => objects.some((object) => object.nodeId === nodeId)) ?? false;

export function describeCredits(assets: AssetCatalog): readonly CreditView[] {
  return assets.assets.map(({ credit }) => ({
    origin: credit.origin,
    title: credit.title,
    creators: credit.creators.join(", "),
    publisher: credit.publisher,
    source: credit.source,
    license: credit.license,
    modifications: credit.modifications,
    notices: credit.notices,
  }));
}

/**
 * O que a cena mostra, em relação à escala real (ARCHITECTURE.md §16): sempre
 * explícito, para que um esquema nunca pareça uma reconstrução.
 */
export function describeRepresentation(scene: SceneDefinition | undefined): string | undefined {
  const representation = scene?.representation;
  switch (representation?.kind) {
    case undefined:
      return undefined;
    case "reference-model":
      return `Modelo anatômico de referência, em escala real: ${representation.origin}.`;
    case "reconstruction":
      return `Reconstrução de dados experimentais, em escala real: ${representation.origin}.`;
    case "molecular-structure": {
      // Posições atômicas medidas; as formas desenhadas derivam delas.
      const text = `Estrutura molecular experimental, com as posições dos átomos em escala real: ${representation.origin}. Tubos, bastões e placas são formas desenhadas a partir dessas posições.`;
      return representation.note === undefined ? text : `${text} ${representation.note}`;
    }
    case "schematic":
      return representation.note === undefined
        ? "Representação esquemática do BioScale, fora de escala."
        : `Representação esquemática do BioScale, fora de escala. ${representation.note}`;
  }
}
