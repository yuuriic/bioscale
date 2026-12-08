// Gera as representações ESQUEMÁTICAS e originais do BioScale do corpo
// celular neuronal e do núcleo em intérfase (docs/ASSETS.md). Não são
// reconstruções: não descrevem o interior do motoneurônio NMO_32021 nem de
// nenhum espécime. Quantidades, tamanhos relativos, posições e cores são
// ilustrativos e fora de escala. Determinística (semente fixa):
//
//   node scripts/assets/generate-subcellular-schematic.mjs [--check]
//
// Fatos de apoio (sem texto nem figuras copiados):
//   - OpenStax Biology 2e, seções 4.3 e 4.4: membrana plasmática, mitocôndrias
//     ovais de membrana dupla, RE rugoso com ribossomos e contínuo com o
//     envelope nuclear, Golgi em cisternas achatadas com faces cis e trans,
//     envelope nuclear duplo com poros, nucleoplasma com cromatina e nucléolo;
//     cromossomos não visíveis fora da preparação para a divisão;
//   - Gene Ontology (definições de GO:0005635, 0005643, 0005730, 0005794):
//     membranas interna e externa com espaço perinuclear, poros onde as duas
//     membranas se unem, nucléolo sem membrana, Golgi justanuclear em mamíferos;
//   - Neuroscience Online (UTHealth), seção 1, capítulo 8: substância de Nissl
//     como RE rugoso em lâminas com ribossomos; cone de implantação livre de
//     ribossomos e da maioria das organelas; núcleo neuronal grande, redondo e
//     geralmente central; nucléolo com cerca de um terço do núcleo.
//
// Recursos de visualização (não são estruturas biológicas): o plano de corte
// frontal que abre a membrana e o envelope, a face clara do corte, o
// truncamento dos dendritos e do axônio, a espessura exagerada das membranas
// e as cores convencionais por estrutura.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { add, cross, dot, length, normalize, perpendicularBasis, scale, sub, writeGlb } from "./glb-writer.mjs";

const SEED = 2026120805;
const SOMA_DIRECTORY = "public/assets/models/cellular/neuronal-cell-body";
const NUCLEUS_DIRECTORY = "public/assets/models/cellular/nucleus";

/** Arquivos gerados e o SHA-256 esperado de cada um (nomes versionados e imutáveis). */
export const OUTPUTS = {
  "neuronal-soma-surface": {
    file: `${SOMA_DIRECTORY}/neuronal-soma-surface.schematic.v1.glb`,
    sha256: "8d6b110dcfd860a9e53283a7290b06f34c4e9e342fa4ea54fec00f47f2f12fad",
  },
  "neuronal-soma-processes": {
    file: `${SOMA_DIRECTORY}/neuronal-soma-processes.schematic.v1.glb`,
    sha256: "a625295ee564f26b30e1e63410aa240c2496240d36f2aedc4d4a993d0b432ed9",
  },
  "neuronal-soma-nucleus": {
    file: `${SOMA_DIRECTORY}/neuronal-soma-nucleus.schematic.v1.glb`,
    sha256: "1c20b12d8757f3cba99642743120391394e54dd164c6a21105439e80b1ebe8c9",
  },
  "neuronal-soma-rough-er": {
    file: `${SOMA_DIRECTORY}/neuronal-soma-rough-er.schematic.v1.glb`,
    sha256: "7cd10b0447e0e25260eb4bf5b20d618b764f12ce551d85772fd0c410debdfb24",
  },
  "neuronal-soma-golgi": {
    file: `${SOMA_DIRECTORY}/neuronal-soma-golgi.schematic.v1.glb`,
    sha256: "de18721bef346b2045829d49b12cd96211e39b5c20eba7032589d668eee6767a",
  },
  "neuronal-soma-mitochondria": {
    file: `${SOMA_DIRECTORY}/neuronal-soma-mitochondria.schematic.v1.glb`,
    sha256: "c8e29c555aebdb7a7bfb55ea6f5ab32f2071aead8157ba8fa9e0e9f5aacdcee4",
  },
  "nucleus-envelope": {
    file: `${NUCLEUS_DIRECTORY}/nucleus-envelope.schematic.v1.glb`,
    sha256: "7339d0bfe31c90e9af06c13b64b4f7b85654fb9ff85c3207d67ce8ab9c0e4720",
  },
  "nucleus-chromatin": {
    file: `${NUCLEUS_DIRECTORY}/nucleus-chromatin.schematic.v1.glb`,
    sha256: "5cb283baf46f2b0356c77072704ff2c7c702ac79ccb2d72f28b3f99f2f1df3ad",
  },
  "nucleus-nucleolus": {
    file: `${NUCLEUS_DIRECTORY}/nucleus-nucleolus.schematic.v1.glb`,
    sha256: "416762a45d5f55a39d24cad5047a956ccff25e599bc26ee0376426bac712468e",
  },
  "interphase-chromatin": {
    file: "public/assets/models/cellular/chromatin/interphase-chromatin.schematic.v1.glb",
    sha256: "75e7b9816bcd18deec105b17c2b65c746f5d19e989ebe4001e61efdb09e3dc5d",
  },
  "condensed-chromosome": {
    file: "public/assets/models/molecular/chromosome/condensed-chromosome.schematic.v1.glb",
    sha256: "243dc37c43157d6e9c6d0df6e95f2dbdc7cc52f4fc8bc51d9c97e453fab4b0fd",
  },
};

const GENERATOR = "BioScale generate-subcellular-schematic v1";
const NOTICE =
  "Original schematic representation by BioScale, not to scale and not a reconstruction: it does not depict " +
  "the interior of any specimen (including NeuroMorpho.Org NMO_32021). Number, size, position and color of " +
  "structures are illustrative; the frontal cut and the truncated processes are visualization devices. Based " +
  "on facts from OpenStax Biology 2e (sections 4.3, 4.4), Gene Ontology term definitions and Neuroscience " +
  "Online (UTHealth), section 1, chapter 8; no text or figures copied.";

