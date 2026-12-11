// node scripts/assets/audit-materials.mjs > inventory.json
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { readGlb } from "./glb-reader.mjs";

const inventory = JSON.parse(readFileSync("docs/anatomy/global-inventory.v1.json", "utf8"));
const identities = new Map([
  ...inventory.assets.flatMap(({ id, path }) => [
    [path, { kind: path.includes(".meshopt.") ? "active-variant" : "active-original", assetId: id }],
    ...(path.includes(".meshopt.") ? [[path.replace(".meshopt.", "."), { kind: "delivery-source", assetId: id }]] : []),
  ]),
  ...inventory.archived.map(({ path }) => [path, { kind: "historical" }]),
]);
const paths = readdirSync("public/assets/models", { recursive: true, encoding: "utf8" })
  .filter(path => path.endsWith(".glb")).map(path => "public/assets/models/" + path.replaceAll("\\", "/")).sort();
const assets = paths.flatMap(path => {
  const classification = identities.get(path);
  if (!classification) return []; // O inventário público exclui estudos e arquivos locais.
  const { json, bytes } = readGlb(path);
  const primitives = (json.meshes ?? []).flatMap(mesh => mesh.primitives);
  const attributes = primitives.flatMap(primitive => Object.keys(primitive.attributes));
  return [{
    path, ...classification, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex"),
    primitives: primitives.length, normals: primitives.filter(p => p.attributes.NORMAL !== undefined).length,
    vertices: primitives.reduce((total, p) => total + json.accessors[p.attributes.POSITION].count, 0),
    triangles: primitives.filter(p => (p.mode ?? 4) === 4).reduce((total, p) =>
      total + (p.indices === undefined ? json.accessors[p.attributes.POSITION].count : json.accessors[p.indices].count) / 3, 0),
    uv: attributes.some(key => key.startsWith("TEXCOORD_")),
    vertexColors: attributes.some(key => key.startsWith("COLOR_")),
    textures: (json.textures ?? []).length,
    decodedBufferBytes: (json.bufferViews ?? []).reduce((total, view) => total + view.byteLength, 0),
    extensions: json.extensionsUsed ?? [],
    materials: (json.materials ?? []).map((m, slot) => ({
      slot, name: m.name ?? null, type: m.extensions?.KHR_materials_unlit ? "unlit" : "metallic-roughness",
      baseColor: m.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1],
      metalness: m.pbrMetallicRoughness?.metallicFactor ?? 1,
      roughness: m.pbrMetallicRoughness?.roughnessFactor ?? 1,
      emissive: m.emissiveFactor ?? [0, 0, 0], alphaMode: m.alphaMode ?? "OPAQUE", doubleSided: m.doubleSided ?? false,
      extensions: Object.keys(m.extensions ?? {}),
      uses: primitives.filter(p => p.material === slot).length,
    })),
  }];
});
if (assets.length !== inventory.tracked) throw Error("GLBs publicados divergentes do inventário.");
console.log(JSON.stringify(assets, null, 2));
