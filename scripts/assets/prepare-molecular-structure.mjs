// Converte uma estrutura experimental do Protein Data Bank listada em
// `molecular-assets.mjs` em GLBs para as cenas moleculares do BioScale
// (docs/ASSETS.md). Reprodutível e sem dependências:
//
//   node scripts/assets/prepare-molecular-structure.mjs <6ke9|1kx5|355d> <source.cif|source.cif.gz> [--check]
//
// O script:
//   1. confere o SHA-256 da fonte (mmCIF versionado do wwPDB; aceita o .gz);
//   2. lê `atom_site` e confere modelo único, ausência de conformações
//      alternativas e a contagem de resíduos e átomos por cadeia; usa só os
//      registros ATOM das cadeias de polímero (água, íons e espermina ficam fora);
//   3. converte Å → nm (1 SU = 1 nm) e aplica uma transformação RÍGIDA
//      (centralização e rotação), que preserva todas as distâncias;
//   4. desenha geometria derivada sobre posições atômicas experimentais: tubos
//      que passam pelos átomos de referência (Cα, C4′), bastões apenas entre
//      átomos ligados covalentemente (comprimento conferido: 1,2–1,9 Å) e placas
//      nos anéis (desoxirribose, bases). Nenhum átomo, resíduo ou ligação é
//      acrescentado; ligações de hidrogênio NÃO são desenhadas, apenas conferidas
//      (distância N1–N3 dos pares de Watson–Crick);
//   5. confere o SHA-256 esperado antes de gravar ou compara os bytes com --check.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { gunzipSync } from "node:zlib";
import { add, cross, dot, length, normalize, perpendicularBasis, scale, sub, writeGlb } from "./glb-writer.mjs";
import { parseMmcif } from "./mmcif.mjs";
import { MOLECULAR_STRUCTURES } from "./molecular-assets.mjs";

const GENERATOR = "BioScale prepare-molecular-structure v1";
const ANGSTROMS_PER_NANOMETER = 10;
/** Faixa aceita para uma ligação covalente desenhada, em nm (1,2–1,9 Å). */
const BOND_RANGE_NM = [0.12, 0.19];
/** Corte heurístico legado para entradas sem validação de continuidade C–N. */
const MAX_CA_STEP_NM = 0.42;
/** Distância máxima N1 (purina) – N3 (pirimidina) aceita num par de Watson–Crick (critério usual de ligação de hidrogênio, 3,5 Å). */
const MAX_WATSON_CRICK_N1_N3_NM = 0.35;

function fail(message) {
  console.error(`prepare-molecular-structure: ${message}`);
  process.exit(1);
}

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

const [structureKey, sourcePath, mode] = process.argv.slice(2);
const entry = MOLECULAR_STRUCTURES[structureKey];
if (!entry || !sourcePath || (mode !== undefined && mode !== "--check")) {
  fail(`usage: node scripts/assets/prepare-molecular-structure.mjs <${Object.keys(MOLECULAR_STRUCTURES).join("|")}> <source.cif[.gz]> [--check]`);
}

// 1. Fonte -------------------------------------------------------------------
let sourceBytes = readFileSync(sourcePath);
if (sha256(sourceBytes) === entry.sourceGzipSha256) sourceBytes = gunzipSync(sourceBytes);
if (sha256(sourceBytes) !== entry.sourceSha256) fail("source SHA-256 does not match the manifest.");
const cif = parseMmcif(sourceBytes.toString("utf8"));
if (cif.entry?.[0]?.id !== entry.pdbId) fail(`expected entry ${entry.pdbId}, found ${cif.entry?.[0]?.id}.`);