// --- Aleatoriedade determinística e geometria básica ----------------------------
/** PRNG determinístico (mulberry32), o mesmo do gerador do tecido nervoso. */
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
/**
 * Fonte aleatória ativa. Os esquemas da cromatina e do cromossomo (Bloco 06A)
 * trocam para uma semente própria depois da geração anterior, cuja sequência
 * (e cujos bytes) não mudam.
 */
let source = random(SEED);
const rand = () => source();
const between = (min, max) => min + (max - min) * rand();
function randomDirection() {
  const z = between(-1, 1);
  const angle = between(0, 2 * Math.PI);
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(angle), r * Math.sin(angle), z];
}
const angleBetween = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(normalize(a), normalize(b)))));
const sphericalDirection = (theta, phi) => [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta)];
/** Arredonda para 1e-5: o arquivo não depende dos últimos bits do ponto flutuante. */
const fixed = (value) => Math.round(value * 1e5) / 1e5;

/**
 * Malha indexada cujas normais são calculadas no fim, pela média das faces
 * ponderada pela área. Partes que não compartilham vértices (ex.: tampas,
 * face de corte) mantêm arestas nítidas.
 */
class Surface {
  constructor() {
    this.positions = [];
    this.indices = [];
  }

  get vertexCount() {
    return this.positions.length / 3;
  }

  vertex([x, y, z]) {
    this.positions.push(fixed(x), fixed(y), fixed(z));
    return this.vertexCount - 1;
  }

  /** Triângulo com faces para fora quando a, b, c estão em ordem anti-horária vistos de fora. */
  triangle(a, b, c) {
    this.indices.push(a, b, c);
  }

  build(name, material) {
    const normals = new Float64Array(this.positions.length);
    const p = (i) => [this.positions[3 * i], this.positions[3 * i + 1], this.positions[3 * i + 2]];
    for (let t = 0; t < this.indices.length; t += 3) {
      const [a, b, c] = [this.indices[t], this.indices[t + 1], this.indices[t + 2]];
      const n = cross(sub(p(b), p(a)), sub(p(c), p(a)));
      for (const i of [a, b, c]) {
        normals[3 * i] += n[0];
        normals[3 * i + 1] += n[1];
        normals[3 * i + 2] += n[2];
      }
    }
    const unit = new Float32Array(normals.length);
    for (let i = 0; i < normals.length; i += 3) {
      const n = normalize([normals[i], normals[i + 1], normals[i + 2]]);
      unit[i] = fixed(n[0]);
      unit[i + 1] = fixed(n[1]);
      unit[i + 2] = fixed(n[2]);
    }
    return { name, material, positions: new Float32Array(this.positions), normals: unit, indices: new Uint32Array(this.indices) };
  }
}

/** Grade fechada em torno de um centro: `point(theta, phi)` com polos em theta = 0 e pi. */
function closedGrid(surface, point, rings, segments) {
  const top = surface.vertex(point(0, 0));
  const first = surface.vertexCount;
  for (let i = 1; i < rings; i += 1) {
    for (let j = 0; j < segments; j += 1) surface.vertex(point((Math.PI * i) / rings, (2 * Math.PI * j) / segments));
  }
  const bottom = surface.vertex(point(Math.PI, 0));
  const at = (i, j) => first + (i - 1) * segments + (j % segments);
  for (let j = 0; j < segments; j += 1) {
    surface.triangle(top, at(1, j), at(1, j + 1));
    surface.triangle(at(rings - 1, j), bottom, at(rings - 1, j + 1));
  }
  for (let i = 1; i < rings - 1; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      surface.triangle(at(i, j), at(i + 1, j), at(i, j + 1));
      surface.triangle(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
    }
  }
}

/** Corpo fechado em torno de `center`, com raio dependente da direção. */
function blob(surface, center, radius, rings = 24, segments = 36) {
  closedGrid(surface, (theta, phi) => {
    const direction = sphericalDirection(theta, phi);
    return add(center, scale(direction, radius(direction)));
  }, rings, segments);
}

/**
 * Elipsoide orientado pelos eixos (u, v, w), com semieixos (a, b, c), curvado
 * ao longo de w (`bend`, como uma cisterna) e opcionalmente deformado.
 */
function ellipsoid(surface, { center, axes, semi, bend = 0, rings = 8, segments = 12 }) {
  const [u, v, w] = axes;
  const [a, b, c] = semi;
  closedGrid(surface, (theta, phi) => {
    const x = a * Math.sin(theta) * Math.cos(phi);
    const y = b * Math.sin(theta) * Math.sin(phi);
    const z = c * Math.cos(theta) + bend * (x * x + y * y);
    return add(center, add(add(scale(u, x), scale(v, y)), scale(w, z)));
  }, rings, segments);
}

/** Base ortonormal aleatória (u, v, w). */
function randomAxes() {
  const w = randomDirection();
  const [p, q] = perpendicularBasis(w);
  const angle = between(0, 2 * Math.PI);
  const u = add(scale(p, Math.cos(angle)), scale(q, Math.sin(angle)));
  return [u, cross(w, u), w];
}

/**
 * Tubo ao longo de uma poligonal, com referenciais de rotação mínima (sem
 * torção) e tampas planas próprias nas extremidades pedidas.
 */
