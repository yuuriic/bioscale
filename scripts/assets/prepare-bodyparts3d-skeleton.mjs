// node scripts/assets/prepare-bodyparts3d-skeleton.mjs <pasta dos FJ*.obj> [--report | --check]
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeGlb } from "./glb-writer.mjs";

const manifest = JSON.parse(readFileSync(new URL("../../docs/anatomy/bodyparts3d-skeleton.v1.json", import.meta.url), "utf8"));
const outputRoot = fileURLToPath(new URL("../../public/assets/models/anatomy/skeleton/", import.meta.url));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const material = { name: "Osso · cor ilustrativa", color: [0.74, 0.66, 0.55], roughness: 0.85, metallic: 0 };

function readElement(bytes, element) {
  const positions = [];
  const indices = [];
  for (const line of bytes.toString("utf8").split(/\r?\n/u)) {
    const [token, ...values] = line.trim().split(/\s+/u);
    if (token === "v") {
      const [x, y, z] = values.map(Number);
      if (![x, y, z].every(Number.isFinite)) throw new Error(`${element}: vértice inválido.`);
      positions.push(x / 1000, z / 1000, -y / 1000);
    } else if (token === "f") {
      if (values.length !== 3) throw new Error(`${element}: esperava faces triangulares.`);
      const vertexCount = positions.length / 3;
      for (const value of values) {
        const index = Number(value.split("/")[0]);
        const resolved = index < 0 ? vertexCount + index : index - 1;
        if (!Number.isInteger(index) || index === 0 || resolved < 0 || resolved >= vertexCount) {
          throw new Error(`${element}: índice inválido (${value}).`);
        }
        indices.push(resolved);
      }
    }
  }
  if (positions.length === 0 || indices.length === 0) throw new Error(`${element}: malha vazia.`);
  return { positions, indices };
}

function normalsFor(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((v) => v * 3);
    const ab = [0, 1, 2].map((j) => positions[b + j] - positions[a + j]);
    const ac = [0, 1, 2].map((j) => positions[c + j] - positions[a + j]);
    const cross = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    for (const vertex of [a, b, c]) {
      for (let j = 0; j < 3; j++) normals[vertex + j] += cross[j];
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const length = Math.hypot(normals[i], normals[i + 1], normals[i + 2]);
    if (length === 0) {
      normals[i + 1] = 1;
      continue;
    }
    for (let j = 0; j < 3; j++) normals[i + j] /= length;
  }
  return normals;
}

function meshFor(bone, sourceDirectory, usedElements, usedHashes) {
  const positions = [];
  const indices = [];
  for (const { element, sha256: expected } of bone.parts) {
    if (!/^FJ\d+$/u.test(element) || usedElements.has(element) || usedHashes.has(expected)) {
      throw new Error(`${bone.fma}: elemento duplicado ou inválido (${element}).`);
    }
    const original = readFileSync(join(sourceDirectory, `${element}.obj`));
    if (sha256(original) !== expected) throw new Error(`${element}: SHA-256 diferente do manifesto.`);
    usedElements.add(element);
    usedHashes.add(expected);
    const data = readElement(original, element);
    const offset = positions.length / 3;
    for (const value of data.positions) positions.push(value);
    for (const index of data.indices) indices.push(index + offset);
  }
  const positionBuffer = new Float32Array(positions);
  const IndexBuffer = positions.length / 3 < 65536 ? Uint16Array : Uint32Array;
  return {
    name: bone.objectName, material: 0, positions: positionBuffer,
    normals: normalsFor(positionBuffer, indices), indices: new IndexBuffer(indices),
  };
}

const [sourceDirectory, mode] = process.argv.slice(2);
if (!sourceDirectory || (mode !== undefined && mode !== "--report" && mode !== "--check")) {
  throw new Error("Uso: node scripts/assets/prepare-bodyparts3d-skeleton.mjs <pasta-FJ-OBJ> [--report | --check]");
}
const usedElements = new Set();
const usedHashes = new Set();
const generated = [];
for (const region of manifest.regions) {
  const bones = manifest.bones.filter((bone) => bone.region === region.id);
  const meshes = bones.map((bone) => meshFor(bone, sourceDirectory, usedElements, usedHashes));
  const nodes = meshes.map(({ name }, mesh) => ({ name, mesh }));
  const output = writeGlb({
    meshes, materials: [material], nodes, scene: nodes.map(({ mesh }) => mesh),
    asset: {
      generator: "BioScale BodyParts3D 4.0 OBJ → GLB v1",
      copyright: "BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Adaptation: coordinate and unit conversion, normals and materials, grouped by bone and region.",
    },
  });
  const report = {
    id: region.id, file: region.file, sha256: sha256(output), bytes: output.length, bones: bones.length,
    vertices: meshes.reduce((sum, mesh) => sum + mesh.positions.length / 3, 0),
    triangles: meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0),
  };
  if (mode !== "--report" && report.sha256 !== region.sha256) throw new Error(`${region.id}: saída não coincide com o manifesto.`);
  generated.push({ path: join(outputRoot, region.file), output, report });
}

for (const { path, output, report } of generated) {
  if (mode === "--check" || (mode === undefined && existsSync(path))) {
    if (Buffer.compare(output, readFileSync(path)) !== 0) throw new Error(`Saída imutável diverge: ${path}.`);
  } else if (mode === undefined) {
    writeFileSync(path, output, { flag: "wx" });
  }
  console.log(JSON.stringify(report));
}
