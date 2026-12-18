"use client";

import { memo, useCallback, useMemo, useSyncExternalStore } from "react";
import {
  ExplorationPanel,
  type ExplorationActions,
} from "@/components/experience/exploration-panel";
import {
  useAssetLoadStore,
  useBiologicalGraph,
  useCameraDirector,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
  useSceneTransitions,
} from "./experience-runtime-provider";
import {
  describeCamera,
  describeCredits,
  describeRepresentationKind,
  describeLayers,
  describeLayerStructures,
  describeNavigation,
  describeStructure,
  destinationName,
  sceneEntryOf,
} from "./exploration-view-model";
import type { ExperienceSnapshot } from "@/experience/engine/experience-snapshot";
import { navigateTo } from "@/experience/engine/navigate-to";
import { describeScales } from "./scale-navigation";
import { describeScenes } from "./scene-catalog";
import { createStructureSearch, revealStructure } from "./structure-search";
import type { ViewId } from "./scene-views";
import { useAssetLoadState } from "./use-asset-load-state";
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
 * quando só a pose muda, e um passo do zoom não o renderiza de novo.
 *
 * A região em foco é do CameraDirector, da cena atual: troca de cena e
 * restaurar a câmera a desfazem. Ela muda o contexto (câmera, sistemas e
 * cenas), não o grafo.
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
  const director = useCameraDirector();
  const directed = useSyncExternalStore(director.subscribe, director.getState, director.getState);
  const loadState = useAssetLoadState(useAssetLoadStore());
  // A região em foco é do diretor de câmera, e só vale na cena em que foi escolhida.
  const focusedRegionId = directed.nodeId === currentNodeId ? directed.region : undefined;

  const actions = useMemo<ExplorationActions>(
    () => ({
      onBack: () => runtime.experience.back(),
      onExplore: (nodeId) => {
        if (scenes.getScene(nodeId) !== undefined) {
          runtime.experience.enter(nodeId);
        }
      },
      // Integrado de 6461051 (Codex): voltar à escala da cena atual limpa a seleção.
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
      onFocusRegion: (groupId) => director.focusRegion(groupId),
      onShowAll: () => runtime.layers.showAll(),
      onHideAll: () => runtime.layers.hideAll(),
      onRestore: () => {
        runtime.layers.reset();
        runtime.selection.clearSelection();
        director.reset("Visualização restaurada.");
      },
      onResetCamera: () => director.reset(),
      onFrame: () => director.frame(),
      onShowView: (viewId) => director.showView(viewId as ViewId),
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
  const selectedNodeId = selection.selectedNodeId;
  const sceneEntry = sceneEntryOf(graph, scenes, currentNodeId);
  const navigationView = describeNavigation(graph, navigation);
  const previous = navigationView.breadcrumbs.at(-2);
  return (
    <ExplorationPanel
      navigation={{ ...navigationView, representationKind: describeRepresentationKind(scene) }}
      scales={{
        steps: describeScales(
          { graph, scenes, transitions, nameOf: (nodeId) => destinationName(graph, currentNodeId, nodeId) },
          navigation,
          selectedNodeId,
        ),
        back: navigationView.canGoBack ? previous?.name : undefined,
      }}
      structure={structure}
      layers={describeLayers(scene, layers, structuresByLayer, { sceneEntry, loadingAssets: loadState.loading, focusedRegionId })}
      scenes={describeScenes({
        graph,
        scenes,
        transitions,
        currentNodeId,
        selectedNodeId,
        region: scene?.layerGroups?.find(({ id }) => id === focusedRegionId),
      })}
      camera={describeCamera(scene, directed, selectedNodeId, layers)}
      credits={credits}
      actions={actions}
      search={search}
    />
  );
});
