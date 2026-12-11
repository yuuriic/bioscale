import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { BiologicalDomain, BiologicalNodeType } from "@/biology/graph/biological-node";
import type { BiologicalRelationType } from "@/biology/graph/biological-relation";
import type { ReviewStatus } from "@/biology/graph/educational-content";
import { isScaleRange, type Scale, type ScaleDimension } from "@/biology/graph/scale";
import type {
  BreadcrumbView,
  CameraView,
  CreditView,
  LayerGroupView,
  LayersView,
  LayerView,
  NavigationView,
  StructureView,
} from "@/components/experience/exploration-views";
import { ANATOMY_NODE_ID } from "@/content/nodes/anatomy/anatomy";
import { anatomySourceScenes } from "./global-anatomy-scene";
import type { DirectorState } from "./camera-director";
import { ANATOMICAL_NOTE, GEOMETRIC_NOTE, isAnatomical, viewsOf } from "./scene-views";
import { hiddenLayersOf, selectionCoverage, type SelectionCoverage } from "./selection-coverage";
import { HEAD_NODE_ID } from "@/content/nodes/anatomy/head";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { NavigationState } from "@/experience/navigation/navigation-state";
import type { LayerGroup, SceneDefinition } from "@/experience/scenes/scene-definition";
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
  structuresByLayer?: ReadonlyMap<string, NonNullable<LayerView["structures"]>>,
): LayersView {
  const labels = new Map(scene?.layers.map((layer) => [layer.id, layer.label]));
  const layers: LayerView[] = state.layers.map(({ layerId, visible, transparent }) => ({
    id: layerId,
    label: labels.get(layerId) ?? layerId,
    visible,
    transparent,
    isolated: state.isolatedLayerId === layerId,
    ...(structuresByLayer === undefined || !visible ||
      (state.isolatedGroup !== undefined && !state.isolatedGroup.layerIds.includes(layerId)) ||
      (state.isolatedLayerId !== undefined && state.isolatedLayerId !== layerId)
      ? {} : { structures: structuresByLayer.get(layerId) ?? [] }),
  }));
  const groups = scene?.layerGroups;
  return {
    layers,
    ...(groups === undefined || groups.length === 0
      ? {}
      : {
          groups: {
            systems: groups.filter(({ kind }) => kind === "system").map((group) => describeLayerGroup(group, scene!, state, layers)),
            regions: groups.filter(({ kind }) => kind === "region").map((group) => describeLayerGroup(group, scene!, state, layers)),
          },
        }),
    canIsolate: scene?.capabilities.includes("isolate") ?? false,
    canMakeTransparent: scene?.capabilities.includes("transparent") ?? false,
    isolatedLayerId: state.isolatedLayerId,
    ...(state.isolatedGroup === undefined ? {} : { isolatedGroupId: state.isolatedGroup.id }),
  };
}

/**
 * Estruturas de cada layer, uma vez cada: vários objetos podem representar o
 * mesmo nó (anel e núcleo de um disco), e a lista identifica a opção pelo nó.
 */
export function describeLayerStructures(graph: BiologicalGraph, scene: SceneDefinition | undefined) {
  if (scene?.layerGroups === undefined) return undefined;
  const byLayer = new Map<string, { nodeId: string; name: string }[]>();
  for (const { layerId, objects } of scene.assets) {
    if (layerId === undefined || objects === undefined) continue;
    const entries = byLayer.get(layerId) ?? [];
    for (const { nodeId } of objects) {
      if (!entries.some((entry) => entry.nodeId === nodeId)) entries.push({ nodeId, name: nameOf(graph, nodeId) });
    }
    byLayer.set(layerId, entries);
  }
  for (const entries of byLayer.values()) entries.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  return byLayer;
}

/**
 * Estado agregado de um grupo. "Mostrar" segue a regra do LayerController
 * (`showGroup`): só as layers visíveis por padrão, ou todas quando o grupo só
 * tem layers inicialmente ocultas.
 */
