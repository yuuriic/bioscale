// Gera a representação ESQUEMÁTICA e original do BioScale de um pequeno
// volume de tecido nervoso (docs/ASSETS.md). Não é reconstrução de tecido
// real: quantidade, tamanho relativo e disposição das células são
// ilustrativos e fora de escala. Determinística (semente fixa):
//
//   node scripts/assets/generate-nervous-tissue-schematic.mjs [--check]
//
// Conteúdo, apoiado em OpenStax A&P 2e, seções 12.2 e 13.2 (fatos, sem texto
// nem figuras copiados):
//   - substância cinzenta (em cima, no arquivo): corpos de neurônios multipolares com
//     dendritos e o início do axônio; astrócitos e micróglia;
//   - substância branca (embaixo, no arquivo): axônios paralelos envoltos em mielina, com
//     intervalos (nós de Ranvier); oligodendrócitos, que formam a mielina no SNC.
// A mielina pertence ao asset da glia, pois é formada por oligodendrócitos.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { MeshBuilder, add, length, normalize, scale, sub, writeGlb } from "./glb-writer.mjs";

const SEED = 20261208;
const DIRECTORY = "public/assets/models/histology/nervous-tissue";
/** Arquivos gerados e o SHA-256 esperado de cada um (nomes versionados e imutáveis). */
export const OUTPUTS = {
  neurons: {
    file: `${DIRECTORY}/nervous-tissue-neurons.schematic.v1.glb`,
    sha256: "c943c9793d1c5f1362dc6dc6daff925917f01895a80feeb4fc809b4ea53d5720",
  },
  glia: {
    file: `${DIRECTORY}/nervous-tissue-glia.schematic.v1.glb`,
    sha256: "d57d946db16a006b0c42fc2cdb92ac286a3741494c7c888fb3bc92fc59eb3a72",
  },
  axons: {
    file: `${DIRECTORY}/nervous-tissue-axons.schematic.v1.glb`,
    sha256: "aa306461560aae49c04eb624dbbc20897c7209e67f84723e79dcdabdb8407b90",
  },
};
/**
 * O volume é montado com a substância cinzenta em x < 0 e a branca em x > 0
 * e, ao final, girado −90° em torno de Z: (x, y, z) → (y, −x, z). No arquivo,
 * a substância cinzenta fica em cima (y > 0) e a branca embaixo, com os
 * axônios na horizontal; o bloco fica mais alto que largo e cabe em telas
 * retrato e paisagem com o mesmo enquadramento.
 */
const orient = ([x, y, z]) => [y, -x, z];
const LAYOUT_FEATURED_NEURON = [-0.45, 0.05, 0.15];
/** Centro do corpo do neurônio em destaque, no arquivo (foco da transição tecido → neurônio). */
export const FEATURED_NEURON_CENTER = orient(LAYOUT_FEATURED_NEURON);

const GENERATOR = "BioScale generate-nervous-tissue-schematic v1";
const NOTICE =
  "Original schematic representation by BioScale (not a reconstruction of real tissue; cell number, " +
  "size and arrangement are illustrative). Based on facts from OpenStax Anatomy and Physiology 2e, " +
  "sections 12.2 and 13.2; no text or figures copied.";

/** PRNG determinístico (mulberry32). */
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = random(SEED);
const between = (min, max) => min + (max - min) * rand();
const round = (value) => Math.round(value * 1e6) / 1e6;
function randomDirection() {
  const z = between(-1, 1);
  const angle = between(0, 2 * Math.PI);
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(angle), r * Math.sin(angle), z];
}

