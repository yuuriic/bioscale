import { useId } from "react";
import { Button } from "@/components/ui/action/button";
import type { ScaleView } from "./exploration-views";
import styles from "./scale-navigator.module.css";

/**
 * As escalas, do organismo à molécula, e a posição da cena entre elas. As que
 * têm cena ligada à atual são botões, com uma lista quando há várias; as
 * futuras aparecem, sem ação.
 */
export function ScaleNavigator({ scales, onGo }: { readonly scales: readonly ScaleView[]; readonly onGo: (nodeId: string) => void }) {
  return (
    <nav className={styles.scales} aria-label="Escalas">
      <ol className={styles.list}>
        {scales.map((scale) => (
          <li key={scale.label} className={styles.step} data-state={scale.state}>
            <Step scale={scale} onGo={onGo} />
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Step({ scale: { label, state, destinations }, onGo }: { readonly scale: ScaleView; readonly onGo: (nodeId: string) => void }) {
  const id = useId();
  const [first] = destinations;
  const name = <span className={styles.label}>{label}</span>;
  if (state !== "available" || first === undefined) {
    return (
      <span
        className={styles.mark}
        aria-current={state === "current" ? "step" : undefined}
        title={`${label}: ${state === "current" ? first?.name : "ainda sem cena a partir daqui"}`}
      >
        {name}
        {state === "future" ? <span className={styles.hidden}> (ainda sem cena a partir daqui)</span> : null}
      </span>
    );
  }
  if (destinations.length === 1) {
    return (
      <button type="button" className={styles.mark} title={`${label}: ${first.name}`} onClick={() => onGo(first.nodeId)}>
        {name}
        <span className={styles.hidden}>: ir para {first.name}</span>
      </button>
    );
  }
  return (
    <>
      <button type="button" className={styles.mark} popoverTarget={id} aria-haspopup="dialog" title={`${label}: ${destinations.length} cenas`}>
        {name}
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
