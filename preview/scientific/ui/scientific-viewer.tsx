"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { createAssetCatalog } from "@/assets/registry/asset-catalog";
import type { CellularModels, Part } from "@/scientific/cellular";
import { RAT_STEP, scientificPath, type ScientificStep } from "@/scientific/recovery";
import { useCallback, useMemo, useState } from "react";
import { useReducedMotion } from "@/app/use-reduced-motion";
import { ExperienceCanvas } from "@/rendering/canvas/experience-canvas";
import { moveCamera, type CameraMove } from "@/rendering/camera/move-camera";
import type { Vec3 } from "@/experience/scenes/scene-definition";
import {
  COMPARATIVE_CAMERA, COMPARATIVE_SCENE, MOLECULAR_CAMERA, MOLECULAR_SCENE,
  SCIENTIFIC_ASSETS, scientificLayers, visibleParts,
} from "@/scientific/scenes";
import styles from "./scientific.module.css";

const MaskExplorer = dynamic(() => import("./mask-explorer").then(m => m.MaskExplorer));
const NOOP = () => undefined;
const INSETS = { left: 0, right: 0, top: 0, bottom: 0 };
const TRANSITIONS = [] as const;
const CAMERA_CONTROLS = [
  { label: "Girar à esquerda", text: "←", move: { turn: [-1, 0] } },
  { label: "Girar à direita", text: "→", move: { turn: [1, 0] } },
  { label: "Girar para cima", text: "↑", move: { turn: [0, 1] } },
  { label: "Girar para baixo", text: "↓", move: { turn: [0, -1] } },
  { label: "Aproximar", text: "+", move: { zoom: 1 } },
  { label: "Afastar", text: "−", move: { zoom: -1 } },
] as const satisfies readonly { label: string; text: string; move: CameraMove }[];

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

  function reset() {
    setCamera(preset);
    if (cell) {
      setSelection(undefined);
      setIsolated(undefined);
      setShowNucleus(false);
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
            onResize: NOOP,
            onSurvey: NOOP,
          }}
          transitions={cell ? models.transitions : TRANSITIONS}
          presentation={{
            reducedMotion,
            animateCamera: false,
            insets: INSETS,
            compass: undefined,
            layout: "explore",
            label: title,
          }}
        />
      </div>
      <div className={styles.controls} role="group" aria-label="Controles da câmera">
        {CAMERA_CONTROLS.map(({ label, text, move }) => (
          <button key={label} type="button" aria-label={label} onClick={() => {
            setCamera((current) => ({ ...current, ...moveCamera(current, preset, move) }));
          }}>{text}</button>
        ))}
        <button type="button" onClick={reset}>Restaurar vista</button>
      </div>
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