// 2. Átomos ------------------------------------------------------------------
const atomSite = cif.atom_site ?? fail("missing atom_site.");
let hetatm = 0;
const chains = new Map();
for (const row of atomSite) {
  if (row.pdbx_PDB_model_num !== "1") fail(`unexpected model ${row.pdbx_PDB_model_num}.`);
  if (row.label_alt_id !== ".") fail(`alternate conformation at atom ${row.id}.`);
  if (row.group_PDB === "HETATM") {
    hetatm += 1;
    continue;
  }
  if (row.group_PDB !== "ATOM") fail(`unexpected record ${row.group_PDB}.`);
  const position = [row.Cartn_x, row.Cartn_y, row.Cartn_z].map((value) => Number(value) / ANGSTROMS_PER_NANOMETER);
  if (position.some((value) => !Number.isFinite(value))) fail(`non-finite coordinate at atom ${row.id}.`);
  const chain = chains.get(row.auth_asym_id) ?? { id: row.auth_asym_id, residues: [], atoms: 0 };
  chains.set(chain.id, chain);
  const seq = Number(row.auth_seq_id);
  let residue = chain.residues.at(-1);
  if (residue === undefined || residue.seq !== seq) {
    if (residue !== undefined && seq <= residue.seq) fail(`chain ${chain.id}: residues out of order at ${seq}.`);
    residue = { seq, comp: row.label_comp_id, atoms: new Map() };
    chain.residues.push(residue);
  }
  if (residue.atoms.has(row.label_atom_id)) fail(`duplicate atom ${chain.id}:${seq}:${row.label_atom_id}.`);
  residue.atoms.set(row.label_atom_id, position);
  chain.atoms += 1;
}
if (hetatm !== entry.expectedHetatm) fail(`expected ${entry.expectedHetatm} HETATM records, found ${hetatm}.`);
if (chains.size !== Object.keys(entry.expectedChains).length) fail(`expected ${Object.keys(entry.expectedChains).length} polymer chains, found ${chains.size}.`);
for (const [id, expected] of Object.entries(entry.expectedChains)) {
  const chain = chains.get(id);
  if (!chain || chain.residues.length !== expected.residues || chain.atoms !== expected.atoms) {
    fail(`chain ${id}: expected ${expected.residues} residues and ${expected.atoms} atoms, found ${chain?.residues.length} and ${chain?.atoms}.`);
  }
}

if (entry.dna.expectedSequences) {
  const monomers = new Map(cif.entity_poly_seq.map((row) => [`${row.entity_id}:${row.num}`, row.mon_id]));
  for (const row of atomSite) {
    if (row.group_PDB !== "ATOM") continue;
    if (monomers.get(`${row.label_entity_id}:${row.label_seq_id}`) !== row.label_comp_id) {
      fail(`chain ${row.auth_asym_id}: unexpected monomer at residue ${row.auth_seq_id}.`);
    }
  }
  for (const id of entry.dna.strands) {
    const polymer = cif.entity_poly.find((row) => row.pdbx_strand_id === id);
    const deposited = polymer.pdbx_seq_one_letter_code_can.replace(/\s/g, "");
    const observed = chains.get(id).residues.map(({ comp }) => comp.slice(1)).join("");
    if (deposited !== observed || observed !== entry.dna.expectedSequences[id]) {
      fail(`chain ${id}: coordinates do not match the documented human telomeric repeat and flanks.`);
    }
  }
  for (const histone of Object.values(entry.histones)) {
    const polymer = cif.entity_poly.find((row) => row.pdbx_strand_id === histone.chains.join(","));
    const source = cif.entity_src_gen.find((row) => row.entity_id === polymer.entity_id);
    const alignment = cif.struct_ref.find((row) => row.entity_id === polymer.entity_id);
    if (source?.pdbx_gene_src_ncbi_taxonomy_id !== "9606" || alignment?.pdbx_db_accession !== histone.uniprot) {
      fail(`chain ${histone.chains.join(",")}: deposited source or UniProt accession mismatch.`);
    }
  }
}

const residueOf = (chainId, seq) => chains.get(chainId).residues.find((residue) => residue.seq === seq) ?? fail(`missing residue ${chainId}:${seq}.`);
const atomOf = (residue, name, where = "") => residue.atoms.get(name) ?? fail(`missing atom ${name} in ${where}${residue.comp}${residue.seq}.`);

// 3. Referencial rígido --------------------------------------------------------
function centroid(points) {
  const sum = points.reduce((total, point) => add(total, point), [0, 0, 0]);
  return scale(sum, 1 / points.length);
}

/** Autovetores de uma matriz simétrica 3×3 (Jacobi), em ordem decrescente de autovalor. */
function principalAxes(points) {
  const c = centroid(points);
  const m = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (const point of points) {
    const d = sub(point, c);
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) m[i][j] += d[i] * d[j];
  }
  const v = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  for (let sweep = 0; sweep < 50; sweep += 1) {
    const off = Math.abs(m[0][1]) + Math.abs(m[0][2]) + Math.abs(m[1][2]);
    if (off < 1e-15) break;
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ]) {
      if (Math.abs(m[p][q]) < 1e-18) continue;
      const theta = (m[q][q] - m[p][p]) / (2 * m[p][q]);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const cos = 1 / Math.sqrt(t * t + 1);
      const sin = t * cos;
      for (let k = 0; k < 3; k += 1) {
        const mkp = m[k][p];
        const mkq = m[k][q];
        m[k][p] = cos * mkp - sin * mkq;
        m[k][q] = sin * mkp + cos * mkq;
      }
      for (let k = 0; k < 3; k += 1) {
        const mpk = m[p][k];
        const mqk = m[q][k];
        m[p][k] = cos * mpk - sin * mqk;
        m[q][k] = sin * mpk + cos * mqk;
      }
      for (let k = 0; k < 3; k += 1) {
        const vkp = v[k][p];
        const vkq = v[k][q];
        v[k][p] = cos * vkp - sin * vkq;
        v[k][q] = sin * vkp + cos * vkq;
      }
    }
  }
  return [0, 1, 2]
    .map((i) => ({ value: m[i][i], vector: normalize([v[0][i], v[1][i], v[2][i]]) }))
    .sort((a, b) => b.value - a.value);
}

