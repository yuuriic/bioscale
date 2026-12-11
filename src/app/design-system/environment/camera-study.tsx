import { useSyncExternalStore } from "react";
import { useCameraDirector, useExperienceRuntime, useExperienceScenes } from "@/app/experience-runtime-provider";
import { fitScene, MODEL_FILL, sceneCorners, withFieldOfView } from "@/app/scene-framing";
import { viewsOf } from "@/app/scene-views";
import { useExperienceSnapshot } from "@/app/use-experience-snapshot";
import { EXPLORE_INSETS, useViewInsets } from "@/app/use-view-insets";
import { Button } from "@/components/ui/action/button";
import { ButtonGroup, SegmentedControl } from "@/components/ui/action/group";
import { Switch } from "@/components/ui/form/choice";
import { Disclosure, Stack } from "@/components/ui/layout/layout";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { NO_INSETS, projectedBounds, type ViewArea } from "@/rendering/camera/framing";
import styles from "./environment-lab.module.css";
import { SelectionCases } from "./highlight-study";

export type Framing = "intelligent" | "original";

const FRAMINGS: readonly { readonly value: Framing; readonly label: string }[] = [
  { value: "intelligent", label: "Inteligente" },
  { value: "original", label: "Original" },
];

/** Tamanhos do Canvas comparados na tabela; nos dois últimos, o painel fica fora dele. */
const VIEWPORTS: readonly { readonly label: string; readonly area: ViewArea }[] = [
  { label: "1440 × 900", area: { width: 1440, height: 900, insets: EXPLORE_INSETS.wide } },
  { label: "1920 × 1080", area: { width: 1920, height: 1080, insets: EXPLORE_INSETS.wide } },
  { label: "1024 × 768", area: { width: 1024, height: 768, insets: EXPLORE_INSETS.medium } },
  { label: "768 × 1024", area: { width: 768, height: 1024, insets: EXPLORE_INSETS.medium } },
  { label: "390 × 844", area: { width: 390, height: 380, insets: NO_INSETS } },
  { label: "360 × 800", area: { width: 360, height: 360, insets: NO_INSETS } },
];

export interface CameraStudyProps {
  readonly framing: Framing;
  readonly reducedMotion: boolean;
  readonly guides: boolean;
  readonly onFraming: (framing: Framing) => void;
  readonly onReducedMotion: (reduced: boolean) => void;
  readonly onGuides: (guides: boolean) => void;
}

/** Comparação do enquadramento (ADR 0029): as ações do produto e o que elas levam em conta. */
export function CameraStudy({ framing, reducedMotion, guides, onFraming, onReducedMotion, onGuides }: CameraStudyProps) {
  const runtime = useExperienceRuntime();
  const { navigation } = useExperienceSnapshot();
  const scene = useExperienceScenes().getScene(navigation.currentNode);
  const director = useCameraDirector();
  const state = useSyncExternalStore(director.subscribe, director.getState, director.getState);
  if (scene === undefined) {
    return null;
  }
  const regions = scene.layerGroups?.filter(({ focus }) => focus !== undefined) ?? [];
  return (
    <>
      <SegmentedControl label="Enquadramento" name="framing" value={framing} options={FRAMINGS} onChange={(next) => {
        onFraming(next);
        runtime.camera.reset(); // o preset da cena: o inteligente o ajusta em seguida
      }} />
      <Stack space={1}>
        <Switch checked={guides} onChange={({ target }) => onGuides(target.checked)}>
          Área útil, margens e limites
        </Switch>
        <Switch checked={reducedMotion} onChange={({ target }) => onReducedMotion(target.checked)}>
          Movimento reduzido
        </Switch>
      </Stack>
      <SelectionCases />
      <ButtonGroup label="Enquadrar">
        <Button disabled={framing === "original"} onClick={() => director.frameModel()}>Modelo</Button>
        <Button disabled={framing === "original"} onClick={() => director.frameSelection()}>Seleção</Button>
        <Button onClick={() => director.reset()}>Restaurar</Button>
        <Button disabled={!state.canReturn} onClick={() => director.previous()}>Vista de antes</Button>
      </ButtonGroup>
      <ButtonGroup label="Vistas">
        {viewsOf(scene).map(({ id, label }) => (
          <Button key={id} onClick={() => director.showView(id)}>{label}</Button>
        ))}
      </ButtonGroup>
      {regions.length === 0 ? null : (
        <ButtonGroup label="Regiões">
          {regions.map(({ id, label }) => (
            <Button key={id} onClick={() => director.focusGroup(id)}>{label}</Button>
          ))}
        </ButtonGroup>
      )}
      <Button onClick={() => {
        // A segunda ação interrompe a primeira a meio caminho: vale a última.
        director.showView("back");
        window.setTimeout(() => director.showView("left"), 200);
      }}>
        Interromper uma transição
      </Button>
      <p role="status">{state.message}</p>
      <Disclosure summary="Ocupação em outras janelas">
        <ViewportTable scene={scene} />
      </Disclosure>
    </>
  );
}