function tube(surface, path, radii, segments, { capStart = false, capEnd = false } = {}) {
  const tangents = path.map((_, i) => normalize(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])));
  let [u] = perpendicularBasis(tangents[0]);
  const rings = [];
  for (let i = 0; i < path.length; i += 1) {
    const t = tangents[i];
    const projected = sub(u, scale(t, dot(u, t)));
    u = length(projected) < 1e-6 ? perpendicularBasis(t)[0] : normalize(projected);
    const v = cross(t, u);
    const ring = [];
    for (let j = 0; j < segments; j += 1) {
      const angle = (2 * Math.PI * j) / segments;
      ring.push(add(path[i], add(scale(u, Math.cos(angle) * radii[i]), scale(v, Math.sin(angle) * radii[i]))));
    }
    rings.push(ring);
  }
  const first = surface.vertexCount;
  for (const ring of rings) for (const point of ring) surface.vertex(point);
  const at = (i, j) => first + i * segments + (j % segments);
  // O ângulo cresce de u para v (anti-horário visto de +t): t × e_ângulo aponta
  // para dentro, então a ordem abaixo deixa as faces voltadas para fora.
  for (let i = 0; i < rings.length - 1; i += 1) {
    for (let j = 0; j < segments; j += 1) {
      surface.triangle(at(i, j), at(i, j + 1), at(i + 1, j));
      surface.triangle(at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
    }
  }
  const cap = (ring, center, outward) => {
    const centerIndex = surface.vertex(center);
    const start = surface.vertexCount;
    for (const point of ring) surface.vertex(point);
    for (let j = 0; j < segments; j += 1) {
      const a = start + j;
      const b = start + ((j + 1) % segments);
      // A ordem do anel é anti-horária vista de +t: a tampa final olha para +t.
      if (outward) surface.triangle(centerIndex, a, b);
      else surface.triangle(centerIndex, b, a);
    }
  };
  if (capStart) cap(rings[0], path[0], false);
  if (capEnd) cap(rings[rings.length - 1], path[path.length - 1], true);
}

/** Toro centrado em `center`, no plano perpendicular a `axis`. */
function torus(surface, center, axis, major, minor, segments = 14, sides = 6) {
  const [u, v] = perpendicularBasis(axis);
  const first = surface.vertexCount;
  for (let i = 0; i < segments; i += 1) {
    const a = (2 * Math.PI * i) / segments;
    const radial = add(scale(u, Math.cos(a)), scale(v, Math.sin(a)));
    for (let j = 0; j < sides; j += 1) {
      const b = (2 * Math.PI * j) / sides;
      surface.vertex(add(center, add(scale(radial, major + minor * Math.cos(b)), scale(axis, minor * Math.sin(b)))));
    }
  }
  const at = (i, j) => first + (i % segments) * sides + (j % sides);
  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < sides; j += 1) {
      surface.triangle(at(i, j), at(i + 1, j), at(i, j + 1));
      surface.triangle(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
    }
  }
}

/** Disco plano voltado para `normal`. */
function disc(surface, center, normal, radius, segments = 10) {
  const [u, v] = perpendicularBasis(normal);
  const middle = surface.vertex(center);
  const first = surface.vertexCount;
  for (let j = 0; j < segments; j += 1) {
    const angle = (2 * Math.PI * j) / segments;
    surface.vertex(add(center, add(scale(u, Math.cos(angle) * radius), scale(v, Math.sin(angle) * radius))));
  }
  for (let j = 0; j < segments; j += 1) surface.triangle(middle, first + j, first + ((j + 1) % segments));
}

/**
 * Casca com espessura, aberta por um plano de corte frontal (z > zCut é
 * removido). `radius(direction)` é o raio externo; o interno é `radius - thickness`.
 * A face plana do corte vai para `cut`, com material próprio.
 */
function cutShell(surface, cut, radius, thickness, zCut, rings, segments) {
  const thetaAtCut = (radiusOf, phi) => {
    let low = 0;
    let high = Math.PI / 2;
    for (let k = 0; k < 60; k += 1) {
      const middle = (low + high) / 2;
      const direction = sphericalDirection(middle, phi);
      if (radiusOf(direction) * direction[2] > zCut) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  };
  const layer = (radiusOf, outward) => {
    const first = surface.vertexCount;
    const edge = [];
    for (let j = 0; j < segments; j += 1) {
      const phi = (2 * Math.PI * j) / segments;
      const start = thetaAtCut(radiusOf, phi);
      for (let i = 0; i < rings; i += 1) {
        const direction = sphericalDirection(start + ((Math.PI - start) * i) / rings, phi);
        const point = scale(direction, radiusOf(direction));
        surface.vertex(i === 0 ? [point[0], point[1], zCut] : point);
        if (i === 0) edge.push([point[0], point[1], zCut]);
      }
    }
    const pole = surface.vertex([0, 0, -radiusOf([0, 0, -1])]);
    const at = (i, j) => first + (j % segments) * rings + i;
    const face = (a, b, c) => (outward ? surface.triangle(a, b, c) : surface.triangle(a, c, b));
    for (let j = 0; j < segments; j += 1) {
      for (let i = 0; i < rings - 1; i += 1) {
        face(at(i, j), at(i + 1, j), at(i, j + 1));
        face(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
      }
      face(at(rings - 1, j), pole, at(rings - 1, j + 1));
    }
    return edge;
  };
  const outer = layer(radius, true);
  const inner = layer((direction) => radius(direction) - thickness, false);
  // Face do corte: anel no plano z = zCut, voltado para +Z.
  const first = cut.vertexCount;
  for (let j = 0; j < segments; j += 1) {
    cut.vertex(inner[j]);
    cut.vertex(outer[j]);
  }
  for (let j = 0; j < segments; j += 1) {
    const i0 = first + 2 * j;
    const o0 = i0 + 1;
    const i1 = first + 2 * ((j + 1) % segments);
    const o1 = i1 + 1;
    cut.triangle(i0, o0, o1);
    cut.triangle(i0, o1, i1);
  }
}

/** Distribuição quase uniforme de direções (espiral de Fibonacci). */
function fibonacciDirections(count) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - z * z);
    return [r * Math.cos(golden * i), r * Math.sin(golden * i), z];
  });
}

// --- Forma do núcleo (compartilhada pelas duas cenas) ------------------------------
/**
 * Raio relativo do núcleo: elipsoide levemente achatado com três deformações
 * suaves. Não é uma esfera perfeita nem a forma de um núcleo medido.
 */
