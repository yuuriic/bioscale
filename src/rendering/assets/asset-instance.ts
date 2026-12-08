import { Color, type Material, type Object3D } from "three";
import type { SceneObject } from "@/experience/scenes/scene-definition";
import {
  resolveMaterialAppearance,
  type MaterialAppearance,
} from "@/rendering/layers/layer-transparency";
import {
  boundNodeOf,
  setInstanceInteractive,
  setInstanceTransparent,
  tagInstanceRoot,
  tagObjectNode,
} from "@/rendering/selection/pick-tags";
import {
  SELECTION_EMISSIVE_COLOR,
  SELECTION_EMISSIVE_INTENSITY,
} from "@/rendering/selection/selection-highlight";

type EmissiveMaterial = Material & { emissive: Color; emissiveIntensity: number };

/** Material destacável de um objeto declarado, com o emissive original. */
export interface HighlightableMaterial {
  readonly material: EmissiveMaterial;
  readonly color: number;
  readonly intensity: number;
}

/**
 * Uma montagem de um asset carregado no Canvas.
 *
 * O recurso carregado fica no cache do loader do R3F, compartilhado por URL
 * entre todas as montagens durante a sessão; ele nunca é alterado. Cada
 * montagem tem:
 * - `root`: um clone do grafo de cena (um Object3D só pode ter um pai, então
 *   montagens simultâneas não podem compartilhar o original);
 * - `materials`: clones próprios dos materiais, com a aparência original de
 *   cada um, para que transparência e destaque de uma montagem não alcancem
 *   outras nem o cache. Os clones são separados por objeto declarado: malhas
 *   que compartilham um material e o mesmo BiologicalNode (ou nenhum)
 *   compartilham o clone, e o destaque de um nó não alcança outro;
 * - `highlights`: os materiais destacáveis de cada BiologicalNode declarado.
 *
 * Geometrias (e texturas) continuam compartilhadas com o cache, somente
 * leitura.
 */
export interface AssetInstance {
  readonly root: Object3D;
  readonly materials: ReadonlyMap<Material, MaterialAppearance>;
  readonly highlights: ReadonlyMap<string, readonly HighlightableMaterial[]>;
}

/** A cena declara um objeto que não existe no arquivo do asset. */
export class AssetObjectNotFoundError extends Error {
  readonly objectName: string;

  constructor(objectName: string) {
    super(`Object "${objectName}" declared by the scene does not exist in the asset.`);
    this.name = "AssetObjectNotFoundError";
    this.objectName = objectName;
  }
}

type ObjectWithMaterial = Object3D & { material: Material | Material[] };

function hasMaterial(object: Object3D): object is ObjectWithMaterial {
  return "material" in object;
}

function isEmissive(material: Material): material is EmissiveMaterial {
  return "emissive" in material && material.emissive instanceof Color;
}

/**
 * Cria a montagem a partir do grafo de cena carregado, sem alterá-lo. Os
 * objetos declarados pela cena precisam existir no arquivo, pelo nome; um
 * nome ausente é configuração inválida e lança `AssetObjectNotFoundError`.
 */
export function createAssetInstance(
  source: Object3D,
  objects: readonly SceneObject[] = [],
): AssetInstance {
  const root = source.clone(true);
  tagInstanceRoot(root);
  for (const { name, nodeId } of objects) {
    const object = root.getObjectByName(name);
    if (object === undefined) {
      throw new AssetObjectNotFoundError(name);
    }
    tagObjectNode(object, nodeId);
  }

  const clones = new Map<string, Material>();
  const owners = new Map<Material, string | undefined>();
  root.traverse((object) => {
    if (!hasMaterial(object)) {
      return;
    }
    const nodeId = boundNodeOf(object, root);
    const own = (material: Material): Material => {
      const key = `${nodeId ?? ""}\u0000${material.uuid}`;
      let clone = clones.get(key);
      if (clone === undefined) {
        clone = material.clone();
        clones.set(key, clone);
        owners.set(clone, nodeId);
      }
      return clone;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(own)
      : own(object.material);
  });

  const materials = new Map<Material, MaterialAppearance>();
  const highlights = new Map<string, HighlightableMaterial[]>();
  for (const [material, nodeId] of owners) {
    const { transparent, opacity, depthWrite } = material;
    materials.set(material, Object.freeze({ transparent, opacity, depthWrite }));
    if (nodeId !== undefined && isEmissive(material)) {
      const entry = Object.freeze({
        material,
        color: material.emissive.getHex(),
        intensity: material.emissiveIntensity,
      });
      highlights.set(nodeId, [...(highlights.get(nodeId) ?? []), entry]);
    }
  }
  return Object.freeze({ root, materials, highlights });
}

/**
 * Aplica a transparência da layer aos materiais próprios da montagem, ou
 * restaura a aparência original. Idempotente; marca o material para
 * recompilação somente quando `transparent` muda (o shader depende dele).
 * Também registra a transparência para o picking: layers transparentes são
 * atravessadas pelos cliques.
 */
export function setAssetTransparency(instance: AssetInstance, transparent: boolean): void {
  setInstanceTransparent(instance.root, transparent);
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
 * Destaca os objetos que representam `nodeId` e restaura o emissive original
 * de todos os demais. Idempotente e sem alocações; não altera opacidade nem
 * transparência, então convive com a transparência da layer.
 */
export function setAssetHighlight(instance: AssetInstance, nodeId: string | undefined): void {
  for (const [boundNodeId, entries] of instance.highlights) {
    const selected = boundNodeId === nodeId;
    for (const { material, color, intensity } of entries) {
      material.emissive.setHex(selected ? SELECTION_EMISSIVE_COLOR : color);
      material.emissiveIntensity = selected ? SELECTION_EMISSIVE_INTENSITY : intensity;
    }
  }
}

/** Indica se a montagem participa dos eventos de clique do Canvas. */
export function setAssetInteractive(instance: AssetInstance, interactive: boolean): void {
  setInstanceInteractive(instance.root, interactive);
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