const orthogonal = (vector, axis) => normalize(sub(vector, scale(axis, dot(vector, axis))));

/** Pares de bases de Watson–Crick: purina N1 – pirimidina N3. */
const PURINES = new Set(["DA", "DG"]);
const COMPLEMENT = { DA: "DT", DT: "DA", DG: "DC", DC: "DG" };

/**
 * Confere a complementaridade de todos os pares e a geometria de Watson–Crick
 * (N1–N3). Pares fora do critério precisam estar declarados no manifesto
 * (`disruptedPairs`): são observações da estrutura, documentadas, não erros.
 */
function checkPairs(pairs, [firstChain, secondChain]) {
  const watsonCrick = [];
  const disrupted = [];
  for (const [a, b] of pairs) {
    if (COMPLEMENT[a.comp] !== b.comp) fail(`non-complementary pair ${a.comp}${a.seq}–${b.comp}${b.seq}.`);
    const [purine, pyrimidine] = PURINES.has(a.comp) ? [a, b] : [b, a];
    const d = length(sub(atomOf(purine, "N1"), atomOf(pyrimidine, "N3")));
    if (d > MAX_WATSON_CRICK_N1_N3_NM) disrupted.push({ pair: `${firstChain}:${a.seq}–${secondChain}:${b.seq}`, n1n3Angstrom: +(d * 10).toFixed(2) });
    else watsonCrick.push(d);
  }
  const declared = entry.dna.disruptedPairs;
  if (JSON.stringify(disrupted.map(({ pair }) => pair)) !== JSON.stringify(declared)) {
    fail(`pairs outside the Watson–Crick N1–N3 criterion ${JSON.stringify(disrupted)} differ from the manifest ${JSON.stringify(declared)}.`);
  }
  return {
    pairs: pairs.length,
    complementary: pairs.length,
    watsonCrickN1N3Angstrom: { count: watsonCrick.length, range: [Math.min(...watsonCrick), Math.max(...watsonCrick)].map((d) => +(d * 10).toFixed(2)) },
    disrupted,
  };
}

let frame;
let pairing;
if (entry.histones) {
  const [first, second] = entry.dna.strands;
  const caAtoms = Object.values(entry.histones).flatMap(({ chains: ids }) =>
    ids.flatMap((id) => chains.get(id).residues.map((residue) => atomOf(residue, "CA", `${id}:`))),
  );
  const origin = centroid(caAtoms);
  const c4 = [first, second].flatMap((id) => chains.get(id).residues.map((residue) => atomOf(residue, "C4'", `${id}:`)));
  // Eixo da superhélice: direção de menor variância dos C4′ (normal do "disco").
  let z = principalAxes(c4)[2].vector;
  if (dot(sub(atomOf(chains.get(first).residues[0], "C4'"), origin), z) < 0) z = scale(z, -1);
  const dyad = scale(add(atomOf(residueOf(first, entry.dna.dyad), "C1'"), atomOf(residueOf(second, entry.dna.dyad), "C1'")), 0.5);
  const y = orthogonal(sub(dyad, origin), z);
  frame = { origin, axes: [cross(y, z), y, z], description: "origin at the centroid of the histone C-alpha atoms; +Z along the DNA superhelix axis (least-variance axis of the C4' atoms, toward the 5' end of strand I); +Y toward the dyad base pair I:0–J:0" };
  pairing = checkPairs(chains.get(first).residues.map((residue) => [residue, residueOf(second, -residue.seq)]), entry.dna.strands);
} else {
  const [first, second] = entry.dna.strands;
  const pairs = chains.get(first).residues.map((residue) => [residue, residueOf(second, entry.dna.pairOffset - residue.seq)]);
  pairing = checkPairs(pairs, entry.dna.strands);
  const midpoints = pairs.map(([a, b]) => scale(add(atomOf(a, "C1'"), atomOf(b, "C1'")), 0.5));
  const origin = centroid(midpoints);
  // Eixo da hélice: maior variância dos pontos médios C1′–C1′ dos pares; +Y na extremidade 5′ da cadeia A.
  let y = principalAxes(midpoints)[0].vector;
  if (dot(sub(atomOf(chains.get(first).residues[0], "C1'"), origin), y) < 0) y = scale(y, -1);
  const x = orthogonal(sub(atomOf(chains.get(first).residues[6], "P"), origin), y);
  frame = { origin, axes: [x, y, cross(x, y)], description: "origin at the centroid of the C1'–C1' midpoints of the 12 base pairs; +Y along the helix axis (principal axis of those midpoints) toward the 5' end of chain A; +X toward the phosphorus of A7" };
}

