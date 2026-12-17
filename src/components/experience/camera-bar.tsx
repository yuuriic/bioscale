import { Button, IconButton } from "@/components/ui/action/button";
import { frameIcon, resetIcon } from "@/components/ui/icon/icons";
import type { ExplorationActions } from "./exploration-panel";
import type { CameraView } from "./exploration-views";
import styles from "./camera-bar.module.css";

/**
 * Controles da câmera numa barra só, na base do modelo: três vistas, enquadrar
 * e restaurar, sempre à vista e nessa ordem. Girar, mover e aproximar são
 * gestos diretos sobre o modelo, com o mouse, o toque ou o teclado (com o
 * modelo em foco: setas, Shift e setas, + e −).
 */
export function CameraBar({ camera, actions, inline = false }: {
  readonly camera: CameraView | undefined;
  readonly actions: Pick<ExplorationActions, "onShowView" | "onFrame" | "onResetCamera">;
  readonly inline?: boolean;
}) {
  const { onShowView, onFrame, onResetCamera } = actions;
  return (
    <section className={styles.area} data-inline={inline || undefined} aria-label="Controles da câmera">
      <p role="status" className={styles.status}>
        {camera?.message === undefined ? null : <span key={camera.message}>{camera.message}</span>}
      </p>
      <div role="group" aria-label="Câmera" className={styles.bar}>
        {camera && onShowView ? camera.views.map(({ id, label, detail }) => (
          <Button key={id} variant="ghost" title={detail} onClick={() => onShowView(id)}>{label}</Button>
        )) : null}
        {onFrame ? <IconButton icon={frameIcon} label="Enquadrar" onClick={onFrame} /> : null}
        <IconButton icon={resetIcon} label="Restaurar câmera" onClick={onResetCamera} />
      </div>
    </section>
  );
}
