// Prepara um asset do Human Reference Atlas listado em `hra-assets.mjs`.
// Reprodutível, determinístico e sem dependências:
//
//   node scripts/assets/prepare-hra-asset.mjs <assetId> <source.glb> <graph.json> <crosswalk.csv> [--check | --output <novo.glb>]
//
// Os três arquivos de entrada vêm do objeto digital oficial
// (https://cdn.humanatlas.io/digital-objects/<digitalObject>/): o GLB em
// `assets/`, `graph.json` e `assets/crosswalk.csv`. O script:
//   1. confere o SHA-256 do GLB com o manifesto;
//   2. valida a estrutura GLB 2.0 e a ausência de transformações de nó;
//   3. confere os objetos declarados e os termos de ontologia no crosswalk;
//   4. calcula, com a convenção oficial do HRA, a transformação objeto → corpo
//      de referência e exige que seja a do referencial comum (docs/ASSETS.md);
//   5. confere as dimensões declaradas pelo HRA com os limites do arquivo;
//   6. aplica a política de material (`original` copia o arquivo sem mudar
//      um byte; `neutral-opaque` troca só o material, no chunk JSON);
//   7. grava a saída e confere o SHA-256 esperado.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  HRA_ASSETS,
  HRA_REFERENCE_BODY,
  HRA_REFERENCE_OBJECT_TRANSFORM,
} from "./hra-assets.mjs";

const CHUNK_JSON = 0x4e4f534a;
const CHUNK_BIN = 0x004e4942;

/** Mesmo material neutro do primeiro asset da superfície; face única. */
const NEUTRAL_MATERIAL = {
  name: "Neutral surface preview",
  pbrMetallicRoughness: {
    baseColorFactor: [0.65, 0.48, 0.36, 1],
    metallicFactor: 0,
    roughnessFactor: 0.85,
  },
};

function fail(message) {
  console.error(`prepare-hra-asset: ${message}`);
  process.exit(1);
}

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

// --- GLB ------------------------------------------------------------------

function parseGlb(bytes) {
  if (bytes.length < 28 || bytes.toString("latin1", 0, 4) !== "glTF" || bytes.readUInt32LE(4) !== 2) {
    fail("source is not a GLB 2.0 file.");
  }
  if (bytes.readUInt32LE(8) !== bytes.length) fail("GLB length header does not match the file size.");
  const jsonLength = bytes.readUInt32LE(12);
  if (bytes.readUInt32LE(16) !== CHUNK_JSON) fail("first chunk is not JSON.");
  const binStart = 20 + jsonLength;
  if (binStart + 8 > bytes.length) fail("missing BIN chunk.");
  if (bytes.readUInt32LE(binStart + 4) !== CHUNK_BIN) fail("second chunk is not BIN.");
  const binChunk = bytes.subarray(binStart);
  if (binStart + 8 + binChunk.readUInt32LE(0) !== bytes.length) fail("unexpected data after the BIN chunk.");
  return { gltf: JSON.parse(bytes.toString("utf8", 20, binStart)), binChunk };
}

function geometry(gltf) {
  let vertices = 0;
  let triangles = 0;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const node of gltf.nodes) {
    if (node.mesh === undefined) continue;
    for (const primitive of gltf.meshes[node.mesh].primitives) {
      if ((primitive.mode ?? 4) !== 4) fail("only triangle primitives are supported.");
      const position = gltf.accessors[primitive.attributes.POSITION];
      vertices += position.count;
      triangles += (primitive.indices === undefined ? position.count : gltf.accessors[primitive.indices].count) / 3;
      for (let axis = 0; axis < 3; axis++) {
        min[axis] = Math.min(min[axis], position.min[axis]);
        max[axis] = Math.max(max[axis], position.max[axis]);
      }
    }
  }
  return { nodes: gltf.nodes.length, meshes: gltf.meshes.length, materials: gltf.materials?.length ?? 0, vertices, triangles, min, max };
}