const NUCLEUS_AXES = [1, 0.9, 0.95];
const NUCLEUS_BUMPS = [
  { direction: normalize([0.6, 0.5, -0.6]), amplitude: 0.05, width: 0.6 },
  { direction: normalize([-0.7, -0.2, -0.4]), amplitude: -0.04, width: 0.5 },
  { direction: normalize([0.1, -0.8, 0.3]), amplitude: 0.035, width: 0.55 },
];
function nucleusShape(direction) {
  const [x, y, z] = direction;
  const base = 1 / Math.sqrt((x / NUCLEUS_AXES[0]) ** 2 + (y / NUCLEUS_AXES[1]) ** 2 + (z / NUCLEUS_AXES[2]) ** 2);
  let bumps = 1;
  for (const { direction: d, amplitude, width } of NUCLEUS_BUMPS) bumps += amplitude * Math.exp(-((angleBetween(direction, d) / width) ** 2));
  return base * bumps;
}

// --- Corpo celular ---------------------------------------------------------------------
/** Plano de corte do corpo celular e posição do núcleo no esquema (foco da transição soma → núcleo). */
const SOMA_CUT_Z = 0.25;
const SOMA_NUCLEUS_RADIUS = 0.34;
export const SOMA_NUCLEUS_CENTER = [0.03, 0.05, 0];
/** Um pouco mais alto que largo: o mesmo enquadramento serve a telas retrato e paisagem. */
const SOMA_AXES = [0.98, 1.12, 0.9];
const MEMBRANE_THICKNESS = 0.035;
/** Prolongamentos: cinco dendritos e o cone de implantação do axônio, fora da região cortada. */
const AXON_DIRECTION = normalize([-0.05, -1, -0.15]);
const DENDRITES = [
  { direction: normalize([0.95, 0.3, -0.1]), branch: true },
  { direction: normalize([-0.85, 0.5, -0.15]), branch: false },
  { direction: normalize([-0.8, -0.55, -0.2]), branch: true },
  { direction: normalize([0.1, 0.98, -0.2]), branch: false },
  { direction: normalize([0.75, -0.55, -0.3]), branch: false },
];

function somaShape(direction) {
  const [x, y, z] = direction;
  let r = 1 / Math.sqrt((x / SOMA_AXES[0]) ** 2 + (y / SOMA_AXES[1]) ** 2 + (z / SOMA_AXES[2]) ** 2);
  for (const { direction: d } of DENDRITES) r += 0.32 * Math.exp(-((angleBetween(direction, d) / 0.42) ** 2));
  // Cone de implantação: elevação cônica que se afina em direção ao axônio.
  const hillock = Math.max(0, 1 - angleBetween(direction, AXON_DIRECTION) / 0.5);
  return r + 0.55 * hillock ** 1.6;
}
const somaInner = (direction) => somaShape(direction) - MEMBRANE_THICKNESS;

const membrane = new Surface();
const membraneCut = new Surface();
cutShell(membrane, membraneCut, somaShape, MEMBRANE_THICKNESS, SOMA_CUT_Z, 48, 112);

// Dendritos e axônio truncados (o truncamento é recurso de visualização).
const dendrites = new Surface();
for (const { direction, branch } of DENDRITES) {
  const [bendAxis] = perpendicularBasis(direction);
  const start = scale(direction, somaShape(direction) - 0.12);
  const path = [];
  const radii = [];
  const steps = 10;
  for (let i = 0; i <= steps; i += 1) {
    const s = i / steps;
    path.push(add(add(start, scale(direction, 0.7 * s)), scale(bendAxis, 0.1 * s * s)));
    radii.push(0.16 - 0.07 * s);
  }
  tube(dendrites, path, radii, 14, { capEnd: true });
  if (branch) {
    const origin = path[7];
    const branchDirection = normalize(add(direction, scale(bendAxis, -1.1)));
    const branchPath = [origin, add(origin, scale(branchDirection, 0.15)), add(origin, scale(branchDirection, 0.32))];
    tube(dendrites, branchPath, [0.075, 0.062, 0.052], 10, { capEnd: true });
  }
}
const axon = new Surface();
{
  const start = scale(AXON_DIRECTION, somaShape(AXON_DIRECTION) - 0.1);
  const path = [0, 0.2, 0.4, 0.6, 0.8].map((s) => add(start, scale(AXON_DIRECTION, s)));
  tube(axon, path, path.map(() => 0.055), 12, { capEnd: true });
}

// Núcleo do corpo celular: fechado, com pequenas marcas de poros (continuidade com a cena do núcleo).
const somaNucleus = new Surface();
blob(somaNucleus, SOMA_NUCLEUS_CENTER, (direction) => SOMA_NUCLEUS_RADIUS * nucleusShape(direction), 28, 48);
const somaNucleusPores = new Surface();
for (const direction of fibonacciDirections(90)) {
  const surfacePoint = add(SOMA_NUCLEUS_CENTER, scale(direction, SOMA_NUCLEUS_RADIUS * nucleusShape(direction) + 0.002));
  disc(somaNucleusPores, surfacePoint, direction, 0.011, 8);
}

/** Regras de posição das organelas: dentro da cavidade, atrás do corte, fora do núcleo e do cone de implantação. */
const placed = [{ center: SOMA_NUCLEUS_CENTER, radius: SOMA_NUCLEUS_RADIUS * 1.08 }];
function freeSpot(radius, { minDepth = 0.06, nearNucleus } = {}) {
  for (let attempt = 0; attempt < 5000; attempt += 1) {
    const candidate = nearNucleus
      ? add(SOMA_NUCLEUS_CENTER, scale(randomDirection(), SOMA_NUCLEUS_RADIUS * nearNucleus))
      : [between(-1, 1), between(-1.15, 1.15), between(-0.95, SOMA_CUT_Z)];
    const distance = length(candidate);
    if (distance === 0) continue;
    const direction = normalize(candidate);
    if (distance + radius > somaInner(direction) - minDepth) continue;
    if (candidate[2] + radius > SOMA_CUT_Z - 0.02) continue;
    if (angleBetween(candidate, AXON_DIRECTION) < 0.75) continue;
    if (placed.some(({ center, radius: r }) => length(sub(center, candidate)) < r + radius + 0.025)) continue;
    placed.push({ center: candidate, radius });
    return candidate;
  }
  throw new Error("generate-subcellular-schematic: no free spot for an organelle.");
}

