import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { AssetLoading } from "@/rendering/assets/asset-load-state";
import { AssetModel } from "@/rendering/assets/asset-model";
import type { ResolvedSceneAsset } from "@/rendering/scenes/resolve-scene-assets";
import type { AssetSelection } from "@/rendering/selection/selection-highlight";
import { isLayerRendered } from "./layer-visibility";

export interface LayerGroupsProps {
  readonly layers: LayerControllerState;
  /** Assets resolvidos da cena; cada grupo monta os da sua layer. */
  readonly assets: readonly ResolvedSceneAsset[];
  readonly loading: AssetLoading;
  readonly selection: AssetSelection;
}

/**
 * Um grupo de cena por VisualLayer, na ordem declarada, com os assets que
 * pertencem à layer. A visibilidade efetiva (visível e isolamento,
 * `isLayerRendered`) é aplicada só no grupo; os assets continuam montados e
 * carregados enquanto a layer está oculta. A transparência lógica da layer é
 * entregue aos seus assets, que a interpretam nos próprios materiais.
 */
export function LayerGroups({ layers, assets, loading, selection }: LayerGroupsProps) {
  return (
    <>
      {layers.layers.map((layer) => (
        <group
          key={layer.layerId}
          name={layer.layerId}
          visible={isLayerRendered(layer, layers.isolatedLayerId)}
        >
          {assets
            .filter((asset) => asset.layerId === layer.layerId)
            .map(({ descriptor, objects }) => (
              <AssetModel
                key={descriptor.assetId}
                descriptor={descriptor}
                objects={objects}
                transparent={layer.transparent}
                loading={loading}
                selection={selection}
              />
            ))}
        </group>
      ))}
    </>
  );
}
