// Divide a medula HRA publicada por região medular, sem mudar a geometria.
// node scripts/assets/prepare-hra-spinal-regions.mjs [--report | --check]
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { writeGlb } from "./glb-writer.mjs";

const root = new URL("../../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("docs/anatomy/hra-spinal-regions.v1.json", root), "utf8"));
const [mode, ...extra] = process.argv.slice(2);
if (extra.length || (mode !== undefined && mode !== "--report" && mode !== "--check")) {
  throw new Error("Uso: node scripts/assets/prepare-hra-spinal-regions.mjs [--report | --check]");
}

const hash = (buffer) => createHash("sha256").update(buffer).digest("hex");
const source = readFileSync(new URL(manifest.source.file, root));
if (hash(source) !== manifest.source.sha256) throw new Error("SHA-256 da medula de origem diverge.");
const jsonEnd = 20 + source.readUInt32LE(12);
const gltf = JSON.parse(source.toString("utf8", 20, jsonEnd));
const bin = jsonEnd + 8;

function readAttribute(index, Type, componentType, components, type) {
  const accessor = gltf.accessors[index];
  const view = gltf.bufferViews[accessor.bufferView];
  const stride = Type.BYTES_PER_ELEMENT * components;
  if (accessor.componentType !== componentType || accessor.type !== type || accessor.sparse ||
      view.buffer !== 0 || (view.byteStride ?? stride) !== stride) {
    throw new Error(`Accessor de origem incompatível: ${index}.`);
  }
  const byteOffset = source.byteOffset + bin + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  return new Type(source.buffer, byteOffset, accessor.count * components);
}

const original = new Map(gltf.nodes.filter(({ mesh }) => mesh !== undefined).map((node) => [node.name, node]));
const recorded = manifest.regions.flatMap(({ segments }) => segments.map(({ objectName }) => objectName));
if (recorded.length !== original.size || new Set(recorded).size !== original.size) {
  throw new Error("Os segmentos devem abranger as malhas originais exatamente uma vez.");
}

for (const region of manifest.regions) {
  const meshes = region.segments.map(({ objectName }) => {
    const node = original.get(objectName);
    if (!node || node.children || node.matrix || node.rotation || node.translation || node.scale) {
      throw new Error(`Nó de segmento incompatível: ${objectName}.`);
    }
    const [p, ...other] = gltf.meshes[node.mesh].primitives;
    if (other.length || (p.mode ?? 4) !== 4) throw new Error(`Esperado um triângulo indexado por face: ${objectName}.`);
    return {
      name: objectName,
      material: 0,
      positions: readAttribute(p.attributes.POSITION, Float32Array, 5126, 3, "VEC3"),
      normals: readAttribute(p.attributes.NORMAL, Float32Array, 5126, 3, "VEC3"),
      indices: readAttribute(p.indices, Uint16Array, 5123, 1, "SCALAR"),
    };
  });
  const nodes = meshes.map(({ name }, mesh) => ({ name, mesh }));
  const output = writeGlb({
    meshes,
    materials: [{ name: region.label, color: region.color, roughness: 0.65, metallic: 0 }],
    nodes,
    scene: nodes.map(({ mesh }) => mesh),
    asset: { generator: "BioScale HRA spinal regions v1", copyright: manifest.source.attribution },
  });
  const path = new URL(region.file, root);
  const stats = {
    id: region.id,
    bytes: output.length,
    sha256: hash(output),
    vertices: meshes.reduce((n, mesh) => n + mesh.positions.length / 3, 0),
    triangles: meshes.reduce((n, mesh) => n + mesh.indices.length / 3, 0),
  };
  if (mode !== "--report" && stats.sha256 !== region.sha256) throw new Error(`Saída divergente: ${region.id}.`);
  if (mode === "--check" || (mode === undefined && existsSync(path))) {
    if (Buffer.compare(output, readFileSync(path)) !== 0) throw new Error(`URL imutável diverge: ${region.file}.`);
  } else if (mode === undefined) {
    writeFileSync(path, output, { flag: "wx" });
  }
  console.log(JSON.stringify(stats));
}
