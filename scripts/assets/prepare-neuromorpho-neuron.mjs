// Converte uma reconstrução SWC do NeuroMorpho.Org listada em
// `neuromorpho-assets.mjs` numa malha GLB. Reprodutível e sem dependências:
//
//   node scripts/assets/prepare-neuromorpho-neuron.mjs <assetId> <source.swc> [--check]
//
// O script:
//   1. confere o SHA-256 da fonte e a contagem de pontos por tipo SWC;
//   2. valida a árvore (um pai por ponto, pais existentes, raios positivos);
//   3. divide os neuritos em seções não ramificadas e as simplifica
//      (Douglas-Peucker, tolerância do manifesto), mantendo ramificações e pontas;
//   4. gera tubos (anéis compartilhados ao longo de cada seção) e esferas para
//      os pontos do soma, agrupados em três malhas: soma, dendritos e axônio;
//   5. converte µm → mm sem mover a origem (soma do arquivo CNG);
//   6. confere o SHA-256 esperado antes de gravar ou compara os bytes com --check.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { MeshBuilder, add, length, normalize, scale, sub, writeGlb } from "./glb-writer.mjs";
import { NEUROMORPHO_ASSETS } from "./neuromorpho-assets.mjs";

const SWC_SOMA = 1;
const SWC_AXON = 2;
const SWC_DENDRITE_TYPES = new Set([3, 4]);

function fail(message) {
  console.error(`prepare-neuromorpho-neuron: ${message}`);
  process.exit(1);
}

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

const [assetId, sourcePath, mode] = process.argv.slice(2);
const entry = NEUROMORPHO_ASSETS[assetId];
if (!entry || !sourcePath || (mode !== undefined && mode !== "--check")) {
  fail(`usage: node scripts/assets/prepare-neuromorpho-neuron.mjs <${Object.keys(NEUROMORPHO_ASSETS).join("|")}> <source.swc> [--check]`);
}

// 1. Fonte -----------------------------------------------------------------
const sourceBytes = readFileSync(sourcePath);
if (sha256(sourceBytes) !== entry.sourceSha256) fail("source SHA-256 does not match the manifest.");

const points = new Map();
for (const line of sourceBytes.toString("utf8").split(/\r?\n/)) {
  const text = line.trim();
  if (text === "" || text.startsWith("#")) continue;
  const fields = text.split(/\s+/).map(Number);
  if (fields.length < 7 || fields.some((value) => !Number.isFinite(value))) fail(`malformed SWC line: ${text}`);
  const [id, type, x, y, z, radius, parent] = fields;
  if (points.has(id)) fail(`duplicate point id ${id}.`);
  points.set(id, { id, type, position: [x, y, z], radius, parent, children: [] });
}

const counts = {};
for (const point of points.values()) counts[point.type] = (counts[point.type] ?? 0) + 1;
for (const [type, expected] of Object.entries(entry.expectedPoints)) {
  if (counts[type] !== expected) fail(`expected ${expected} points of SWC type ${type}, found ${counts[type] ?? 0}.`);
}

// 2. Árvore ----------------------------------------------------------------
let roots = 0;
for (const point of points.values()) {
  if (!(point.radius > 0)) fail(`point ${point.id} has a non-positive radius.`);
  if (point.parent === -1) {
    roots += 1;
    continue;
  }
  const parent = points.get(point.parent);
  if (!parent) fail(`point ${point.id} references a missing parent ${point.parent}.`);
  parent.children.push(point);
}
if (roots !== 1) fail(`expected a single root, found ${roots}.`);

// 3. Seções e simplificação --------------------------------------------------
/** Distância de `p` ao segmento a–b. */
function distanceToSegment(p, a, b) {
  const ab = sub(b, a);
  const t = Math.max(0, Math.min(1, (length(ab) === 0 ? 0 : ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / length(ab) ** 2)));
  return length(sub(p, add(a, scale(ab, t))));
}

function douglasPeucker(section, tolerance) {
  const keep = new Array(section.length).fill(false);
  keep[0] = true;
  keep[section.length - 1] = true;
  const stack = [[0, section.length - 1]];
  while (stack.length > 0) {
    const [first, last] = stack.pop();
    let worst = -1;
    let worstDistance = tolerance;
    for (let i = first + 1; i < last; i += 1) {
      const d = distanceToSegment(section[i].position, section[first].position, section[last].position);
      if (d > worstDistance) {
        worst = i;
        worstDistance = d;
      }
    }
    if (worst >= 0) {
      keep[worst] = true;
      stack.push([first, worst], [worst, last]);
    }
  }
  return section.filter((_, i) => keep[i]);
}