function hasDrawableDescendant(nodes, start) {
  const pending = [start];
  const visited = new Set();
  while (pending.length > 0) {
    const index = pending.pop();
    const node = nodes[index];
    if (node === undefined || visited.has(index)) continue;
    if (node.mesh !== undefined) return true;
    visited.add(index);
    pending.push(...(node.children ?? []));
  }
  return false;
}

// O exportador do HRA deixou seis normais nulas no disco T9. Os vértices
// válidos mais próximos estão a até 0,5 µm, medidos no arquivo de origem.
// Preserva posições, conectividade, nomes, cores e demais atributos.
function repairDiskNormals(source, gltf, binChunk) {
  const node = gltf.nodes.find(({ name }) => name === "VH_M_intervertebral_disk_of_ninth_thoracic_vertebra");
  const primitive = gltf.meshes[node?.mesh]?.primitives[0];
  const normal = gltf.accessors[primitive?.attributes.NORMAL];
  const view = gltf.bufferViews[normal?.bufferView];
  if (normal?.componentType !== 5126 || normal.type !== "VEC3" || normal.sparse || view?.buffer !== 0 ||
      (view.byteStride ?? 12) !== 12) fail("unexpected T9 normal layout.");
  const start = source.length - binChunk.length + 8 + (view.byteOffset ?? 0) + (normal.byteOffset ?? 0);
  const fixes = [[20408, 20407], [20410, 20407], [20412, 20414], [20413, 20414], [20684, 20373], [20685, 20373]];
  const repaired = Buffer.from(source);
  for (const [vertex, neighbor] of fixes) {
    const target = start + vertex * 12;
    const donor = start + neighbor * 12;
    if (vertex >= normal.count || neighbor >= normal.count ||
        [0, 4, 8].some((axis) => source.readFloatLE(target + axis) !== 0)) fail("unexpected T9 vertex normal.");
    source.copy(repaired, target, donor, donor + 12);
  }
  return repaired;
}

// --- Posicionamentos do HRA (convenção do hra-api) --------------------------

const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** Produto de matrizes 4×4 em ordem coluna-maior (a · b). */
function multiply(a, b) {
  const out = new Array(16).fill(0);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 4; k++) out[column * 4 + row] += a[k * 4 + row] * b[column * 4 + k];
    }
  }
  return out;
}