function describeLayerGroup(
  group: LayerGroup,
  scene: SceneDefinition,
  state: LayerControllerState,
  layers: readonly LayerView[],
): LayerGroupView {
  const members = group.layerIds.map((id) => layers.find((layer) => layer.id === id)!);
  const hiddenByDefault = new Set(scene.layers.filter(({ initiallyHidden }) => initiallyHidden).map(({ id }) => id));
  const defaults = members.filter(({ id }) => group.defaultLayerIds?.includes(id) ?? !hiddenByDefault.has(id));
  const showable = defaults.length > 0 ? defaults : members;
  const visibleCount = members.filter(({ visible }) => visible).length;
  const visibleOutsideGroup = layers.some(({ id, visible }) => visible && !group.layerIds.includes(id));
  const transparentCount = members.filter(({ transparent }) => transparent).length;
  const isolated = state.isolatedGroup?.id === group.id;
  return {
    id: group.id,
    label: group.label,
    kind: group.kind,
    layers: members,
    visibleCount,
    total: members.length,
    transparent: transparentCount === 0 ? false : transparentCount === members.length ? true : "mixed",
    isolated,
    canShow: showable.some(({ visible }) => !visible),
    canIncludeOptional: defaults.length > 0 && members.some((member) => !member.visible && !defaults.includes(member)),
    canRestore: (visibleOutsideGroup || visibleCount === 0 || members.some(({ id }) => !hiddenByDefault.has(id)))
      && members.some(({ id, visible, transparent }) => transparent || visible === hiddenByDefault.has(id)),
    canHide: visibleCount > 0 && visibleOutsideGroup,
    canIsolate: isolated || visibleCount > 0,
    ...(group.focus === undefined ? {} : {
      canFocus: members.some(({ id, visible }) => visible &&
        (state.isolatedLayerId === undefined || state.isolatedLayerId === id) &&
        (state.isolatedGroup === undefined || state.isolatedGroup.layerIds.includes(id))),
    }),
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
 * os atlas esquelético e muscular e a composição dos dois, do mesmo modelo de corpo inteiro do BodyParts3D
 * (ADR 0011, 0012 e 0013).
 */
const HEAD_ATLAS_LINKS = ["musculoskeletal-system", "peripheral-nervous-system"] as const;
/**
 * Sistemas cujos órgãos aparecem na cena de outro contexto (gônadas, uretra e vasos renais). O atalho só existe
 * enquanto o grafo liga o sistema a uma estrutura dessa cena, e o rótulo avisa quando o referencial muda.
 */
const SHARED_ORGAN_LINKS = [
  ["endocrine-system", "female-reproductive-system"],
  ["endocrine-system", "male-genital-organs"],
  ["urinary-system", "great-vessels"],
  ["urinary-system", "male-genital-organs"],
] as const;
const ANATOMICAL_MODELS: Readonly<Record<string, {
  readonly reference: "hra" | "hra-female" | "bodyparts3d";
  readonly label: string;
  readonly article?: "a" | "as" | "os";
}>> = {
  human: { reference: "hra", label: "corpo humano" },
  [ANATOMY_NODE_ID]: { reference: "bodyparts3d", label: "atlas integrado BodyParts3D" },
  "skeletal-system": { reference: "bodyparts3d", label: "atlas esquelético" },
  "muscular-system": { reference: "bodyparts3d", label: "atlas muscular" },
  "musculoskeletal-system": { reference: "bodyparts3d", label: "composição musculoesquelética", article: "a" },
  "central-nervous-system": { reference: "hra", label: "sistema nervoso central" },
  "peripheral-nervous-system": { reference: "bodyparts3d", label: "sistema nervoso periférico" },
  brain: { reference: "bodyparts3d", label: "encéfalo" },
  "spinal-cord": { reference: "hra", label: "medula espinal", article: "a" },
  [HEAD_NODE_ID]: { reference: "bodyparts3d", label: "neuroanatomia da cabeça", article: "a" },
  "cardiovascular-system": { reference: "hra", label: "sistema cardiovascular" },
  "great-vessels": { reference: "bodyparts3d", label: "grandes vasos e ramos", article: "os" },
  "respiratory-system": { reference: "hra", label: "sistema respiratório" },
  "digestive-system": { reference: "hra", label: "sistema digestório" },
  "gastrointestinal-tract": { reference: "bodyparts3d", label: "trato gastrointestinal" },
  "salivary-glands": { reference: "hra", label: "glândulas salivares", article: "as" },
  "urinary-system": { reference: "hra", label: "sistema urinário" },
  "endocrine-system": { reference: "hra", label: "sistema endócrino" },
  "adrenal-glands": { reference: "bodyparts3d", label: "suprarrenais", article: "as" },
  "cranial-endocrine-glands": { reference: "bodyparts3d", label: "hipófise e pineal", article: "a" },
  "lymphatic-system": { reference: "hra", label: "sistema linfático" },
  "male-reproductive-system": { reference: "hra", label: "sistema reprodutor masculino" },
  "male-genital-organs": { reference: "bodyparts3d", label: "órgãos genitais masculinos", article: "os" },
  "female-reproductive-system": { reference: "hra-female", label: "sistema reprodutor feminino" },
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
  const nervousDivisions = graph.getOutgoingRelations("nervous-system")
    .filter(({ type }) => type === "has_part").map(({ target }) => target);
  const humanIncludesNervousSystem = graph.getOutgoingRelations("human")
    .some(({ target, type }) => target === "nervous-system" && type === "has_part");
  if (humanIncludesNervousSystem && (currentNodeId === "human" || nervousDivisions.includes(currentNodeId))) {
    related.add("human");
    for (const nodeId of nervousDivisions) related.add(nodeId);
  }
  // Estas cenas reutilizam recortes da composição regional. O vínculo é de
  // apresentação e não cria uma relação anatômica entre sistemas completos.
  if (currentNodeId === HEAD_NODE_ID) {
    HEAD_ATLAS_LINKS.forEach((nodeId) => related.add(nodeId));
  } else if (HEAD_ATLAS_LINKS.some((nodeId) => nodeId === currentNodeId)) {
    related.add(HEAD_NODE_ID);
  }
  const reproductiveContexts = graph.getOutgoingRelations("reproductive-system")
    .filter(({ type }) => type === "associated_with").map(({ target }) => target);
  if (currentNodeId === "human" || reproductiveContexts.includes(currentNodeId)) {
    for (const context of reproductiveContexts) related.add(context);
    related.add("human");
  }
  for (const [systemId, sceneId] of SHARED_ORGAN_LINKS) {
    const shown = new Set(scenes.getScene(sceneId)?.assets.flatMap(({ objects = [] }) => objects.map(({ nodeId }) => nodeId)));
    if (!graph.getOutgoingRelations(systemId).some(({ target }) => shown.has(target))) continue;
    if (currentNodeId === systemId) related.add(sceneId);
    if (currentNodeId === sceneId) related.add(systemId);
  }
  // Destinos editoriais entre cenas de referência. As relações do grafo não dependem destas rotas.
  const integratedContexts = ["human", "female-reproductive-system", ...anatomySourceScenes];
  if (currentNodeId === ANATOMY_NODE_ID) integratedContexts.forEach((nodeId) => related.add(nodeId));
  else if (integratedContexts.includes(currentNodeId)) related.add(ANATOMY_NODE_ID);
  const destinations = Object.entries(ANATOMICAL_MODELS)
    .filter(([nodeId]) => nodeId !== currentNodeId && related.has(nodeId) && scenes.getScene(nodeId) !== undefined)
    .map(([nodeId, model]) => ({
      nodeId,
      label: nodeId === ANATOMY_NODE_ID && model.reference !== current.reference
        ? "Explorar atlas integrado BodyParts3D (outro referencial)"
        : model.reference !== current.reference
        ? `${nodeId === "human" ? "Ir ao" : "Explorar"} ${model.label} (${model.reference === "hra-female" ? "referência feminina HRA"
          : current.reference === "hra-female" && model.reference === "hra" ? "referência masculina HRA" : "outro modelo anatômico"})`
        : `Ver ${model.article ?? "o"} ${model.label} (${model.reference === "hra" ? "mesmo referencial HRA"
          : [HEAD_NODE_ID, ANATOMY_NODE_ID].some((id) => id === currentNodeId || id === nodeId) ? "outra composição BodyParts3D" : "mesmo modelo BodyParts3D"})`,
    }));
  const hasNervousTissue = graph.getOutgoingRelations(currentNodeId)
    .some(({ type, target }) => type === "composed_of" && target === "nervous-tissue");
  if ((currentNodeId === "brain" || currentNodeId === "peripheral-nervous-system")
    && hasNervousTissue && scenes.getScene("nervous-tissue")?.representation.kind === "schematic") {
    destinations.push({
      nodeId: "nervous-tissue",
      label: "Comparar com tecido nervoso (esquema do SNC, fora de escala)",
    });
  }
  return destinations;
}

/**
 * Estrutura exibida no painel: a selecionada, ou a da cena atual. As relações
 * são as declaradas no grafo, de saída e de entrada, lidas sem inferir
 * inversos. A exploração depende apenas de existir cena para o nó; uma
 * estrutura sem cena própria, mas desenhada como objeto da cena atual ou como
 * o conjunto das suas partes, é identificada como tal.
 */
export function describeStructure(
  graph: BiologicalGraph,
  scenes: SceneRegistry,
  nodeId: string,
  currentNodeId: string,
  selected: boolean,
  layers?: LayerControllerState,
): StructureView | undefined {
  const node = graph.getNode(nodeId);
  if (node === undefined) {
    return undefined;
  }
  const content = node.educationalContent;
  const scene = scenes.getScene(currentNodeId);
  const coverage = selectionCoverage(graph, scene, nodeId);
  const highlight = selected ? describeHighlight(scene, layers, nodeId, coverage) : undefined;
  const canFrame = selected && scene !== undefined && layers !== undefined && coverage.nodeIds.size > 0 &&
    !hiddenLayersOf(scene, layers, coverage.nodeIds).all;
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
          : coverage.kind === "aggregated" || isObjectOfScene(scene, nodeId)
            ? "represented"
            : "unavailable",
    ...(coverage.kind === "partial" || coverage.kind === "scene" ? { partlyShown: true } : {}),
    ...(highlight === undefined ? {} : { highlight }),
    ...(canFrame ? { canFrame } : {}),
  };
}

const isObjectOfScene = (scene: SceneDefinition | undefined, nodeId: string) =>
  scene?.assets.some(({ objects = [] }) => objects.some((object) => object.nodeId === nodeId)) ?? false;

const names = new Intl.ListFormat("pt-BR");

/** As partes de um conjunto, sem contar ele mesmo. */
function countOf(nodeIds: ReadonlySet<string>, wholeId: string): string {
  const count = nodeIds.size - (nodeIds.has(wholeId) ? 1 : 0);
  return `${count} ${count === 1 ? "parte destacada" : "partes destacadas"}`;
}

/**
 * O que o destaque mostra, em texto, sempre que não for a própria estrutura à
 * vista na cena: um conjunto, só uma parte, nada, ou algo em camada oculta.
 */
function describeHighlight(
  scene: SceneDefinition | undefined,
  layers: LayerControllerState | undefined,
  nodeId: string,
  { kind, nodeIds }: SelectionCoverage,
): string | undefined {
  if (scene === undefined || kind === "none") {
    return "Sem geometria nesta cena: nada é destacado.";
  }
  if (kind === "scene") {
    return "A cena inteira mostra esta estrutura, ou parte dela: nada é destacado em separado.";
  }
  const { hidden, all } = layers === undefined ? { hidden: [], all: false } : hiddenLayersOf(scene, layers, nodeIds);
  const hiddenLayers = hidden.length > 3 ? `${hidden.length} camadas` : `${hidden.length === 1 ? "a camada" : "as camadas"} ${names.format(hidden)}`;
  const sentences = [
    kind === "aggregated" ? `Seleção de conjunto: ${countOf(nodeIds, nodeId)} nesta cena.` : undefined,
    kind === "partial" ? "Só parte desta estrutura está modelada nesta cena, e é essa parte que se destaca." : undefined,
    hidden.length === 0
      ? undefined
      : `${all ? "Não está à vista" : "Parte não está à vista"}: ${hiddenLayers} não ${hidden.length === 1 ? "aparece" : "aparecem"} agora.`,
  ].filter((sentence) => sentence !== undefined);
  return sentences.length === 0 ? undefined : sentences.join(" ");
}

/** Vistas que a cena oferece e o que aconteceu com a câmera nela. */
export function describeCamera(scene: SceneDefinition | undefined, { nodeId, structure, canReturn, message }: DirectorState): CameraView | undefined {
  if (scene === undefined) {
    return undefined;
  }
  const here = nodeId === scene.nodeId;
  return {
    views: viewsOf(scene).map(({ id, label }) => ({ id, label })),
    note: isAnatomical(scene) ? ANATOMICAL_NOTE : GEOMETRIC_NOTE,
    canReturn: here && canReturn,
    message: here && structure === undefined ? message : undefined,
  };
}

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
