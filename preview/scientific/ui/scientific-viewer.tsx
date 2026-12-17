"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { createAssetCatalog } from "@/assets/registry/asset-catalog";
import type { CellularModels, Part } from "@/scientific/cellular";
import { RAT_STEP, scientificPath, type ScientificStep } from "@/scientific/recovery";
import { useCallback, useMemo, useRef, useState } from "react";
import { CAMERA_BAR_VIEWS, GEOMETRIC_LABELS, viewPosition, viewsOf } from "@/app/scene-views";
import { useReducedMotion } from "@/app/use-reduced-motion";
import { CameraBar } from "@/components/experience/camera-bar";
import { ExperienceCanvas } from "@/rendering/canvas/experience-canvas";
import { explorationLimits } from "@/rendering/camera/exploration-limits";
import { framePoints, NO_INSETS, type Viewport } from "@/rendering/camera/framing";
import type { SceneSurvey } from "@/rendering/selection/scene-survey";
import type { Vec3 } from "@/experience/scenes/scene-definition";
import {
  COMPARATIVE_CAMERA, COMPARATIVE_SCENE, MOLECULAR_CAMERA, MOLECULAR_SCENE,
  SCIENTIFIC_ASSETS, scientificLayers, visibleParts,
} from "@/scientific/scenes";
import styles from "./scientific.module.css";

const MaskExplorer = dynamic(() => import("./mask-explorer").then(m => m.MaskExplorer));
const TRANSITIONS = [] as const;

