"use client";

import { useLayoutEffect, useMemo } from "react";
import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { SceneCapability } from "@/experience/scenes/scene-definition";
import {
  ExperienceCanvas,
  type CanvasInteraction,
  type CanvasPresentation,
} from "@/rendering/canvas/experience-canvas";
import { NO_INSETS } from "@/rendering/camera/framing";
import type { LightingProfile } from "@/rendering/lighting/lighting-profile";
import type { HighlightProfile } from "@/rendering/selection/selection-highlight";
import { BODY_CANDIDATE, CANDIDATE_LIGHTING } from "./body-candidate";
import {
  useBiologicalGraph,
  useAssetLoadStore,
  useCameraDirector,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
  useSceneTransitions,
} from "./experience-runtime-provider";
import styles from "./unavailable.module.css";
import { compassOf } from "./scene-views";
import { SelectionAnnotation } from "./selection-annotation";
import { selectionCoverage } from "./selection-coverage";
import { useExperienceSnapshot } from "./use-experience-snapshot";
import { useReducedMotion } from "./use-reduced-motion";
import { useViewInsets } from "./use-view-insets";

export interface ExperienceRenderingBridgeProps {
  /** Luz, destaque, recursos e enquadramento de estudo: só o laboratório do catálogo os informa. */
  readonly study?: {
    readonly lighting?: LightingProfile;
    readonly highlight?: HighlightProfile;
    readonly assets?: AssetCatalog;
    /** `original`: o preset da cena no centro do Canvas, sem considerar a interface. */
    readonly framing?: "original";
    /** Como se o sistema pedisse movimento reduzido. */
    readonly reducedMotion?: boolean;
  };
}

const NO_CAPABILITIES: readonly SceneCapability[] = [];
const NOTHING_SELECTED: ReadonlySet<string> = new Set<string>();

/**
 * Ponte da aplicação para o rendering (ARCHITECTURE.md §17.4): lê o snapshot
 * da experiência, deriva a cena ativa e injeta no Canvas somente o que ele
 * interpreta, junto com o catálogo que resolve os assets da cena. O rendering
 * não conhece a aplicação, o runtime, o registry nem o snapshot completo.
 *
 * A cena ativa é `getScene(currentNode)`: a referência congelada do registry,
 * estável enquanto o nó não muda. A câmera é o `CameraState` do snapshot, o
 * alvo lógico aplicado pelo Camera Adapter (§17.5), e a seleção é a do
 * SelectionController, traduzida nas estruturas que a cena desenha dela. As
 * props mantêm a referência enquanto não mudam.
 *
 * A política de interação é da aplicação: as capabilities da cena decidem se
 * há seleção, rotação e zoom. Os comandos devolvidos pelo rendering passam
 * pelo runtime: o clique seleciona (ou limpa a seleção) no
 * SelectionController, e o fim de um gesto grava a pose no CameraController.
 * Selecionar nunca navega.
 *
 * Modos (§12, ADR 0006): em Explore, o usuário controla seleção e câmera; em
 * Guided, a experiência controla cena, enquadramento e destaque, então não há
 * seleção nem gestos no Canvas, e as mudanças de pose são interpoladas. Em
 * Explore, só as ações de enquadramento o são. Com `prefers-reduced-motion`,
 * trocas e poses são imediatas.
 *
 * O enquadramento é do CameraDirector, a quem a ponte informa o Canvas e a
 * área que a interface deixa livre.
 */
export function ExperienceRenderingBridge({ study }: ExperienceRenderingBridgeProps) {
  const { navigation, camera, layers, selection } = useExperienceSnapshot();
  const scene = useExperienceScenes().getScene(navigation.currentNode);
  const assets = useExperienceAssets();
  const runtime = useExperienceRuntime();
  const transitions = useSceneTransitions();
  const reducedMotion = useReducedMotion() || study?.reducedMotion === true;
  const lighting = study?.lighting ?? (BODY_CANDIDATE ? CANDIDATE_LIGHTING : undefined);
  const highlight = study?.highlight;
  const graph = useBiologicalGraph();
  const name = graph.getNode(navigation.currentNode)?.name;
  const { selectedNodeId } = selection;
  const selectedNodeIds = useMemo(
    () => (selectedNodeId === undefined ? NOTHING_SELECTED : selectionCoverage(graph, scene, selectedNodeId).nodeIds),
    [graph, scene, selectedNodeId],
  );
  const guided = navigation.mode === "guided";
  const director = useCameraDirector();
  const loads = useAssetLoadStore();
  const freeInsets = useViewInsets(navigation.mode);
  const originalFraming = study?.framing === "original";
  const insets = originalFraming ? NO_INSETS : freeInsets;
  const animateCamera = guided || director.isExplicit(camera);
  const compass = guided ? undefined : compassOf(scene);
  // Só o que a cena desenha tem onde prender o rótulo.
  const labelled = guided || selectedNodeIds.size === 0 ? undefined : selectedNodeId;
  const annotation = useMemo(
    () => (labelled === undefined ? undefined : <SelectionAnnotation nodeId={labelled} />),
    [labelled],
  );
  const capabilities = guided ? NO_CAPABILITIES : (scene?.capabilities ?? NO_CAPABILITIES);

  const interaction = useMemo<CanvasInteraction>(
    () => ({
      select: capabilities.includes("select"),
      rotate: capabilities.includes("rotate"),
      zoom: capabilities.includes("zoom"),
      onSelect: (nodeId) => {
        if (nodeId === undefined) {
          runtime.selection.clearSelection();
        } else {
          runtime.selection.select(nodeId);
        }
      },
      onCameraChange: (position, target) => runtime.camera.setPositionAndTarget(position, target),
      onResize: director.setViewport,
      onSurvey: director.setSurvey,
      onLoadState: loads.publish,
    }),
    [capabilities, runtime, director, loads],
  );
  // Antes da pintura: a cena nova, a janela redimensionada e o modo recebem o enquadramento da área útil.
  useLayoutEffect(() => {
    director.setInsets(originalFraming ? undefined : insets);
    director.settle();
  }, [director, insets, originalFraming, scene, camera, guided]);
  const presentation = useMemo<CanvasPresentation>(
    () => ({
      reducedMotion,
      animateCamera,
      insets,
      compass,
      annotation,
      layout: navigation.mode,
      label: name === undefined ? "Visualização 3D" : `Visualização 3D: ${name}`,
      ...(lighting === undefined ? {} : { lighting }),
      ...(highlight === undefined ? {} : { highlight }),
    }),
    [reducedMotion, animateCamera, insets, compass, annotation, navigation.mode, name, lighting, highlight],
  );

  return (
    <>
    {scene?.nodeId === "neuron" && scene.assets.length === 0 && (
      <div className={styles.notice} data-guided={guided} role="status">
        <div>
          <strong>Motoneurônio humano · 3D indisponível</strong>
          <p>Ainda não há um traçado humano com origem, escala e licença verificadas no acervo.</p>
        </div>
      </div>
    )}
    <ExperienceCanvas
      scene={scene}
      camera={camera}
      layers={layers}
      assets={study?.assets ?? assets}
      selectedNodeIds={selectedNodeIds}
      interaction={interaction}
      transitions={transitions}
      presentation={presentation}
    />
    </>
  );
}
