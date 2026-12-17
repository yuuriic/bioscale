// Gerador das superfícies e dos cortes da comparação experimental HeLa.
// Executar da raiz, Node 24, com as dependências do lockfile.
// node scripts/assets/prepare-cellular.mjs <cache> [--download] [--check]
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync, deflateSync, crc32 } from "node:zlib";
import { tmpdir } from "node:os";
import { mkdtempSync, unlinkSync, rmdirSync } from "node:fs";
import { BufferGeometry, BufferAttribute } from "three";
import { triTable } from "three/examples/jsm/objects/MarchingCubes.js";
import { writeGlb } from "./glb-writer.mjs";
import { createVariant } from "./prepare-meshopt-variants.mjs";

const [, , cache, ...flags] = process.argv;
assert(cache && !cache.startsWith("--") && flags.every(f => ["--download", "--check"].includes(f)), "Expected a cache directory");
const root = "https://janelia-cosem-datasets.s3.amazonaws.com/jrc_hela-2/jrc_hela-2.n5/labels/";
const manifestFile = "docs/assets/cellular-hela.v1.json";
const saved = JSON.parse(readFileSync(manifestFile, "utf8"));
const sha = data => createHash("sha256").update(data).digest("hex");
const check = flags.includes("--check");
const [W, H, D] = [192, 100, 128];
const pitch = [64, 64, 83.84];
const start = [384, 0, 128];
const names = ["nucleus", "nucleolus", "mito", "golgi", "er", "chrom", "pm"];
const colors = { nucleus: [0.20, 0.38, 0.67], nucleolus: [0.58, 0.18, 0.45], mito: [0.94, 0.32, 0.13], golgi: [0.06, 0.57, 0.45] };
const bytes = new Uint8Array(W * H * D);
const index = (x, y, z) => x + W * (y + H * z);
const report = { root, start, dimensions: [W, H, D], pitchNm: pitch, layers: {} };
const generated = new Map();

async function source(layer, key, expected) {
  const path = join(cache, layer, key.replaceAll("/", "_"));
  if (!existsSync(path) && flags.includes("--download")) {
    const url = root + layer + "_seg/s4/" + key;
    const res = await fetch(url, { signal: AbortSignal.timeout(45000) });
    assert(res.ok, url + " HTTP " + res.status);
    const data = Buffer.from(await res.arrayBuffer());
    assert.equal(sha(data), expected, url);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data, { flag: "wx" });
  }
  const data = readFileSync(path);
  assert.equal(sha(data), expected, path);
  return data;
}

// Os blocos N5 são esparsos. Só entradas ausentes no inventário original são zero.
// Um arquivo local ausente, truncado ou trocado jamais vira fundo silenciosamente.
for (const [bit, layer] of names.entries()) {
  const { blocks } = saved.layers[layer];
  const meta = JSON.parse(await source(layer, "attributes.json", blocks["attributes.json"]));
  assert.deepEqual(meta.dimensions, [750, 100, 398]);
  assert.deepEqual(meta.blockSize, [64, 64, 64]);
  assert.deepEqual(meta.transform.axes, ["z", "y", "x"]);
  assert.deepEqual(meta.transform.scale, [...pitch].reverse());
  assert.deepEqual(meta.transform.units, ["nm", "nm", "nm"]);
  assert.deepEqual(meta.transform.translate.map(n => +n.toFixed(3)), [39.3, 30, 30]);
  assert.equal(meta.transform.order, "C");
  assert.equal(meta.compression.type, "gzip");
  assert(["uint8", "uint16"].includes(meta.dataType));
  const width = meta.dataType === "uint16" ? 2 : 1;
  let occupied = 0;
  const planeCounts = Array(H).fill(0);
  for (let bx = 6; bx < 9; bx++) for (let by = 0; by < 2; by++) for (let bz = 2; bz < 4; bz++) {
    const key = [bx, by, bz].join("/");
    assert(Object.hasOwn(blocks, key));
    if (blocks[key] === null) continue;
    const block = await source(layer, key, blocks[key]);
    assert.equal(block.readUInt16BE(0), 0);
    assert.equal(block.readUInt16BE(2), 3);
    const [w, h, d] = [4, 8, 12].map(i => block.readUInt32BE(i));
    assert(w === 64 && d === 64 && (h === 64 || (by === 1 && h === 36)));
    const raw = gunzipSync(block.subarray(16), { maxOutputLength: w * h * d * width });
    assert.equal(raw.length, w * h * d * width);
    for (let z = 0; z < d; z++) for (let y = 0; y < h && by * 64 + y < H; y++) for (let x = 0; x < w; x++) {
      const i = x + w * (y + h * z);
      const id = width === 2 ? raw.readUInt16BE(2 * i) : raw[i];
      if (id === 0) continue;
      bytes[index(bx * 64 + x - start[0], by * 64 + y, bz * 64 + z - start[2])] |= 1 << bit;
      planeCounts[by * 64 + y]++;
      occupied++;
    }
  }
  assert(occupied > 0);
  report.layers[layer] = { blocks, occupied, planeCounts };
}
report.maskSha256 = sha(bytes);

