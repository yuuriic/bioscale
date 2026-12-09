import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { VisualLayer } from "@/experience/scenes/scene-definition";
import type { AssetLoading } from "@/rendering/assets/asset-load-state";
import { AssetModel } from "@/rendering/assets/asset-model";
import type { ResolvedSceneAsset } from "@/rendering/scenes/resolve-scene-assets";
import type { AssetSelection } from "@/rendering/selection/selection-highlight";
import { isLayerRendered } from "./layer-visibility";

export interface LayerGroupsProps {
  readonly layers: LayerControllerState;
  readonly definitions?: readonly VisualLayer[];
  /** Assets resolvidos da cena; cada grupo monta os da sua layer. */
  readonly assets: readonly ResolvedSceneAsset[];
  readonly loading: AssetLoading;
  readonly selection: AssetSelection;
}

/**
 * Um grupo de cena por VisualLayer, na ordem declarada, com os assets que
 * pertencem à layer. A visibilidade efetiva (visível e isolamento,
 * `isLayerRendered`) é aplicada no grupo. Assets de camadas inicialmente
 * ocultas montam quando solicitados e reutilizam o cache por URL. Os demais
 * permanecem montados ao mudar a visibilidade. Cada asset aplica a
 * transparência lógica da camada aos seus materiais.
 */
export function LayerGroups({ layers, definitions = [], assets, loading, selection }: LayerGroupsProps) {
  const onDemand = new Set(definitions.filter(({ initiallyHidden }) => initiallyHidden).map(({ id }) => id));
  return (
    <>
      {layers.layers.map((layer) => (
        <group
          key={layer.layerId}
          name={layer.layerId}
          visible={isLayerRendered(layer, layers.isolatedLayerId)}
        >
          {(!onDemand.has(layer.layerId) || layer.visible) && assets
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
