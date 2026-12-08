"use client";

import { Canvas } from "@react-three/fiber";
import { useMemo, useReducer, useState } from "react";
import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { CameraState } from "@/experience/camera/camera-state";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import {
  INITIAL_ASSET_LOAD_STATE,
  reduceAssetLoadState,
  type AssetLoading,
} from "@/rendering/assets/asset-load-state";
import { clearLoadedAsset } from "@/rendering/assets/asset-model";
import { CameraAdapter } from "@/rendering/camera/camera-adapter";
import { SceneManager } from "@/rendering/scenes/scene-manager";
import { AssetLoadStatus } from "./asset-load-status";

export interface ExperienceCanvasProps {
  /** Cena ativa derivada pela aplicação; `undefined` quando não há cena registrada. */
  readonly scene: SceneDefinition | undefined;
  /** Alvo lógico da câmera (CameraController), injetado pela aplicação. */
  readonly camera: CameraState;
  /** Estado lógico das layers da cena ativa, injetado pela aplicação. */
  readonly layers: LayerControllerState;
  /** Catálogo que resolve os assets da cena, injetado pela aplicação. */
  readonly assets: AssetCatalog;
}

/**
 * Canvas 3D persistente da experiência (ARCHITECTURE.md §17). Existe uma
 * única instância, montada pela aplicação; as cenas são montadas dentro dele
 * pelo SceneManager, sem recriar o contexto WebGL.
 *
 * Recebe apenas o que interpreta (§17.4): a cena ativa, a câmera lógica, as
 * layers e o catálogo de assets. Não conhece o runtime, o registry nem o
 * snapshot completo. A câmera do Canvas não tem valores próprios: o
 * CameraAdapter aplica a câmera lógica. As luzes são técnicas.
 *
 * O estado de carregamento dos assets é estado transitório do rendering,
 * mantido aqui e apresentado no DOM sobre o Canvas; uma nova tentativa limpa
 * do cache os recursos que falharam e remonta os assets.
 */
export function ExperienceCanvas({ scene, camera, layers, assets }: ExperienceCanvasProps) {
  const [loadState, report] = useReducer(reduceAssetLoadState, INITIAL_ASSET_LOAD_STATE);
  const [attempt, setAttempt] = useState(0);
  const loading = useMemo<AssetLoading>(() => ({ attempt, report }), [attempt, report]);

  const retry = () => {
    for (const descriptor of loadState.failed.values()) {
      clearLoadedAsset(descriptor);
    }
    setAttempt((current) => current + 1);
  };

  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <Canvas>
        <CameraAdapter camera={camera} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 4]} intensity={1.2} />
        <SceneManager scene={scene} layers={layers} assets={assets} loading={loading} />
      </Canvas>
      <AssetLoadStatus state={loadState} onRetry={retry} />
    </div>
  );
}
