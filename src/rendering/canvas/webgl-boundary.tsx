import { Component, type ReactNode } from "react";
import styles from "./webgl-boundary.module.css";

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
    <div className={styles.unavailable}>
      <p role="alert">
        A visualização 3D não está disponível neste navegador. Os textos, as estruturas e a navegação continuam
        funcionando; para ver os modelos, use um navegador com WebGL 2 e recarregue a página.
      </p>
    </div>
  );
}