// Complexo de Golgi: pilhas de cisternas curvas junto ao núcleo, com vesículas.
const golgi = new Surface();
const golgiStacks = [];
for (let s = 0; s < 3; s += 1) {
  // Junto ao núcleo, a uma distância que respeita a regra de não sobreposição.
  const center = freeSpot(0.19, { nearNucleus: 1.8 });
  const w = normalize(sub(center, SOMA_NUCLEUS_CENTER)); // face cis voltada para o núcleo
  const [u, v] = perpendicularBasis(w);
  for (let k = 0; k < 5; k += 1) {
    const offset = (k - 2) * 0.034;
    const size = 0.17 - Math.abs(k - 2) * 0.018;
    ellipsoid(golgi, { center: add(center, scale(w, offset)), axes: [u, v, w], semi: [size, size * 0.62, 0.011], bend: 1.2, rings: 6, segments: 16 });
  }
  for (let k = 0; k < 7; k += 1) {
    const angle = between(0, 2 * Math.PI);
    const rim = add(add(center, scale(w, 0.09 + between(0, 0.05))), add(scale(u, Math.cos(angle) * 0.15), scale(v, Math.sin(angle) * 0.1)));
    ellipsoid(golgi, { center: rim, axes: [u, v, w], semi: [0.02, 0.02, 0.02], rings: 5, segments: 8 });
  }
  golgiStacks.push(center);
}

// Substância de Nissl: pilhas de cisternas do RE rugoso com ribossomos nas duas faces.
const roughEr = new Surface();
const ribosomes = new Surface();
let ribosomeCount = 0;
for (let s = 0; s < 12; s += 1) {
  const center = freeSpot(0.19);
  const axes = randomAxes();
  const [u, v, w] = axes;
  const layers = 3 + Math.floor(rand() * 2);
  for (let k = 0; k < layers; k += 1) {
    const offset = (k - (layers - 1) / 2) * 0.04;
    const semi = [between(0.12, 0.17), between(0.07, 0.1), 0.01];
    const cisternCenter = add(center, scale(w, offset));
    ellipsoid(roughEr, { center: cisternCenter, axes, semi, bend: 0.8, rings: 6, segments: 16 });
    for (let r = 0; r < 26; r += 1) {
      const angle = between(0, 2 * Math.PI);
      const radial = Math.sqrt(rand()) * 0.88;
      const x = Math.cos(angle) * radial * semi[0];
      const y = Math.sin(angle) * radial * semi[1];
      const side = r % 2 === 0 ? 1 : -1;
      // Sobre a superfície da cisterna, que se afina em direção à borda.
      const z = 0.8 * (x * x + y * y) + side * (semi[2] * Math.sqrt(1 - radial * radial) + 0.006);
      const point = add(cisternCenter, add(add(scale(u, x), scale(v, y)), scale(w, z)));
      ellipsoid(ribosomes, { center: point, axes, semi: [0.0075, 0.0075, 0.0075], rings: 3, segments: 5 });
      ribosomeCount += 1;
    }
  }
}

// Mitocôndrias: ovais, em orientações variadas.
const mitochondria = new Surface();
let mitochondrionCount = 0;
for (let m = 0; m < 30; m += 1) {
  const half = between(0.06, 0.1);
  const center = freeSpot(half);
  ellipsoid(mitochondria, { center, axes: randomAxes(), semi: [half, between(0.026, 0.034), between(0.024, 0.03)], bend: between(-1.2, 1.2), rings: 8, segments: 12 });
  mitochondrionCount += 1;
}

// --- Núcleo em intérfase ---------------------------------------------------------------
const NUCLEUS_CUT_Z = 0.22;
/** Espessuras exageradas para que as duas membranas e o espaço perinuclear sejam visíveis no corte. */
const ENVELOPE = { membrane: 0.024, gap: 0.03 };
const outerMembrane = (direction) => nucleusShape(direction);
const innerMembrane = (direction) => nucleusShape(direction) - ENVELOPE.membrane - ENVELOPE.gap;
const envelopeInnerSurface = (direction) => innerMembrane(direction) - ENVELOPE.membrane;

const envelope = new Surface();
const envelopeCut = new Surface();
cutShell(envelope, envelopeCut, outerMembrane, ENVELOPE.membrane, NUCLEUS_CUT_Z, 44, 96);
cutShell(envelope, envelopeCut, innerMembrane, ENVELOPE.membrane, NUCLEUS_CUT_Z, 44, 96);

// Complexos de poro: anéis citoplasmático e nuclear ligados por um canal, onde
// as membranas se unem. O disco escuro de cada lado marca a abertura (as
// membranas não são perfuradas na malha).
const poreRings = new Surface();
const poreChannels = new Surface();
let poreCount = 0;
for (const direction of fibonacciDirections(200)) {
  const outer = nucleusShape(direction);
  if (outer * direction[2] > NUCLEUS_CUT_Z - 0.07) continue;
  const inner = envelopeInnerSurface(direction);
  const middleRadius = outer - ENVELOPE.membrane - ENVELOPE.gap / 2;
  torus(poreRings, scale(direction, outer + 0.004), direction, 0.034, 0.012, 12, 5);
  torus(poreRings, scale(direction, inner - 0.004), direction, 0.03, 0.011, 12, 5);
  tube(poreChannels, [scale(direction, inner - 0.004), scale(direction, middleRadius), scale(direction, outer + 0.004)], [0.026, 0.024, 0.028], 12);
  disc(poreChannels, scale(direction, outer + 0.006), direction, 0.024, 12);
  disc(poreChannels, scale(direction, inner - 0.006), scale(direction, -1), 0.022, 12);
  poreCount += 1;
}

