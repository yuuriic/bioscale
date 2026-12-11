// node scripts/assets/audit-human-surface.mjs > human-surface-audit.json
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Vector3 } from "three";
import { readAccessor, readGlb } from "./glb-reader.mjs";

const root = "public/assets/models/anatomy/human/human-body-surface.";
const mm = value => +((value * 1000).toFixed(3));
const read = version => {
  const data = readGlb(root + version + ".glb");
  const { json, bytes } = data;
  const primitive = json.meshes[0].primitives[0];
  return {
    version, bytes: bytes.length, position: readAccessor(data, primitive.attributes.POSITION),
    normals: readAccessor(data, primitive.attributes.NORMAL), indices: readAccessor(data, primitive.indices),
    min: json.accessors[primitive.attributes.POSITION].min, max: json.accessors[primitive.attributes.POSITION].max,
  };
};
const key = (p, i) => `${p[i * 3]},${p[i * 3 + 1]},${p[i * 3 + 2]}`;

function topology({ position, normals, indices }) {
  const count = position.length / 3;
  const unique = new Map();
  const welded = new Uint32Array(count);
  let exactDuplicates = 0, compatibleNormals = 0, worstMergedNormalDegrees = 0;
  for (let i = 0; i < count; i++) {
    const coord = key(position, i);
    const existing = unique.get(coord);
    if (existing === undefined) unique.set(coord, i);
    else {
      exactDuplicates++;
      const n = new Vector3().fromArray(normals, i * 3).normalize();
      const other = new Vector3().fromArray(normals, existing * 3).normalize();
      const dot = n.dot(other);
      if (dot > .95) {
        compatibleNormals++;
        worstMergedNormalDegrees = Math.max(worstMergedNormalDegrees, Math.acos(Math.min(1, dot)) * 180 / Math.PI);
      }
    }
    welded[i] = existing ?? i;
  }
  const edges = (map) => {
    const incidences = new Map();
    let degenerate = 0;
    for (let i = 0; i < indices.length; i += 3) {
      const a = map(indices[i]), b = map(indices[i + 1]), c = map(indices[i + 2]);
      if (a === b || b === c || c === a) degenerate++;
      for (const [j, k] of [[a,b], [b,c], [c,a]]) {
        const edge = Math.min(j, k) * count + Math.max(j, k);
        incidences.set(edge, (incidences.get(edge) ?? 0) + 1);
      }
    }
    let boundary = 0, nonManifold = 0;
    for (const incidence of incidences.values()) {
      if (incidence === 1) boundary++;
      if (incidence > 2) nonManifold++;
    }
    return { boundary, nonManifold, degenerate };
  };
  return { exactDuplicates, compatibleNormals, worstMergedNormalDegrees, experimentalWeldMaxDisplacementMm: 0,
    indexed: edges(i => i), positionOnlyWeld: edges(i => welded[i]), coordinateKeys: unique };
}

function containment(surface) {
  const { position: p, indices } = surface;
  const step = 0.025;
  const cell = x => Math.floor(x / step);
  const grid = new Map();
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i+1] * 3, c = indices[i+2] * 3;
    for (let y = cell(Math.min(p[a+1], p[b+1], p[c+1])); y <= cell(Math.max(p[a+1], p[b+1], p[c+1])); y++) {
      for (let z = cell(Math.min(p[a+2], p[b+2], p[c+2])); z <= cell(Math.max(p[a+2], p[b+2], p[c+2])); z++) {
        const id = `${y},${z}`;
        let bucket = grid.get(id);
        if (!bucket) grid.set(id, bucket = []);
        bucket.push(i);
      }
    }
  }
  return ({x, y, z}) => {
    const intersections = [];
    // Pequeno viés determinístico evita raios exatamente sobre vértices compartilhados.
    y += 0.00000037;
    z += 0.00000061;
    for (const i of grid.get(`${cell(y)},${cell(z)}`) ?? []) {
      const a = indices[i]*3, b = indices[i+1]*3, c = indices[i+2]*3;
      const u = p[b+1]-p[a+1], v = p[c+1]-p[a+1], w = p[b+2]-p[a+2], t = p[c+2]-p[a+2];
      const det = u*t-v*w;
      if (Math.abs(det) < 1e-14) continue;
      const r = ((y-p[a+1])*t-(z-p[a+2])*v)/det;
      const s = ((z-p[a+2])*u-(y-p[a+1])*w)/det;
      if (r >= 0 && s >= 0 && r+s <= 1) intersections.push(p[a]+r*(p[b]-p[a])+s*(p[c]-p[a]));
    }
    intersections.sort((a,b)=>a-b);
    const hits = intersections.filter((hit,i) => i === 0 || hit-intersections[i-1] > 1e-6);
    if (hits.length === 0 || hits.length % 2 === 1) return "uncertain";
    for (let i=0;i<hits.length;i+=2) {
      if (x >= hits[i]-0.001 && x <= hits[i+1]+0.001) return "inside";
    }
    return "outside";
  };
}

const v2 = read("v2"), v3 = read("v3");
const measurements = [v2,v3].map(surface => {
  const { coordinateKeys, ...seams } = topology(surface);
  return { ...seams, coordinateKeys, version: surface.version, bytes: surface.bytes,
    dimensionsMm: surface.max.map((max,i) => mm(max-surface.min[i])),
    min: surface.min, max: surface.max, vertices: surface.position.length/3, triangles: surface.indices.length/3 };
});
let shared = 0;
for (const point of measurements[1].coordinateKeys.keys()) if (measurements[0].coordinateKeys.has(point)) shared++;
const inventory = JSON.parse(readFileSync("docs/anatomy/global-inventory.v1.json","utf8"));
const byId = new Map(inventory.assets.map(asset=>[asset.id,asset]));
const human = inventory.scenes.find(scene=>scene.id==="human");
const inside = containment(v3);
const loader = new GLTFLoader();
const screening = [];
const point = new Vector3();
for (const id of human.assets.filter(id => id!=="human-body-surface")) {
  const path = byId.get(id).path.replace(".meshopt.", ".");
  const bytes = readFileSync(path);
  const { scene } = await loader.parseAsync(Uint8Array.from(bytes).buffer, "");
  scene.updateMatrixWorld(true);
  const row = { id, path, meshes: 0, inside: 0, outside: 0, uncertain: 0 };
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    row.meshes++;
    const positions = mesh.geometry.getAttribute("position");
    const step = Math.max(1,Math.floor(positions.count / 160));
    for (let i=0;i<positions.count;i+=step) {
      point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
      row[inside(point)]++;
    }
  });
  screening.push(row);
}
console.log(JSON.stringify({
  surfaces: measurements.map(({ coordinateKeys, ...surface })=>({ ...surface, uniquePositions: coordinateKeys.size })),
  exactSharedV3Positions: shared, vertexContainmentToleranceMm: 1, screening,
}, null, 2));