/** Arredonda para 1e-5 nm: o arquivo não depende dos últimos bits do ponto flutuante. */
const fixed = (value) => Math.round(value * 1e5) / 1e5 + 0;
const place = (position) => {
  const d = sub(position, frame.origin);
  return frame.axes.map((axis) => dot(d, axis));
};

// 4. Geometria derivada ----------------------------------------------------------
/** Malha indexada com normais analíticas; vértices no referencial da cena. */
class Geometry {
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

  vertex(position, normal) {
    this.positions.push(...position.map(fixed));
    this.normals.push(...normal.map((value) => Math.round(value * 1e6) / 1e6 + 0));
    return this.vertexCount - 1;
  }

  /** Tubo pelos pontos (Catmull-Rom uniforme), com referenciais transportados em paralelo e tampas esféricas. */
  tube(points, radii, { segments, subdivisions }) {
    const samples = [];
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      for (let s = 0; s < subdivisions; s += 1) {
        const t = s / subdivisions;
        const t2 = t * t;
        const t3 = t2 * t;
        const position = [0, 1, 2].map(
          (k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3),
        );
        const smooth = t2 * (3 - 2 * t);
        samples.push({ position, radius: radii[i] + (radii[i + 1] - radii[i]) * smooth });
      }
    }
    samples.push({ position: points.at(-1), radius: radii.at(-1) });

    let normal;
    let previousRing;
    for (let j = 0; j < samples.length; j += 1) {
      const before = samples[Math.max(0, j - 1)].position;
      const after = samples[Math.min(samples.length - 1, j + 1)].position;
      const tangent = normalize(sub(after, before));
      normal = normal === undefined ? perpendicularBasis(tangent)[0] : orthogonal(normal, tangent);
      if (!Number.isFinite(normal[0]) || length(normal) < 0.5) normal = perpendicularBasis(tangent)[0];
      const binormal = cross(tangent, normal);
      const ring = this.vertexCount;
      for (let s = 0; s < segments; s += 1) {
        const angle = (2 * Math.PI * s) / segments;
        const direction = add(scale(normal, Math.cos(angle)), scale(binormal, Math.sin(angle)));
        this.vertex(add(samples[j].position, scale(direction, samples[j].radius)), direction);
      }
      if (previousRing !== undefined) this.bridge(previousRing, ring, segments);
      previousRing = ring;
    }
    this.sphere(points[0], radii[0], 4, segments);
    this.sphere(points.at(-1), radii.at(-1), 4, segments);
  }

  bridge(a, b, segments) {
    for (let i = 0; i < segments; i += 1) {
      const j = (i + 1) % segments;
      this.indices.push(a + i, b + j, b + i, a + i, a + j, b + j);
    }
  }

  /** Cilindro aberto entre dois átomos ligados (as juntas ficam com esferas). */
  stick(a, b, radius, segments) {
    const axis = normalize(sub(b, a));
    const [u, v] = perpendicularBasis(axis);
    const first = this.vertexCount;
    for (const end of [a, b]) {
      for (let s = 0; s < segments; s += 1) {
        const angle = (2 * Math.PI * s) / segments;
        const direction = add(scale(u, Math.cos(angle)), scale(v, Math.sin(angle)));
        this.vertex(add(end, scale(direction, radius)), direction);
      }
    }
    this.bridge(first, first + segments, segments);
  }

  /** Esfera com polos únicos (sem triângulos degenerados). */
  sphere(center, radius, rings, segments) {
    const top = this.vertex(add(center, [0, radius, 0]), [0, 1, 0]);
    const ringStart = [];
    for (let r = 1; r < rings; r += 1) {
      const phi = (Math.PI * r) / rings;
      ringStart.push(this.vertexCount);
      for (let s = 0; s < segments; s += 1) {
        const theta = (2 * Math.PI * s) / segments;
        const n = [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
        this.vertex(add(center, scale(n, radius)), n);
      }
    }
    const bottom = this.vertex(add(center, [0, -radius, 0]), [0, -1, 0]);
    for (let s = 0; s < segments; s += 1) {
      const t = (s + 1) % segments;
      this.indices.push(top, ringStart[0] + t, ringStart[0] + s);
      for (let r = 0; r < ringStart.length - 1; r += 1) {
        const a = ringStart[r];
        const b = ringStart[r + 1];
        this.indices.push(a + s, a + t, b + s, b + s, a + t, b + t);
      }
      const last = ringStart.at(-1);
      this.indices.push(last + s, last + t, bottom);
    }
  }

  /** Placa num anel de átomos: faces paralelas ao plano médio do anel e laterais. */
  slab(points, halfThickness) {
    // Normal de Newell: o anel é percorrido no sentido anti-horário visto de +n.
    let n = [0, 0, 0];
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      n = add(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]);
    }
    n = normalize(n);
    const c = centroid(points);
    const offset = scale(n, halfThickness);
    for (const [side, sign] of [
      [n, 1],
      [scale(n, -1), -1],
    ]) {
      const center = this.vertex(add(c, scale(offset, sign)), side);
      const ring = points.map((point) => this.vertex(add(point, scale(offset, sign)), side));
      for (let i = 0; i < ring.length; i += 1) {
        const j = (i + 1) % ring.length;
        if (sign > 0) this.indices.push(center, ring[i], ring[j]);
        else this.indices.push(center, ring[j], ring[i]);
      }
    }
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const outward = normalize(cross(sub(b, a), n));
      const quad = [add(a, scale(offset, -1)), add(b, scale(offset, -1)), add(b, offset), add(a, offset)].map((p) => this.vertex(p, outward));
      this.indices.push(quad[0], quad[1], quad[2], quad[0], quad[2], quad[3]);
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