export function ScientificViewer({ title, step, models }: {
  readonly title: string;
  readonly step: ScientificStep;
  readonly models: CellularModels;
}) {
  const cell = step === "soma" || step === "nucleo" || step === "cromatina" || step === "cromossomo" || step === "hela"
    ? models.diagrams[step] : undefined;
  const comparison = step === RAT_STEP;
  const preset = cell?.camera ?? (comparison ? COMPARATIVE_CAMERA : MOLECULAR_CAMERA);
  const scene = cell?.scene ?? (comparison ? COMPARATIVE_SCENE : MOLECULAR_SCENE);
  const catalog = useMemo(() => createAssetCatalog(models.assets), [models.assets]);
  const [camera, setCamera] = useState(preset);
  const [showHistones, setShowHistones] = useState(true);
  const [selection, setSelection] = useState<string>();
  const [isolated, setIsolated] = useState<string>();
  const [showNucleus, setShowNucleus] = useState(false);
  const [lastScene, setLastScene] = useState(scene.nodeId);
  const [cameraMessage, setCameraMessage] = useState<string>();
  const viewport = useRef<Viewport>(undefined);
  const survey = useRef<SceneSurvey>(undefined);
  const onResize = useCallback((value: Viewport) => { viewport.current = value; }, []);
  const onSurvey = useCallback((value: SceneSurvey | undefined) => { survey.current = value; }, []);
  const reducedMotion = useReducedMotion();
  const withHistones = step === "nucleossomo" && showHistones;
  const layers = useMemo(() => cell ? {
    layers: scene.layers.map(({ id, initiallyHidden }) => ({
      layerId: id,
      visible: isolated ? id === isolated : (!initiallyHidden || showNucleus),
      transparent: false,
    })),
  } : scientificLayers(comparison, withHistones), [cell, scene, isolated, showNucleus, comparison, withHistones]);
  const parts: readonly Part[] = cell?.parts ?? visibleParts(comparison, withHistones);
  const part = parts.find(p => p.id === selection);
  if (lastScene !== scene.nodeId) {
    setLastScene(scene.nodeId);
    setCamera(preset);
    setSelection(undefined);
    setIsolated(undefined);
  }
  const selectedNodeIds = new Set(part ? [part.id] : []);

  const onCameraChange = useCallback((position: Vec3, target: Vec3) => {
    setCamera((current) => ({ ...current, position, target }));
  }, []);
  const views = viewsOf(scene).filter(({ id }) => CAMERA_BAR_VIEWS.includes(id));

  function toggleHistones() {
    if (withHistones && selection?.startsWith("histone-")) setSelection(undefined);
    setShowHistones(!showHistones);
  }

  function select(id: string | undefined) {
    const target = parts.find(p => p.id === id);
    if (isolated && target?.layer && target.layer !== isolated) setIsolated(target.layer);
    // The opaque nuclear surface encloses the nucleolus, including on exit from isolation.
    if (step === "hela" && (target?.id === "nucleus" || target?.id === "nucleolus")) {
      setShowNucleus(target.id === "nucleus");
    }
    setSelection(target?.id);
  }

  function frame() {
    const measured = survey.current;
    const area = viewport.current;
    if (!measured?.complete() || area === undefined) {
      setCameraMessage("Aguarde o carregamento do modelo para enquadrar.");
      return;
    }
    const corners = measured.corners(part ? selectedNodeIds : undefined);
    const pose = framePoints(corners, camera, { ...area, insets: NO_INSETS }, {
      fill: part ? 0.66 : 0.78,
      ...explorationLimits(preset, camera),
    });
    if (pose) {
      setCamera({ ...camera, ...pose });
      setCameraMessage(part ? `${part.label} em foco.` : "Modelo enquadrado.");
    } else {
      setCameraMessage("Nada está à vista para enquadrar.");
    }
  }

  return (
    <section className={styles.viewer} aria-labelledby="scientific-viewer-heading">
      <div className={styles.viewerHeader}>
        <h2 id="scientific-viewer-heading">Visualização 3D</h2>
        <span>{cell ? step === "hela" ? "1 unidade = 1 µm" : "Sem escala" : comparison ? "1 unidade = 1 mm" : "1 unidade = 1 nm"}</span>
      </div>
      <div className={styles.viewport}>
        <ExperienceCanvas
          scene={scene}
          assets={cell ? catalog : SCIENTIFIC_ASSETS}
          camera={camera}
          layers={layers}
          selectedNodeIds={selectedNodeIds}
          interaction={{
            select: true,
            rotate: true,
            zoom: true,
            onSelect: select,
            onCameraChange,
            onResize,
            onSurvey,
          }}
          transitions={cell ? models.transitions : TRANSITIONS}
          presentation={{
            reducedMotion,
            animateCamera: false,
            insets: NO_INSETS,
            compass: undefined,
            layout: "explore",
            label: title,
          }}
        />
      </div>
      <CameraBar inline
        camera={{ views: views.map(({ id }) => ({ id, label: GEOMETRIC_LABELS[id] })), message: cameraMessage }}
        actions={{
          onShowView: (id) => {
            const view = views.find((candidate) => candidate.id === id);
            if (view) setCamera((current) => ({ ...current, position: viewPosition(current.position, current.target, view.direction) }));
          },
          onFrame: frame,
          onResetCamera: () => {
            setCamera(preset);
            setCameraMessage("Câmera restaurada.");
          },
        }}
      />
      <div className={styles.parts}>
        {step === "nucleossomo" ? (
          <label><input type="checkbox" checked={showHistones} onChange={toggleHistones} /> Mostrar histonas</label>
        ) : null}
        {step === "hela" && !isolated && (
          <label>
            <input type="checkbox" checked={showNucleus} onChange={() => {
              if (selection === "nucleus" || selection === "nucleolus") setSelection(undefined);
              setShowNucleus(!showNucleus);
            }} /> Mostrar núcleo
          </label>
        )}
        <div className={styles.controls} role="group" aria-label="Selecionar componentes">
          {parts.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={id === part?.id}
              onClick={() => select(id === part?.id ? undefined : id)}>{label}</button>
          ))}
        </div>
        <p role="status" className={styles.selection}>{part?.description ?? "Selecione um componente na lista ou no modelo."}</p>
        {(isolated || part?.layer) && (
          <div className={styles.controls}>
            <button type="button" onClick={() => setIsolated(isolated ? undefined : part?.layer)}>
              {isolated ? "Sair do isolamento" : "Isolar camada"}
            </button>
            {step === "soma" && part?.id === "nucleus" && <Link href={scientificPath("nucleo")}>Explorar o núcleo →</Link>}
            {step === "nucleo" && part?.id === "chromatin" && <Link href={scientificPath("cromatina")}>Explorar a cromatina →</Link>}
            {isolated && <span role="status">Camada isolada · {scene.layers.find(l => l.id === isolated)?.label}</span>}
          </div>
        )}
      </div>
      {step === "hela" && <MaskExplorer />}
    </section>
  );
}
