"use client";

import { ExperienceCanvas } from "@/rendering/canvas/experience-canvas";
import { useExperienceAssets, useExperienceScenes } from "./experience-runtime-provider";
import { useExperienceSnapshot } from "./use-experience-snapshot";

/**
 * Ponte da aplicação para o rendering (ARCHITECTURE.md §17.4): lê o snapshot
 * da experiência, deriva a cena ativa e injeta no Canvas somente o que ele
 * interpreta, junto com o catálogo que resolve os assets da cena. O rendering
 * não conhece a aplicação, o runtime, o registry nem o snapshot completo.
 *
 * A cena ativa é `getScene(currentNode)`: a referência congelada do registry,
 * estável enquanto o nó não muda. A câmera é o `CameraState` do snapshot, o
 * alvo lógico aplicado pelo Camera Adapter (§17.5). Usa o snapshot completo,
 * então renderiza de novo quando qualquer parte muda; as props `scene`,
 * `camera` e `layers` mantêm a referência enquanto não mudam, e o catálogo é a
 * mesma instância durante toda a montagem.
 */
export function ExperienceRenderingBridge() {
  const { navigation, camera, layers } = useExperienceSnapshot();
  const scene = useExperienceScenes().getScene(navigation.currentNode);
  const assets = useExperienceAssets();
  return <ExperienceCanvas scene={scene} camera={camera} layers={layers} assets={assets} />;
}