// Marching Cubes, caso binário a 0,5. Cada vértice fica exatamente no meio de
// uma aresta da grade s4. Sem preenchimento nas bordas e sem suavizar posições.
// Orientação própria (x,-z,y), em µm, com origem no centro do recorte comum.
function surface(bit) {
  const vertices = [], indices = [];
  const shared = new Map();
  const corners = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  const offsets = corners.map(p => index(...p));
  const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  for (let z = 0; z < D - 1; z++) for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const base = index(x,y,z);
    let cube = 0;
    for (let c = 0; c < 8; c++) if (!(bytes[base + offsets[c]] & (1 << bit))) cube |= 1 << c;
    if (cube === 0 || cube === 255) continue;
    for (let i = cube * 16; triTable[i] !== -1; i++) {
      const [a, b] = edges[triTable[i]];
      const [dx, dy, dz] = corners[a].map((v, axis) => (v + corners[b][axis]) / 2);
      const id = (x + dx) * 2 + W * 4 * (y + dy + H * 2 * (z + dz));
      if (!shared.has(id)) {
        shared.set(id, vertices.length / 3);
        vertices.push((x + dx - (W-1)/2)*0.064, -(z + dz - (D-1)/2)*0.08384, (y + dy - (H-1)/2)*0.064);
      }
      indices.push(shared.get(id));
    }
  }
  const mesh = new BufferGeometry();
  mesh.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  mesh.computeBoundingBox();
  const normals = mesh.attributes.normal.array;
  for (let i = 0; i < normals.length; i+=3) assert(Math.abs(Math.hypot(normals[i], normals[i+1], normals[i+2])-1)<0.00001, "Invalid surface normal");
  return { positions: mesh.attributes.position.array, normals, indices: mesh.index.array,
    bounds: [mesh.boundingBox.min.toArray(), mesh.boundingBox.max.toArray()] };
}

// Cortes XZ em atlas 10 × 10. Índice 2 = rótulo ativo, 1 = qualquer outra
// máscara do mesmo campo. Em sobreposição, o rótulo ativo tem precedência.
function atlas(bit) {
  const stride = W * 10 + 1;
  const scan = Buffer.alloc(stride * D * 10);
  for (let y=0; y<H; y++) for (let z=0; z<D; z++) for (let x=0; x<W; x++) {
    const mask = bytes[index(x,y,z)];
    scan[(Math.floor(y/10) * D + z) * stride + 1 + (y%10)*W + x] = (mask & (1 << bit)) ? 2 : mask ? 1 : 0;
  }
  const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
  function chunk(type, data) {
    const body = Buffer.concat([Buffer.from(type),data]);
    return Buffer.concat([u32(data.length), body, u32(crc32(body))]);
  }
  return Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),
    chunk("IHDR", Buffer.concat([u32(W*10), u32(D*10), Buffer.from([8,3,0,0,0])])),
    chunk("PLTE", Buffer.from("10293231505adafff5","hex")),
    chunk("IDAT", deflateSync(scan, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

for (const [bit, layer] of names.entries()) {
  const meta = report.layers[layer];
  const slice = atlas(bit);
  meta.atlasSha256 = sha(slice);
  generated.set(`preview/scientific/slices/${layer}.png`, slice);
  if (!colors[layer]) continue;
  const { bounds, positions, normals, indices } = surface(bit);
  const name = "hela_" + layer;
  const glb = writeGlb({
    scene: [0], nodes: [{ name, mesh: 0 }],
    meshes: [{ name, positions, normals, indices, material: 0 }],
    materials: [{ name, color: colors[layer], roughness: 0.66, metallic: 0 }],
    asset: { generator: "BioScale prepare-cellular v1",
      copyright: "Janelia Research Campus, COSEM project. OpenOrganelle jrc_hela-2, " + layer +
        "_seg/s4. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . " +
        "Cropped, binarized, transformed to micrometers and meshed by BioScale. Heinrich et al. doi:10.1038/s41586-021-03977-3" },
  });
  const dir = mkdtempSync(join(tmpdir(), "bioscale-hela-"));
  const file = `${dir}/hela-${layer}.glb`;
  writeFileSync(file, glb);
  try {
    const { bytes: encoded, worstNormal } = createVariant(file, sha(glb));
    const output = `public/assets/models/cellular/hela/hela-${layer}.meshopt.v1.glb`;
    meta.surface = { output, sha256: sha(encoded), rawSha256: sha(glb), bytes: encoded.length,
      vertices: positions.length / 3, triangles: indices.length / 3, bounds, worstNormalDegrees: +worstNormal.toFixed(6) };
    generated.set(output,encoded);
  } finally {
    unlinkSync(file);
    rmdirSync(dir);
  }
}

assert.deepEqual(report, saved, "Source masks or derived geometry changed");
for (const [file, data] of generated) {
  if (check) assert(readFileSync(file).equals(data), file);
  else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
  }
  console.log(file, data.length);
}