const bonds = { checked: 0, rangeNm: [Infinity, -Infinity] };
/** Bastão de uma ligação covalente; falha se a distância não for de ligação. */
function bondStick(geometry, a, b, radius, segments, label) {
  const d = length(sub(a, b));
  if (d < BOND_RANGE_NM[0] || d > BOND_RANGE_NM[1]) fail(`${label}: ${(d * 10).toFixed(3)} Å is not a covalent bond length.`);
  bonds.checked += 1;
  bonds.rangeNm = [Math.min(bonds.rangeNm[0], d), Math.max(bonds.rangeNm[1], d)];
  geometry.stick(place(a), place(b), radius, segments);
}

/** Anel de átomos ligados em ciclo; cada aresta é conferida como ligação covalente. */
function ringSlab(geometry, residue, names, halfThickness, where) {
  const atoms = names.map((name) => atomOf(residue, name, where));
  for (let i = 0; i < atoms.length; i += 1) {
    const d = length(sub(atoms[i], atoms[(i + 1) % atoms.length]));
    if (d < BOND_RANGE_NM[0] || d > BOND_RANGE_NM[1]) fail(`${where}${residue.comp}${residue.seq} ring ${names[i]}: ${(d * 10).toFixed(3)} Å.`);
    bonds.checked += 1;
    bonds.rangeNm = [Math.min(bonds.rangeNm[0], d), Math.max(bonds.rangeNm[1], d)];
  }
  geometry.slab(atoms.map(place), halfThickness);
}

const SUGAR_RING = ["C1'", "C2'", "C3'", "C4'", "O4'"];
const PURINE_SIX_RING = ["N1", "C2", "N3", "C4", "C5", "C6"];
const PURINE_FIVE_RING = ["C4", "N9", "C8", "N7", "C5"];
const PYRIMIDINE_RING = ["N1", "C2", "N3", "C4", "C5", "C6"];
/** Ligações exocíclicas dos anéis das bases (dicionário de componentes químicos do PDB: DA, DG, DC, DT). */
const EXOCYCLIC = {
  DA: [["C6", "N6"]],
  DG: [
    ["C6", "O6"],
    ["C2", "N2"],
  ],
  DC: [
    ["C4", "N4"],
    ["C2", "O2"],
  ],
  DT: [
    ["C4", "O4"],
    ["C2", "O2"],
    ["C5", "C7"],
  ],
};
const glycosidicAtom = (residue) => (PURINES.has(residue.comp) ? "N9" : "N1");

function baseSlabs(geometry, residue, halfThickness, where) {
  if (PURINES.has(residue.comp)) {
    ringSlab(geometry, residue, PURINE_SIX_RING, halfThickness, where);
    ringSlab(geometry, residue, PURINE_FIVE_RING, halfThickness, where);
  } else {
    ringSlab(geometry, residue, PYRIMIDINE_RING, halfThickness, where);
  }
}

