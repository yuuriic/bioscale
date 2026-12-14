"use client";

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

export function ScientificViewer({ title, comparison, dnaOnly }: {
  readonly title: string;
  readonly comparison: boolean;
  readonly dnaOnly: boolean;
}) {
  const preset = comparison ? COMPARATIVE_CAMERA : MOLECULAR_CAMERA;
  const scene = comparison ? COMPARATIVE_SCENE : MOLECULAR_SCENE;
  const [camera, setCamera] = useState(preset);
  const [showHistones, setShowHistones] = useState(true);
  const [selection, setSelection] = useState<string>();
  const reducedMotion = useReducedMotion();
  const withHistones = !comparison && !dnaOnly && showHistones;
  const layers = useMemo(() => scientificLayers(comparison, withHistones), [comparison, withHistones]);
  const parts = visibleParts(comparison, withHistones);
  const part = parts.find(({ id }) => id === selection);
  const selectedNodeIds = new Set(part ? [part.id] : []);

  const onCameraChange = useCallback((position: Vec3, target: Vec3) => {
    setCamera((current) => ({ ...current, position, target }));
  }, []);

  function toggleHistones() {
    if (withHistones && selection?.startsWith("histone-")) setSelection(undefined);
    setShowHistones(!showHistones);
  }

  return (
    <section className={styles.viewer} aria-labelledby="scientific-viewer-heading">
      <div className={styles.viewerHeader}>
        <h2 id="scientific-viewer-heading">Visualização 3D</h2>
        <span>{comparison ? "1 unidade = 1 mm" : "1 unidade = 1 nm"}</span>
      </div>
      <div className={styles.viewport}>
        <ExperienceCanvas
          scene={scene}
          assets={SCIENTIFIC_ASSETS}
          camera={camera}
          layers={layers}
          selectedNodeIds={selectedNodeIds}
          interaction={{
            select: true,
            rotate: true,
            zoom: true,
            onSelect: setSelection,
            onCameraChange,
            onResize: NOOP,
            onSurvey: NOOP,
          }}
          transitions={TRANSITIONS}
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
        <button type="button" onClick={() => setCamera(preset)}>Restaurar vista</button>
      </div>
      <div className={styles.parts}>
        {!comparison && !dnaOnly ? (
          <label><input type="checkbox" checked={showHistones} onChange={toggleHistones} /> Mostrar histonas</label>
        ) : null}
        <div className={styles.controls} role="group" aria-label="Selecionar componentes">
          {parts.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={id === part?.id}
              onClick={() => setSelection(id === part?.id ? undefined : id)}>{label}</button>
          ))}
        </div>
        <p role="status" className={styles.selection}>{part?.description ?? "Selecione um componente na lista ou no modelo."}</p>
      </div>
    </section>
  );
}
