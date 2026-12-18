// Prévias de carregamento dos assets pesados (Bloco 09.2, ADR 0034).
//
//   node scripts/assets/prepare-preview-variants.mjs [--check]
//
// Para cada variante Meshopt de docs/assets/meshopt-variants.v1.json com pelo
// menos MIN_DELIVERY_BYTES, lê o GLB original (conferido pelo SHA-256),
// simplifica cada malha com o meshoptimizer e grava `<nome>.preview.vN.glb`,
// comprimida como as variantes de entrega. A prévia aparece enquanto o arquivo
// completo chega e é trocada por ele assim que ele termina; nunca é o modelo
// final, nunca é usada no lugar de um arquivo que falhou.
//
// O que a prévia preserva: nós, nomes, malhas, materiais, a transformação de
// cada nó e o referencial (as posições que restam são as do original, sem
// arredondamento). O que muda: menos triângulos (malhas simplificadas, com
// erro geométrico limitado) e os vértices sem uso removidos. Com `--check`,
// nada é gravado: cada prévia é gerada de novo e comparada byte a byte.
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MeshoptSimplifier } from "meshoptimizer";
import { readAccessor, readGlb } from "./glb-reader.mjs";
import { createVariant } from "./prepare-meshopt-variants.mjs";

const VARIANTS = "docs/assets/meshopt-variants.v1.json";
const MANIFEST = "docs/assets/preview-variants.v1.json";
/** Só os arquivos cuja entrega comprimida passa disto ganham prévia. */
const MIN_DELIVERY_BYTES = 150_000;
/**
 * Assets sem prévia (Bloco 10.1, docs/evaluation/A-revisao-cientifica/PREVIAS.md). Nestes esquemas celulares a
 * forma é o conteúdo científico: a simplificação partia a fibra de cromatina em fitas soltas, fechava o anel dos
 * poros nucleares e apagava a maior parte dos ribossomos. A entrega comprimida de cada um tem menos de 0,6 MB.
 */
const EXCLUDED = new Map([
  ["nucleus-envelope", "Nuclear pore rings lose their central opening (connected parts 581 → 334, area down to 49%)."],
  ["nucleus-chromatin", "The continuous chromatin fibre breaks into loose strips (connected parts 26 → 171, area 42%)."],
  ["interphase-chromatin", "Chromatin territory fibres break and flatten (connected parts 5 → 11, area down to 64%)."],
  ["neuronal-soma-rough-er", "Most ribosomes on the rough ER disappear (area down to 19%)."],
]);
/** Fração dos triângulos que a prévia tenta manter. */
const TARGET_RATIO = 0.08;
/** Maior desvio geométrico, relativo ao tamanho de cada malha. */
const TARGET_ERROR = 0.02;

const check = process.argv.includes("--check");
await MeshoptSimplifier.ready;

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const align4 = (n) => (n + 3) & ~3;

/** Simplifica uma malha e remove os vértices que ficaram sem uso. */
function simplifyPrimitive(source, primitive) {
  const indices = Uint32Array.from(readAccessor(source, primitive.indices));
  const positions = Float32Array.from(readAccessor(source, primitive.attributes.POSITION));
  const target = Math.max(3, Math.floor((indices.length * TARGET_RATIO) / 3) * 3);
  const [simplified] = MeshoptSimplifier.simplify(indices, positions, 3, target, TARGET_ERROR, ["Prune", "Permissive"]);
  const kept = simplified.length > 0 ? simplified : indices;
  const remap = new Map();
  const order = [];
  const compact = new Uint32Array(kept.length);
  kept.forEach((vertex, i) => {
    if (!remap.has(vertex)) {
      remap.set(vertex, order.length);
      order.push(vertex);
    }
    compact[i] = remap.get(vertex);
  });
  const attributes = {};
  for (const [name, index] of Object.entries(primitive.attributes)) {
    const values = readAccessor(source, index);
    const width = values.length / (positions.length / 3);
    const out = new values.constructor(order.length * width);
    order.forEach((vertex, i) => {
      for (let k = 0; k < width; k += 1) out[i * width + k] = values[vertex * width + k];
    });
    attributes[name] = out;
  }
  return { indices: compact, attributes, before: indices.length / 3, after: compact.length / 3 };
}

