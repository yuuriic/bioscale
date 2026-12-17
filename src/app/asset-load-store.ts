import { INITIAL_ASSET_LOAD_STATE, type AssetLoadState } from "@/rendering/assets/asset-load-state";

/**
 * O estado de carregamento dos assets, do Canvas para a interface (Bloco
 * 09.2): o painel mostra "Carregando…" na linha do sistema que ainda chega, e
 * nunca confunde o que carrega com o que não existe. Estado transitório do
 * rendering, fora do Experience Engine (ARCHITECTURE.md §17.5).
 */
export interface AssetLoadStore {
  readonly getState: () => AssetLoadState;
  readonly subscribe: (listener: () => void) => () => void;
  readonly publish: (state: AssetLoadState) => void;
}

export function createAssetLoadStore(): AssetLoadStore {
  let state = INITIAL_ASSET_LOAD_STATE;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    publish: (next) => {
      if (next !== state) {
        state = next;
        listeners.forEach((listener) => listener());
      }
    },
  };
}
