// Escrita mínima e determinística de GLB 2.0 (sem dependências), usada pelos
// geradores de assets do BioScale. Mesmos dados de entrada → mesmos bytes.
//
// Entrada:
//   meshes:    [{ name, positions: Float32Array, normals: Float32Array,
//                 indices: Uint16Array | Uint32Array, material: number }]
//   materials: [{ name, color: [r, g, b], roughness, metallic }]
//   nodes:     [{ name, mesh?: number, children?: number[] }]  (índices)
//   scene:     índices dos nós raiz
//   asset:     { generator, copyright? }

const ARRAY_BUFFER = 34962;
const ELEMENT_ARRAY_BUFFER = 34963;
const FLOAT = 5126;
const UNSIGNED_SHORT = 5123;
const UNSIGNED_INT = 5125;

const align4 = (n) => (n + 3) & ~3;

function bounds(positions) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let axis = 0; axis < 3; axis += 1) {
      const value = positions[i + axis];
      if (value < min[axis]) min[axis] = value;
      if (value > max[axis]) max[axis] = value;
    }
  }
  return { min, max };
}

export function writeGlb({ meshes, materials, nodes, scene, asset }) {
  const chunks = [];
  let byteLength = 0;
  const bufferViews = [];
  const accessors = [];

  const addView = (typed, target) => {
    const bytes = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength);
    const byteOffset = byteLength;
    chunks.push({ byteOffset, bytes });
    byteLength = align4(byteOffset + bytes.byteLength);
    bufferViews.push({ buffer: 0, byteOffset, byteLength: bytes.byteLength, target });
    return bufferViews.length - 1;
  };

  const gltfMeshes = meshes.map((mesh) => {
    if (mesh.positions.length !== mesh.normals.length) throw new Error(`${mesh.name}: normals do not match positions.`);
    const { min, max } = bounds(mesh.positions);
    const vertexCount = mesh.positions.length / 3;
    accessors.push({ bufferView: addView(mesh.positions, ARRAY_BUFFER), componentType: FLOAT, count: vertexCount, type: "VEC3", min, max });
    const position = accessors.length - 1;
    accessors.push({ bufferView: addView(mesh.normals, ARRAY_BUFFER), componentType: FLOAT, count: vertexCount, type: "VEC3" });
    const normal = accessors.length - 1;
    const componentType = mesh.indices instanceof Uint16Array ? UNSIGNED_SHORT : UNSIGNED_INT;
    accessors.push({ bufferView: addView(mesh.indices, ELEMENT_ARRAY_BUFFER), componentType, count: mesh.indices.length, type: "SCALAR" });
    const indices = accessors.length - 1;
    return { name: mesh.name, primitives: [{ attributes: { POSITION: position, NORMAL: normal }, indices, material: mesh.material }] };
  });

  const gltf = {
    asset: { version: "2.0", ...asset },
    scene: 0,
    scenes: [{ nodes: scene }],
    nodes: nodes.map(({ name, mesh, children }) => ({
      name,
      ...(mesh === undefined ? {} : { mesh }),
      ...(children === undefined || children.length === 0 ? {} : { children }),
    })),
    meshes: gltfMeshes,
    materials: materials.map(({ name, color, roughness, metallic }) => ({
      name,
      pbrMetallicRoughness: { baseColorFactor: [...color, 1], metallicFactor: metallic, roughnessFactor: roughness },
    })),
    buffers: [{ byteLength }],
    bufferViews,
    accessors,
  };

  const bin = new Uint8Array(byteLength);
  for (const { byteOffset, bytes } of chunks) bin.set(bytes, byteOffset);

  const jsonBytes = new TextEncoder().encode(JSON.stringify(gltf));
  const jsonLength = align4(jsonBytes.byteLength);
  const total = 12 + 8 + jsonLength + 8 + bin.byteLength;
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true); // "glTF"
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonLength, true);
  view.setUint32(16, 0x4e4f534a, true); // JSON
  out.set(jsonBytes, 20);
  out.fill(0x20, 20 + jsonBytes.byteLength, 20 + jsonLength); // espaços de alinhamento
  const binStart = 20 + jsonLength;
  view.setUint32(binStart, bin.byteLength, true);
  view.setUint32(binStart + 4, 0x004e4942, true); // BIN
  out.set(bin, binStart + 8);
  return out;
}

/**
 * Acumula tubos (anéis de seção circular ligados em sequência) e esferas numa
 * malha indexada. Anéis consecutivos de um mesmo tubo compartilham vértices.
 */
export class MeshBuilder {
  constructor(name, material) {
    this.name = name;
    this.material = material;
    this.positions = [];
    this.normals = [];
    this.indices = [];
  }

  get vertexCount() {
    return this.positions.length / 3;
  }

  /** Anel de `segments` vértices em `center`, perpendicular a `axis` (unitário). Devolve o índice do primeiro vértice. */
  ring(center, axis, radius, segments) {
    const [u, v] = perpendicularBasis(axis);
    const first = this.vertexCount;
    for (let i = 0; i < segments; i += 1) {
      const angle = (2 * Math.PI * i) / segments;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const n = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s];
      this.positions.push(center[0] + n[0] * radius, center[1] + n[1] * radius, center[2] + n[2] * radius);
      this.normals.push(n[0], n[1], n[2]);
    }
    return first;
  }

  /** Liga dois anéis de mesmo número de segmentos com triângulos (faces para fora). */
  bridge(a, b, segments) {
    for (let i = 0; i < segments; i += 1) {
      const j = (i + 1) % segments;
      this.indices.push(a + i, b + j, b + i, a + i, a + j, b + j);
    }
  }

  /** Esfera UV de baixa resolução. */
  sphere(center, radius, rings = 8, segments = 12) {
    const first = this.vertexCount;
    for (let r = 0; r <= rings; r += 1) {
      const phi = (Math.PI * r) / rings;
      for (let s = 0; s <= segments; s += 1) {
        const theta = (2 * Math.PI * s) / segments;
        const n = [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
        this.positions.push(center[0] + n[0] * radius, center[1] + n[1] * radius, center[2] + n[2] * radius);
        this.normals.push(n[0], n[1], n[2]);
      }
    }
    for (let r = 0; r < rings; r += 1) {
      for (let s = 0; s < segments; s += 1) {
        const a = first + r * (segments + 1) + s;
        const b = a + segments + 1;
        this.indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }

  build() {
    return {
      name: this.name,
      material: this.material,
      positions: new Float32Array(this.positions),
      normals: new Float32Array(this.normals),
      indices: new Uint32Array(this.indices),
    };
  }
}

/** Base ortonormal (u, v) perpendicular a `axis`, determinística. */
export function perpendicularBasis(axis) {
  const reference = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = normalize(cross(axis, reference));
  const v = cross(axis, u);
  return [u, v];
}

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a) => Math.hypot(a[0], a[1], a[2]);
export function normalize(a) {
  const l = length(a);
  return l === 0 ? [0, 0, 1] : [a[0] / l, a[1] / l, a[2] / l];
}
