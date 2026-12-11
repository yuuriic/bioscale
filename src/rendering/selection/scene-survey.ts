import { Box3, Mesh, Raycaster, Vector3, type Object3D } from "three";
import type { Vec3 } from "@/experience/scenes/scene-definition";
import { boxCorners } from "@/rendering/camera/framing";
import { boundNodeOf, isDecoration, isInstanceRoot } from "./pick-tags";
import { isPickable } from "./resolve-pick";

/**
 * O que a cena desenha agora, medido só quando alguém pergunta. É como a
 * aplicação enquadra o modelo ou uma estrutura sem conhecer o grafo de cena.
 */
export interface SceneSurvey {
  /** `false` enquanto a cena troca ou carrega: as medidas estariam incompletas. */
  readonly complete: () => boolean;
  /** Cantos das caixas do que está visível; com `nodeIds`, só dessas estruturas. */
  readonly corners: (nodeIds?: ReadonlySet<string>) => Vec3[];
  /** Vistas de `from`, as estruturas estão inteiramente atrás de outras? */
  readonly covered: (nodeIds: ReadonlySet<string>, from: Vec3) => boolean;
}

/**
 * Malhas visíveis das montagens de assets, com o BiologicalNode que
 * representam. A sombra de contato e o contorno da seleção não contam.
 */
function visibleMeshes(scene: Object3D, nodeIds: ReadonlySet<string> | undefined): Mesh[] {
  const meshes: Mesh[] = [];
  const visit = (object: Object3D, outer: Object3D | undefined) => {
    if (!object.visible || isDecoration(object)) {
      return;
    }
    const root = isInstanceRoot(object) ? object : outer;
    if (root !== undefined && object instanceof Mesh) {
      const nodeId = nodeIds === undefined ? undefined : boundNodeOf(object, root);
      if (nodeIds === undefined || (nodeId !== undefined && nodeIds.has(nodeId))) {
        meshes.push(object);
      }
    }
    for (const child of object.children) {
      visit(child, root);
    }
  };
  visit(scene, undefined);
  return meshes;
}

/** As caixas locais ficam guardadas na geometria; só as matrizes são reaplicadas. */
export function visibleCorners(scene: Object3D, nodeIds?: ReadonlySet<string>): Vec3[] {
  scene.updateMatrixWorld();
  const point = new Vector3();
  return visibleMeshes(scene, nodeIds).flatMap((mesh) => {
    const geometry = mesh.geometry as Mesh["geometry"];
    if (geometry.boundingBox === null) {
      geometry.computeBoundingBox();
    }
    const { min, max } = geometry.boundingBox ?? new Box3();
    return boxCorners(min.toArray(), max.toArray()).map((corner) => point.set(...corner).applyMatrix4(mesh.matrixWorld).toArray());
  });
}

/** Pontos testados, no máximo, entre todas as malhas das estruturas. */
const SAMPLES = 12;

/** Basta um ponto à vista, então quase sempre um só raio responde. */
export function isCovered(scene: Object3D, nodeIds: ReadonlySet<string>, from: Vec3): boolean {
  scene.updateMatrixWorld();
  const meshes = visibleMeshes(scene, nodeIds);
  if (meshes.length === 0) {
    return false;
  }
  const own = new Set<Object3D>(meshes);
  const instances: Object3D[] = [];
  scene.traverseVisible((object) => {
    if (isInstanceRoot(object) && isPickable(object)) {
      instances.push(object);
    }
  });
  const raycaster = new Raycaster();
  const eye = new Vector3(...from);
  const point = new Vector3();
  const perMesh = Math.max(1, Math.floor(SAMPLES / meshes.length));
  const meshStep = Math.max(1, Math.ceil(meshes.length / SAMPLES));
  for (let m = 0; m < meshes.length; m += meshStep) {
    const mesh = meshes[m]!;
    const vertices = mesh.geometry.getAttribute("position");
    for (let i = 0; i < perMesh; i++) {
      point.fromBufferAttribute(vertices, Math.floor(((i + 0.5) / perMesh) * vertices.count)).applyMatrix4(mesh.matrixWorld);
      const distance = point.distanceTo(eye);
      raycaster.set(eye, point.sub(eye).normalize());
      raycaster.far = distance * 0.999;
      const [first] = raycaster.intersectObjects(instances, true);
      if (first === undefined || own.has(first.object)) {
        return false;
      }
    }
  }
  return true;
}