// Nucléolo: corpo irregular sem membrana, perto do centro; posição e tamanho ilustrativos.
export const NUCLEOLUS_CENTER = [0.07, 0.04, -0.16];
const NUCLEOLUS_RADIUS = 0.3;
const nucleolusBumps = Array.from({ length: 7 }, () => ({ direction: randomDirection(), amplitude: between(-0.09, 0.12), width: between(0.45, 0.8) }));
const nucleolusShape = (direction) => {
  let r = 1;
  for (const { direction: d, amplitude, width } of nucleolusBumps) r += amplitude * Math.exp(-((angleBetween(direction, d) / width) ** 2));
  return NUCLEOLUS_RADIUS * r;
};
const nucleolusSurface = new Surface();
blob(nucleolusSurface, NUCLEOLUS_CENTER, nucleolusShape, 28, 44);

// Cromatina: fibras descondensadas distribuídas pelo nucleoplasma, sem
// territórios nem cromossomos individualizados; distribuição ilustrativa.
const chromatin = new Surface();
const insideNucleoplasm = (point, clearance) => {
  const distance = length(point);
  if (distance === 0) return true;
  const direction = normalize(point);
  if (distance > envelopeInnerSurface(direction) - clearance) return false;
  if (point[2] > NUCLEUS_CUT_Z - clearance) return false;
  const fromNucleolus = sub(point, NUCLEOLUS_CENTER);
  return length(fromNucleolus) > nucleolusShape(normalize(fromNucleolus)) + clearance;
};
const FIBER = { count: 26, steps: 150, step: 0.03, radius: 0.0095 };
let fiberCount = 0;
for (let f = 0; f < FIBER.count; f += 1) {
  let point;
  do {
    point = [between(-0.85, 0.85), between(-0.8, 0.8), between(-0.85, NUCLEUS_CUT_Z)];
  } while (!insideNucleoplasm(point, 0.05));
  let direction = randomDirection();
  const path = [point];
  for (let s = 0; s < FIBER.steps; s += 1) {
    let next;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const candidate = normalize(add(direction, scale(randomDirection(), attempt === 0 ? 0.45 : 1.2)));
      next = add(point, scale(candidate, FIBER.step));
      if (insideNucleoplasm(next, 0.03)) {
        direction = candidate;
        break;
      }
      next = undefined;
    }
    if (next === undefined) break;
    point = next;
    path.push(point);
  }
  if (path.length < 8) continue;
  tube(chromatin, path, path.map(() => FIBER.radius), 5, { capStart: true, capEnd: true });
  fiberCount += 1;
}

// --- Materiais (convenção de cores do BioScale; não são cores naturais) ---------------
const material = (name, color, roughness = 0.6) => ({ name, color, roughness, metallic: 0 });
const MATERIALS = {
  membrane: material("BioScale schematic plasma membrane", [0.86, 0.52, 0.36]),
  cut: material("BioScale schematic cut face", [0.96, 0.86, 0.76], 0.8),
  dendrite: material("BioScale schematic dendrite", [0.36, 0.6, 0.86]),
  axon: material("BioScale schematic axon", [0.92, 0.76, 0.28]),
  nucleus: material("BioScale schematic nuclear envelope", [0.58, 0.48, 0.8]),
  pore: material("BioScale schematic nuclear pore complex", [0.96, 0.86, 0.56]),
  poreChannel: material("BioScale schematic nuclear pore channel", [0.3, 0.24, 0.36]),
  roughEr: material("BioScale schematic rough endoplasmic reticulum", [0.3, 0.68, 0.66]),
  ribosome: material("BioScale schematic ribosome", [0.12, 0.36, 0.38]),
  golgi: material("BioScale schematic Golgi apparatus", [0.55, 0.78, 0.38]),
  mitochondrion: material("BioScale schematic mitochondrion", [0.85, 0.33, 0.3]),
  nucleolus: material("BioScale schematic nucleolus", [0.5, 0.3, 0.7], 0.7),
  chromatin: material("BioScale schematic chromatin", [0.8, 0.52, 0.76]),
};

/**
 * Um GLB com objetos nomeados. Objeto com uma parte = nó com malha; com mais
 * partes = nó sem malha com filhos (o picking resolve para o objeto declarado).
 */
function glbOf(objects, notice = NOTICE) {
  const meshes = [];
  const materials = [];
  const nodes = [];
  const scene = [];
  const materialIndex = new Map();
  const meshOf = (part) => {
    if (!materialIndex.has(part.material.name)) {
      materialIndex.set(part.material.name, materials.length);
      materials.push(part.material);
    }
    meshes.push(part.surface.build(part.name, materialIndex.get(part.material.name)));
    return meshes.length - 1;
  };
  for (const { name, parts } of objects) {
    if (parts.length === 1) {
      nodes.push({ name, mesh: meshOf(parts[0]) });
      scene.push(nodes.length - 1);
      continue;
    }
    const parent = nodes.length;
    nodes.push({ name, children: [] });
    scene.push(parent);
    for (const part of parts) {
      nodes.push({ name: part.name, mesh: meshOf(part) });
      nodes[parent].children.push(nodes.length - 1);
    }
  }
  return { bytes: writeGlb({ meshes, materials, nodes, scene, asset: { generator: GENERATOR, copyright: notice } }), meshes };
}


// --- Cromatina em intérfase e cromossomo condensado (Bloco 06A) ------------------------
// Fatos de apoio: OpenStax Biology 2e, seções 10.1 e 10.2 (cromatina semicondensada
// na intérfase; condensação na prófase; cromátides-irmãs ligadas por coesinas, mais
// próximas no centrômero, que aparece como constrição) e Cremer & Cremer 2010
// (territórios cromossômicos na intérfase). Nucleossomos e DNA não são desenhados.
const SEED_CHROMATIN = 2026120806;
source = random(SEED_CHROMATIN);

