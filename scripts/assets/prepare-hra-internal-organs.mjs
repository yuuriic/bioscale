// Usage: node scripts/assets/prepare-hra-internal-organs.mjs <sources> [--check | --report]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeGlb } from "./glb-writer.mjs";
import { applyPlacement, identity, sameMatrix } from "./hra-placement.mjs";

const [directory, mode] = process.argv.slice(2);
const manifest = JSON.parse(readFileSync(new URL("../../docs/anatomy/hra-internal-organs.v1.json", import.meta.url), "utf8"));
const output = fileURLToPath(new URL("../../public/assets/models/anatomy/internal-organs/", import.meta.url));
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const reference = [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1];

function requireMatch(condition, message) {
  if (!condition) throw new Error(message);
}

function readSource(id, source) {
  const read = (name, expected) => {
    const bytes = readFileSync(join(directory, id, name));
    requireMatch(hash(bytes) === expected, id + ": SHA-256 divergente em " + name);
    return bytes;
  };
  const bytes = read("source.glb", source.sourceSha256);
  const graph = JSON.parse(read("graph.json", source.graphSha256));
  const metadata = JSON.parse(read("metadata.json", source.metadataSha256));
  const crosswalk = new Map(read("crosswalk.csv", source.crosswalkSha256).toString("utf8")
    .trim().split(/\r?\n/).slice(1).map(line => line.split(",", 2)));
  const primary = graph.data.find(entry => entry.id.endsWith("#primary"));
  const placement = primary?.placements?.find(p => p.target === source.target);
  requireMatch(primary?.object_reference?.file_name === source.file && primary.representation_of === source.ontology &&
    source.target === "https://purl.humanatlas.io/graph/hra-ccf-body#" + source.reference &&
    metadata.version === source.version && metadata.license === "https://creativecommons.org/licenses/by/4.0/" &&
    metadata.license === source.license && placement, id + ": metadados, licença ou referência divergente");
  requireMatch(sameMatrix(applyPlacement(applyPlacement(identity(), placement), primary.object_reference.placement), reference),
    id + ": transformação oficial fora da convenção compartilhada");

  const jsonEnd = 20 + bytes.readUInt32LE(12);
  requireMatch(bytes.toString("ascii", 0, 4) === "glTF" && bytes.readUInt32LE(4) === 2 &&
    bytes.readUInt32LE(8) === bytes.length && bytes.readUInt32LE(16) === 0x4e4f534a &&
    bytes.readUInt32LE(jsonEnd + 4) === 0x004e4942 && jsonEnd + 8 + bytes.readUInt32LE(jsonEnd) === bytes.length,
    id + ": GLB de origem inválido");
  const gltf = JSON.parse(bytes.toString("utf8", 20, jsonEnd));
  requireMatch(!gltf.extensionsRequired?.length && gltf.buffers.length === 1 &&
    !gltf.images?.length && !gltf.skins?.length && !gltf.animations?.length, id + ": recursos GLB não suportados");
  const nodes = new Map(gltf.nodes.map((node, i) => [node.name, i]));
  requireMatch(nodes.size === gltf.nodes.length, id + ": nomes de nó ambíguos");
  const parents = new Map();
  gltf.nodes.forEach(({children = []}, i) => {
    for (const child of children) {
      requireMatch(!parents.has(child), id + ": nó com múltiplos pais");
      parents.set(child, i);
    }
  });
  return { bytes, binary: jsonEnd + 8, gltf, nodes, parents, crosswalk, selected: new Set() };
}

function accessor(source, index, vector) {
  const attr = source.gltf.accessors[index];
  const view = source.gltf.bufferViews[attr?.bufferView];
  const [width, reader] = {
    5126: [4, "readFloatLE"], 5125: [4, "readUInt32LE"], 5123: [2, "readUInt16LE"], 5121: [1, "readUInt8"],
  }[attr?.componentType] ?? [];
  requireMatch(width && view?.buffer === 0 && !attr.sparse && !attr.normalized &&
    (vector ? attr.type === "VEC3" && attr.componentType === 5126 : attr.type === "SCALAR" && attr.componentType !== 5126),
    "Accessor não suportado");
  const dimensions = vector ? 3 : 1;
  const stride = view.byteStride ?? width * dimensions;
  const offset = (view.byteOffset ?? 0) + (attr.byteOffset ?? 0);
  requireMatch(offset + (attr.count - 1) * stride + width * dimensions <= (view.byteOffset ?? 0) + view.byteLength,
    "Accessor excede seu bufferView");
  const values = vector ? new Float32Array(attr.count * 3) : new Uint32Array(attr.count);
  for (let i = 0; i < attr.count; i++) {
    for (let k = 0; k < dimensions; k++) values[i * dimensions + k] = source.bytes[reader](source.binary + offset + i * stride + k * width);
  }
  return values;
}

