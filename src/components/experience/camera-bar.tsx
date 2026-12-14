import { useId, type ReactNode } from "react";
import { Button, IconButton } from "@/components/ui/action/button";
import { frameIcon, minusIcon, plusIcon, previousViewIcon, resetIcon, viewsIcon } from "@/components/ui/icon/icons";
import type { ExplorationActions, InteractionHints } from "./exploration-panel";
import type { CameraMoveView, CameraView } from "./exploration-views";
import styles from "./camera-bar.module.css";

const directions = (verb: string, move: (x: number, y: number) => CameraMoveView) => [
  { text: "Esquerda", name: `${verb} para a esquerda`, move: move(-1, 0) },
  { text: "Direita", name: `${verb} para a direita`, move: move(1, 0) },
  { text: "Cima", name: `${verb} para cima`, move: move(0, 1) },
  { text: "Baixo", name: `${verb} para baixo`, move: move(0, -1) },
];

const CAMERA_MOVES = [
  { label: "Girar", steps: directions("Girar", (x, y) => ({ turn: [x, y] })) },
  { label: "Mover", steps: directions("Mover", (x, y) => ({ shift: [x, y] })) },
] as const;

/**
 * Controles de câmera em uma barra: aproximar, enquadrar e restaurar à mão; as
 * vistas e os movimentos dos gestos, um passo por vez (WCAG 2.1.1, 2.5.1 e
 * 2.5.7), num quadro que se abre. "Enquadrar" é um só: a estrutura
 * selecionada, a região isolada ou o modelo.
 */
export function CameraBar({ hints, camera, orientation, actions }: {
  readonly hints: InteractionHints;
  readonly camera: CameraView | undefined;
  /** De onde se vê o modelo agora; à parte, para que a câmera não renderize a barra. */
  readonly orientation: ReactNode;
  readonly actions: ExplorationActions;
}) {
  const { onMoveCamera, onFrame, onShowView, onPreviousView } = actions;
  const gestures = [
    hints.rotate ? "arraste para girar" : undefined,
    hints.zoom ? "role ou pince para aproximar" : undefined,
    hints.rotate ? "arraste com o botão direito ou com dois dedos para mover" : undefined,
    hints.select ? "clique ou toque numa estrutura para selecioná-la" : undefined,
  ].filter((text) => text !== undefined).join("; ");
  return (
    <section className={styles.area} aria-label="Controles da câmera">
      <p role="status" className={styles.status}>
        {camera?.message === undefined ? null : <span key={camera.message}>{camera.message}</span>}
      </p>
      <div role="group" aria-label="Câmera" className={styles.bar}>
        <Popover icon={viewsIcon} label="Vistas e movimento">
          {camera && onShowView ? (
            <>
              {orientation ? <p className={styles.note}>{orientation}</p> : null}
              <div role="group" aria-label="Vistas" className={styles.choices}>
                {camera.views.map(({ id, label }) => <Button key={id} onClick={() => onShowView(id)}>{label}</Button>)}
              </div>
              <p className={styles.note}>{camera.note}</p>
            </>
          ) : null}
          {onMoveCamera && hints.rotate ? CAMERA_MOVES.map(({ label, steps }) => (
            <div key={label} role="group" aria-label={label} className={styles.choices}>
              <span className={styles.moveName} aria-hidden="true">{label}</span>
              {steps.map(({ text, name, move }) => (
                <Button key={name} aria-label={name} onClick={() => onMoveCamera(move)}>{text}</Button>
              ))}
            </div>
          )) : null}
          {gestures === "" ? null : <p className={styles.note}>{`${gestures.charAt(0).toUpperCase()}${gestures.slice(1)}.`}</p>}
        </Popover>
        {onMoveCamera && hints.zoom ? (
          <>
            <IconButton icon={minusIcon} label="Afastar" onClick={() => onMoveCamera({ zoom: -1 })} />
            <IconButton icon={plusIcon} label="Aproximar" onClick={() => onMoveCamera({ zoom: 1 })} />
          </>
        ) : null}
        <span className={styles.divider} />
        {onFrame ? <IconButton icon={frameIcon} label="Enquadrar" onClick={onFrame} /> : null}
        {camera && onPreviousView ? (
          <IconButton icon={previousViewIcon} label="Voltar à vista de antes" disabled={!camera.canReturn} onClick={onPreviousView} />
        ) : null}
        <IconButton icon={resetIcon} label="Restaurar câmera" onClick={actions.onResetCamera} />
      </div>
    </section>
  );
}

/** Botão da barra que abre um quadro acima dela; Esc ou um clique fora o fecham, e o foco volta ao botão. */
function Popover({ icon, label, children }: { readonly icon: string; readonly label: string; readonly children: ReactNode }) {
  const id = useId();
  return (
    <>
      <IconButton icon={icon} label={label} popoverTarget={id} aria-haspopup="dialog" />
      <div id={id} popover="auto" role="dialog" aria-label={label} className={styles.popover}>
        {children}
      </div>
    </>
  );
}
