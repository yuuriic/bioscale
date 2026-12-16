import { Component, type ReactNode } from "react";
import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import type { AssetLoadEvent } from "./asset-load-state";

export interface AssetBoundaryProps {
  readonly descriptor: AssetDescriptor;
  readonly report: (event: AssetLoadEvent) => void;
  readonly children: ReactNode;
}

interface AssetBoundaryState {
  readonly failed: boolean;
}

/**
 * Error boundary de um asset dentro do Canvas: recurso inexistente, rede ou
 * GLB inválido derrubam apenas esse asset, que deixa de ser desenhado. O
 * Canvas, a cena e os demais assets continuam montados. A falha é informada
 * ao Canvas, que a apresenta no DOM e oferece nova tentativa.
 *
 * React exige um componente de classe para error boundaries. Uma nova
 * tentativa remonta o boundary (nova `key`); desmontar encerra a falha.
 */
export class AssetBoundary extends Component<AssetBoundaryProps, AssetBoundaryState> {
  override state: AssetBoundaryState = { failed: false };

  static getDerivedStateFromError(): AssetBoundaryState {
    return { failed: true };
  }

  override componentDidCatch(): void {
    this.props.report({ type: "failed", descriptor: this.props.descriptor, active: true });
  }

  override componentWillUnmount(): void {
    if (this.state.failed) {
      this.props.report({ type: "failed", descriptor: this.props.descriptor, active: false });
    }
  }

  override render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Boundary da prévia de carregamento (Bloco 09.2): uma prévia que falha só
 * deixa de ser desenhada. Não é informada como falha, porque quem decide se o
 * asset carregou é o arquivo completo, que segue sendo esperado.
 */
export class PreviewBoundary extends Component<{ readonly children: ReactNode }, AssetBoundaryState> {
  override state: AssetBoundaryState = { failed: false };

  static getDerivedStateFromError(): AssetBoundaryState {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}