/** Escreve o GLB intermediário, sem compressão, com as malhas simplificadas. */
function writeSimplified(source, sourceName, sourceSha) {
  const { json } = source;
  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let byteLength = 0;
  let before = 0;
  let after = 0;
  const add = (typed, target, accessor) => {
    const bytes = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    bufferViews.push({ buffer: 0, byteOffset: byteLength, byteLength: bytes.length, target });
    chunks.push({ offset: byteLength, bytes });
    byteLength = align4(byteLength + bytes.length);
    accessors.push({ ...accessor, bufferView: bufferViews.length - 1 });
    return accessors.length - 1;
  };
  const meshes = json.meshes.map((mesh) => ({
    ...mesh,
    primitives: mesh.primitives.map((primitive) => {
      const result = simplifyPrimitive(source, primitive);
      before += result.before;
      after += result.after;
      const attributes = {};
      for (const [name, values] of Object.entries(result.attributes)) {
        const original = json.accessors[primitive.attributes[name]];
        const accessor = { componentType: original.componentType, count: result.attributes.POSITION.length / 3, type: original.type };
        if (name === "POSITION") {
          const min = [Infinity, Infinity, Infinity];
          const max = [-Infinity, -Infinity, -Infinity];
          for (let i = 0; i < values.length; i += 3) {
            for (let axis = 0; axis < 3; axis += 1) {
              min[axis] = Math.min(min[axis], values[i + axis]);
              max[axis] = Math.max(max[axis], values[i + axis]);
            }
          }
          Object.assign(accessor, { min, max });
        }
        attributes[name] = add(values, 34962, accessor);
      }
      const indices = add(result.indices, 34963, { componentType: 5125, count: result.indices.length, type: "SCALAR" });
      return { ...primitive, attributes, indices };
    }),
  }));
  const document = {
    ...json,
    asset: {
      ...json.asset,
      extras: {
        ...json.asset.extras,
        bioscalePreview: {
          source: sourceName,
          sourceSha256: sourceSha,
          tool: "meshoptimizer 1.1.1 simplify",
          targetRatio: TARGET_RATIO,
          targetError: TARGET_ERROR,
          triangles: { original: before, preview: after },
          purpose: "Loading preview only; replaced by the complete original as soon as it arrives.",
        },
      },
    },
    meshes,
    accessors,
    bufferViews,
    buffers: [{ byteLength }],
  };
  const text = Buffer.from(JSON.stringify(document));
  const padding = Buffer.alloc(align4(text.length) - text.length, 0x20);
  const bin = Buffer.alloc(byteLength);
  for (const { offset, bytes } of chunks) bin.set(bytes, offset);
  const header = Buffer.alloc(20);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + text.length + padding.length + bin.length, 8);
  header.writeUInt32LE(text.length + padding.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(bin.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4);
  return { bytes: Buffer.concat([header, text, padding, binHeader, bin]), before, after };
}

/** Endereço da prévia de um GLB, no mesmo diretório e versão. */
export function previewPath(source) {
  return source.replace(/\.(v\d+)\.glb$/, ".preview.$1.glb");
}

if (import.meta.main) {
  const { variants } = JSON.parse(readFileSync(VARIANTS, "utf8"));
  const selected = variants.filter(({ assetId, output }) => !EXCLUDED.has(assetId) && readFileSync(output).length >= MIN_DELIVERY_BYTES);
  const temp = mkdtempSync(join(tmpdir(), "bioscale-preview-"));
  const entries = [];
  let delivered = 0;
  let previews = 0;
  try {
    for (const { assetId, source, sourceSha256, output: delivery } of selected) {
      const sourceName = source.split("/").at(-1);
      const { bytes: simplified, before, after } = writeSimplified(readGlb(source), sourceName, sourceSha256);
      // Barras normais: o nome do intermediário fica gravado na prévia e não pode depender da pasta temporária.
      const intermediate = `${temp.replaceAll("\\", "/")}/${sourceName.replace(/\.(v\d+)\.glb$/, ".preview-uncompressed.$1.glb")}`;
      writeFileSync(intermediate, simplified);
      const { bytes } = createVariant(intermediate, sha256(simplified));
      const output = previewPath(source);
      if (check) {
        if (!existsSync(output) || !bytes.equals(readFileSync(output))) throw new Error(`${output}: not byte-for-byte reproducible.`);
      } else if (existsSync(output)) {
        if (!bytes.equals(readFileSync(output))) throw new Error(`${output}: a published preview never changes; use a new version.`);
      } else {
        writeFileSync(output, bytes, { flag: "wx" });
      }
      const deliveryBytes = readFileSync(delivery).length;
      delivered += deliveryBytes;
      previews += bytes.length;
      entries.push({ assetId, source, sourceSha256, output, sha256: sha256(bytes), bytes: bytes.length, deliveryBytes, triangles: { original: before, preview: after } });
      console.log(`${output}  ${bytes.length} B (entrega ${deliveryBytes} B)  ${after}/${before} triângulos`);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
  const manifest = {
    version: 1,
    tool: "meshoptimizer 1.1.1",
    script: "scripts/assets/prepare-preview-variants.mjs",
    selection: `Meshopt deliveries of at least ${MIN_DELIVERY_BYTES} bytes, except the excluded assets.`,
    excluded: [...EXCLUDED].map(([assetId, reason]) => ({ assetId, reason })),
    targetRatio: TARGET_RATIO,
    targetError: TARGET_ERROR,
    use: "Shown while the complete delivery downloads, then replaced by it. Never final, never a fallback.",
    previews: entries,
  };
  const text = `${JSON.stringify(manifest, null, 2)}\n`;
  if (check) {
    if (readFileSync(MANIFEST, "utf8") !== text) throw new Error(`${MANIFEST}: out of date.`);
  } else {
    writeFileSync(MANIFEST, text);
  }
  console.log(`${entries.length} previews, ${previews} B for ${delivered} B of deliveries.`);
}
