import { Button } from "@/components/ui/action/button";
import { scaleIcon } from "@/components/ui/icon/icons";
import styles from "./selection-tag.module.css";

/** Rótulo da estrutura selecionada, junto dela no modelo; `onEnter`, quando ela tem cena própria. */
export function SelectionTag({ name, onEnter }: { readonly name: string; readonly onEnter: (() => void) | undefined }) {
  return (
    <div className={styles.tag} role="group" aria-label="Estrutura selecionada, no modelo">
      <span className={styles.name}>{name}</span>
      {onEnter ? (
        <Button variant="primary" icon={scaleIcon} aria-label={`Ver de perto: ${name}`} onClick={onEnter}>
          <span className={styles.action}>Ver de perto</span>
        </Button>
      ) : null}
    </div>
  );
}
