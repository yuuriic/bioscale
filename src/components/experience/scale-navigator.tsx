import { useId } from "react";
import { Button, IconButton } from "@/components/ui/action/button";
import { arrowLeftIcon } from "@/components/ui/icon/icons";
import type { ScaleView } from "./exploration-views";
import styles from "./scale-navigator.module.css";

/**
 * As escalas, do organismo à molécula, a partir do que se explora: a
 * estrutura selecionada ou, sem seleção, a cena. Uma escala com cena ligada
 * pelo grafo é um botão, com uma lista quando há várias; sem cena, fica
 * indisponível, sem ação. Voltar refaz o percurso, cena a cena.
 */
export function ScaleNavigator({ scales, back, onGo, onBack }: {
  readonly scales: readonly ScaleView[];
  /** Nome da cena anterior do percurso, quando há uma. */
  readonly back?: string | undefined;
  readonly onGo: (nodeId: string) => void;
  readonly onBack: () => void;
}) {
  const shown = scales.find(({ state }) => state === "context") ?? scales.find(({ state }) => state === "current");
  return (
    <nav className={styles.scales} aria-label="Escalas">
      <div className={styles.row}>
        {back === undefined ? null : (
          <IconButton icon={arrowLeftIcon} label={`Voltar para ${back}`} onClick={onBack} />
        )}
        <ol className={styles.list}>
          {scales.map((scale) => (
            <li key={scale.label} className={styles.step} data-state={scale.state}>
              <Step scale={scale} active={scale === shown} onGo={onGo} />
            </li>
          ))}
        </ol>
      </div>
      {shown === undefined ? null : (
        <p className={styles.caption} aria-hidden="true">
          <strong>{shown.label}</strong>
          {shown.name === undefined ? null : ` · ${shown.name}`}
        </p>
      )}
    </nav>
  );
}

const UNAVAILABLE = "sem cena ligada a esta estrutura";

function Step({ scale: { label, state, name, destinations }, active, onGo }: {
  readonly scale: ScaleView;
  readonly active: boolean;
  readonly onGo: (nodeId: string) => void;
}) {
  const id = useId();
  const [first] = destinations;
  const text = <span className={styles.label}>{label}</span>;
  if ((state === "current" && active) || state === "unavailable" || first === undefined) {
    const detail = state === "unavailable" ? UNAVAILABLE : (name ?? first?.name ?? "");
    return (
      <span className={styles.mark} aria-current={active ? "step" : undefined} title={`${label}: ${detail}`}>
        {text}
        <span className={styles.hidden}>: {detail}</span>
      </span>
    );
  }
  if (destinations.length === 1) {
    return (
      <button
        type="button"
        className={styles.mark}
        aria-current={active ? "step" : undefined}
        title={`${label}: ${first.name}`}
        onClick={() => onGo(first.nodeId)}
      >
        {text}
        <span className={styles.hidden}>: ir para {first.name}</span>
      </button>
    );
  }
  return (
    <>
      <button type="button" className={styles.mark} popoverTarget={id} aria-haspopup="dialog" title={`${label}: ${destinations.length} cenas`}>
        {text}
        <span className={styles.hidden}>: escolher entre {destinations.length} cenas</span>
      </button>
      <div id={id} popover="auto" role="dialog" aria-label={`Cenas: ${label}`} className={styles.popover}>
        <p className={styles.popoverTitle}>{label}</p>
        {destinations.map(({ nodeId, name: destination }) => (
          <Button key={nodeId} variant="ghost" onClick={({ currentTarget }) => {
            currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
            onGo(nodeId);
          }}>
            {destination}
          </Button>
        ))}
      </div>
    </>
  );
}
