/**
 * Bloco 10.1 · avaliação geométrica das prévias de carregamento.
 *
 * Para cada malha nomeada, compara a prévia com o arquivo completo no mesmo referencial (matriz do mundo):
 * - distância completo → prévia: amostras na superfície completa até a superfície da prévia. Mede o que a prévia
 *   perde (pontas, ramos finos, relevos);
 * - distância prévia → completo: amostras na prévia até a superfície completa. Mede o que a prévia desloca;
 * - razão de área e número de partes conexas (soldando vértices de mesma posição): mudanças de topologia.
 * Distâncias normalizadas pela diagonal da caixa da malha completa. Nenhum limiar aqui decide adequação
 * anatômica: o ranking só escolhe o que mostrar ao especialista. Executar com:
 *   npx vitest run --config scripts/science/vitest.audit.config.mts preview-geometry
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { BufferGeometry, Mesh, Vector3, type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import sharp from "sharp";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";

const OUT = "docs/evaluation/A-revisao-cientifica";
const SAMPLES = 1500;
const manifest = JSON.parse(readFileSync("docs/assets/preview-variants.v1.json", "utf8")) as {
  previews: { assetId: string; source: string; output: string; triangles: { original: number; preview: number } }[];
};

type Tri = Float64Array; // 9 números por triângulo, coordenadas do mundo

async function load(path: string): Promise<Object3D> {
  const loader = new GLTFLoader();
  configureGltfLoader(loader);
  const { scene } = await loader.parseAsync(new Uint8Array(readFileSync(path)).buffer, "");
  scene.updateMatrixWorld(true);
  return scene;
}

function trianglesOf(mesh: Mesh): Tri {
  const g = mesh.geometry as BufferGeometry;
  const pos = g.getAttribute("position");
  const index = g.getIndex();
  const n = index ? index.count / 3 : pos.count / 3;
  const out = new Float64Array(n * 9);
  const v = new Vector3();
  for (let t = 0; t < n; t++) {
    for (let k = 0; k < 3; k++) {
      const i = index ? index.getX(t * 3 + k) : t * 3 + k;
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      out.set([v.x, v.y, v.z], t * 9 + k * 3);
    }
  }
  return out;
}

const meshesByName = (root: Object3D) => {
  const map = new Map<string, Mesh[]>();
  root.traverse((o) => { if (o instanceof Mesh) (map.get(o.name) ?? map.set(o.name, []).get(o.name)!).push(o); });
  return map;
};
const concat = (parts: Tri[]) => { const out = new Float64Array(parts.reduce((k, p) => k + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

function area(t: Tri, i: number) {
  const ax = t[i + 3]! - t[i]!, ay = t[i + 4]! - t[i + 1]!, az = t[i + 5]! - t[i + 2]!;
  const bx = t[i + 6]! - t[i]!, by = t[i + 7]! - t[i + 1]!, bz = t[i + 8]! - t[i + 2]!;
  const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
  return Math.hypot(cx, cy, cz) / 2;
}

/** PRNG determinístico (mulberry32): a amostragem é reproduzível. */
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

function sample(t: Tri, n: number, seed: number): Float64Array {
  const tris = t.length / 9;
  const cum = new Float64Array(tris);
  let total = 0;
  for (let i = 0; i < tris; i++) { total += area(t, i * 9); cum[i] = total; }
  const r = rng(seed);
  const out = new Float64Array(n * 3);
  for (let s = 0; s < n; s++) {
    const x = r() * total;
    let lo = 0, hi = tris - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid]! < x) lo = mid + 1; else hi = mid; }
    let u = r(), v = r();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const i = lo * 9;
    for (let k = 0; k < 3; k++) out[s * 3 + k] = t[i + k]! + u * (t[i + 3 + k]! - t[i + k]!) + v * (t[i + 6 + k]! - t[i + k]!);
  }
  return out;
}

