"use client";

import Link from "next/link";

import { memo, useCallback, useMemo, useSyncExternalStore } from "react";
import {
  ExplorationPanel,
  type ExplorationActions,
} from "@/components/experience/exploration-panel";
import {
  useBiologicalGraph,
  useCameraDirector,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
  useSceneTransitions,
} from "./experience-runtime-provider";
import {
  describeAnatomicalDestinations,
  describeCamera,
  describeCredits,
  describeDirectDestination,
  describeRepresentation,
  describeRepresentationKind,
  describeLayers,
  describeLayerStructures,
  describeNavigation,
  describeStructure,
  destinationName,
} from "./exploration-view-model";
import type { ExperienceSnapshot } from "@/experience/engine/experience-snapshot";
import type { NavigationState } from "@/experience/navigation/navigation-state";
import { navigateTo } from "@/experience/engine/navigate-to";
import { describeScales } from "./scale-navigation";
import { createStructureSearch, revealStructure } from "./structure-search";
import { moveCamera } from "@/rendering/camera/move-camera";
import { describeView, isAnatomical, type ViewId } from "./scene-views";
import { useExperienceSnapshot } from "./use-experience-snapshot";

/**
 * Interface de exploração (ARCHITECTURE.md §17.8): lê o snapshot, o grafo, as
 * cenas e o catálogo, e liga os comandos do painel ao runtime.
 *
 * - Selecionar e consultar uma estrutura usam o SelectionController; nunca
 *   navegam.
 * - Explorar, voltar e retornar ao percurso passam pelo ExperienceController,
 *   que mantém navegação, câmera e layers coerentes. A exploração só é
 *   oferecida quando há cena para a estrutura.
 * - Layers e câmera usam apenas as operações permitidas pelo runtime.
 *
 * Quando nada está selecionado, o painel mostra a estrutura da cena atual.
 * Só existe em Explore Mode; em Guided Mode, a jornada tem a sua interface.
 *
 * O painel não depende da câmera: os estados que ele lê mantêm a referência
 * quando só a pose muda, e um passo do zoom não o renderiza de novo. Só a
 * leitura da vista atual, um texto à parte, acompanha a pose.
 */
export function ExplorationInterface() {
  const { navigation, selection, layers } = useExperienceSnapshot();
  return <ExplorationContent navigation={navigation} selection={selection} layers={layers} />;
}