function translation([x, y, z]) {
  const m = identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function rotation(axis, degrees) {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const m = identity();
  const [i, j] = { x: [1, 2], y: [2, 0], z: [0, 1] }[axis];
  m[i * 4 + i] = c;
  m[j * 4 + i] = -s;
  m[i * 4 + j] = s;
  m[j * 4 + j] = c;
  return m;
}

const UNIT_TO_METERS = { millimeter: 0.001, centimeter: 0.01, meter: 1 };

/** `tx.translate(T).rotateXYZ(R).scale(S)`, como em hra-api/spatial-graph.js. */
function applyPlacement(tx, p) {
  const factor = UNIT_TO_METERS[p.translation_unit ?? "millimeter"];
  if (factor === undefined) fail(`unknown translation unit ${p.translation_unit}.`);
  if (p.rotation_unit !== undefined && p.rotation_unit !== "degree") fail(`unknown rotation unit ${p.rotation_unit}.`);
  const scale = identity();
  scale[0] = p.x_scaling;
  scale[5] = p.y_scaling;
  scale[10] = p.z_scaling;
  return [
    translation([p.x_translation * factor, p.y_translation * factor, p.z_translation * factor]),
    rotation("x", p.x_rotation),
    rotation("y", p.y_rotation),
    rotation("z", p.z_rotation),
    scale,
  ].reduce(multiply, tx);
}

function sameMatrix(a, b, tolerance = 1e-9) {
  return a.every((value, index) => Math.abs(value - b[index]) <= tolerance);
}

// --- Execução ---------------------------------------------------------------

const [assetId, sourcePath, graphPath, crosswalkPath, ...options] = process.argv.slice(2);
const entry = Object.hasOwn(HRA_ASSETS, assetId) ? HRA_ASSETS[assetId] : undefined;
const check = options.length === 1 && options[0] === "--check";
const explicitOutput = options.length === 2 && options[0] === "--output" ? options[1] : undefined;
if (entry === undefined || crosswalkPath === undefined || (options.length > 0 && !check && !explicitOutput)) {
  fail(`usage: node scripts/assets/prepare-hra-asset.mjs <${Object.keys(HRA_ASSETS).join("|")}> <source.glb> <graph.json> <crosswalk.csv> [--check | --output <new.glb>]`);
}
const outputPath = explicitOutput ?? entry.output;
if (!check && outputPath === undefined) {
  fail("this candidate has no published output; use --check or --output <new.glb>.");
}

const source = readFileSync(sourcePath);
if (sha256(source) !== entry.sourceSha256) fail(`source SHA-256 does not match the manifest (${entry.sourceSha256}).`);
const graphBytes = readFileSync(graphPath);
const crosswalkBytes = readFileSync(crosswalkPath);
const graphHash = sha256(graphBytes);
const crosswalkHash = sha256(crosswalkBytes);
if (entry.graphSha256 !== undefined && graphHash !== entry.graphSha256) fail("graph SHA-256 does not match the manifest.");
if (entry.crosswalkSha256 !== undefined && crosswalkHash !== entry.crosswalkSha256) fail("crosswalk SHA-256 does not match the manifest.");

const { gltf, binChunk } = parseGlb(source);

if (gltf.extensionsRequired?.length) fail(`required extensions are not supported: ${gltf.extensionsRequired.join(", ")}.`);
const transformed = gltf.nodes.filter((n) => n.matrix || n.translation || n.rotation || n.scale);
if (transformed.length > 0) fail(`nodes with local transforms are not supported: ${transformed.map((n) => n.name).join(", ")}.`);
// Crosswalk oficial: os objetos nomeados precisam ser unívocos e desenháveis.
const crosswalk = crosswalkBytes.toString("utf8").trim().split(/\r?\n/).slice(1).map((line) => line.split(",", 2));
const ontologyId = entry.ontologyId ?? entry.uberon;
const objectMappings = { [entry.primaryObject]: ontologyId, ...entry.additionalObjects };
for (const [name, identifier] of Object.entries(objectMappings)) {
  const matches = gltf.nodes.flatMap((node, index) => node.name === name ? [index] : []);
  if (matches.length !== 1 || !hasDrawableDescendant(gltf.nodes, matches[0])) {
    fail(`expected one drawable object or group named ${name}.`);
  }
  const rows = crosswalk.filter(([objectName]) => objectName === name);
  if (rows.length !== 1 || rows[0][1] !== identifier) {
    fail(`crosswalk must map ${name} uniquely to ${identifier}.`);
  }
}
const crosswalkNames = new Set(crosswalk.map(([name]) => name));
const unmapped = gltf.nodes.map((n) => n.name).filter((name) => !crosswalkNames.has(name));

// Posicionamento oficial do objeto no corpo de referência.
const graph = JSON.parse(graphBytes.toString("utf8"));
const primary = graph.data.find((e) => String(e.id).endsWith("#primary"));
if (primary === undefined) fail("graph.json has no #primary spatial entity.");
if (primary.object_reference?.file_name !== entry.sourceFile) fail(`graph.json describes ${primary.object_reference?.file_name}.`);
if (primary.representation_of !== ontologyId) fail(`graph.json entity represents ${primary.representation_of}.`);
const global = (primary.placements ?? []).find((p) => p.target === HRA_REFERENCE_BODY);
if (global === undefined) fail(`no placement of the entity in ${HRA_REFERENCE_BODY}.`);
const local = primary.object_reference.placement;
const objectToBody = applyPlacement(applyPlacement(identity(), global), local);
const reference = applyPlacement(identity(), {
  x_translation: HRA_REFERENCE_OBJECT_TRANSFORM.translationMeters[0],
  y_translation: HRA_REFERENCE_OBJECT_TRANSFORM.translationMeters[1],
  z_translation: HRA_REFERENCE_OBJECT_TRANSFORM.translationMeters[2],
  translation_unit: "meter",
  x_rotation: HRA_REFERENCE_OBJECT_TRANSFORM.rotationDegrees[0],
  y_rotation: HRA_REFERENCE_OBJECT_TRANSFORM.rotationDegrees[1],
  z_rotation: HRA_REFERENCE_OBJECT_TRANSFORM.rotationDegrees[2],
  x_scaling: 1, y_scaling: 1, z_scaling: 1,
});
if (!sameMatrix(objectToBody, reference)) {
  fail(`object → body transform differs from the shared reference frame: ${JSON.stringify(objectToBody.map((v) => +v.toFixed(9)))}.`);
}

// Dimensões declaradas (mm) × limites do arquivo (m).
const stats = geometry(gltf);
const declared = [primary.x_dimension, primary.y_dimension, primary.z_dimension];
const factor = UNIT_TO_METERS[primary.dimension_unit];
const measured = stats.max.map((max, axis) => max - stats.min[axis]);
if (factor === undefined || declared.some((value, axis) =>
  !Number.isFinite(value) || !Number.isFinite(measured[axis]) || Math.abs(value * factor - measured[axis]) > 1e-6
)) {
  fail(`declared dimensions ${declared} ${primary.dimension_unit} do not match the file bounds ${measured} m.`);
}

// Política de material.
let output;
if (entry.material === "original") {
  output = entry.repair === "disk-t9-normals" ? repairDiskNormals(source, gltf, binChunk) : source;
} else if (entry.material === "neutral-opaque") {
  if (gltf.materials?.length !== 1 || gltf.textures !== undefined || gltf.images !== undefined) {
    fail("neutral-opaque expects exactly one material and no textures.");
  }
  // O texto do `generator` é o do script que gerou a v2 publicada: mudá-lo
  // alteraria um arquivo já publicado sob URL versionada (docs/ASSETS.md).
  gltf.asset = {
    version: "2.0",
    generator: `BioScale prepare-human-body-surface (source: ${gltf.asset.generator})`,
    copyright: entry.copyright,
  };
  gltf.materials = [NEUTRAL_MATERIAL];
  const json = Buffer.from(JSON.stringify(gltf), "utf8");
  const paddedJson = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
  const header = Buffer.alloc(20);
  header.write("glTF", 0, "latin1");
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(20 + paddedJson.length + binChunk.length, 8);
  header.writeUInt32LE(paddedJson.length, 12);
  header.writeUInt32LE(CHUNK_JSON, 16);
  output = Buffer.concat([header, paddedJson, binChunk]);
} else {
  fail(`unknown material policy ${entry.material}.`);
}

if (sha256(output) !== entry.outputSha256) fail(`output SHA-256 ${sha256(output)} differs from the manifest (${entry.outputSha256}).`);
if (!check) {
  if (existsSync(outputPath)) {
    if (sha256(readFileSync(outputPath)) !== entry.outputSha256) fail(`refusing to overwrite different bytes at ${outputPath}.`);
  } else {
    writeFileSync(outputPath, output, { flag: "wx" });
  }
}

const round = (values) => values.map((v) => +v.toFixed(4));
console.log(JSON.stringify({
  assetId,
  output: check ? null : outputPath,
  source: { file: entry.sourceFile, version: entry.digitalObject, doi: entry.doi, sha256: sha256(source), bytes: source.length },
  outputSha256: sha256(output),
  outputBytes: output.length,
  binSha256: sha256(binChunk),
  material: entry.material,
  geometry: { ...stats, min: round(stats.min), max: round(stats.max), size: round(measured) },
  frame: { reference: HRA_REFERENCE_BODY, objectToBodyMatchesReference: true, transformToSkinFrame: "identity" },
  metadata: { graphSha256: graphHash, crosswalkSha256: crosswalkHash },
  crosswalk: { primary: `${entry.primaryObject} → ${ontologyId}`, objects: objectMappings, rows: crosswalk.length, nodesWithoutCrosswalkRow: unmapped },
}, null, 1));
