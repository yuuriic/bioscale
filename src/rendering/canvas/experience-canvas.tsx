"use client";

import { Canvas } from "@react-three/fiber";
import { memo, useMemo, useReducer, useRef, useState } from "react";
import { ACESFilmicToneMapping, NeutralToneMapping } from "three";
import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { CameraState } from "@/experience/camera/camera-state";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition, Vec3 } from "@/experience/scenes/scene-definition";
import type { SceneTransition } from "@/experience/transitions/scene-transition";
import {
  INITIAL_ASSET_LOAD_STATE,
  reduceAssetLoadState,
  type AssetLoading,
} from "@/rendering/assets/asset-load-state";
import { clearLoadedAsset } from "@/rendering/assets/asset-model";
import { CameraAdapter } from "@/rendering/camera/camera-adapter";
import { ExplorationControls } from "@/rendering/camera/exploration-controls";
import { SCIENTIFIC_LIGHTING, type LightingProfile } from "@/rendering/lighting/lighting-profile";
import { LightRig } from "@/rendering/lighting/light-rig";
import { SceneManager as SceneComposition } from "@/rendering/scenes/scene-manager";
import { initialPresentation, retarget } from "@/rendering/transitions/presentation-machine";
import { TransitionDriver } from "@/rendering/transitions/transition-driver";
import type { AssetSelection } from "@/rendering/selection/selection-highlight";
import { AssetLoadStatus } from "./asset-load-status";
import { redrawOnContextRestored } from "./context-recovery";
import { WebGLBoundary } from "./webgl-boundary";
import { pointerEvents } from "./pointer-events";
import styles from "./experience-canvas.module.css";

/**
 * A cena montada não depende da câmera: um passo do zoom ou um gesto, que só
 * mudam a pose, não reconcilia de novo os assets da cena.
 */
const SceneManager = memo(SceneComposition);

/** Renderizador: só a curva de tons muda do padrão do R3F, que é a ACES. */
const RENDERER = {
  neutral: { toneMapping: NeutralToneMapping },
  aces: { toneMapping: ACESFilmicToneMapping },
} as const;

/**
 * Interações que a cena atual permite, decididas pela aplicação a partir das
 * capabilities da cena, e os comandos que o rendering devolve a ela. O
 * rendering não escreve no Experience Engine.
 */
export interface CanvasInteraction {
  readonly select: boolean;
  readonly rotate: boolean;
  readonly zoom: boolean;
  /** Clique numa estrutura selecionável, ou em nada selecionável (`undefined`). */
  readonly onSelect: (nodeId: string | undefined) => void;
  /** Pose da câmera ao fim de um gesto de exploração. */
  readonly onCameraChange: (position: Vec3, target: Vec3) => void;
}

/** Preferências de apresentação decididas pela aplicação. */
export interface CanvasPresentation {
  /** `prefers-reduced-motion`: trocas de cena e de pose imediatas. */
  readonly reducedMotion: boolean;
  /** Interpolar mudanças da pose lógica (Guided Mode); em Explore, a pose salta. */
  readonly animateCamera: boolean;
  /** Define o espaço reservado para o painel ou a narrativa em telas estreitas. */
  readonly layout: "guided" | "explore";
  /** Nome acessível da visualização 3D. */
  readonly label: string;
  /** Iluminação de estudo, só no catálogo; o produto usa a do BioScale. */
  readonly lighting?: LightingProfile;
}

export interface ExperienceCanvasProps {
  /** Cena ativa derivada pela aplicação; `undefined` quando não há cena registrada. */
  readonly scene: SceneDefinition | undefined;
  /** Alvo lógico da câmera (CameraController), injetado pela aplicação. */
  readonly camera: CameraState;
  /** Estado lógico das layers da cena ativa, injetado pela aplicação. */
  readonly layers: LayerControllerState;
  /** Catálogo que resolve os assets da cena, injetado pela aplicação. */
  readonly assets: AssetCatalog;
  /** Seleção lógica (SelectionController), destacada na cena. */
  readonly selectedNodeId: string | undefined;
  readonly interaction: CanvasInteraction;
  /** Transições declaradas entre cenas (dado puro da experiência). */
  readonly transitions: readonly SceneTransition[];
  readonly presentation: CanvasPresentation;
}