/** Quanto do lado mais apertado da área útil o modelo ocupa: acima de 100%, não cabe. */
function occupation(scene: SceneDefinition, area: ViewArea, framing: Framing): string {
  const preset = framing === "original" ? withFieldOfView(scene.camera) : fitScene(scene, area);
  const drawn = projectedBounds(sceneCorners(scene), preset, framing === "original" ? { ...area, insets: NO_INSETS } : area);
  const { top, right, bottom, left } = area.insets;
  const [x, y] = [left + (area.width - left - right) / 2, top + (area.height - top - bottom) / 2];
  const across = Math.max(x - drawn.left, drawn.right - x) / ((area.width - left - right) / 2);
  const down = Math.max(y - drawn.top, drawn.bottom - y) / ((area.height - top - bottom) / 2);
  return `${Math.round(100 * Math.max(across, down))}%`;
}

function ViewportTable({ scene }: { readonly scene: SceneDefinition }) {
  return (
    <table className={styles.table}>
      <caption>Quanto o modelo alcança, do centro da área útil até a borda dela</caption>
      <thead>
        <tr><th scope="col">Janela</th><th scope="col">Original</th><th scope="col">Inteligente</th></tr>
      </thead>
      <tbody>
        {VIEWPORTS.map(({ label, area }) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{occupation(scene, area, "original")}</td>
            <td>{occupation(scene, area, "intelligent")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Área útil, margem do enquadramento e limites projetados da cena, desenhados sobre o Canvas. */
export function FramingGuides({ framing }: { readonly framing: Framing }) {
  const { navigation, camera } = useExperienceSnapshot();
  const scene = useExperienceScenes().getScene(navigation.currentNode);
  const director = useCameraDirector();
  useSyncExternalStore(director.subscribe, director.getState, director.getState);
  const insets = useViewInsets(navigation.mode);
  const { viewport } = director;
  if (scene === undefined || viewport === undefined) {
    return null;
  }
  const { top, right, bottom, left } = insets;
  const [width, height] = [viewport.width - left - right, viewport.height - top - bottom];
  const margin = (1 - MODEL_FILL) / 2;
  const drawn = projectedBounds(sceneCorners(scene), camera, {
    ...viewport,
    insets: framing === "original" ? NO_INSETS : insets,
  });
  return (
    <div className={styles.guides} aria-hidden="true">
      <div className={styles.usable} style={{ left, top, width, height }} />
      <div className={styles.margin} style={{ left: left + width * margin, top: top + height * margin, width: width * MODEL_FILL, height: height * MODEL_FILL }} />
      <div className={styles.bounds} style={{ left: drawn.left, top: drawn.top, width: drawn.right - drawn.left, height: drawn.bottom - drawn.top }} />
    </div>
  );
}
