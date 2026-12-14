// Variantes de entrega dos assets pesados, com EXT_meshopt_compression (ADR 0018).
//
//   node scripts/assets/prepare-meshopt-variants.mjs [--check] [--manifest <path>]
//
// Para cada item de docs/assets/meshopt-variants.v1.json, lê o GLB original
// (conferido pelo SHA-256) e grava `<nome>.meshopt.vN.glb` ao lado dele. O
// original nunca é alterado. Com `--check`, nada é gravado: cada variante é
// gerada de novo e comparada byte a byte com a versionada.
//
// O que muda em relação ao original:
//   - triângulos e vértices são reordenados para o cache da GPU e comprimidos;
//   - as normais, só usadas na iluminação, são quantizadas (octaedro, 12 bits).
// O que não muda, conferido aqui a cada execução: todas as posições (bits),
// todos os triângulos e seu sentido, cores por vértice, nós, nomes, malhas,
// materiais, limites e o referencial. Não há simplificação nem soldagem.
//
// O codificador é o meshoptimizer já presente no lockfile (devDependency).
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import { readAccessor, readGlb, WIDTHS } from "./glb-reader.mjs";

const MANIFEST = "docs/assets/meshopt-variants.v1.json";
const ENCODER_VERSION = "1.1.1";
const NORMAL_BITS = 12;
const NORMAL_STRIDE = 8;
/** Maior desvio aceito de uma normal, em graus: menos de um nível de cor na iluminação. */
const MAX_NORMAL_ERROR_DEGREES = 0.1;

const ARRAY_BUFFER = 34962;
const ELEMENT_ARRAY_BUFFER = 34963;
const SHORT = 5122;
const UNSIGNED_SHORT = 5123;
const UNSIGNED_INT = 5125;

const check = process.argv.includes("--check");
const { version } = JSON.parse(readFileSync(new URL("package.json", import.meta.resolve("meshoptimizer"))));
if (version !== ENCODER_VERSION) throw new Error(`Expected meshoptimizer ${ENCODER_VERSION}, found ${version}.`);
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const bytesOf = (typed) => new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength);
const align4 = (n) => (n + 3) & ~3;

/** Leva os vértices à nova ordem; `remap[antigo] = novo`. */
function reorder(source, width, remap, count) {
  const out = new source.constructor(count * width);
  for (let i = 0; i < remap.length; i += 1) {
    if (remap[i] === 0xffffffff) throw new Error("Unused vertex in the original asset.");
    for (let k = 0; k < width; k += 1) out[remap[i] * width + k] = source[i * width + k];
  }
  return out;
}

/** Decodifica o que acabou de ser codificado, como o navegador fará. */
function decode(encoded, count, stride, mode, filter) {
  const out = new Uint8Array(count * stride);
  MeshoptDecoder.decodeGltfBuffer(out, count, stride, encoded, mode, filter);
  return out;
}

const same = (a, b) => Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;

function encodeNormals(normals, count) {
  const padded = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    const [x, y, z] = [normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]];
    if (Math.abs(Math.hypot(x, y, z) - 1) > 1e-3) throw new Error("Normal is not a unit vector.");
    padded.set([x, y, z, 0], i * 4);
  }
  const filtered = MeshoptEncoder.encodeFilterOct(padded, count, NORMAL_STRIDE, NORMAL_BITS);
  const encoded = MeshoptEncoder.encodeGltfBuffer(filtered, count, NORMAL_STRIDE, "ATTRIBUTES", 0);
  const decoded = new Int16Array(decode(encoded, count, NORMAL_STRIDE, "ATTRIBUTES", "OCTAHEDRAL").buffer);
  let worst = 0;
  for (let i = 0; i < count; i += 1) {
    const a = [padded[i * 4], padded[i * 4 + 1], padded[i * 4 + 2]];
    const b = [decoded[i * 4], decoded[i * 4 + 1], decoded[i * 4 + 2]];
    const cross = Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    worst = Math.max(worst, (Math.atan2(cross, dot) * 180) / Math.PI);
  }
  if (worst > MAX_NORMAL_ERROR_DEGREES) throw new Error(`Normal error of ${worst} degrees.`);
  return { encoded, worst };
}