const NOTICE_CHROMATIN =
  "Original schematic representation by BioScale, not to scale and not a reconstruction: an illustrative " +
  "portion of the interphase nucleoplasm in which each colour marks the decondensed chromatin fibre of one " +
  "chromosome in its territory, as in chromosome painting. Number, shape and position of the territories and " +
  "fibre thickness are illustrative; nucleosomes and DNA are not depicted. Based on facts from OpenStax " +
  "Biology 2e (sections 10.1, 10.2) and Cremer & Cremer 2010 (doi:10.1101/cshperspect.a003889); no text or " +
  "figures copied.";
const NOTICE_CHROMOSOME =
  "Original schematic representation by BioScale, not to scale and not a reconstruction: a replicated, " +
  "condensed chromosome as during cell division, with two sister chromatids joined at the centromere; it is " +
  "not present in this form in the interphase nucleus. Arm lengths, coiling and colours are illustrative; " +
  "nucleosomes and DNA are not depicted. Based on facts from OpenStax Biology 2e (sections 10.1, 10.2); no " +
  "text or figures copied.";

/** Recorte do nucleoplasma: elipsoide um pouco mais alto que largo (cabe em retrato e paisagem). */
const REGION_AXES = [0.82, 1.1, 0.82];
const insideRegion = ([x, y, z], margin) =>
  (x / (REGION_AXES[0] - margin)) ** 2 + (y / (REGION_AXES[1] - margin)) ** 2 + (z / (REGION_AXES[2] - margin)) ** 2 <= 1;
/** Territórios: centros e semieixos ilustrativos; cada um recebe uma única fibra contínua. */
const TERRITORIES = [
  { center: [-0.3, 0.56, 0.06], semi: [0.4, 0.42, 0.42] },
  { center: [0.32, 0.4, -0.14], semi: [0.4, 0.46, 0.4] },
  { center: [-0.3, -0.12, -0.18], semi: [0.42, 0.44, 0.4] },
  { center: [0.3, -0.26, 0.2], semi: [0.4, 0.42, 0.42] },
  { center: [0.0, -0.7, -0.04], semi: [0.42, 0.34, 0.42] },
];
const TERRITORY_FIBER = { steps: 560, step: 0.022, radius: 0.013, intermingling: 1.12 };
const insideTerritory = ({ center, semi }, point, scaleFactor) =>
  ((point[0] - center[0]) / (semi[0] * scaleFactor)) ** 2 +
    ((point[1] - center[1]) / (semi[1] * scaleFactor)) ** 2 +
    ((point[2] - center[2]) / (semi[2] * scaleFactor)) ** 2 <=
  1;
const territorySurfaces = TERRITORIES.map((territory) => {
  const surface = new Surface();
  let point = territory.center;
  let direction = randomDirection();
  const path = [point];
  for (let s = 0; s < TERRITORY_FIBER.steps; s += 1) {
    let next;
    for (let attempt = 0; attempt < 40 && next === undefined; attempt += 1) {
      const candidate = normalize(add(direction, scale(randomDirection(), attempt === 0 ? 0.5 : 1.3)));
      const position = add(point, scale(candidate, TERRITORY_FIBER.step));
      // A fibra pode cruzar um pouco a borda do território (mistura entre vizinhos), nunca o recorte.
      if (insideRegion(position, 0.03) && insideTerritory(territory, position, TERRITORY_FIBER.intermingling)) {
        direction = candidate;
        next = position;
      }
    }
    if (next === undefined) {
      direction = normalize(sub(territory.center, point));
      next = add(point, scale(direction, TERRITORY_FIBER.step));
    }
    point = next;
    path.push(point);
  }
  tube(surface, path, path.map(() => TERRITORY_FIBER.radius), 6, { capStart: true, capEnd: true });
  return surface;
});

/**
 * Cromossomo condensado: cada cromátide é uma fibra enrolada em hélice em torno de
 * um núcleo liso, com braço curto em cima e longo embaixo, constrição no
 * centrômero (y = 0) e pontas arredondadas. As cromátides se tocam no centrômero
 * e se afastam em direção às pontas.
 */
const CHROMOSOME = { shortArm: 0.95, longArm: 1.75, coilRadius: 0.17, constriction: 0.55, gap: 0.005, spread: 0.05, fiber: 0.034, pitch: 0.074 };
const chromatidRadius = (y) => {
  const toEnd = y >= 0 ? CHROMOSOME.shortArm - y : CHROMOSOME.longArm + y;
  const taper = toEnd >= CHROMOSOME.coilRadius ? 1 : Math.sqrt(Math.max(0, 1 - (1 - toEnd / CHROMOSOME.coilRadius) ** 2));
  return CHROMOSOME.coilRadius * (1 - CHROMOSOME.constriction * Math.exp(-((y / 0.13) ** 2))) * Math.max(0.12, taper);
};
const chromatidAxisX = (y, side) => {
  const arm = y >= 0 ? CHROMOSOME.shortArm : CHROMOSOME.longArm;
  return side * (chromatidRadius(y) + CHROMOSOME.fiber + CHROMOSOME.gap / 2 + CHROMOSOME.spread * (y / arm) ** 2);
};
let coilTurns = 0;
const chromatidSurfaces = [-1, 1].map((side) => {
  const surface = new Surface();
  const length = CHROMOSOME.shortArm + CHROMOSOME.longArm;
  const coreRings = 70;
  const core = [];
  const coreRadii = [];
  for (let i = 0; i <= coreRings; i += 1) {
    const y = CHROMOSOME.shortArm - (length * i) / coreRings;
    core.push([chromatidAxisX(y, side), y, 0]);
    coreRadii.push(chromatidRadius(y) * 0.8);
  }
  tube(surface, core, coreRadii, 14, { capStart: true, capEnd: true });
  const turns = length / CHROMOSOME.pitch;
  const perTurn = 18;
  const coil = [];
  for (let k = 0; k <= Math.round(turns * perTurn); k += 1) {
    const t = k / (turns * perTurn);
    const y = CHROMOSOME.shortArm - length * t;
    const angle = side * 2 * Math.PI * turns * t;
    const r = chromatidRadius(y);
    coil.push([chromatidAxisX(y, side) + r * Math.cos(angle), y, r * Math.sin(angle)]);
  }
  tube(surface, coil, coil.map(() => CHROMOSOME.fiber), 8, { capStart: true, capEnd: true });
  coilTurns += turns;
  return surface;
});

