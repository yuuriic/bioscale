// Prepara `human-body-surface.v2.glb` a partir do arquivo oficial do Human
// Reference Atlas (docs/ASSETS.md). Reprodutível e sem dependências:
//
//   node scripts/assets/prepare-human-body-surface.mjs <3d-vh-m-skin.glb> <saída.glb>
//
// Fonte: https://cdn.humanatlas.io/digital-objects/ref-organ/skin-male/v1.4/assets/3d-vh-m-skin.glb
//
// Somente o chunk JSON muda: o material de visualização do HRA (azul,
// translúcido) é substituído por um material neutro e opaco, e a atribuição
// exigida pela licença é gravada em `asset`. O chunk BIN (geometria) é copiado
// byte a byte; nós, malhas, acessores e transformações não são alterados.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE_SHA256 = "4764602f0866fbdad19382e7f12ba148ee33141677153b556f7238116bc33c2a";

const COPYRIGHT =
  "3D Reference Organ for Skin, Male v1.4, HRA 3D Reference Object Library " +
  "(Kristen Browne, Heidi Schlehlein), https://doi.org/10.48539/HBM953.DCMN.563, " +
  "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Visible Human Project data " +
  "courtesy of the U.S. National Library of Medicine. Modified by BioScale: material " +
  "replaced by a neutral opaque material; geometry unchanged.";

/** Mesmo material neutro do primeiro asset da superfície; face única (winding consistente). */
const NEUTRAL_MATERIAL = {
  name: "Neutral surface preview",
  pbrMetallicRoughness: {
    baseColorFactor: [0.65, 0.48, 0.36, 1],
    metallicFactor: 0,
    roughnessFactor: 0.85,
  },
};

const CHUNK_JSON = 0x4e4f534a;
const CHUNK_BIN = 0x004e4942;

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function fail(message) {
  console.error(`prepare-human-body-surface: ${message}`);
  process.exit(1);
}

const [sourcePath, outputPath] = process.argv.slice(2);
if (sourcePath === undefined || outputPath === undefined) {
  fail("usage: node scripts/assets/prepare-human-body-surface.mjs <source.glb> <output.glb>");
}

const source = readFileSync(sourcePath);
if (sha256(source) !== SOURCE_SHA256) {
  fail(`source SHA-256 does not match the documented HRA file (${SOURCE_SHA256}).`);
}

// GLB 2.0: cabeçalho de 12 bytes seguido de exatamente dois chunks, JSON e BIN.
if (source.toString("latin1", 0, 4) !== "glTF" || source.readUInt32LE(4) !== 2) {
  fail("source is not a GLB 2.0 file.");
}
const jsonLength = source.readUInt32LE(12);
if (source.readUInt32LE(16) !== CHUNK_JSON) {
  fail("first chunk is not JSON.");
}
const binChunkStart = 20 + jsonLength;
if (source.readUInt32LE(binChunkStart + 4) !== CHUNK_BIN) {
  fail("second chunk is not BIN.");
}
const binChunk = source.subarray(binChunkStart);
if (binChunkStart + 8 + binChunk.readUInt32LE(0) !== source.length) {
  fail("unexpected data after the BIN chunk.");
}

const gltf = JSON.parse(source.toString("utf8", 20, binChunkStart));
const expectedStructure =
  gltf.meshes?.length === 1 &&
  gltf.materials?.length === 1 &&
  gltf.textures === undefined &&
  gltf.images === undefined &&
  gltf.extensionsUsed === undefined;
if (!expectedStructure) {
  fail("source structure differs from the documented one (1 mesh, 1 material, no textures or extensions).");
}

gltf.asset = {
  version: "2.0",
  generator: `BioScale prepare-human-body-surface (source: ${gltf.asset.generator})`,
  copyright: COPYRIGHT,
};
gltf.materials = [NEUTRAL_MATERIAL];

// O chunk JSON precisa ter comprimento múltiplo de 4, completado com espaços.
const json = Buffer.from(JSON.stringify(gltf), "utf8");
const paddedJson = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);

const header = Buffer.alloc(20);
header.write("glTF", 0, "latin1");
header.writeUInt32LE(2, 4);
header.writeUInt32LE(20 + paddedJson.length + binChunk.length, 8);
header.writeUInt32LE(paddedJson.length, 12);
header.writeUInt32LE(CHUNK_JSON, 16);

const output = Buffer.concat([header, paddedJson, binChunk]);
writeFileSync(outputPath, output);

console.log(`source  ${sha256(source)}  ${source.length} bytes`);
console.log(`output  ${sha256(output)}  ${output.length} bytes`);
console.log(`BIN     ${sha256(binChunk)}  copied unchanged`);