function unitNormals(normals, positions, indices) {
  const missing = new Set();
  let repaired = 0;
  for (let i = 0; i < normals.length; i += 3) {
    const magnitude = Math.hypot(...normals.subarray(i, i + 3));
    requireMatch(Number.isFinite(magnitude), "Normal não finita");
    if (magnitude <= 1e-8) {
      missing.add(i);
      normals.fill(0, i, i + 3);
    } else if (Math.abs(magnitude - 1) > 1e-5) {
      for (let k = 0; k < 3; k++) normals[i + k] /= magnitude;
      repaired++;
    }
  }
  if (!missing.size) return repaired;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
    const corners = [a,b,c].filter(v => missing.has(v));
    if (!corners.length) continue;
    const u = [0,1,2].map(k => positions[b + k] - positions[a + k]);
    const v = [0,1,2].map(k => positions[c + k] - positions[a + k]);
    const normal = [u[1]*v[2] - u[2]*v[1], u[2]*v[0] - u[0]*v[2], u[0]*v[1] - u[1]*v[0]];
    for (const corner of corners) for (let k = 0; k < 3; k++) normals[corner + k] += normal[k];
  }
  for (const i of missing) {
    const magnitude = Math.hypot(...normals.subarray(i, i + 3));
    if (magnitude === 0) normals[i + 1] = 1;
    else for (let k = 0; k < 3; k++) normals[i + k] /= magnitude;
  }
  return repaired + missing.size;
}

function sourceMeshes(source, name, material) {
  const index = source.nodes.get(name);
  const mesh = source.gltf.meshes[source.gltf.nodes[index]?.mesh];
  requireMatch(mesh?.primitives.length && !source.selected.has(name), "Malha ausente ou duplicada: " + name);
  for (let i = index; i !== undefined; i = source.parents.get(i)) {
    const {matrix, rotation, scale, translation, weights, extensions} = source.gltf.nodes[i];
    requireMatch(!matrix && !rotation && !scale && !translation && !weights && !extensions, "Transformação local em " + name);
  }
  source.selected.add(name);
  return mesh.primitives.map((primitive, i) => {
    requireMatch((primitive.mode ?? 4) === 4 && !primitive.extensions && !primitive.targets, "Primitiva não suportada: " + name);
    const positions = accessor(source, primitive.attributes.POSITION, true);
    const normals = accessor(source, primitive.attributes.NORMAL, true);
    const count = positions.length / 3;
    const indices = primitive.indices === undefined ? Uint32Array.from({length: count}, (_, j) => j) :
      accessor(source, primitive.indices, false);
    requireMatch(positions.every(Number.isFinite) && normals.length === positions.length && indices.length % 3 === 0 &&
      indices.every(j => j < count), "Geometria inválida: " + name);
    return { name: mesh.primitives.length === 1 ? name : name + "_primitive_" + i, material, positions, normals,
      indices: count <= 65535 ? Uint16Array.from(indices) : indices, repairs: unitNormals(normals, positions, indices) };
  });
}

requireMatch(directory && (!mode || ["--report", "--check"].includes(mode)), "Esperava pasta de origem e --report ou --check opcional");
const input = new Map(Object.entries(manifest.sources).map(([id, source]) => [id, readSource(id, source)]));
const results = {};
for (const {id, file, sourceId, selections, output: expected} of manifest.assets) {
  const source = input.get(sourceId);
  const attribution = manifest.sources[sourceId];
  const materialIds = [...new Set(selections.map(selection => selection.material))];
  const materials = materialIds.map(name => ({name, color: manifest.materials[name], roughness: 0.74, metallic: 0}));
  const meshes = [], nodes = [], scene = [];
  for (const {nodeId, sourceObject, term, sourceObjects, material} of selections) {
    requireMatch(source.crosswalk.get(sourceObject) === term, nodeId + ": crosswalk oficial divergente");
    const children = [];
    for (const name of sourceObjects) {
      for (const mesh of sourceMeshes(source, name, materialIds.indexOf(material))) {
        children.push(nodes.length);
        nodes.push({name: mesh.name, mesh: meshes.length});
        meshes.push(mesh);
      }
    }
    scene.push(nodes.length);
    nodes.push({name: "bioscale_" + nodeId, children});
  }
  const minimum = [Infinity, Infinity, Infinity], maximum = [-Infinity, -Infinity, -Infinity];
  for (const { positions } of meshes) {
    for (let i = 0; i < positions.length; i++) {
      const axis = i % 3;
      minimum[axis] = Math.min(minimum[axis], positions[i]);
      maximum[axis] = Math.max(maximum[axis], positions[i]);
    }
  }
  const bytes = writeGlb({meshes, materials, nodes, scene, asset: {
    generator: "BioScale HRA internal organs v1",
    copyright: attribution.title + " " + attribution.version + " · " + attribution.creators.join(", ") + " · " + attribution.doi +
      " · CC BY 4.0 · Courtesy of the U.S. National Library of Medicine. Partitioned geometry, illustrative materials.",
  }});
  const stats = {
    sha256: hash(bytes), bytes: bytes.length, vertices: meshes.reduce((n, m) => n + m.positions.length / 3, 0),
    triangles: meshes.reduce((n, m) => n + m.indices.length / 3, 0), primitives: meshes.length, materials: materials.length,
    repairedNormals: meshes.reduce((n,m) => n + m.repairs, 0), minimum, maximum,
  };
  results[id] = stats;
  if (mode === "--report") continue;
  requireMatch(JSON.stringify(expected) === JSON.stringify(stats), id + ": saída diverge do manifesto");
  if (mode !== "--check") mkdirSync(output, {recursive: true});
  const path = join(output, file);
  if (existsSync(path)) requireMatch(hash(readFileSync(path)) === stats.sha256, file + ": versão imutável divergente");
  else {
    requireMatch(mode !== "--check", file + ": saída ausente");
    writeFileSync(path, bytes, {flag: "wx"});
  }
}
console.log(JSON.stringify(results, null, 2));
