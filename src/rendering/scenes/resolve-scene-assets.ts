import type { AssetCatalog, AssetDescriptor } from "@/assets/registry/asset-catalog";
import type { SceneDefinition, SceneObject } from "@/experience/scenes/scene-definition";

/** Um asset da cena ativa com seu recurso resolvido, sua layer e seus objetos declarados. */
export interface ResolvedSceneAsset {
  readonly descriptor: AssetDescriptor;
  /** Layer da cena que contém o asset; ausente = conteúdo base. */
  readonly layerId: string | undefined;
  /** Objetos do recurso que representam BiologicalNodes nesta cena. */
  readonly objects: readonly SceneObject[] | undefined;
}

/**
 * Resolve cada SceneAsset da cena no catálogo, na ordem da cena. A composição
 * da aplicação já garante que todos existem; um asset ausente aqui é
 * configuração inválida e lança erro em vez de ser ignorado.
 */
export function resolveSceneAssets(
  scene: SceneDefinition,
  catalog: AssetCatalog,
): readonly ResolvedSceneAsset[] {
  return scene.assets.map(({ assetId, layerId, objects }) => {
    const descriptor = catalog.getAsset(assetId);
    if (descriptor === undefined) {
      throw new Error(`Asset "${assetId}" of scene "${scene.nodeId}" is not in the asset catalog.`);
    }
    return { descriptor, layerId, objects };
  });
}
