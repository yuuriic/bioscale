import { Component, type ReactNode } from "react";

export interface WebGLBoundaryProps {
  readonly children: ReactNode;
}

interface WebGLBoundaryState {
  readonly failed: boolean;
}

/**
 * Error boundary do Canvas: sem WebGL 2, ou com uma falha do próprio
 * renderer, só a visualização 3D se perde. O painel, o conteúdo científico e
 * a navegação, que são DOM, continuam funcionando (ARCHITECTURE.md §28). A
 * falha de um asset isolado é tratada antes, pelo AssetBoundary.
 */
export class WebGLBoundary extends Component<WebGLBoundaryProps, WebGLBoundaryState> {
  override state: WebGLBoundaryState = { failed: false };

  static getDerivedStateFromError(): WebGLBoundaryState {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? <WebGLUnavailable /> : this.props.children;
  }
}

/** Mensagem no lugar do modelo 3D. */
export function WebGLUnavailable() {
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 16 }}>
      <p role="alert" style={{ maxWidth: 360, margin: 0, font: "15px/1.45 system-ui, sans-serif", color: "#1f2933" }}>
        A visualização 3D não está disponível neste navegador. Os textos, as estruturas e a navegação continuam
        funcionando; para ver os modelos, use um navegador com WebGL 2 e recarregue a página.
      </p>
    </div>
  );
}