/** Seções não ramificadas de neuritos: começam num ponto do soma ou numa ramificação. */
const sections = [];
for (const point of points.values()) {
  if (point.type === SWC_SOMA) continue;
  const parent = points.get(point.parent);
  const startsSection = parent === undefined || parent.type === SWC_SOMA || parent.children.length !== 1;
  if (!startsSection) continue;
  const section = parent ? [parent, point] : [point];
  let current = point;
  while (current.children.length === 1 && current.children[0].type === point.type) {
    current = current.children[0];
    section.push(current);
  }
  sections.push({ type: point.type, points: section });
}

// 4. Malhas ------------------------------------------------------------------
const toOutput = (position) => scale(position, 1 / entry.micrometersPerOutputUnit);
const MATERIALS = [
  { name: "BioScale neuron soma", color: [0.86, 0.52, 0.36], roughness: 0.6, metallic: 0 },
  { name: "BioScale neuron dendrites", color: [0.36, 0.6, 0.86], roughness: 0.6, metallic: 0 },
  { name: "BioScale neuron axon", color: [0.92, 0.76, 0.28], roughness: 0.6, metallic: 0 },
];
const soma = new MeshBuilder("neuron_soma", 0);
const dendrites = new MeshBuilder("neuron_dendrites", 1);
const axon = new MeshBuilder("neuron_axon", 2);

for (const point of points.values()) {
  if (point.type === SWC_SOMA) soma.sphere(toOutput(point.position), point.radius / entry.micrometersPerOutputUnit, 10, 16);
}

let keptPoints = 0;
for (const section of sections) {
  const builder = section.type === SWC_AXON ? axon : SWC_DENDRITE_TYPES.has(section.type) ? dendrites : undefined;
  if (!builder) fail(`unexpected SWC type ${section.type}.`);
  const kept = douglasPeucker(section.points, entry.simplificationToleranceUm);
  keptPoints += kept.length;
  let previousRing;
  for (let i = 0; i < kept.length; i += 1) {
    const before = kept[Math.max(0, i - 1)].position;
    const after = kept[Math.min(kept.length - 1, i + 1)].position;
    const axis = normalize(sub(after, before));
    // O primeiro ponto de uma seção pertence ao soma ou à seção-mãe: o tubo
    // começa com o raio do primeiro ponto do próprio neurito.
    const radiusUm = Math.max(entry.minimumDisplayRadiusUm, (i === 0 && kept.length > 1 ? kept[1] : kept[i]).radius);
    const ring = builder.ring(toOutput(kept[i].position), axis, radiusUm / entry.micrometersPerOutputUnit, entry.radialSegments);
    if (previousRing !== undefined) builder.bridge(previousRing, ring, entry.radialSegments);
    previousRing = ring;
  }
}

const meshes = [soma, dendrites, axon].map((builder) => builder.build());
const glb = writeGlb({
  meshes,
  materials: MATERIALS,
  nodes: [
    { name: `NMO_${entry.neuronId}`, children: [1, 2, 3] },
    { name: "neuron_soma", mesh: 0 },
    { name: "neuron_dendrites", mesh: 1 },
    { name: "neuron_axon", mesh: 2 },
  ],
  scene: [0],
  asset: { generator: "BioScale prepare-neuromorpho-neuron v1", copyright: entry.copyright },
});

// 6. Saída ---------------------------------------------------------------------
const outputSha256 = sha256(glb);
if (entry.outputSha256 !== null && entry.outputSha256 !== outputSha256) fail(`output SHA-256 ${outputSha256} does not match the manifest.`);
if (mode === "--check") {
  if (!readFileSync(entry.output).equals(glb)) fail("The versioned GLB differs from the generated mesh.");
} else {
  mkdirSync(dirname(entry.output), { recursive: true });
  writeFileSync(entry.output, glb);
}

const triangles = meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0);
const vertices = meshes.reduce((sum, mesh) => sum + mesh.positions.length / 3, 0);
const all = meshes.flatMap((mesh) => [...mesh.positions]);
const min = [0, 1, 2].map((axis) => Math.min(...all.filter((_, i) => i % 3 === axis)));
const max = [0, 1, 2].map((axis) => Math.max(...all.filter((_, i) => i % 3 === axis)));
console.log(
  JSON.stringify(
    {
      assetId,
      output: entry.output,
      outputSha256,
      outputBytes: glb.byteLength,
      source: { neuronId: entry.neuronId, sha256: entry.sourceSha256, points: points.size, counts },
      sections: sections.length,
      keptPoints,
      meshes: meshes.map((mesh) => ({ name: mesh.name, vertices: mesh.positions.length / 3, triangles: mesh.indices.length / 3 })),
      vertices,
      triangles,
      boundsMm: { min: min.map((v) => +v.toFixed(4)), max: max.map((v) => +v.toFixed(4)) },
    },
    null,
    1,
  ),
);
