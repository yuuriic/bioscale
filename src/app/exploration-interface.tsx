"use client";

import { memo, useMemo, useSyncExternalStore } from "react";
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
  describeLayers,
  describeLayerStructures,
  describeNavigation,
  describeStructure,
} from "./exploration-view-model";
import type { ExperienceSnapshot } from "@/experience/engine/experience-snapshot";
import { BackgroundSwitch } from "./background-preference";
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
      onConsult: (nodeId) => runtime.selection.select(nodeId),
      onClearSelection: () => runtime.selection.clearSelection(),
      onSetVisibility: (layerId, visible) => runtime.layers.setVisibility(layerId, visible),
      onSetTransparent: (layerId, transparent) => runtime.layers.setTransparent(layerId, transparent),
      onIsolate: (layerId) =>
        layerId === undefined ? runtime.layers.clearIsolation() : runtime.layers.isolate(layerId),
      onShowGroup: (groupId, includeOptional) => runtime.layers.showGroup(groupId, includeOptional),
      onHideGroup: (groupId) => runtime.layers.hideGroup(groupId),
      onSetGroupTransparent: (groupId, transparent) => runtime.layers.setGroupTransparent(groupId, transparent),
      onResetGroup: (groupId) => runtime.layers.resetGroup(groupId),
      onIsolateGroup: (groupId) =>
        groupId === undefined ? runtime.layers.clearIsolation() : runtime.layers.isolateGroup(groupId),
      onResetLayers: () => runtime.layers.reset(),
      onResetCamera: () => director.reset(),
      onFrameModel: () => director.frameModel(),
      onFrameSelection: () => director.frameSelection(),
      onShowView: (viewId) => director.showView(viewId as ViewId),
      onPreviousView: () => director.previous(),
      onMoveCamera: (move) => {
        const preset = scenes.getScene(runtime.navigation.getState().currentNode)?.camera;
        if (preset !== undefined) {
          const { position, target } = moveCamera(runtime.camera.getState(), preset, move);
          runtime.camera.setPositionAndTarget(position, target);
        }
      },
      onFocusGroup: (groupId) => director.focusGroup(groupId),
    }),
    [runtime, scenes, director],
  );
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
  const framed = directed.structure;
  const framing = directed.nodeId === currentNodeId && framed?.nodeId === shownNodeId && framed.layers === layers
    ? directed.message
    : undefined;
  return (
    <ExplorationPanel
      navigation={{
        ...describeNavigation(graph, navigation),
        representation: describeRepresentation(scene),
        // Descida declarada pelas transições (ex.: corpo → medula, neurônio → corpo celular).
        directDestination: describeDirectDestination(graph, transitions, navigation.currentNode),
        relatedDestinations: describeAnatomicalDestinations(graph, scenes, navigation.currentNode),
      }}
      structure={structure && framing !== undefined ? { ...structure, framing } : structure}
      layers={describeLayers(scene, layers, structuresByLayer)}
      hints={{
        select: capabilities.includes("select"),
        rotate: capabilities.includes("rotate"),
        zoom: capabilities.includes("zoom"),
      }}
      camera={describeCamera(scene, directed)}
      orientation={scene !== undefined && isAnatomical(scene) ? <CurrentView /> : undefined}
      credits={credits}
      actions={actions}
      appearance={<BackgroundSwitch />}
    />
  );
});

/** De onde se vê o modelo, em palavras: o mesmo que o indicador de orientação mostra. */
function CurrentView() {
  const { position, target } = useExperienceSnapshot().camera;
  return `${describeView(position, target)}.`;
}
