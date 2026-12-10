import { Raycaster, type Object3D, type Ray } from "three";
import {
  boundNodeOf,
  findInstanceRoot,
  isInstanceInteractive,
  isInstanceRoot,
  isInstanceTransparent,
} from "./pick-tags";

/**
 * Distância máxima, em pixels, entre pressionar e soltar para que o gesto
 * seja um clique (ou toque) e não um arraste dos controles de câmera.
 */
export const CLICK_TOLERANCE_PX = 5;

export interface PickIntersection {
  readonly object: Object3D;
  readonly distance: number;
}

/** Visível de fato: o objeto e todos os seus ancestrais (layers ocultas, isolamento). */
export function isEffectivelyVisible(object: Object3D): boolean {
  for (let current: Object3D | null = object; current !== null; current = current.parent) {
    if (!current.visible) {
      return false;
    }
  }
  return true;
}

/**
 * Montagem que um clique pode atingir: visível e fora de uma layer
 * transparente. As demais são atravessadas por `resolvePick`, e o seu
 * raycast seria descartado; a raiz o interrompe antes de testar triângulos.
 */
export function isPickable(root: Object3D): boolean {
  return !isInstanceTransparent(root) && isEffectivelyVisible(root);
}

/**
 * Política inicial de picking anatômico (ARCHITECTURE.md §17.7), aplicada às
 * interseções em ordem de distância:
 * - objetos ocultos (layer invisível ou fora do isolamento) são ignorados;
 * - objetos de uma layer transparente são atravessados: não bloqueiam nem são
 *   selecionados, o que permite selecionar estruturas internas através da
 *   superfície transparente;
 * - o primeiro objeto visível e opaco decide: se pertence a um objeto
 *   declarado pela cena, seleciona o seu BiologicalNode; se não pertence (ex.:
 *   a superfície opaca), nada é selecionado;
 * - `isOccluded` informa se um objeto visível, opaco e fora dos eventos (que
 *   o R3F não intersecta) está à frente da distância dada.
 *
 * Devolve o BiologicalNodeId, ou `undefined` quando nada selecionável está
 * sob o ponteiro.
 */
export function resolvePick(
  intersections: readonly PickIntersection[],
  isOccluded: (distance: number) => boolean,
): string | undefined {
  for (const { object, distance } of intersections) {
    if (!isEffectivelyVisible(object)) {
      continue;
    }
    const root = findInstanceRoot(object);
    if (root === undefined || isInstanceTransparent(root)) {
      continue;
    }
    const nodeId = boundNodeOf(object, root);
    if (nodeId === undefined || isOccluded(distance)) {
      return undefined;
    }
    return nodeId;
  }
  return undefined;
}

/**
 * `true` quando uma montagem visível, opaca e fora dos eventos intercepta o
 * raio antes de `distance`. Esses oclusores (ex.: a superfície opaca) não
 * participam dos eventos do R3F, que intersecta todos os objetos interativos
 * a cada pressionar, soltar, clique e rolagem; o teste é feito só aqui, uma
 * vez por clique.
 */
export function isOccludedOnRay(ray: Ray, scene: Object3D, distance: number): boolean {
  const occluders: Object3D[] = [];
  scene.traverse((object) => {
    if (
      isInstanceRoot(object) &&
      !isInstanceInteractive(object) &&
      !isInstanceTransparent(object) &&
      isEffectivelyVisible(object)
    ) {
      occluders.push(object);
    }
  });
  if (occluders.length === 0) {
    return false;
  }
  const raycaster = new Raycaster();
  raycaster.ray.copy(ray);
  raycaster.far = distance;
  return occluders.some((root) =>
    raycaster.intersectObject(root, true).some((hit) => isEffectivelyVisible(hit.object)),
  );
}