const TERRITORY_COLORS = [
  [0.86, 0.46, 0.62],
  [0.45, 0.62, 0.9],
  [0.55, 0.78, 0.42],
  [0.95, 0.72, 0.32],
  [0.68, 0.52, 0.9],
];
const territoryMaterials = TERRITORY_COLORS.map((color, i) => material(`BioScale schematic chromatin territory ${i + 1}`, color));
const chromatidMaterials = [
  material("BioScale schematic sister chromatid A", [0.74, 0.46, 0.78]),
  material("BioScale schematic sister chromatid B", [0.62, 0.4, 0.74]),
];

const files = {
  "neuronal-soma-surface": glbOf([
    {
      name: "plasma_membrane",
      parts: [
        { name: "plasma_membrane_surface", surface: membrane, material: MATERIALS.membrane },
        { name: "plasma_membrane_cut_face", surface: membraneCut, material: MATERIALS.cut },
      ],
    },
  ]),
  "neuronal-soma-processes": glbOf([
    { name: "dendrites", parts: [{ name: "dendrites", surface: dendrites, material: MATERIALS.dendrite }] },
    { name: "axon", parts: [{ name: "axon", surface: axon, material: MATERIALS.axon }] },
  ]),
  "neuronal-soma-nucleus": glbOf([
    {
      name: "nucleus",
      parts: [
        { name: "nucleus_envelope", surface: somaNucleus, material: MATERIALS.nucleus },
        { name: "nucleus_pores", surface: somaNucleusPores, material: MATERIALS.poreChannel },
      ],
    },
  ]),
  "neuronal-soma-rough-er": glbOf([
    {
      name: "rough_endoplasmic_reticulum",
      parts: [
        { name: "rough_er_cisternae", surface: roughEr, material: MATERIALS.roughEr },
        { name: "rough_er_ribosomes", surface: ribosomes, material: MATERIALS.ribosome },
      ],
    },
  ]),
  "neuronal-soma-golgi": glbOf([{ name: "golgi_apparatus", parts: [{ name: "golgi_apparatus", surface: golgi, material: MATERIALS.golgi }] }]),
  "neuronal-soma-mitochondria": glbOf([
    { name: "mitochondria", parts: [{ name: "mitochondria", surface: mitochondria, material: MATERIALS.mitochondrion }] },
  ]),
  "nucleus-envelope": glbOf([
    {
      name: "nuclear_envelope",
      parts: [
        { name: "nuclear_membranes", surface: envelope, material: MATERIALS.nucleus },
        { name: "nuclear_envelope_cut_face", surface: envelopeCut, material: MATERIALS.cut },
      ],
    },
    {
      name: "nuclear_pores",
      parts: [
        { name: "nuclear_pore_rings", surface: poreRings, material: MATERIALS.pore },
        { name: "nuclear_pore_channels", surface: poreChannels, material: MATERIALS.poreChannel },
      ],
    },
  ]),
  "nucleus-chromatin": glbOf([{ name: "chromatin", parts: [{ name: "chromatin", surface: chromatin, material: MATERIALS.chromatin }] }]),
  "nucleus-nucleolus": glbOf([{ name: "nucleolus", parts: [{ name: "nucleolus", surface: nucleolusSurface, material: MATERIALS.nucleolus }] }]),
  "interphase-chromatin": glbOf(
    [
      {
        name: "chromatin_territories",
        parts: territorySurfaces.map((surface, i) => ({ name: `chromatin_territory_${i + 1}`, surface, material: territoryMaterials[i] })),
      },
    ],
    NOTICE_CHROMATIN,
  ),
  "condensed-chromosome": glbOf(
    [
      {
        name: "condensed_chromosome",
        parts: chromatidSurfaces.map((surface, i) => ({ name: `sister_chromatid_${"ab"[i]}`, surface, material: chromatidMaterials[i] })),
      },
    ],
    NOTICE_CHROMOSOME,
  ),
};

// --- Saída -----------------------------------------------------------------------------
const check = process.argv.includes("--check");
const report = {};
let failed = false;
for (const [key, { bytes, meshes }] of Object.entries(files)) {
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const { file, sha256: expected } = OUTPUTS[key];
  // A semente e o algoritmo são fixos: uma geração diferente do esperado é
  // mudança de conteúdo e exige um novo nome versionado (docs/ASSETS.md).
  if (sha256 !== expected) {
    console.error(`generate-subcellular-schematic: ${key} SHA-256 ${sha256} differs from the expected ${expected}.`);
    failed = true;
    continue;
  }
  if (check) {
    const existing = createHash("sha256").update(readFileSync(file)).digest("hex");
    if (existing !== sha256) {
      console.error(`generate-subcellular-schematic: ${file} differs from a fresh generation.`);
      failed = true;
      continue;
    }
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes);
  }
  report[key] = {
    file,
    bytes: bytes.byteLength,
    sha256,
    vertices: meshes.reduce((sum, mesh) => sum + mesh.positions.length / 3, 0),
    triangles: meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0),
    meshes: meshes.length,
  };
}
if (failed) process.exit(1);
console.log(
  JSON.stringify(
    {
      report,
      anchors: { somaNucleusCenter: SOMA_NUCLEUS_CENTER, nucleolusCenter: NUCLEOLUS_CENTER, somaCutZ: SOMA_CUT_Z, nucleusCutZ: NUCLEUS_CUT_Z },
      counts: { golgiStacks: golgiStacks.length, ribosomes: ribosomeCount, mitochondria: mitochondrionCount, nuclearPores: poreCount, chromatinFibers: fiberCount, dendrites: DENDRITES.length, chromatinTerritories: TERRITORIES.length, chromatidCoilTurns: Math.round(coilTurns) },
    },
    null,
    1,
  ),
);