/** Distância ao quadrado de um ponto a um triângulo (Ericson, Real-Time Collision Detection, 5.1.5). */
function pointTriangle2(px: number, py: number, pz: number, t: Tri, i: number): number {
  const ax = t[i]!, ay = t[i + 1]!, az = t[i + 2]!, bx = t[i + 3]!, by = t[i + 4]!, bz = t[i + 5]!, cx = t[i + 6]!, cy = t[i + 7]!, cz = t[i + 8]!;
  const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az;
  const apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  const q = (x: number, y: number, z: number) => (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2;
  if (d1 <= 0 && d2 <= 0) return q(ax, ay, az);
  const bpx = px - bx, bpy = py - by, bpz = pz - bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return q(bx, by, bz);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return q(ax + v * abx, ay + v * aby, az + v * abz); }
  const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return q(cx, cy, cz);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return q(ax + w * acx, ay + w * acy, az + w * acz); }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); return q(bx + w * (cx - bx), by + w * (cy - by), bz + w * (cz - bz)); }
  const denom = 1 / (va + vb + vc), v = vb * denom, w = vc * denom;
  return q(ax + abx * v + acx * w, ay + aby * v + acy * w, az + abz * v + acz * w);
}

/** Grade uniforma de triângulos para buscar o mais próximo em anéis crescentes. */
function grid(t: Tri) {
  const n = t.length / 9;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k]!, t[i + k]!); max[k] = Math.max(max[k]!, t[i + k]!); }
  const ext = max.map((m, k) => m - min[k]! || 1e-9);
  const res = Math.max(1, Math.min(96, Math.round(Math.cbrt(n) * 1.5)));
  const cell = Math.max(...ext) / res;
  const dims = ext.map((e) => Math.max(1, Math.ceil(e / cell)));
  const cells = new Map<number, number[]>();
  const key = (x: number, y: number, z: number) => (x * dims[1]! + y) * dims[2]! + z;
  const c = (v: number, k: number) => Math.min(dims[k]! - 1, Math.max(0, Math.floor((v - min[k]!) / cell)));
  for (let tri = 0; tri < n; tri++) {
    const i = tri * 9;
    const lo = [0, 1, 2].map((k) => c(Math.min(t[i + k]!, t[i + 3 + k]!, t[i + 6 + k]!), k));
    const hi = [0, 1, 2].map((k) => c(Math.max(t[i + k]!, t[i + 3 + k]!, t[i + 6 + k]!), k));
    for (let x = lo[0]!; x <= hi[0]!; x++) for (let y = lo[1]!; y <= hi[1]!; y++) for (let z = lo[2]!; z <= hi[2]!; z++) (cells.get(key(x, y, z)) ?? cells.set(key(x, y, z), []).get(key(x, y, z))!).push(i);
  }
  return (px: number, py: number, pz: number): number => {
    const cx = c(px, 0), cy = c(py, 1), cz = c(pz, 2);
    let best = Infinity;
    const outside = Math.max(0, min[0]! - px, px - max[0]!, min[1]! - py, py - max[1]!, min[2]! - pz, pz - max[2]!);
    for (let r = 0; r <= Math.max(...dims); r++) {
      if (best < Infinity && ((r - 1) * cell + outside) ** 2 > best) break;
      for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) for (let z = cz - r; z <= cz + r; z++) {
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy), Math.abs(z - cz)) !== r) continue;
        if (x < 0 || y < 0 || z < 0 || x >= dims[0]! || y >= dims[1]! || z >= dims[2]!) continue;
        for (const i of cells.get(key(x, y, z)) ?? []) best = Math.min(best, pointTriangle2(px, py, pz, t, i));
      }
    }
    return Math.sqrt(best);
  };
}

function distances(from: Tri, to: Tri, seed: number) {
  const pts = sample(from, SAMPLES, seed);
  const near = grid(to);
  const d: number[] = [];
  for (let s = 0; s < SAMPLES; s++) d.push(near(pts[s * 3]!, pts[s * 3 + 1]!, pts[s * 3 + 2]!));
  d.sort((a, b) => a - b);
  return { mean: d.reduce((a, b) => a + b, 0) / d.length, p95: d[Math.floor(0.95 * (d.length - 1))]!, max: d[d.length - 1]! };
}