/**
 * Canvas 3D persistente da experiência (ARCHITECTURE.md §17). Existe uma
 * única instância, montada pela aplicação; as cenas são montadas dentro dele
 * pelo SceneManager, sem recriar o contexto WebGL.
 *
 * Recebe apenas o que interpreta (§17.4): a cena ativa, a câmera lógica, as
 * layers, o catálogo de assets, a seleção e as interações permitidas. Não
 * conhece o runtime, o registry nem o snapshot completo. A câmera do Canvas
 * não tem valores próprios: o CameraAdapter aplica a câmera lógica, e os
 * controles de exploração devolvem a pose ao fim de cada gesto.
 *
 * O Canvas é transparente: o fundo é o da página, e nada dele é desenhado aqui.
 *
 * Renderiza sob demanda (`frameloop="demand"`): um frame é desenhado quando o
 * R3F reconcilia mudanças ou quando câmera, controles, transparência e
 * destaque pedem `invalidate`. Nada é desenhado continuamente com a cena
 * parada.
 *
 * O estado de carregamento dos assets é estado transitório do rendering,
 * mantido aqui e apresentado no DOM sobre o Canvas; uma nova tentativa limpa
 * do cache os recursos que falharam e remonta os assets.
 */
export function ExperienceCanvas({
  scene,
  camera,
  layers,
  assets,
  selectedNodeId,
  interaction,
  transitions,
  presentation: { reducedMotion, animateCamera, layout, label, lighting = SCIENTIFIC_LIGHTING },
}: ExperienceCanvasProps) {
  const [loadState, report] = useReducer(reduceAssetLoadState, INITIAL_ASSET_LOAD_STATE);
  const [attempt, setAttempt] = useState(0);
  const loading = useMemo<AssetLoading>(() => ({ attempt, report }), [attempt, report]);
  // Apresentação da troca de cena (§17.10): ajustada durante o render quando
  // a cena ou as layers lógicas mudam; as fases avançam no TransitionDriver.
  const [presentation, setPresentation] = useState(() => initialPresentation(scene, layers));
  const [observed, setObserved] = useState({ scene, layers, reducedMotion });
  if (observed.scene !== scene || observed.layers !== layers || observed.reducedMotion !== reducedMotion) {
    setObserved({ scene, layers, reducedMotion });
    setPresentation((current) =>
      retarget(current, { scene, layers, previousLayers: observed.layers, transitions, reducedMotion }),
    );
  }
  const idle = presentation.phase === "idle";
  const appliedRef = useRef<CameraState>(camera);
  const viewRef = useRef<HTMLDivElement>(null);

  // Nenhuma interação durante a troca: a câmera e a cena desenhada são da apresentação.
  const { onSelect, onCameraChange } = interaction;
  const select = interaction.select && idle;
  const rotate = interaction.rotate && idle;
  const zoom = interaction.zoom && idle;
  const selection = useMemo<AssetSelection>(
    () => ({ selectedNodeId, onPick: select ? onSelect : undefined }),
    [selectedNodeId, select, onSelect],
  );

  const retry = () => {
    for (const descriptor of loadState.failed.values()) {
      clearLoadedAsset(descriptor);
    }
    setAttempt((current) => current + 1);
  };

  return (
    <>
      <div className={styles.viewport} data-layout={layout}>
        <WebGLBoundary>
          {/* Troca de cena: o TransitionDriver esmaece o modelo aqui, sem render do React; o fundo da página fica. */}
          <div ref={viewRef} className={styles.view}>
            <Canvas
              frameloop="demand"
              gl={RENDERER[lighting.toneMapping]}
              events={pointerEvents}
              onCreated={redrawOnContextRestored}
              role="img"
              aria-label={label}
              onPointerMissed={() => {
                // Clique sem estrutura interativa sob o ponteiro: nada selecionável.
                if (select) {
                  onSelect(undefined);
                }
              }}
            >
              <CameraAdapter camera={camera} suspended={!idle} animate={animateCamera && !reducedMotion} appliedRef={appliedRef} />
              <TransitionDriver
                presentation={presentation}
                onAdvance={setPresentation}
                scene={scene}
                layers={layers}
                camera={camera}
                transitions={transitions}
                pending={loadState.loading.size}
                viewRef={viewRef}
                appliedRef={appliedRef}
              />
              <ExplorationControls
                camera={camera}
                preset={presentation.displayed?.camera}
                rotate={rotate}
                zoom={zoom}
                onChange={onCameraChange}
              />
              <LightRig fill={lighting.fill} lights={lighting.lights} />
              <SceneManager
                scene={presentation.displayed}
                layers={presentation.displayedLayers}
                assets={assets}
                loading={loading}
                selection={selection}
              />
            </Canvas>
          </div>
        </WebGLBoundary>
      </div>
      <AssetLoadStatus state={loadState} onRetry={retry} />
    </>
  );
}
