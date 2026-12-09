import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import type { AssetLoading } from "@/rendering/assets/asset-load-state";
import { AssetModel } from "@/rendering/assets/asset-model";
import { LayerGroups } from "@/rendering/layers/layer-groups";
import type { AssetSelection } from "@/rendering/selection/selection-highlight";
import { resolveSceneAssets } from "./resolve-scene-assets";

export interface SceneManagerProps {
  /**
   * Cena ativa, derivada pela aplicação. `undefined` significa apenas que não
   * há representação visual registrada para o nó atual; não é carregamento
   * nem erro.
   */
  readonly scene: SceneDefinition | undefined;
  /** Estado lógico atual das layers. */
  readonly layers: LayerControllerState;
  /** Catálogo que resolve os assets da cena. */
  readonly assets: AssetCatalog;
  /** Acompanhamento do carregamento, repassado a cada asset. */
  readonly loading: AssetLoading;
  /** Seleção atual e resposta aos cliques, repassadas a cada asset. */
  readonly selection: AssetSelection;
}

/**
 * Composição visual da cena ativa dentro do Canvas persistente
 * (ARCHITECTURE.md §18). Sem cena, não monta nada. Com cena, monta um grupo
 * identificado pelo nó com os assets da cena: os de conteúdo base diretamente
 * no grupo (nunca transparentes), os demais nos grupos das suas layers. Não
 * interpreta câmera nem capabilities, e não corrige o estado recebido.
 */
export function SceneManager({ scene, layers, assets, loading, selection }: SceneManagerProps) {
  if (scene === undefined) {
    return null;
  }
  const resolved = resolveSceneAssets(scene, assets);
  // A key no elemento raiz faz o React remontar a subárvore quando a cena muda.
  return (
    <group key={scene.nodeId} name={`scene:${scene.nodeId}`}>
      {resolved
        .filter((asset) => asset.layerId === undefined)
        .map(({ descriptor, objects }) => (
          <AssetModel
            key={descriptor.assetId}
            descriptor={descriptor}
            objects={objects}
            transparent={false}
            loading={loading}
            selection={selection}
          />
        ))}
      <LayerGroups layers={layers} definitions={scene.layers} assets={resolved} loading={loading} selection={selection} />
    </group>
  );
}
