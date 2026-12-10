// Leitura mínima de GLB 2.0 (sem dependências e sem extensões de compressão),
// usada para derivar variantes de entrega dos assets.
import { readFileSync } from "node:fs";

const GLB_MAGIC = 0x46546c67;

const COMPONENTS = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
};
export const WIDTHS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

export function readGlb(path) {
  const bytes = readFileSync(path);
  if (bytes.readUInt32LE(0) !== GLB_MAGIC) throw new Error(`${path}: not a GLB file.`);
  const jsonLength = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength));
  const binary = bytes.subarray(28 + jsonLength, 28 + jsonLength + bytes.readUInt32LE(20 + jsonLength));
  return { bytes, json, binary };
}

/** Valores de um accessor não comprimido, em vetor tipado próprio e contíguo. */
export function readAccessor({ json, binary }, index) {
  const accessor = json.accessors[index];
  const Type = COMPONENTS[accessor.componentType];
  const width = WIDTHS[accessor.type];
  if (Type === undefined || width === undefined || accessor.sparse || accessor.bufferView === undefined) {
    throw new Error(`Unsupported accessor ${index}.`);
  }
  const view = json.bufferViews[accessor.bufferView];
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const size = width * Type.BYTES_PER_ELEMENT;
  const stride = view.byteStride ?? size;
  const out = new Uint8Array(accessor.count * size);
  for (let i = 0; i < accessor.count; i += 1) {
    out.set(binary.subarray(start + i * stride, start + i * stride + size), i * size);
  }
  return new Type(out.buffer);
}