/** Verifica a ligação fosfodiéster O3′(i)–P(i+1) que une nucleotídeos consecutivos. */
function checkPhosphodiester(chainId, residues) {
  for (let i = 0; i + 1 < residues.length; i += 1) {
    const d = length(sub(atomOf(residues[i], "O3'"), atomOf(residues[i + 1], "P")));
    if (d < BOND_RANGE_NM[0] || d > BOND_RANGE_NM[1]) fail(`chain ${chainId}: O3'(${residues[i].seq})–P(${residues[i + 1].seq}) ${(d * 10).toFixed(3)} Å.`);
  }
}

const material = (name, color) => ({ name, color, roughness: 0.55, metallic: 0 });

/** Monta a hierarquia de nós do glTF a partir de grupos aninhados. */
function glbOf(root, materials, meshes) {
  const nodes = [];
  const visit = (item) => {
    const index = nodes.length;
    nodes.push(null);
    if (item.mesh !== undefined) {
      nodes[index] = { name: item.name, mesh: item.mesh };
    } else {
      nodes[index] = { name: item.name, children: item.children.map(visit) };
    }
    return index;
  };
  visit(root);
  return {
    bytes: writeGlb({ meshes, materials, nodes, scene: [0], asset: { generator: GENERATOR, copyright: entry.copyright } }),
    meshes,
  };
}

