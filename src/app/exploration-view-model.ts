import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { BiologicalDomain, BiologicalNodeType } from "@/biology/graph/biological-node";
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
import { CAMERA_BAR_VIEWS, GEOMETRIC_LABELS, isAnatomical, viewsOf } from "./scene-views";
import { elsewhereOf, systemPresentation, unavailableSystems } from "./system-presentation";
import { systemsOf } from "./scale-navigation";
import { isLayerConcealed, isLayerRendered } from "@/rendering/layers/layer-visibility";
import { layerOpacity } from "@/rendering/layers/layer-transparency";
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
    breadcrumbs,
    canGoBack: navigation.history.length > 0,
  };
}

/** O que a interface sabe além do estado das camadas (Bloco 09.2). */
export interface LayersContext {
  /** Nome e nó de uma cena oferecida como "em outra cena"; sem cena, nada. */
  readonly sceneEntry?: (nodeId: string) => { readonly nodeId: string; readonly label: string } | undefined;
  /** Assets ainda carregando no Canvas. */
  readonly loadingAssets?: ReadonlySet<string>;
  /** A região em foco. */
  readonly focusedRegionId?: string | undefined;
}

export function describeLayers(
  scene: SceneDefinition | undefined,
  state: LayerControllerState,
  structuresByLayer?: ReadonlyMap<string, NonNullable<LayerView["structures"]>>,
  { sceneEntry = () => undefined, loadingAssets, focusedRegionId }: LayersContext = {},
): LayersView {
  const labels = new Map(scene?.layers.map((layer) => [layer.id, layer.label]));
  const layers: LayerView[] = state.layers.map((layer) => {
    const { layerId, visible, transparent } = layer;
    const concealed = isLayerConcealed(layer, state);
    return {
      id: layerId,
      label: labels.get(layerId) ?? layerId,
      visible,
      transparent,
      opacity: layerOpacity(layer),
      concealed,
      isolated: state.isolatedLayerId === layerId,
      ...(structuresByLayer !== undefined && (concealed || isLayerRendered(layer, state))
        ? { structures: structuresByLayer.get(layerId) ?? [] } : {}),
    };
  });
  const groups = scene?.layerGroups;
  const enclosingIds = new Set(state.layers.flatMap(({ enclosedBy }) => (enclosedBy === undefined ? [] : [enclosedBy])));
  const enclosing = layers.find(({ id }) => enclosingIds.has(id));
  const isolated = state.isolatedLayerId !== undefined || state.isolatedGroup !== undefined;
  const loadingLayers = new Set(scene?.assets.flatMap(({ assetId, layerId }) =>
    layerId !== undefined && loadingAssets?.has(assetId) === true ? [layerId] : []));
  const region = groups?.find(({ id, kind }) => kind === "region" && id === focusedRegionId);
  const inRegion = region === undefined ? undefined : new Set(region.layerIds);
  const extra = (group: LayerGroup): Partial<LayerGroupView> => ({
    ...(group.layerIds.some((id) => loadingLayers.has(id)) ? { loading: true } : {}),
    ...(inRegion === undefined ? {} : { inRegion: group.layerIds.some((id) => inRegion.has(id)) }),
    ...(group.kind === "system" ? { elsewhere: elsewhereOf(group.id).flatMap((id) => (id === scene?.nodeId ? [] : sceneEntry(id) ?? [])) } : {}),
  });
  const others = layers.filter(({ id }) => !enclosingIds.has(id));
  return {
    layers,
    ...(groups === undefined || groups.length === 0
      ? {}
      : {
          groups: {
            // A envolvente tem controle próprio: um sistema só com ela o repetiria.
            systems: groups.filter(({ kind, layerIds }) => kind === "system" && !layerIds.every((id) => enclosingIds.has(id)))
              .map((group) => ({ ...describeLayerGroup(group, scene!, state, layers), ...extra(group) })),
            regions: groups.filter(({ kind }) => kind === "region").map((group) => ({ ...describeLayerGroup(group, scene!, state, layers), ...extra(group) })),
            unavailable: unavailableSystems(scene!, sceneEntry),
          },
        }),
    canIsolate: scene?.capabilities.includes("isolate") ?? false,
    canMakeTransparent: scene?.capabilities.includes("transparent") ?? false,
    isolatedLayerId: state.isolatedLayerId,
    ...(region === undefined ? {} : { focusedRegionId: region.id }),
    ...(enclosing === undefined ? {} : {
      enclosing: {
        id: enclosing.id,
        label: enclosing.label,
        mode: enclosing.visible ? (enclosing.transparent ? "transparent" : "opaque") : "hidden",
        opacity: enclosing.opacity,
      },
    }),
    canShowAll: isolated || layers.some(({ visible }) => !visible) || enclosing?.transparent === false,
    canHideAll: others.some(({ visible }) => visible),
    empty: scene !== undefined && scene.assets.length > 0 && scene.assets.every(({ layerId }) => layerId !== undefined) === true &&
      state.layers.every((layer) => !isLayerRendered(layer, state)),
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
  const transparentByDefault = new Set(scene.layers.filter(({ initiallyTransparent }) => initiallyTransparent).map(({ id }) => id));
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
    opacity: Math.max(...members.map(({ opacity }) => opacity)),
    ...(group.kind === "system" ? systemPresentation(group.id) : {}),
    isolated,
    canShow: showable.some(({ visible }) => !visible),
    canRestore: (visibleOutsideGroup || visibleCount === 0 || members.some(({ id }) => !hiddenByDefault.has(id)))
      && members.some(({ id, visible, transparent }) => transparent !== transparentByDefault.has(id) || visible === hiddenByDefault.has(id)),
    canHide: visibleCount > 0 && visibleOutsideGroup,
    canIsolate: isolated || visibleCount > 0,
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
type AnatomicalReference = "hra" | "hra-female" | "bodyparts3d";
const ANATOMICAL_MODELS: Readonly<Record<string, { readonly reference: AnatomicalReference; readonly label: string }>> = {
  human: { reference: "hra", label: "Corpo humano" },
  [ANATOMY_NODE_ID]: { reference: "bodyparts3d", label: "Atlas integrado" },
  "skeletal-system": { reference: "bodyparts3d", label: "Atlas esquelético" },
  "muscular-system": { reference: "bodyparts3d", label: "Atlas muscular" },
  "musculoskeletal-system": { reference: "bodyparts3d", label: "Composição musculoesquelética" },
  "central-nervous-system": { reference: "hra", label: "Sistema nervoso central" },
  "peripheral-nervous-system": { reference: "bodyparts3d", label: "Sistema nervoso periférico" },
  brain: { reference: "bodyparts3d", label: "Encéfalo" },
  "spinal-cord": { reference: "hra", label: "Medula espinal" },
  [HEAD_NODE_ID]: { reference: "bodyparts3d", label: "Neuroanatomia da cabeça" },
  "cardiovascular-system": { reference: "hra", label: "Sistema cardiovascular" },
  "great-vessels": { reference: "bodyparts3d", label: "Grandes vasos e ramos" },
  "respiratory-system": { reference: "hra", label: "Sistema respiratório" },
  "digestive-system": { reference: "hra", label: "Sistema digestório" },
  "gastrointestinal-tract": { reference: "bodyparts3d", label: "Trato gastrointestinal" },
  "salivary-glands": { reference: "hra", label: "Glândulas salivares" },
  "urinary-system": { reference: "hra", label: "Sistema urinário" },
  "endocrine-system": { reference: "hra", label: "Sistema endócrino" },
  "adrenal-glands": { reference: "bodyparts3d", label: "Suprarrenais" },
  "cranial-endocrine-glands": { reference: "bodyparts3d", label: "Hipófise e pineal" },
  "lymphatic-system": { reference: "hra", label: "Sistema linfático" },
  "male-reproductive-system": { reference: "hra", label: "Sistema reprodutor masculino" },
  "male-genital-organs": { reference: "bodyparts3d", label: "Órgãos genitais masculinos" },
  "female-reproductive-system": { reference: "hra-female", label: "Sistema reprodutor feminino" },
};

/** Aviso, curto, de que o destino é de outro modelo anatômico. */
function changeOfReference(from: AnatomicalReference | undefined, to: AnatomicalReference | undefined): string {
  if (from === undefined || to === undefined || from === to) {
    return "";
  }
  return ` (${to === "hra-female" ? "referência feminina" : from === "hra-female" && to === "hra" ? "referência masculina" : "outro modelo anatômico"})`;
}

/** Nome curto da cena de um modelo anatômico (ex.: "Atlas esquelético"), ou o do nó. */
export function sceneLabel(graph: BiologicalGraph, nodeId: string): string {
  return ANATOMICAL_MODELS[nodeId]?.label ?? nameOf(graph, nodeId);
}

/**
 * Aviso curto do que a cena de destino é, quando muda algo em relação à atual:
 * outro modelo anatômico, outra referência, ou uma representação que não é um
 * modelo anatômico (esquema, reconstrução, estrutura molecular).
 */
export function sceneNote(scenes: SceneRegistry, currentNodeId: string, nodeId: string): string | undefined {
  const kind = describeRepresentationKind(scenes.getScene(nodeId));
  if (kind !== undefined) return kind;
  const change = changeOfReference(ANATOMICAL_MODELS[currentNodeId]?.reference, ANATOMICAL_MODELS[nodeId]?.reference);
  return change === "" ? undefined : `${change.slice(2, 3).toLocaleUpperCase("pt-BR")}${change.slice(3, -1)}`;
}

/** Uma cena oferecida "em outra cena", com o aviso do que ela é; sem cena, nada. */
export function sceneEntryOf(graph: BiologicalGraph, scenes: SceneRegistry, currentNodeId: string) {
  return (nodeId: string): { readonly nodeId: string; readonly label: string } | undefined => {
    if (scenes.getScene(nodeId) === undefined) return undefined;
    const note = sceneNote(scenes, currentNodeId, nodeId);
    return { nodeId, label: note === undefined ? sceneLabel(graph, nodeId) : `${sceneLabel(graph, nodeId)} (${note.toLocaleLowerCase("pt-BR")})` };
  };
}

/** Nome de um destino, com o aviso quando ele é de outro modelo anatômico que o da cena atual. */
export function destinationName(graph: BiologicalGraph, currentNodeId: string, nodeId: string): string {
  return `${nameOf(graph, nodeId)}${changeOfReference(ANATOMICAL_MODELS[currentNodeId]?.reference, ANATOMICAL_MODELS[nodeId]?.reference)}`;
}

/**
 * Atalhos entre modelos anatômicos ligados por uma relação declarada no grafo (em qualquer sentido). Não é
 * uma descida de escala: o rótulo diz se a troca muda de modelo ou continua no mesmo atlas.
 */
export function describeAnatomicalDestinations(
  graph: BiologicalGraph,
  scenes: SceneRegistry,
  currentNodeId: string,
): readonly { readonly nodeId: string; readonly label: string }[] {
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
    .map(([nodeId, { label, reference }]) => ({ nodeId, label: `${label}${changeOfReference(current.reference, reference)}` }));
  const hasNervousTissue = graph.getOutgoingRelations(currentNodeId)
    .some(({ type, target }) => type === "composed_of" && target === "nervous-tissue");
  if ((currentNodeId === "brain" || currentNodeId === "peripheral-nervous-system")
    && hasNervousTissue && scenes.getScene("nervous-tissue")?.representation.kind === "schematic") {
    destinations.push({
      nodeId: "nervous-tissue",
      label: "Tecido nervoso (esquema fora de escala)",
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
  const systems = systemsOf(graph, nodeId).map((id) => nameOf(graph, id));
  return {
    nodeId,
    name: node.name,
    selected,
    level: `${TYPE_LABELS[node.type]} · ${DOMAIN_LABELS[node.domain]}`,
    ...(systems.length === 0 ? {} : { systems: names.format(systems) }),
    summary: content?.summary,
    function: content?.function,
    characteristics: content?.characteristics ?? [],
    scale: node.scale ? describeScale(node.scale) : undefined,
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
  };
}

const isObjectOfScene = (scene: SceneDefinition | undefined, nodeId: string) =>
  scene?.assets.some(({ objects = [] }) => objects.some((object) => object.nodeId === nodeId)) ?? false;

const labelOf = (scene: SceneDefinition | undefined, layerId: string) =>
  (scene?.layers.find(({ id }) => id === layerId)?.label ?? layerId).toLocaleLowerCase("pt-BR");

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
  const { hidden, all, concealedBy } = layers === undefined
    ? { hidden: [], all: false, concealedBy: undefined }
    : hiddenLayersOf(scene, layers, nodeIds);
  const hiddenLayers = hidden.length > 3 ? `${hidden.length} camadas` : `${hidden.length === 1 ? "a camada" : "as camadas"} ${names.format(hidden)}`;
  const sentences = [
    kind === "aggregated" ? `Seleção de conjunto: ${countOf(nodeIds, nodeId)} nesta cena.` : undefined,
    kind === "partial" ? "Só parte desta estrutura está modelada nesta cena, e é essa parte que se destaca." : undefined,
    concealedBy === undefined ? undefined : `${all ? "Está" : "Parte está"} dentro da camada ${labelOf(scene, concealedBy)}, que está opaca.`,
    hidden.length === 0
      ? undefined
      : `${all ? "Não está à vista" : "Parte não está à vista"}: ${hiddenLayers} não ${hidden.length === 1 ? "aparece" : "aparecem"} agora.`,
  ].filter((sentence) => sentence !== undefined);
  return sentences.length === 0 ? undefined : sentences.join(" ");
}

/**
 * Vistas que a cena oferece e o que aconteceu com a câmera nela. O resultado
 * de enquadrar uma estrutura só vale com ela selecionada e as mesmas camadas.
 */
export function describeCamera(
  scene: SceneDefinition | undefined,
  { nodeId, structure, message }: DirectorState,
  selectedNodeId: string | undefined,
  layers: LayerControllerState,
): CameraView | undefined {
  if (!scene?.capabilities.some((capability) => capability === "rotate" || capability === "zoom")) {
    return undefined;
  }
  const here = nodeId === scene.nodeId;
  const valid = structure === undefined || (structure.nodeId === selectedNodeId && structure.layers === layers);
  // Nos modelos anatômicos, a dica diz a vista anatômica; nos demais, não há frente nem lado anatômico a nomear.
  const anatomical = isAnatomical(scene);
  return {
    views: viewsOf(scene).filter(({ id }) => CAMERA_BAR_VIEWS.includes(id)).map(({ id, label }) => ({
      id,
      label: GEOMETRIC_LABELS[id],
      ...(anatomical ? { detail: `Vista ${label.toLocaleLowerCase("pt-BR")}` } : {}),
    })),
    message: here && valid ? message : undefined,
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
  if (scene?.assets.length === 0 && representation?.kind === "schematic") return representation.note;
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

/** O mesmo, em poucas palavras, quando a cena não é um modelo anatômico de referência. */
export function describeRepresentationKind(scene: SceneDefinition | undefined): string | undefined {
  if (scene?.assets.length === 0) return "Modelo 3D indisponível";
  switch (scene?.representation.kind) {
    case undefined:
    case "reference-model":
      return undefined;
    case "reconstruction":
      return "Reconstrução experimental, em escala real";
    case "molecular-structure":
      return "Estrutura molecular experimental";
    case "schematic":
      return "Esquema do BioScale, fora de escala";
  }
}