/** Partes conexas soldando vértices de mesma posição (arredondada a 1e-6 da diagonal). */
function components(t: Tri, diag: number) {
  const ids = new Map<string, number>();
  const parent: number[] = [];
  const find = (a: number): number => (parent[a] === a ? a : (parent[a] = find(parent[a]!)));
  const q = diag * 1e-6 || 1e-9;
  const id = (i: number) => { const k = `${Math.round(t[i]! / q)},${Math.round(t[i + 1]! / q)},${Math.round(t[i + 2]! / q)}`; let v = ids.get(k); if (v === undefined) { v = parent.length; parent.push(v); ids.set(k, v); } return v; };
  for (let i = 0; i < t.length; i += 9) { const a = find(id(i)), b = find(id(i + 3)), c = find(id(i + 6)); parent[b] = a; parent[find(c)] = a; }
  return new Set(parent.map((_, i) => find(i))).size;
}

const bbox = (t: Tri) => { const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k]!, t[i + k]!); max[k] = Math.max(max[k]!, t[i + k]!); } return { min, max, diag: Math.hypot(...max.map((m, k) => m - min[k]!)) }; };

/** Vista frontal ortográfica (−z → +z), sombreamento pela normal: comparação lado a lado sem GPU. */
function raster(t: Tri, box: { min: number[]; max: number[] }, w: number, h: number) {
  const img = Buffer.alloc(w * h * 3, 245), depth = new Float64Array(w * h).fill(-Infinity);
  const sx = (box.max[0]! - box.min[0]!) || 1, sy = (box.max[1]! - box.min[1]!) || 1;
  const s = Math.min((w - 8) / sx, (h - 8) / sy), ox = (w - sx * s) / 2, oy = (h - sy * s) / 2;
  for (let i = 0; i < t.length; i += 9) {
    const P = [0, 3, 6].map((k) => [ox + (t[i + k]! - box.min[0]!) * s, h - (oy + (t[i + k + 1]! - box.min[1]!) * s), t[i + k + 2]!] as const);
    const ux = t[i + 3]! - t[i]!, uy = t[i + 4]! - t[i + 1]!, uz = t[i + 5]! - t[i + 2]!, vx = t[i + 6]! - t[i]!, vy = t[i + 7]! - t[i + 1]!, vz = t[i + 8]! - t[i + 2]!;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
    const shade = Math.round(60 + 170 * Math.abs((0.3 * nx + 0.5 * ny + 0.8 * nz) / nl));
    const [a, b, c] = P as [readonly [number, number, number], readonly [number, number, number], readonly [number, number, number]];
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const area2 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area2) < 1e-12) continue;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area2, w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area2, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
      if (z <= depth[y * w + x]!) continue;
      depth[y * w + x] = z;
      img[(y * w + x) * 3] = shade; img[(y * w + x) * 3 + 1] = shade; img[(y * w + x) * 3 + 2] = Math.min(255, shade + 12);
    }
  }
  return img;
}