const files = {};
const counts = {};
if (entry.histones) {
  // Histonas: tubo pelos Cα, mais grosso nas hélices α anotadas no próprio arquivo.
  const HELIX_RADIUS = 0.17;
  const COIL_RADIUS = 0.075;
  const helices = new Set();
  for (const row of cif.struct_conf ?? []) {
    if (row.conf_type_id !== "HELX_P" || row.pdbx_PDB_helix_class !== "1") continue;
    if (row.beg_auth_asym_id !== row.end_auth_asym_id) fail(`helix ${row.id} spans chains.`);
    for (let seq = Number(row.beg_auth_seq_id); seq <= Number(row.end_auth_seq_id); seq += 1) helices.add(`${row.beg_auth_asym_id}:${seq}`);
  }
  const HISTONE_COLORS = {
    histone_h3: [0.31, 0.49, 0.86],
    histone_h4: [0.33, 0.69, 0.39],
    histone_h2a: [0.93, 0.77, 0.3],
    histone_h2b: [0.86, 0.38, 0.35],
  };
  const materials = Object.entries(HISTONE_COLORS).map(([group, color]) => material(`BioScale ${group.replace("_", " ")}`, color));
  const meshes = [];
  const groups = [];
  let segmentsDrawn = 0;
  let peptideLinks = 0;
  let helixResidues = 0;
  Object.entries(entry.histones).forEach(([group, { chains: ids }], materialIndex) => {
    const children = [];
    for (const id of ids) {
      const geometry = new Geometry(`${group}_chain_${id}`, materialIndex);
      const residues = chains.get(id).residues;
      let run = [];
      const flush = () => {
        if (run.length >= 2) {
          geometry.tube(
            run.map((residue) => place(atomOf(residue, "CA", `${id}:`))),
            run.map((residue) => (helices.has(`${id}:${residue.seq}`) ? HELIX_RADIUS : COIL_RADIUS)),
            { segments: 8, subdivisions: 4 },
          );
          segmentsDrawn += 1;
        } else if (run.length === 1) fail(`chain ${id}: isolated residue ${run[0].seq}.`);
        run = [];
      };
      for (const residue of residues) {
        const previous = run.at(-1);
        if (previous && entry.expectedPeptideLinks !== undefined) {
          // Em 6KE9, H99–H100 excede o corte Cα–Cα, mas o C–N observado mede 1,44 Å.
          // Estas cadeias têm lacunas apenas nas extremidades. Nunca interpolar uma lacuna interna.
          const cn = length(sub(atomOf(residue, "N"), atomOf(previous, "C")));
          if (residue.seq !== previous.seq + 1 || !(cn >= 0.115 && cn <= 0.155)) {
            fail(`chain ${id}: unexpected peptide gap ${previous.seq}–${residue.seq} (${cn} nm).`);
          }
          peptideLinks += 1;
        } else if (previous && length(sub(atomOf(residue, "CA"), atomOf(previous, "CA"))) > MAX_CA_STEP_NM) {
          flush();
        }
        run.push(residue);
        if (helices.has(`${id}:${residue.seq}`)) helixResidues += 1;
      }
      flush();
      meshes.push(geometry.build());
      children.push({ name: geometry.name, mesh: meshes.length - 1 });
    }
    groups.push({ name: group, children });
  });
  counts.histones = { chains: meshes.length, residues: Object.values(entry.histones).flatMap(({ chains: ids }) => ids).reduce((sum, id) => sum + chains.get(id).residues.length, 0), helixResidues, tubeSegments: segmentsDrawn };
  if (entry.expectedPeptideLinks !== undefined) {
    if (peptideLinks !== entry.expectedPeptideLinks || segmentsDrawn !== meshes.length) {
      fail("inconsistent histone connectivity.");
    }
    counts.histones.peptideLinks = peptideLinks;
  }
  files[`nucleosome-${structureKey}-histones`] = glbOf({ name: "histone_octamer", children: groups }, materials, meshes);

  // DNA: tubo pelos C4′ de cada fita, ligações C4′–O4′–C1′–N até a base e placas dos anéis.
  const dnaColors = entry.dna.colors ?? [[0.86, 0.88, 0.93], [0.66, 0.71, 0.82], [0.94, 0.92, 0.85]];
  const dnaMaterials = [
    material("BioScale nucleosomal DNA strand I", dnaColors[0]),
    material("BioScale nucleosomal DNA strand J", dnaColors[1]),
    material("BioScale nucleosomal DNA bases", dnaColors[2]),
  ];
  const bases = new Geometry("dna_bases", 2);
  const dnaMeshes = [];
  for (const [index, id] of entry.dna.strands.entries()) {
    const residues = chains.get(id).residues;
    checkPhosphodiester(id, residues);
    const strand = new Geometry(`dna_strand_${id}`, index);
    strand.tube(
      residues.map((residue) => place(atomOf(residue, "C4'", `${id}:`))),
      residues.map(() => 0.16),
      { segments: 8, subdivisions: 3 },
    );
    for (const residue of residues) {
      const where = `${id}:`;
      bondStick(bases, atomOf(residue, "C4'", where), atomOf(residue, "O4'", where), 0.05, 6, `${where}${residue.seq} C4'–O4'`);
      bondStick(bases, atomOf(residue, "O4'", where), atomOf(residue, "C1'", where), 0.05, 6, `${where}${residue.seq} O4'–C1'`);
      bondStick(bases, atomOf(residue, "C1'", where), atomOf(residue, glycosidicAtom(residue), where), 0.05, 6, `${where}${residue.seq} glycosidic`);
      for (const name of ["O4'", "C1'"]) bases.sphere(place(atomOf(residue, name)), 0.05, 3, 6);
      baseSlabs(bases, residue, 0.035, where);
    }
    dnaMeshes.push(strand.build());
  }
  dnaMeshes.push(bases.build());
  counts.dna = { strands: entry.dna.strands.length, nucleotides: entry.dna.strands.reduce((sum, id) => sum + chains.get(id).residues.length, 0) };
  files[`nucleosome-${structureKey}-dna`] = glbOf(
    { name: "nucleosomal_dna", children: dnaMeshes.map((mesh, index) => ({ name: mesh.name, mesh: index })) },
    dnaMaterials,
    dnaMeshes,
  );
} else {
  // DNA em detalhe: ligações do esqueleto açúcar-fosfato e anéis, por fita.
  const STICK = 0.04;
  const BASE_COLORS = {
    DA: ["adenine", [0.85, 0.36, 0.38]],
    DT: ["thymine", [0.95, 0.8, 0.32]],
    DG: ["guanine", [0.31, 0.68, 0.46]],
    DC: ["cytosine", [0.6, 0.47, 0.84]],
  };
  const STRAND_COLORS = { A: [0.84, 0.76, 0.66], B: [0.64, 0.72, 0.84] };
  counts.nucleotides = {};
  for (const id of entry.dna.strands) {
    const residues = chains.get(id).residues;
    checkPhosphodiester(id, residues);
    const key = id.toLowerCase();
    const materials = [material(`BioScale DNA strand ${id} backbone`, STRAND_COLORS[id]), material("BioScale DNA phosphorus", [0.95, 0.6, 0.2])];
    const backbone = new Geometry(`strand_${key}_backbone_bonds`, 0);
    const phosphorus = new Geometry(`strand_${key}_phosphorus`, 1);
    const baseGeometry = {};
    for (const [comp, [name, color]] of Object.entries(BASE_COLORS)) {
      if (!residues.some((residue) => residue.comp === comp)) continue;
      materials.push(material(`BioScale DNA ${name}`, color));
      baseGeometry[comp] = new Geometry(`strand_${key}_${name}`, materials.length - 1);
    }
    residues.forEach((residue, i) => {
      const where = `${id}:`;
      const at = (name) => atomOf(residue, name, where);
      const joints = ["O5'", "C5'", "C4'", "C3'", "O3'"];
      if (residue.atoms.has("P")) {
        for (const oxygen of ["OP1", "OP2", "O5'"]) bondStick(backbone, at("P"), at(oxygen), STICK, 8, `${where}${residue.seq} P–${oxygen}`);
        joints.push("OP1", "OP2");
        phosphorus.sphere(place(at("P")), 0.1, 8, 14);
      }
      bondStick(backbone, at("O5'"), at("C5'"), STICK, 8, `${where}${residue.seq} O5'–C5'`);
      bondStick(backbone, at("C5'"), at("C4'"), STICK, 8, `${where}${residue.seq} C5'–C4'`);
      bondStick(backbone, at("C3'"), at("O3'"), STICK, 8, `${where}${residue.seq} C3'–O3'`);
      if (i + 1 < residues.length) bondStick(backbone, at("O3'"), atomOf(residues[i + 1], "P", where), STICK, 8, `${where}${residue.seq} O3'–P`);
      for (const name of joints) backbone.sphere(place(at(name)), STICK, 4, 8);
      ringSlab(backbone, residue, SUGAR_RING, 0.03, where);

      const base = baseGeometry[residue.comp];
      bondStick(base, at("C1'"), at(glycosidicAtom(residue)), STICK, 8, `${where}${residue.seq} glycosidic`);
      for (const [from, to] of EXOCYCLIC[residue.comp]) {
        bondStick(base, at(from), at(to), STICK, 8, `${where}${residue.seq} ${from}–${to}`);
        base.sphere(place(at(to)), STICK, 4, 8);
      }
      baseSlabs(base, residue, 0.035, where);
    });
    const meshes = [backbone, phosphorus, ...Object.values(baseGeometry)].map((geometry) => geometry.build());
    counts.nucleotides[id] = residues.map((residue) => residue.comp.slice(1)).join("");
    files[`dna-355d-strand-${key}`] = glbOf(
      {
        name: `dna_strand_${key}`,
        children: [
          { name: `strand_${key}_backbone`, children: [{ name: meshes[0].name, mesh: 0 }, { name: meshes[1].name, mesh: 1 }] },
          { name: `strand_${key}_bases`, children: meshes.slice(2).map((mesh, index) => ({ name: mesh.name, mesh: index + 2 })) },
        ],
      },
      materials,
      meshes,
    );
  }
}

