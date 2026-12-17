import { AlwaysStencilFunc, Color, Mesh, MeshStandardMaterial, ReplaceStencilOp, type Material, type Object3D } from "three";
import type { AssetSurfaceFinish } from "@/assets/registry/asset-catalog";
import type { SceneObject } from "@/experience/scenes/scene-definition";
import {
  resolveMaterialAppearance,
  shadeAsShell,
  SHELL_RENDER_ORDER,
  type MaterialAppearance,
} from "@/rendering/layers/layer-transparency";
import {
  boundNodeOf,
  setInstanceInteractive,
  setInstanceTransparent,
  tagInstanceRoot,
  tagObjectNode,
} from "@/rendering/selection/pick-tags";
import { raycastByBlocks } from "@/rendering/selection/block-raycast";
import { isPickable } from "@/rendering/selection/resolve-pick";
import { SELECTION_HIGHLIGHT, type HighlightProfile } from "@/rendering/selection/selection-highlight";
import { createOutline, SELECTION_STENCIL } from "@/rendering/selection/selection-outline";
import { shadeAsSkin } from "./skin-shading";

type ColoredMaterial = Material & { color: Color };
type EmissiveMaterial = Material & { emissive: Color; emissiveIntensity: number };

/** Objeto que representa um BiologicalNode, com o material normal e o de destaque. */
export interface HighlightableObject {
  readonly object: ObjectWithMaterial;
  readonly normal: Material | Material[];
  readonly highlighted: Material | Material[];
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
 *   outras nem o cache. Malhas que compartilham um material no arquivo
 *   compartilham o clone: trocar de material custa mais CPU por quadro do que
 *   desenhar a malha seguinte (ADR 0019). Cada clone usado por um objeto
 *   declarado tem uma versão destacada, com a mesma aparência;
 * - `highlights`: os objetos de cada BiologicalNode declarado. Destacar um nó
 *   troca o material dos seus objetos, e o destaque não alcança outro nó;
 * - `outlines`: os contornos das estruturas destacadas agora, e só delas.
 *
 * Geometrias (e texturas) continuam compartilhadas com o cache, somente
 * leitura.
 */
export interface AssetInstance {
  readonly root: Object3D;
  readonly materials: ReadonlyMap<Material, MaterialAppearance>;
  readonly highlights: ReadonlyMap<string, readonly HighlightableObject[]>;
  readonly profile: HighlightProfile;
  readonly outlines: Map<Object3D, Object3D>;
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

function mapMaterials(
  material: Material | Material[],
  map: (material: Material) => Material,
): Material | Material[] {
  return Array.isArray(material) ? material.map(map) : map(material);
}

function isColored(material: Material): material is ColoredMaterial {
  return "color" in material && material.color instanceof Color;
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
  finish?: AssetSurfaceFinish,
  profile: HighlightProfile = SELECTION_HIGHLIGHT,
): AssetInstance {
  const root = source.clone(true);
  tagInstanceRoot(root);
  // `false` poda o raycast dos descendentes (three.js): nada muda na seleção (§17.7).
  root.raycast = () => (isPickable(root) ? undefined : false);
  for (const { name, nodeId } of objects) {
    const object = root.getObjectByName(name);
    if (object === undefined) {
      throw new AssetObjectNotFoundError(name);
    }
    tagObjectNode(object, nodeId);
  }

  const materials = new Map<Material, MaterialAppearance>();
  const clones = new Map<Material, Material>();
  const highlightedClones = new Map<Material, Material>();
  const highlights = new Map<string, HighlightableObject[]>();
  const clone = (material: Material, cache: Map<Material, Material>): Material => {
    let own = cache.get(material);
    if (own === undefined) {
      own = material.clone();
      if (cache === clones && finish !== undefined && own instanceof MeshStandardMaterial &&
        own.type === "MeshStandardMaterial" && own.metalness === 0 && !own.roughnessMap &&
        !own.vertexColors && !own.transparent && own.alphaTest === 0) {
        const overrides = finish.byMaterial;
        own.roughness = overrides !== undefined && Object.hasOwn(overrides, material.name)
          ? overrides[material.name]!
          : finish.roughness;
      }
      if (cache === clones && finish?.shell === true) {
        shadeAsShell(own);
      }
      if (cache === clones && finish?.skin === true) {
        shadeAsSkin(own);
      }
      cache.set(material, own);
      const { transparent, opacity, depthWrite } = own;
      materials.set(own, Object.freeze({ transparent, opacity, depthWrite }));
    }
    return own;
  };
  const highlight = (material: Material): Material => {
    if (highlightedClones.has(material)) {
      return clone(material, highlightedClones);
    }
    const highlighted = clone(material, highlightedClones);
    const { tint, emissive, outline } = profile;
    if (tint !== undefined && isColored(highlighted)) {
      highlighted.color.lerp(new Color(tint.color), tint.amount);
    }
    if (emissive !== undefined && isEmissive(highlighted)) {
      highlighted.emissive.setHex(emissive.color);
      highlighted.emissiveIntensity = emissive.intensity;
    }
    if (outline !== undefined) {
      highlighted.stencilWrite = true;
      highlighted.stencilRef = SELECTION_STENCIL;
      highlighted.stencilFunc = AlwaysStencilFunc;
      highlighted.stencilZPass = ReplaceStencilOp;
    }
    return highlighted;
  };
  root.traverse((object) => {
    if (!hasMaterial(object)) {
      return;
    }
    if (object instanceof Mesh && object !== root) {
      object.raycast = raycastByBlocks;
    }
    if (finish?.shell === true) {
      object.renderOrder = SHELL_RENDER_ORDER;
    }
    const normal = mapMaterials(object.material, (material) => clone(material, clones));
    object.material = normal;
    const nodeId = boundNodeOf(object, root);
    if (nodeId !== undefined) {
      const highlighted = mapMaterials(normal, highlight);
      highlights.set(nodeId, [...(highlights.get(nodeId) ?? []), Object.freeze({ object, normal, highlighted })]);
    }
  });
  return Object.freeze({ root, materials, highlights, profile, outlines: new Map<Object3D, Object3D>() });
}

/**
 * Aplica a opacidade da layer, de 0 a 1, aos materiais próprios da montagem;
 * 1 restaura a aparência original. Idempotente; marca o material para
 * recompilação somente quando `transparent` muda (o shader depende dele).
 * Também registra a transparência para o picking: layers transparentes são
 * atravessadas pelos cliques.
 */
export function setAssetOpacity(instance: AssetInstance, opacity: number): void {
  setInstanceTransparent(instance.root, opacity < 1);
  for (const [material, original] of instance.materials) {
    const next = resolveMaterialAppearance(original, opacity);
    if (material.transparent !== next.transparent) {
      material.transparent = next.transparent;
      material.needsUpdate = true;
    }
    material.opacity = next.opacity;
    material.depthWrite = next.depthWrite;
  }
}

/**
 * Destaca os objetos que representam algum dos `nodeIds` e devolve o material
 * normal a todos os demais. Idempotente; a versão destacada acompanha a
 * transparência da layer, como os demais materiais da montagem.
 */
export function setAssetHighlight(instance: AssetInstance, nodeIds: ReadonlySet<string>): void {
  for (const [boundNodeId, entries] of instance.highlights) {
    const selected = nodeIds.has(boundNodeId);
    for (const { object, normal, highlighted } of entries) {
      object.material = selected ? highlighted : normal;
      setOutline(instance, object, selected);
    }
  }
}

/** O contorno é filho da malha que contorna: acompanha a posição e a visibilidade dela. */
function setOutline({ profile, outlines }: AssetInstance, object: Object3D, outlined: boolean): void {
  const current = outlines.get(object);
  if (!outlined) {
    current?.removeFromParent();
    outlines.delete(object);
  } else if (current === undefined && profile.outline !== undefined && object instanceof Mesh) {
    const outline = createOutline(object, profile.outline);
    object.add(outline);
    outlines.set(object, outline);
  }
}

/** Indica se a montagem participa dos eventos de clique do Canvas. */
export function setAssetInteractive(instance: AssetInstance, interactive: boolean): void {
  setInstanceInteractive(instance.root, interactive);
}

/**
 * Libera os recursos de GPU dos materiais próprios da montagem. Geometrias,
 * texturas e materiais originais pertencem ao cache do loader e não são
 * descartados aqui; o material do contorno é de todas as montagens.
 */
export function disposeAssetInstance(instance: AssetInstance): void {
  for (const material of instance.materials.keys()) {
    material.dispose();
  }
}