test("prévias × modelos completos", { timeout: 1_800_000 }, async () => {
  const rows: Record<string, string | number>[] = [];
  const shots: { key: string; full: Tri; preview: Tri }[] = [];
  let seed = 1;
  for (const p of manifest.previews) {
    const full = meshesByName(await load(p.source));
    const prev = meshesByName(await load(p.output));
    for (const [name, meshes] of full) {
      const f = concat(meshes.map(trianglesOf));
      const pm = prev.get(name) ?? [];
      const q = concat(pm.map(trianglesOf));
      const box = bbox(f);
      let areaF = 0, areaP = 0;
      for (let i = 0; i < f.length; i += 9) areaF += area(f, i);
      for (let i = 0; i < q.length; i += 9) areaP += area(q, i);
      const lost = q.length === 0;
      const fp = lost ? { mean: NaN, p95: NaN, max: NaN } : distances(f, q, seed++);
      const pf = lost ? { mean: NaN, p95: NaN, max: NaN } : distances(q, f, seed++);
      const cf = components(f, box.diag), cp = lost ? 0 : components(q, box.diag);
      const r = (x: number) => Number((x / box.diag).toFixed(5));
      rows.push({
        assetId: p.assetId, mesh: name, trianglesFull: f.length / 9, trianglesPreview: q.length / 9,
        diagonal: Number(box.diag.toPrecision(5)), areaRatio: Number((areaP / areaF).toFixed(4)),
        lostMeanRel: r(fp.mean), lostP95Rel: r(fp.p95), lostMaxRel: r(fp.max),
        shiftMeanRel: r(pf.mean), shiftP95Rel: r(pf.p95), shiftMaxRel: r(pf.max),
        componentsFull: cf, componentsPreview: cp, missing: lost ? "sim" : "",
      });
      shots.push({ key: `${p.assetId}::${name}`, full: f, preview: q });
    }
  }
  rows.sort((a, b) => (Number(b.lostP95Rel) || 9) - (Number(a.lostP95Rel) || 9));
  mkdirSync(`${OUT}/previas`, { recursive: true });
  const keys = Object.keys(rows[0]!);
  writeFileSync(`${OUT}/previas-geometria.csv`, "﻿" + [keys.join(";"), ...rows.map((r) => keys.map((k) => String(r[k])).join(";"))].join("\n") + "\n");

  // Capturas: as 12 malhas com maior perda (p95), 4 de controle no meio do ranking e as mudanças de topologia.
  // Mais as malhas que perdem mais de 30% da área ou mudam o número de partes em mais de 30%.
  const topology = rows.filter((r) => Number(r.areaRatio) < 0.7 || Math.abs(Number(r.componentsPreview) - Number(r.componentsFull)) > 0.3 * Number(r.componentsFull) && Number(r.componentsFull) > 3);
  const pick = [...new Set([...rows.slice(0, 12), ...[0.4, 0.5, 0.6, 0.7].map((f) => rows[Math.floor(f * rows.length)]!), ...topology])].slice(0, 40);
  for (const [i, r] of pick.entries()) {
    const s = shots.find((x) => x.key === `${r.assetId}::${r.mesh}`)!;
    const box = bbox(s.full);
    const W = 360, H = 360;
    const left = raster(s.full, box, W, H), right = raster(s.preview, box, W, H);
    const both = Buffer.alloc(W * 2 * H * 3);
    for (let y = 0; y < H; y++) { left.copy(both, y * W * 6, y * W * 3, (y + 1) * W * 3); right.copy(both, y * W * 6 + W * 3, y * W * 3, (y + 1) * W * 3); }
    const file = `${OUT}/previas/${String(i + 1).padStart(2, "0")}-${String(r.assetId)}-${String(r.mesh)}.png`.replace(/[^\w./-]+/g, "_");
    await sharp(both, { raw: { width: W * 2, height: H, channels: 3 } }).png().toFile(file);
  }
  const n = rows.length;
  const quant = (k: string, q: number) => { const v = rows.map((r) => Number(r[k])).filter(Number.isFinite).sort((a, b) => a - b); return v[Math.floor(q * (v.length - 1))]; };
  const summary = {
    previews: manifest.previews.length, meshes: n, missing: rows.filter((r) => r.missing).length,
    trianglesFull: rows.reduce((k, r) => k + Number(r.trianglesFull), 0), trianglesPreview: rows.reduce((k, r) => k + Number(r.trianglesPreview), 0),
    lostP95Rel: { median: quant("lostP95Rel", 0.5), p90: quant("lostP95Rel", 0.9), max: quant("lostP95Rel", 1) },
    shiftP95Rel: { median: quant("shiftP95Rel", 0.5), p90: quant("shiftP95Rel", 0.9), max: quant("shiftP95Rel", 1) },
    areaRatio: { min: quant("areaRatio", 0), median: quant("areaRatio", 0.5) },
    componentsChanged: rows.filter((r) => r.componentsFull !== r.componentsPreview).length,
    samplesPerDirection: SAMPLES, captures: pick.map((r) => `${r.assetId}::${r.mesh}`),
  };
  writeFileSync(`${OUT}/previas-geometria.json`, JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify(summary));
  expect(n).toBeGreaterThan(0);
});
