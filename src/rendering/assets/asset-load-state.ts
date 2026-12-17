import type { AssetDescriptor } from "@/assets/registry/asset-catalog";

/**
 * Estado de carregamento dos assets montados no Canvas (ARCHITECTURE.md
 * §17.5): estado transitório do rendering, nunca do Experience Engine.
 */
export interface AssetLoadState {
  /** Assets cujo recurso ainda está sendo carregado. */
  readonly loading: ReadonlySet<string>;
  /** Prévias montadas enquanto os modelos completos continuam pendentes. */
  readonly previews: ReadonlySet<string>;
  /** Assets cujo carregamento falhou, com o descritor que falhou. */
  readonly failed: ReadonlyMap<string, AssetDescriptor>;
}

/**
 * Eventos emitidos pelos assets montados. `active: false` encerra o estado:
 * o carregamento terminou, ou o asset que falhou foi desmontado.
 */
export type AssetLoadEvent =
  | { readonly type: "loading"; readonly assetId: string; readonly active: boolean }
  | { readonly type: "previews"; readonly assetId: string; readonly active: boolean }
  | { readonly type: "failed"; readonly descriptor: AssetDescriptor; readonly active: boolean };

/** O que o Canvas entrega a cada asset para acompanhar seu carregamento. */
export interface AssetLoading {
  /** Novas tentativas de cada asset que já falhou: uma a mais remonta só aquele asset. */
  readonly attempts: ReadonlyMap<string, number>;
  readonly report: (event: AssetLoadEvent) => void;
}

export const INITIAL_ASSET_LOAD_STATE: AssetLoadState = Object.freeze({
  loading: new Set<string>(),
  previews: new Set<string>(),
  failed: new Map<string, AssetDescriptor>(),
});

/**
 * Transição pura do estado de carregamento. Devolve a mesma referência quando
 * o evento não muda nada, para que o React não renderize de novo.
 */
export function reduceAssetLoadState(state: AssetLoadState, event: AssetLoadEvent): AssetLoadState {
  if (event.type !== "failed") {
    const { type, assetId, active } = event;
    if (state[type].has(assetId) === active) {
      return state;
    }
    const ids = new Set(state[type]);
    if (active) {
      ids.add(assetId);
    } else {
      ids.delete(assetId);
    }
    return Object.freeze({ ...state, [type]: ids });
  }

  const { descriptor, active } = event;
  if (state.failed.has(descriptor.assetId) === active) {
    return state;
  }
  const failed = new Map(state.failed);
  if (active) {
    failed.set(descriptor.assetId, descriptor);
  } else {
    failed.delete(descriptor.assetId);
  }
  return Object.freeze({ ...state, failed });
}