/**
 * Triângulos como conjunto: soma de um hash por triângulo, que não depende da
 * ordem dos triângulos nem do vértice inicial, mas depende do sentido.
 */
function triangleDigest(positions, indices) {
  const bits = new Uint32Array(positions.buffer, positions.byteOffset, positions.length);
  const vertexHash = (v) => {
    let h = 0x811c9dc5;
    for (let k = 0; k < 3; k += 1) h = Math.imul(h ^ bits[v * 3 + k], 0x01000193) ^ (h >>> 13);
    return h >>> 0;
  };
  const mix = (a, b) => Math.imul(a ^ Math.imul(b, 0x9e3779b1), 0x85ebca6b) >>> 0;
  let low = 0;
  let high = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [vertexHash(indices[i]), vertexHash(indices[i + 1]), vertexHash(indices[i + 2])];
    // Soma das três arestas orientadas: invariante à rotação, sensível ao sentido.
    const h = (mix(a, b) + mix(b, c) + mix(c, a)) >>> 0;
    low = (low + h) >>> 0;
    high = (high + Math.imul(h, h | 1)) >>> 0;
  }
  return `${indices.length / 3}:${low.toString(16)}:${high.toString(16)}`;
}

export function createVariant(sourcePath, expectedSha256) {
  const source = readGlb(sourcePath);
  const actual = sha256(source.bytes);
  if (actual !== expectedSha256) throw new Error(`${sourcePath}: SHA-256 does not match the manifest.`);
  const { json } = source;
  if (json.extensionsUsed || json.images || json.animations || json.skins) {
    throw new Error(`${sourcePath}: unexpected glTF feature.`);
  }

  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let byteLength = 0;
  let fallbackLength = 0;
  let worstNormal = 0;
  const used = new Set();

  const addView = (encoded, count, stride, mode, filter, target) => {
    const compressed = { buffer: 0, byteOffset: byteLength, byteLength: encoded.byteLength, byteStride: stride, count, mode };
    if (filter !== "NONE") compressed.filter = filter;
    bufferViews.push({
      buffer: 1,
      byteOffset: fallbackLength,
      byteLength: count * stride,
      ...(target === ARRAY_BUFFER ? { byteStride: stride } : {}),
      target,
      extensions: { EXT_meshopt_compression: compressed },
    });
    chunks.push({ offset: byteLength, encoded });
    byteLength = align4(byteLength + encoded.byteLength);
    fallbackLength = align4(fallbackLength + count * stride);
    return bufferViews.length - 1;
  };

  const meshes = json.meshes.map((mesh) => ({
    ...mesh,
    primitives: mesh.primitives.map((primitive) => {
      if ((primitive.mode ?? 4) !== 4 || primitive.targets) throw new Error(`${sourcePath}: unsupported primitive.`);
      for (const index of [primitive.indices, ...Object.values(primitive.attributes)]) {
        if (used.has(index)) throw new Error(`${sourcePath}: shared accessor ${index}.`);
        used.add(index);
      }
      const original = Uint32Array.from(readAccessor(source, primitive.indices));
      const positions = readAccessor(source, primitive.attributes.POSITION);
      const ordered = original.slice();
      const [remap, count] = MeshoptEncoder.reorderMesh(ordered, true, true);
      if (count * 3 !== positions.length) throw new Error(`${sourcePath}: vertex count changed.`);

      const indices = count <= 65535 ? Uint16Array.from(ordered) : ordered;
      const indexSize = indices.BYTES_PER_ELEMENT;
      const encodedIndices = MeshoptEncoder.encodeGltfBuffer(bytesOf(indices), indices.length, indexSize, "TRIANGLES");
      const decodedBytes = decode(encodedIndices, indices.length, indexSize, "TRIANGLES", "NONE");
      const decodedIndices = indexSize === 2 ? new Uint16Array(decodedBytes.buffer) : new Uint32Array(decodedBytes.buffer);

      const attributes = {};
      let decodedPositions;
      for (const [name, index] of Object.entries(primitive.attributes)) {
        const accessor = json.accessors[index];
        const values = reorder(readAccessor(source, index), WIDTHS[accessor.type], remap, count);
        if (name === "NORMAL") {
          const { encoded, worst } = encodeNormals(values, count);
          worstNormal = Math.max(worstNormal, worst);
          accessors.push({
            bufferView: addView(encoded, count, NORMAL_STRIDE, "ATTRIBUTES", "OCTAHEDRAL", ARRAY_BUFFER),
            componentType: SHORT, normalized: true, count, type: "VEC3",
          });
        } else {
          const stride = values.byteLength / count;
          const encoded = MeshoptEncoder.encodeGltfBuffer(bytesOf(values), count, stride, "ATTRIBUTES", 0);
          const decoded = decode(encoded, count, stride, "ATTRIBUTES", "NONE");
          if (!same(decoded, bytesOf(values))) throw new Error(`${sourcePath}: ${name} is not bit-identical.`);
          if (name === "POSITION") decodedPositions = new Float32Array(decoded.buffer);
          accessors.push({ ...accessor, bufferView: addView(encoded, count, stride, "ATTRIBUTES", "NONE", ARRAY_BUFFER), byteOffset: undefined });
        }
        attributes[name] = accessors.length - 1;
      }
      if (triangleDigest(positions, original) !== triangleDigest(decodedPositions, decodedIndices)) {
        throw new Error(`${sourcePath}: the triangles changed.`);
      }
      accessors.push({
        bufferView: addView(encodedIndices, indices.length, indexSize, "TRIANGLES", "NONE", ELEMENT_ARRAY_BUFFER),
        componentType: indexSize === 2 ? UNSIGNED_SHORT : UNSIGNED_INT, count: indices.length, type: "SCALAR",
      });
      return { ...primitive, attributes, indices: accessors.length - 1 };
    }),
  }));

  const extensions = ["EXT_meshopt_compression", "KHR_mesh_quantization"];
  const document = {
    ...json,
    asset: {
      ...json.asset,
      extras: {
        ...json.asset.extras,
        bioscaleVariant: {
          source: sourcePath.split("/").at(-1),
          sourceSha256: actual,
          tool: `meshoptimizer ${ENCODER_VERSION}`,
          changes: "Vertices and triangles reordered and compressed; positions bit-identical; normals quantized to 12 bits.",
        },
      },
    },
    extensionsUsed: extensions,
    extensionsRequired: extensions,
    meshes,
    accessors,
    bufferViews,
    buffers: [
      { byteLength },
      { byteLength: fallbackLength, extensions: { EXT_meshopt_compression: { fallback: true } } },
    ],
  };

  const text = Buffer.from(JSON.stringify(document));
  const padding = Buffer.alloc(align4(text.length) - text.length, 0x20);
  const bin = Buffer.alloc(byteLength);
  for (const { offset, encoded } of chunks) bin.set(encoded, offset);
  const header = Buffer.alloc(20);
  const jsonLength = text.length + padding.length;
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + jsonLength + bin.length, 8);
  header.writeUInt32LE(jsonLength, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(bin.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4);
  return { bytes: Buffer.concat([header, text, padding, binHeader, bin]), worstNormal };
}

if (import.meta.main) {
  const manifestOption = process.argv.indexOf("--manifest");
  const manifestPath = manifestOption === -1 ? MANIFEST : process.argv[manifestOption + 1];
  if (!manifestPath || manifestPath.startsWith("--")) throw new Error("--manifest requires a path.");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  let original = 0;
  let total = 0;
  let worst = 0;
  for (const { source, sourceSha256, output, sha256: expected } of manifest.variants) {
    const { bytes, worstNormal } = createVariant(source, sourceSha256);
    const digest = sha256(bytes);
    if (check) {
      if (digest !== expected || !bytes.equals(readFileSync(output))) throw new Error(`${output}: not byte-for-byte reproducible.`);
    } else if (existsSync(output)) {
      if (!bytes.equals(readFileSync(output))) throw new Error(`${output}: a published variant never changes; use a new version.`);
    } else {
      writeFileSync(output, bytes, { flag: "wx" });
    }
    original += readFileSync(source).length;
    total += bytes.length;
    worst = Math.max(worst, worstNormal);
    console.log(`${output}  ${bytes.length} B  SHA-256 ${digest}`);
  }
  console.log(`${manifest.variants.length} variants, ${original} B -> ${total} B, worst normal ${worst.toFixed(5)} degrees.`);
}
