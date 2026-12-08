import type { CSSProperties } from "react";
import type { AssetLoadState } from "@/rendering/assets/asset-load-state";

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
 * mudança; o botão de nova tentativa só aparece após uma falha.
 */
export function AssetLoadStatus({ state, onRetry }: AssetLoadStatusProps) {
  const message = assetLoadMessage(state);
  return (
    <div style={overlay}>
      <p role="status" style={message === "" ? empty : bubble}>
        {message}
      </p>
      {state.failed.size > 0 ? (
        <button type="button" onClick={onRetry} style={button}>
          Tentar novamente
        </button>
      ) : null}
    </div>
  );
}

// No topo, abaixo do título: no celular, o painel de exploração ocupa a base.
const overlay: CSSProperties = {
  position: "fixed",
  zIndex: 1,
  left: 16,
  right: 16,
  top: 112,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 8,
  pointerEvents: "none",
  font: "14px/1.4 system-ui, sans-serif",
};

const empty: CSSProperties = { margin: 0 };

const bubble: CSSProperties = {
  margin: 0,
  maxWidth: "100%",
  padding: "8px 14px",
  borderRadius: 999,
  background: "rgba(255, 255, 255, 0.92)",
  color: "#1f2933",
  textAlign: "center",
  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.18)",
};

const button: CSSProperties = {
  pointerEvents: "auto",
  padding: "8px 16px",
  borderRadius: 999,
  border: "1px solid #1f2933",
  background: "#ffffff",
  color: "#1f2933",
  font: "inherit",
  cursor: "pointer",
};