/** Tubo afilado ao longo de uma poligonal, com anéis compartilhados. */
function tube(builder, path, radii, segments = 6) {
  let previous;
  for (let i = 0; i < path.length; i += 1) {
    const axis = normalize(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
    const ring = builder.ring(path[i], axis, radii[i], segments);
    if (previous !== undefined) builder.bridge(previous, ring, segments);
    previous = ring;
  }
}

/** Processo celular curvo e afilado a partir de `start`, opcionalmente com uma ramificação. */
function cellProcess(builder, start, direction, length0, radius0, radius1, steps, branch) {
  const path = [start];
  const radii = [radius0];
  let dir = direction;
  let point = start;
  for (let i = 1; i <= steps; i += 1) {
    dir = normalize(add(dir, scale(randomDirection(), 0.35)));
    point = add(point, scale(dir, length0 / steps));
    path.push(point);
    radii.push(radius0 + ((radius1 - radius0) * i) / steps);
  }
  tube(builder, path, radii);
  if (branch) {
    const middle = Math.floor(steps / 2);
    const branchDir = normalize(add(dir, scale(randomDirection(), 0.9)));
    cellProcess(builder, path[middle], branchDir, length0 * 0.55, radii[middle] * 0.8, radius1, Math.max(2, steps - 2), false);
  }
}

const tooClose = (centers, candidate, distance) => centers.some((center) => length(sub(center, candidate)) < distance);

// --- Neurônios (substância cinzenta) -------------------------------------------
const neurons = new MeshBuilder("neurons", 0);
const neuronCenters = [LAYOUT_FEATURED_NEURON];
while (neuronCenters.length < 7) {
  const candidate = [between(-0.95, -0.1), between(-0.5, 0.5), between(-0.4, 0.4)];
  if (!tooClose(neuronCenters, candidate, 0.32)) neuronCenters.push(candidate);
}
for (const [index, center] of neuronCenters.entries()) {
  const radius = index === 0 ? 0.095 : between(0.065, 0.085);
  neurons.sphere(center, radius, 10, 16);
  const dendrites = 5 + Math.floor(rand() * 3);
  for (let i = 0; i < dendrites; i += 1) {
    const dir = randomDirection();
    cellProcess(neurons, add(center, scale(dir, radius * 0.8)), dir, between(0.22, 0.38), radius * 0.28, 0.005, 6, rand() < 0.7);
  }
  // Início do axônio: um único processo, mais fino e regular, a partir de um cone de implantação.
  const axonDir = normalize([1, between(-0.3, 0.3), between(-0.3, 0.3)]);
  const hillock = add(center, scale(axonDir, radius * 0.85));
  tube(neurons, [hillock, add(hillock, scale(axonDir, 0.05)), add(hillock, scale(axonDir, 0.3))], [radius * 0.35, 0.012, 0.011]);
}

// --- Axônios mielinizados (substância branca) ---------------------------------
const axons = new MeshBuilder("axons", 0);
const glia = new MeshBuilder("glia", 0);
const myelin = new MeshBuilder("myelin", 1);
const axonPositions = [];
for (let i = 0; i < 9; i += 1) {
  const column = i % 3;
  const row = Math.floor(i / 3);
  axonPositions.push([0.3 + column * 0.27 + between(-0.04, 0.04), 0, -0.3 + row * 0.3 + between(-0.04, 0.04)]);
}
const MYELIN = { segment: 0.2, node: 0.03, axonRadius: 0.011, sheathRadius: 0.03 };
const myelinSegments = [];
for (const [x, , z] of axonPositions) {
  const offset = between(0, MYELIN.segment);
  tube(axons, [[x, -0.6, z], [x, 0.6, z]], [MYELIN.axonRadius, MYELIN.axonRadius], 8);
  for (let y = -0.6 + offset; y + MYELIN.segment <= 0.6; y += MYELIN.segment + MYELIN.node) {
    const start = [x, y, z];
    const end = [x, y + MYELIN.segment, z];
    tube(myelin, [start, add(start, [0, 0.02, 0]), add(end, [0, -0.02, 0]), end], [MYELIN.axonRadius * 1.1, MYELIN.sheathRadius, MYELIN.sheathRadius, MYELIN.axonRadius * 1.1], 10);
    myelinSegments.push([x, y + MYELIN.segment / 2, z]);
  }
}

// --- Glia ------------------------------------------------------------------------
// Astrócitos (substância cinzenta): corpo pequeno e muitos processos finos.
const astrocytes = [];
while (astrocytes.length < 6) {
  const candidate = [between(-0.95, -0.05), between(-0.5, 0.5), between(-0.4, 0.4)];
  if (!tooClose(neuronCenters, candidate, 0.2) && !tooClose(astrocytes, candidate, 0.25)) astrocytes.push(candidate);
}
for (const center of astrocytes) {
  glia.sphere(center, 0.035, 8, 12);
  for (let i = 0; i < 9; i += 1) {
    const dir = randomDirection();
    cellProcess(glia, add(center, scale(dir, 0.03)), dir, between(0.1, 0.18), 0.008, 0.003, 4, false);
  }
}
// Micróglia (substância cinzenta): corpo pequeno e alongado, poucos processos ramificados.
const microglia = [];
while (microglia.length < 3) {
  const candidate = [between(-0.95, -0.05), between(-0.5, 0.5), between(-0.4, 0.4)];
  if (!tooClose([...neuronCenters, ...astrocytes], candidate, 0.2) && !tooClose(microglia, candidate, 0.3)) microglia.push(candidate);
}
for (const center of microglia) {
  glia.sphere(center, 0.025, 8, 12);
  for (let i = 0; i < 4; i += 1) {
    const dir = randomDirection();
    cellProcess(glia, add(center, scale(dir, 0.02)), dir, between(0.1, 0.16), 0.006, 0.002, 5, true);
  }
}
// Oligodendrócitos (substância branca): processos até segmentos de mielina próximos.
for (let i = 0; i < 4; i += 1) {
  const a = axonPositions[i * 2];
  const b = axonPositions[i * 2 + 1];
  const center = [(a[0] + b[0]) / 2 + between(-0.03, 0.03), between(-0.4, 0.4), (a[2] + b[2]) / 2 + between(-0.03, 0.03)];
  glia.sphere(center, 0.032, 8, 12);
  const targets = myelinSegments
    .map((segment) => ({ segment, distance: length(sub(segment, center)) }))
    .sort((p, q) => p.distance - q.distance)
    .slice(0, 3);
  for (const { segment } of targets) {
    const toward = sub(segment, center);
    const end = add(center, scale(toward, 1 - MYELIN.sheathRadius / length(toward)));
    tube(glia, [add(center, scale(normalize(toward), 0.028)), add(center, scale(toward, 0.5)), end], [0.007, 0.005, 0.004]);
  }
}

// --- Saída --------------------------------------------------------------------------
const MATERIALS = {
  neurons: [{ name: "BioScale schematic neuron", color: [0.86, 0.52, 0.36], roughness: 0.65, metallic: 0 }],
  glia: [
    { name: "BioScale schematic glial cell", color: [0.42, 0.72, 0.5], roughness: 0.65, metallic: 0 },
    { name: "BioScale schematic myelin", color: [0.93, 0.9, 0.8], roughness: 0.5, metallic: 0 },
  ],
  axons: [{ name: "BioScale schematic axon", color: [0.92, 0.76, 0.28], roughness: 0.6, metallic: 0 }],
};
/** Aplica a orientação final a posições e normais (rotação rígida). */
function oriented(mesh) {
  for (const array of [mesh.positions, mesh.normals]) {
    for (let i = 0; i < array.length; i += 3) {
      const [x, y, z] = orient([array[i], array[i + 1], array[i + 2]]);
      array[i] = x;
      array[i + 1] = y;
      array[i + 2] = z;
    }
  }
  return mesh;
}

const files = {
  neurons: writeGlb({
    meshes: [oriented(neurons.build())],
    materials: MATERIALS.neurons,
    nodes: [{ name: "neurons", mesh: 0 }],
    scene: [0],
    asset: { generator: GENERATOR, copyright: NOTICE },
  }),
  glia: writeGlb({
    meshes: [oriented(glia.build()), oriented(myelin.build())],
    materials: MATERIALS.glia,
    nodes: [{ name: "glia", children: [1, 2] }, { name: "glial_cells", mesh: 0 }, { name: "myelin_sheaths", mesh: 1 }],
    scene: [0],
    asset: { generator: GENERATOR, copyright: NOTICE },
  }),
  axons: writeGlb({
    meshes: [oriented(axons.build())],
    materials: MATERIALS.axons,
    nodes: [{ name: "axons", mesh: 0 }],
    scene: [0],
    asset: { generator: GENERATOR, copyright: NOTICE },
  }),
};

const check = process.argv.includes("--check");
const report = {};
for (const [key, bytes] of Object.entries(files)) {
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const { file, sha256: expected } = OUTPUTS[key];
  // A semente e o algoritmo são fixos: uma geração diferente do esperado é
  // mudança de conteúdo e exige um novo nome versionado (docs/ASSETS.md).
  if (sha256 !== expected) {
    console.error(`generate-nervous-tissue-schematic: ${key} SHA-256 ${sha256} differs from the expected ${expected}.`);
    process.exit(1);
  }
  if (check) {
    const existing = createHash("sha256").update(readFileSync(file)).digest("hex");
    if (existing !== sha256) {
      console.error(`generate-nervous-tissue-schematic: ${file} differs from a fresh generation.`);
      process.exit(1);
    }
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes);
  }
  report[key] = { file, bytes: bytes.byteLength, sha256 };
}
console.log(
  JSON.stringify(
    {
      report,
      featuredNeuronCenter: FEATURED_NEURON_CENTER,
      counts: { neurons: neuronCenters.length, astrocytes: astrocytes.length, microglia: microglia.length, oligodendrocytes: 4, axons: axonPositions.length, myelinSegments: myelinSegments.length },
      neuronCenters: neuronCenters.map((c) => c.map(round)),
    },
    null,
    1,
  ),
);
