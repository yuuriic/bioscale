import { Box3, Matrix4, Mesh, Ray, type BufferGeometry, type Intersection, type Raycaster } from "three";

const TRIANGLES_PER_BLOCK = 64;
const INDICES_PER_BLOCK = TRIANGLES_PER_BLOCK * 3;

/** Caixas (mínimo e máximo, no referencial da malha) dos blocos de cada geometria já clicada. */
const blocksByGeometry = new WeakMap<BufferGeometry, Float32Array>();

const inverse = new Matrix4();
const ray = new Ray();
const box = new Box3();

/**
 * Raycast de uma malha por blocos de triângulos consecutivos (ADR 0019).
 *
 * O do Three.js testa todos os triângulos da malha. Este testa antes a caixa
 * de cada bloco e entrega ao do Three.js só as faixas que o raio cruza: as
 * interseções são as mesmas, na mesma ordem. As caixas são calculadas no
 * primeiro clique que alcança a malha e vivem enquanto a geometria viver.
 */
export function raycastByBlocks(this: Mesh, raycaster: Raycaster, intersects: Intersection[]): void {
  const { geometry } = this;
  const { index, drawRange } = geometry;
  const whole = drawRange.start === 0 && drawRange.count === Infinity;
  if (index === null || index.count <= INDICES_PER_BLOCK || !whole) {
    Mesh.prototype.raycast.call(this, raycaster, intersects);
    return;
  }
  if (geometry.boundingBox === null) {
    geometry.computeBoundingBox();
  }
  ray.copy(raycaster.ray).applyMatrix4(inverse.copy(this.matrixWorld).invert());
  if (!ray.intersectsBox(geometry.boundingBox!)) {
    return;
  }
  const blocks = blocksOf(geometry);
  const count = blocks.length / 6;
  try {
    let first = -1;
    for (let block = 0; block <= count; block += 1) {
      if (block < count && ray.intersectsBox(boxOf(blocks, block))) {
        first = first === -1 ? block : first;
      } else if (first !== -1) {
        geometry.setDrawRange(first * INDICES_PER_BLOCK, (block - first) * INDICES_PER_BLOCK);
        Mesh.prototype.raycast.call(this, raycaster, intersects);
        first = -1;
      }
    }
  } finally {
    geometry.setDrawRange(0, Infinity);
  }
}

function boxOf(blocks: Float32Array, block: number): Box3 {
  box.min.fromArray(blocks, block * 6);
  box.max.fromArray(blocks, block * 6 + 3);
  return box;
}

function blocksOf(geometry: BufferGeometry): Float32Array {
  const known = blocksByGeometry.get(geometry);
  if (known !== undefined) {
    return known;
  }
  const index = geometry.index!;
  const position = geometry.getAttribute("position");
  const blocks = new Float32Array(Math.ceil(index.count / INDICES_PER_BLOCK) * 6);
  for (let block = 0; block * 6 < blocks.length; block += 1) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    const end = Math.min(index.count, (block + 1) * INDICES_PER_BLOCK);
    for (let i = block * INDICES_PER_BLOCK; i < end; i += 1) {
      const vertex = index.getX(i);
      const x = position.getX(vertex), y = position.getY(vertex), z = position.getZ(vertex);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    // Folga acima do arredondamento: a caixa nunca descarta um triângulo que o raio toca.
    const slack = 1e-6 * Math.max(-minX, -minY, -minZ, maxX, maxY, maxZ, 0);
    blocks.set([minX - slack, minY - slack, minZ - slack, maxX + slack, maxY + slack, maxZ + slack], block * 6);
  }
  blocksByGeometry.set(geometry, blocks);
  return blocks;
}