const ExplorationContent = memo(function ExplorationContent({
  navigation,
  selection,
  layers,
}: Pick<ExperienceSnapshot, "navigation" | "selection" | "layers">) {
  const runtime = useExperienceRuntime();
  const scenes = useExperienceScenes();
  const graph = useBiologicalGraph();
  const assets = useExperienceAssets();
  const transitions = useSceneTransitions();
  const currentNodeId = navigation.currentNode;
  const scene = scenes.getScene(currentNodeId);
  const capabilities = scene?.capabilities ?? [];
  const director = useCameraDirector();
  const directed = useSyncExternalStore(director.subscribe, director.getState, director.getState);

  const actions = useMemo<ExplorationActions>(
    () => ({
      onBack: () => runtime.experience.back(),
      onReturnTo: (index) => runtime.experience.returnToBreadcrumb(index),
      onExplore: (nodeId) => {
        if (scenes.getScene(nodeId) !== undefined) {
          runtime.experience.enter(nodeId);
        }
      },
      onGoToScale: (nodeId) => {
        if (navigateTo(runtime, nodeId) === "unchanged") runtime.selection.clearSelection();
      },
      onConsult: (nodeId) => runtime.selection.select(nodeId),
      onFind: ({ nodeId, sceneId }) => {
        if (sceneId !== undefined) {
          navigateTo(runtime, sceneId);
        }
        const { currentNode } = runtime.navigation.getState();
        const scene = scenes.getScene(currentNode);
        if (nodeId === currentNode) {
          runtime.selection.clearSelection();
        } else {
          runtime.selection.select(nodeId);
          if (scene !== undefined) {
            revealStructure(graph, scene, runtime.layers, nodeId);
          }
        }
      },
      onClearSelection: () => runtime.selection.clearSelection(),
      onSetVisibility: (layerId, visible) => runtime.layers.setVisibility(layerId, visible),
      onSetTransparent: (layerId, transparent) => runtime.layers.setTransparent(layerId, transparent),
      onSetOpacity: (layerId, opacity) => runtime.layers.setOpacity(layerId, opacity),
      onSeeThrough: (layerId) => {
        runtime.layers.setTransparent(layerId, true);
        runtime.layers.setVisibility(layerId, true);
      },
      onIsolate: (layerId) =>
        layerId === undefined ? runtime.layers.clearIsolation() : runtime.layers.isolate(layerId),
      onShowGroup: (groupId) => runtime.layers.showGroup(groupId),
      onHideGroup: (groupId) => runtime.layers.hideGroup(groupId),
      onSetGroupOpacity: (groupId, opacity) => runtime.layers.setGroupOpacity(groupId, opacity),
      onResetGroup: (groupId) => runtime.layers.resetGroup(groupId),
      onIsolateGroup: (groupId) =>
        groupId === undefined ? runtime.layers.clearIsolation() : runtime.layers.isolateGroup(groupId),
      onShowAll: () => runtime.layers.showAll(),
      onHideAll: () => runtime.layers.hideAll(),
      onRestore: () => {
        runtime.layers.reset();
        runtime.selection.clearSelection();
        director.reset();
      },
      onResetCamera: () => director.reset(),
      onFrame: () => director.frame(),
      onShowView: (viewId) => director.showView(viewId as ViewId),
      onPreviousView: () => director.previous(),
      onMoveCamera: (move) => {
        const preset = scenes.getScene(runtime.navigation.getState().currentNode)?.camera;
        if (preset !== undefined) {
          const { position, target } = moveCamera(runtime.camera.getState(), preset, move);
          runtime.camera.setPositionAndTarget(position, target);
        }
      },
    }),
    [runtime, scenes, graph, director],
  );
  const find = useMemo(() => createStructureSearch(graph, scenes), [graph, scenes]);
  const search = useCallback((query: string) => find(query, scenes.getScene(currentNodeId)), [find, scenes, currentNodeId]);
  const credits = useMemo(() => describeCredits(assets), [assets]);
  const structuresByLayer = useMemo(
    () => describeLayerStructures(graph, scenes.getScene(currentNodeId)),
    [graph, scenes, currentNodeId],
  );

  // Em Guided Mode, a experiência conduz e a interface é a da jornada (ADR 0006).
  if (navigation.mode === "guided") {
    return null;
  }

  const shownNodeId = selection.selectedNodeId ?? navigation.currentNode;
  const structure = describeStructure(
    graph,
    scenes,
    shownNodeId,
    navigation.currentNode,
    selection.selectedNodeId !== undefined,
    layers,
  );
  const scalesOf = (at: Pick<NavigationState, "currentNode" | "history">) =>
    describeScales({ graph, scenes, transitions, nameOf: (nodeId) => destinationName(graph, currentNodeId, nodeId) }, at);
  return (
    <ExplorationPanel
      navigation={{
        ...describeNavigation(graph, navigation),
        representation: describeRepresentation(scene),
        representationKind: describeRepresentationKind(scene),
        // Descida declarada pelas transições (ex.: corpo → medula, neurônio → corpo celular).
        directDestination: describeDirectDestination(graph, transitions, navigation.currentNode),
        relatedDestinations: describeAnatomicalDestinations(graph, scenes, navigation.currentNode),
      }}
      scales={scalesOf(selection.selectedNodeId ? { currentNode: shownNodeId, history: [] } : navigation)}
      comparison={currentNodeId === "neuron" ? (
        <>
          <button type="button" onClick={() => actions.onExplore("neuronal-cell-body")}>Ver esquema do corpo celular</button>
          <Link prefetch={false} href="/scientific/comparativo-rato">Comparar com motoneurônio de rato</Link>
        </>
      ) : currentNodeId === "neuronal-cell-body" || currentNodeId === "nucleus" ? (
        <Link prefetch={false} href="/scientific/hela">Comparar com uma célula HeLa</Link>
      ) : undefined}
      structure={structure && {
        ...structure,
        scales: scalesOf({ currentNode: shownNodeId, history: [] }).filter(({ state }) => state === "available"),
      }}
      layers={describeLayers(scene, layers, structuresByLayer)}
      hints={{
        select: capabilities.includes("select"),
        rotate: capabilities.includes("rotate"),
        zoom: capabilities.includes("zoom"),
      }}
      camera={describeCamera(scene, directed, selection.selectedNodeId, layers)}
      orientation={scene !== undefined && isAnatomical(scene) ? <CurrentView /> : undefined}
      credits={credits}
      actions={actions}
      search={search}
    />
  );
});

/** De onde se vê o modelo, em palavras: o mesmo que o indicador de orientação mostra. */
function CurrentView() {
  const { position, target } = useExperienceSnapshot().camera;
  return `${describeView(position, target)}.`;
}
