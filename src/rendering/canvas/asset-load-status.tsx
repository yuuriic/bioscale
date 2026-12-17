import { useRef } from "react";
import { Button } from "@/components/ui/action/button";
import type { AssetLoadState } from "@/rendering/assets/asset-load-state";
import styles from "./asset-load-status.module.css";

export interface AssetLoadStatusProps {
  readonly state: AssetLoadState;
  readonly onRetry: () => void;
}

/** Mensagem do estado de carregamento; vazia quando nada carrega nem falhou. */
export function assetLoadMessage({ loading, failed }: AssetLoadState): string {
  if (failed.size > 0) {
    return "Não foi possível carregar o modelo 3D.";
  }
  if (loading.size > 0) {
    return "Carregando modelo 3D…";
  }
  return "";
}

/**
 * Estado de carregamento dos assets no DOM, sobre o Canvas (ARCHITECTURE.md
 * §28): o carregamento e a falha não ficam silenciosos nem só no WebGL. A
 * região `role="status"` existe sempre, para que leitores de tela anunciem a
 * mudança; o botão de nova tentativa só aparece após uma falha, e, ao sair,
 * deixa o foco na mensagem.
 */
export function AssetLoadStatus({ state, onRetry }: AssetLoadStatusProps) {
  const message = assetLoadMessage(state);
  const status = useRef<HTMLParagraphElement>(null);
  return (
    <div className={styles.overlay}>
      <p ref={status} role="status" tabIndex={-1} className={message === "" ? styles.empty : styles.message}>
        {message}
      </p>
      {state.failed.size > 0 ? (
        <Button onClick={() => {
          status.current?.focus({ preventScroll: true });
          onRetry();
        }}>Tentar novamente</Button>
      ) : null}
    </div>
  );
}