// 5. Saída ---------------------------------------------------------------------
const report = {};
let failed = false;
for (const [assetId, { bytes, meshes }] of Object.entries(files)) {
  const { file, sha256: expected } = entry.outputs[assetId] ?? fail(`unexpected output ${assetId}.`);
  const outputSha256 = sha256(bytes);
  if (expected !== null && expected !== outputSha256) {
    console.error(`prepare-molecular-structure: ${assetId} SHA-256 ${outputSha256} differs from the manifest ${expected}.`);
    failed = true;
    continue;
  }
  if (mode === "--check") {
    if (!readFileSync(file).equals(Buffer.from(bytes))) {
      console.error(`prepare-molecular-structure: ${file} differs from a fresh generation.`);
      failed = true;
      continue;
    }
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes);
  }
  const all = meshes.flatMap((mesh) => [...mesh.positions]);
  report[assetId] = {
    file,
    bytes: bytes.byteLength,
    sha256: outputSha256,
    meshes: meshes.length,
    vertices: meshes.reduce((sum, mesh) => sum + mesh.positions.length / 3, 0),
    triangles: meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0),
    boundsNm: {
      min: [0, 1, 2].map((axis) => +Math.min(...all.filter((_, i) => i % 3 === axis)).toFixed(4)),
      max: [0, 1, 2].map((axis) => +Math.max(...all.filter((_, i) => i % 3 === axis)).toFixed(4)),
    },
  };
}
if (failed) process.exit(1);
console.log(
  JSON.stringify(
    {
      structure: entry.pdbId,
      source: { file: entry.sourceFile, sha256: entry.sourceSha256, revision: entry.revision, polymerChains: chains.size, hetatmOmitted: hetatm },
      units: "1 SU = 1 nm (source coordinates in angstroms divided by 10)",
      frame: {
        description: frame.description,
        originNm: frame.origin.map((value) => +value.toFixed(5)),
        rotationRows: frame.axes.map((axis) => axis.map((value) => +value.toFixed(6))),
      },
      pairing,
      bondsChecked: { count: bonds.checked, rangeAngstrom: bonds.rangeNm.map((d) => +(d * 10).toFixed(3)) },
      counts,
      report,
    },
    null,
    1,
  ),
);
