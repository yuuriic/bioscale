"use client";

import { Canvas } from "@react-three/fiber";
import { memo, useEffect, useId, useMemo, useReducer, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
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
import type { CameraMotion } from "@/rendering/camera/camera-motion";
import { CameraProjection } from "@/rendering/camera/camera-projection";
import { ExplorationControls } from "@/rendering/camera/exploration-controls";
import { keyboardMove } from "@/rendering/camera/keyboard-move";
import { moveCamera } from "@/rendering/camera/move-camera";
import type { ViewInsets, Viewport } from "@/rendering/camera/framing";
import { SCIENTIFIC_LIGHTING, type LightingProfile } from "@/rendering/lighting/lighting-profile";
import { LightRig } from "@/rendering/lighting/light-rig";
import { SceneManager as SceneComposition } from "@/rendering/scenes/scene-manager";
import { initialPresentation, retarget } from "@/rendering/transitions/presentation-machine";
import { TransitionDriver } from "@/rendering/transitions/transition-driver";
import type { SceneSurvey } from "@/rendering/selection/scene-survey";
import { SceneSurveyor } from "@/rendering/selection/scene-surveyor";
import { SELECTION_HIGHLIGHT, type AssetSelection, type HighlightProfile } from "@/rendering/selection/selection-highlight";
import type { AssetLoadState } from "@/rendering/assets/asset-load-state";
import { isLayerRendered } from "@/rendering/layers/layer-visibility";
import { AssetLoadStatus } from "./asset-load-status";
import { Compass, CompassDriver, type CompassDescription } from "./compass";
import { SelectionLabel, SelectionLabelDriver } from "./selection-label";
import { redrawOnContextRestored } from "./context-recovery";
import { WebGLBoundary } from "./webgl-boundary";
import { pointerEvents } from "./pointer-events";
import styles from "./experience-canvas.module.css";

/**
 * A cena montada não depende da câmera: um passo do zoom ou um gesto, que só
 * mudam a pose, não reconcilia de novo os assets da cena.
 */
const SceneManager = memo(SceneComposition);

/** Renderizador: do padrão do R3F, mudam a curva de tons, que é a ACES, e o estêncil, do contorno da seleção. */
const RENDERER = {
  neutral: { toneMapping: NeutralToneMapping, stencil: true },
  aces: { toneMapping: ACESFilmicToneMapping, stencil: true },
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
  /** Tamanho do Canvas, ao montar e quando muda. */
  readonly onResize: (viewport: Viewport) => void;
  /** Medição da cena desenhada, enquanto o Canvas existe. */
  readonly onSurvey: (survey: SceneSurvey | undefined) => void;
  /** O que ainda carrega ou falhou, a cada mudança: a interface o mostra por camada. */
  readonly onLoadState?: (state: AssetLoadState) => void;
}

/** Preferências de apresentação decididas pela aplicação. */
export interface CanvasPresentation {
  /** `prefers-reduced-motion`: trocas de cena e de pose imediatas. */
  readonly reducedMotion: boolean;
  /** Interpolar a mudança para a pose lógica atual: Guided Mode e, em Explore, as ações de enquadramento. */
  readonly animateCamera: boolean;
  /** Faixas do Canvas cobertas pela interface. */
  readonly insets: ViewInsets;
  /** Indicador de orientação; ausente quando a cena não tem direções com nome. */
  readonly compass: CompassDescription | undefined;
  /** Rótulo da estrutura selecionada, preso a ela; ausente quando não há seleção a rotular. */
  readonly annotation?: ReactNode;
  /** Define o espaço reservado para o painel ou a narrativa em telas estreitas. */
  readonly layout: "guided" | "explore";
  /** Nome acessível da visualização 3D. */
  readonly label: string;
  /** Iluminação de estudo, só no catálogo; o produto usa a do BioScale. */
  readonly lighting?: LightingProfile;
  /** Destaque de estudo, só no catálogo; o produto usa o do BioScale. */
  readonly highlight?: HighlightProfile;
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
  /** O que a seleção lógica (SelectionController) destaca na cena. */
  readonly selectedNodeIds: ReadonlySet<string>;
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
 * do cache os recursos que falharam e remonta só os seus assets.
 */
export function ExperienceCanvas({
  scene,
  camera,
  layers,
  assets,
  selectedNodeIds,
  interaction,
  transitions,
  presentation: {
    reducedMotion,
    animateCamera,
    insets,
    compass,
    annotation,
    layout,
    label,
    lighting = SCIENTIFIC_LIGHTING,
    highlight = SELECTION_HIGHLIGHT,
  },
}: ExperienceCanvasProps) {
  const [loadState, report] = useReducer(reduceAssetLoadState, INITIAL_ASSET_LOAD_STATE);
  const [attempts, setAttempts] = useState<ReadonlyMap<string, number>>(new Map());
  const loading = useMemo<AssetLoading>(() => ({ attempts, report }), [attempts, report]);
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
  const motionRef = useRef<CameraMotion | null>(null);
  const compassRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);

  // Nenhuma interação durante a troca: a câmera e a cena desenhada são da apresentação.
  const { onSelect, onCameraChange, onResize, onSurvey, onLoadState } = interaction;
  const select = interaction.select && idle;
  const rotate = interaction.rotate && idle;
  const zoom = interaction.zoom && idle;
  // Bloco 10.2: a vista continua focável e nomeada durante a troca de cena; só as teclas esperam (onKeyDown).
  // Antes, o grupo perdia tabindex, papel e nome na transição, e o foco caía no corpo da página.
  const canRotate = interaction.rotate;
  const canZoom = interaction.zoom;
  const selection = useMemo<AssetSelection>(
    () => ({ nodeIds: selectedNodeIds, onPick: select ? onSelect : undefined, profile: highlight }),
    [selectedNodeIds, select, onSelect, highlight],
  );

  // O que está à vista, para o rótulo da seleção medir de novo a estrutura.
  const pending = loadState.loading.size;
  const { previews } = loadState;
  const visibleAssets = useMemo(() => {
    const effective = presentation.displayedLayers;
    const visible = new Set(effective.layers.filter((layer) => isLayerRendered(layer, effective)).map(({ layerId }) => layerId));
    return presentation.displayed?.assets.filter(({ layerId }) => layerId === undefined || visible.has(layerId)) ?? [];
  }, [presentation.displayed, presentation.displayedLayers]);
  const onView = useMemo(
    () => ({ displayed: presentation.displayed, layers: presentation.displayedLayers, pending, previews }),
    [presentation.displayed, presentation.displayedLayers, pending, previews],
  );

  useEffect(() => onLoadState?.(loadState), [loadState, onLoadState]);
  const keysId = useId();
  const preset = presentation.displayed?.camera;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || preset === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    const move = keyboardMove(event.key, event.shiftKey);
    if (move === undefined || (move.zoom === undefined ? !rotate : !zoom)) return;
    event.preventDefault();
    const { position, target } = moveCamera(camera, preset, move);
    onCameraChange(position, target);
  };

  const retry = () => {
    const next = new Map(attempts);
    for (const [assetId, descriptor] of loadState.failed) {
      clearLoadedAsset(descriptor);
      next.set(assetId, (next.get(assetId) ?? 0) + 1);
    }
    setAttempts(next);
  };

  return (
    <>
      {/* Região nomeada (Bloco 10.2): sem ela, a vista 3D e a orientação ficavam fora de qualquer região da
          página, e quem navega por regiões com leitor de tela não chegava ao modelo. Só semântica, sem efeito visual. */}
      <div className={styles.viewport} data-layout={layout} role="region" aria-label="Modelo 3D">
        <WebGLBoundary>
          {/* A dica das teclas fica fora do grupo: descreve a vista sem fazer parte do nome dela. */}
          {canRotate || canZoom ? (
            <p id={keysId} hidden>
              {[canRotate ? "Setas giram o modelo; Shift e setas o movem." : "", canZoom ? "Mais e menos aproximam e afastam." : ""].join(" ").trim()}
            </p>
          ) : null}
          {/* Troca de cena: o TransitionDriver esmaece o modelo aqui, sem render do React; o fundo da página fica. */}
          <div
            ref={viewRef}
            className={styles.view}
            {...(canRotate || canZoom ? {
              tabIndex: 0,
              role: "group",
              "aria-label": label,
              "aria-describedby": keysId,
              onKeyDown,
            } : {})}
          >
            <Canvas
              frameloop="demand"
              gl={RENDERER[lighting.toneMapping]}
              events={pointerEvents}
              onCreated={redrawOnContextRestored}
              // Bloco 10.2: com a vista focável, o grupo já tem o nome; repeti-lo numa imagem dentro dele fazia o
              // leitor de tela anunciar o modelo duas vezes. Sem o grupo, a imagem nomeada continua.
              {...(canRotate || canZoom ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
              onPointerMissed={() => {
                // Clique sem estrutura interativa sob o ponteiro: nada selecionável.
                if (select) {
                  onSelect(undefined);
                }
              }}
            >
              <CameraAdapter
                camera={camera}
                suspended={!idle}
                animate={animateCamera && !reducedMotion}
                orbit={layout === "explore"}
                appliedRef={appliedRef}
                motionRef={motionRef}
              />
              <TransitionDriver
                presentation={presentation}
                onAdvance={setPresentation}
                scene={scene}
                layers={layers}
                camera={camera}
                transitions={transitions}
                pending={visibleAssets.filter(({ assetId }) => loadState.loading.has(assetId)).length}
                previewReady={visibleAssets.some(({ assetId }) => previews.has(assetId))}
                viewRef={viewRef}
                appliedRef={appliedRef}
              />
              <ExplorationControls
                camera={camera}
                preset={presentation.displayed?.camera}
                rotate={rotate}
                zoom={zoom}
                onChange={onCameraChange}
                appliedRef={appliedRef}
                motionRef={motionRef}
              />
              <CameraProjection preset={presentation.displayed?.camera} insets={insets} onResize={onResize} />
              <SceneSurveyor complete={idle && loadState.loading.size === 0} onSurvey={onSurvey} />
              {compass ? <CompassDriver compassRef={compassRef} directions={compass.directions} /> : null}
              {annotation && idle ? (
                <SelectionLabelDriver labelRef={labelRef} nodeIds={selectedNodeIds} version={onView} insets={insets} />
              ) : null}
              <LightRig fill={lighting.fill} lights={lighting.lights} environment={lighting.environment} />
              <SceneManager
                scene={presentation.displayed}
                layers={presentation.displayedLayers}
                assets={assets}
                loading={loading}
                selection={selection}
              />
            </Canvas>
          </div>
          {compass ? <Compass ref={compassRef} {...compass} /> : null}
          {annotation && idle ? <SelectionLabel ref={labelRef}>{annotation}</SelectionLabel> : null}
        </WebGLBoundary>
      </div>
      <AssetLoadStatus state={loadState} onRetry={retry} />
    </>
  );
}
