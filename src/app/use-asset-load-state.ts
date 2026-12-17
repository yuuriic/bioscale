import { useSyncExternalStore } from "react";
import type { AssetLoadState } from "@/rendering/assets/asset-load-state";
import type { AssetLoadStore } from "./asset-load-store";

/**
 * O estado atual do store de carregamento, acompanhado pelo componente que o
 * lê. Fica fora de asset-load-store.ts, que a composição importa também em
 * Server Components.
 */
export function useAssetLoadState(store: AssetLoadStore): AssetLoadState {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
