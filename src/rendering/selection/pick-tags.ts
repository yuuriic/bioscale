import type { Object3D } from "three";

/**
 * Marcações de picking gravadas no grafo de cena **de uma montagem** (o clone
 * criado por `createAssetInstance`), nunca no recurso em cache. Registram, no
 * próprio Object3D, o que o rendering precisa para resolver um clique sem
 * estado global: qual objeto é raiz de uma montagem de asset, se ela está numa
 * layer transparente, se participa dos eventos e qual BiologicalNode cada
 * objeto declarado representa.
 */
const INSTANCE = "bioscaleAssetInstance";
const TRANSPARENT = "bioscaleTransparent";
const INTERACTIVE = "bioscaleInteractive";
const NODE = "bioscaleNodeId";
const DECORATION = "bioscaleDecoration";

export function tagInstanceRoot(root: Object3D): void {
  root.userData[INSTANCE] = true;
  root.userData[TRANSPARENT] = false;
  root.userData[INTERACTIVE] = false;
}

export function setInstanceTransparent(root: Object3D, transparent: boolean): void {
  root.userData[TRANSPARENT] = transparent;
}

export function setInstanceInteractive(root: Object3D, interactive: boolean): void {
  root.userData[INTERACTIVE] = interactive;
}

export function tagObjectNode(object: Object3D, nodeId: string): void {
  object.userData[NODE] = nodeId;
}

/** Só apresentação (o contorno da seleção): não representa nada nem conta nos limites do modelo. */
export function tagDecoration(object: Object3D): void {
  object.userData[DECORATION] = true;
}

export function isDecoration(object: Object3D): boolean {
  return object.userData[DECORATION] === true;
}

export function isInstanceRoot(object: Object3D): boolean {
  return object.userData[INSTANCE] === true;
}

export function isInstanceTransparent(root: Object3D): boolean {
  return root.userData[TRANSPARENT] === true;
}

export function isInstanceInteractive(root: Object3D): boolean {
  return root.userData[INTERACTIVE] === true;
}

/** Raiz da montagem que contém o objeto, inclusive ele mesmo. */
export function findInstanceRoot(object: Object3D): Object3D | undefined {
  for (let current: Object3D | null = object; current !== null; current = current.parent) {
    if (isInstanceRoot(current)) {
      return current;
    }
  }
  return undefined;
}

/**
 * BiologicalNode do objeto declarado mais próximo, subindo do objeto até a
 * raiz da montagem: um objeto declarado representa também seus descendentes.
 */
export function boundNodeOf(object: Object3D, root: Object3D): string | undefined {
  for (let current: Object3D | null = object; current !== null; current = current.parent) {
    const nodeId: unknown = current.userData[NODE];
    if (typeof nodeId === "string") {
      return nodeId;
    }
    if (current === root) {
      return undefined;
    }
  }
  return undefined;
}
