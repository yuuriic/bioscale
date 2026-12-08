import type { Material, Object3D } from "three";
import {
  resolveMaterialAppearance,
  type MaterialAppearance,
} from "@/rendering/layers/layer-transparency";

/**
 * Uma montagem de um asset carregado no Canvas.
 *
 * O recurso carregado fica no cache do loader do R3F, compartilhado por URL
 * entre todas as montagens durante a sessão; ele nunca é alterado. Cada
 * montagem tem:
 * - `root`: um clone do grafo de cena (um Object3D só pode ter um pai, então
 *   montagens simultâneas não podem compartilhar o original);
 * - `materials`: clones próprios dos materiais, com a aparência original de
 *   cada um, para que a transparência de uma montagem não alcance outras nem
 *   o cache. Malhas que compartilham um material compartilham o mesmo clone.
 *
 * Geometrias (e texturas) continuam compartilhadas com o cache, somente
 * leitura.
 */
export interface AssetInstance {
  readonly root: Object3D;
  readonly materials: ReadonlyMap<Material, MaterialAppearance>;
}

type ObjectWithMaterial = Object3D & { material: Material | Material[] };

function hasMaterial(object: Object3D): object is ObjectWithMaterial {
  return "material" in object;
}

/** Cria a montagem a partir do grafo de cena carregado, sem alterá-lo. */
export function createAssetInstance(source: Object3D): AssetInstance {
  const root = source.clone(true);
  const clones = new Map<Material, Material>();
  const own = (material: Material): Material => {
    let clone = clones.get(material);
    if (clone === undefined) {
      clone = material.clone();
      clones.set(material, clone);
    }
    return clone;
  };

  root.traverse((object) => {
    if (hasMaterial(object)) {
      object.material = Array.isArray(object.material)
        ? object.material.map(own)
        : own(object.material);
    }
  });

  const materials = new Map<Material, MaterialAppearance>();
  for (const material of clones.values()) {
    const { transparent, opacity, depthWrite } = material;
    materials.set(material, Object.freeze({ transparent, opacity, depthWrite }));
  }
  return Object.freeze({ root, materials });
}

/**
 * Aplica a transparência da layer aos materiais próprios da montagem, ou
 * restaura a aparência original. Idempotente; marca o material para
 * recompilação somente quando `transparent` muda (o shader depende dele).
 */
export function setAssetTransparency(instance: AssetInstance, transparent: boolean): void {
  for (const [material, original] of instance.materials) {
    const next = resolveMaterialAppearance(original, transparent);
    if (material.transparent !== next.transparent) {
      material.transparent = next.transparent;
      material.needsUpdate = true;
    }
    material.opacity = next.opacity;
    material.depthWrite = next.depthWrite;
  }
}

/**
 * Libera os recursos de GPU dos materiais próprios da montagem. Geometrias,
 * texturas e materiais originais pertencem ao cache do loader e não são
 * descartados aqui.
 */
export function disposeAssetInstance(instance: AssetInstance): void {
  for (const material of instance.materials.keys()) {
    material.dispose();
  }
}
