"use client";

import { useMemo } from "react";
import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { SceneCapability } from "@/experience/scenes/scene-definition";
import {
  ExperienceCanvas,
  type CanvasInteraction,
  type CanvasPresentation,
} from "@/rendering/canvas/experience-canvas";
import type { LightingProfile } from "@/rendering/lighting/lighting-profile";
import {
  useBiologicalGraph,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
  useSceneTransitions,
} from "./experience-runtime-provider";
import { useExperienceSnapshot } from "./use-experience-snapshot";
import { useReducedMotion } from "./use-reduced-motion";

export interface ExperienceRenderingBridgeProps {
  /** Luz e recursos de estudo: só o laboratório do catálogo os informa. */
  readonly study?: { readonly lighting?: LightingProfile; readonly assets?: AssetCatalog };
}

const NO_CAPABILITIES: readonly SceneCapability[] = [];

/**
 * Ponte da aplicação para o rendering (ARCHITECTURE.md §17.4): lê o snapshot
 * da experiência, deriva a cena ativa e injeta no Canvas somente o que ele
 * interpreta, junto com o catálogo que resolve os assets da cena. O rendering
 * não conhece a aplicação, o runtime, o registry nem o snapshot completo.
 *
 * A cena ativa é `getScene(currentNode)`: a referência congelada do registry,
 * estável enquanto o nó não muda. A câmera é o `CameraState` do snapshot, o
 * alvo lógico aplicado pelo Camera Adapter (§17.5), e a seleção é a do
 * SelectionController. As props mantêm a referência enquanto não mudam.
 *
 * A política de interação é da aplicação: as capabilities da cena decidem se
 * há seleção, rotação e zoom. Os comandos devolvidos pelo rendering passam
 * pelo runtime: o clique seleciona (ou limpa a seleção) no
 * SelectionController, e o fim de um gesto grava a pose no CameraController.
 * Selecionar nunca navega.
 *
 * Modos (§12, ADR 0006): em Explore, o usuário controla seleção e câmera; em
 * Guided, a experiência controla cena, enquadramento e destaque, então não há
 * seleção nem gestos no Canvas, e as mudanças de pose são interpoladas. Com
 * `prefers-reduced-motion`, trocas e poses são imediatas.
 */
export function ExperienceRenderingBridge({ study }: ExperienceRenderingBridgeProps) {
  const { navigation, camera, layers, selection } = useExperienceSnapshot();
  const scene = useExperienceScenes().getScene(navigation.currentNode);
  const assets = useExperienceAssets();
  const runtime = useExperienceRuntime();
  const transitions = useSceneTransitions();
  const reducedMotion = useReducedMotion();
  const lighting = study?.lighting;
  const name = useBiologicalGraph().getNode(navigation.currentNode)?.name;
  const guided = navigation.mode === "guided";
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
    }),
    [capabilities, runtime],
  );
  const presentation = useMemo<CanvasPresentation>(
    () => ({
      reducedMotion,
      animateCamera: guided,
      layout: navigation.mode,
      label: name === undefined ? "Visualização 3D" : `Visualização 3D: ${name}`,
      ...(lighting === undefined ? {} : { lighting }),
    }),
    [reducedMotion, guided, navigation.mode, name, lighting],
  );

  return (
    <ExperienceCanvas
      scene={scene}
      camera={camera}
      layers={layers}
      assets={study?.assets ?? assets}
      selectedNodeId={selection.selectedNodeId}
      interaction={interaction}
      transitions={transitions}
      presentation={presentation}
    />
  );
}
