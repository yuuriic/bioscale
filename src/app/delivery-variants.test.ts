import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Matrix4, Mesh, type BufferAttribute, type InterleavedBufferAttribute, type MeshStandardMaterial, type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";
import { MESHOPT_MODIFICATION, PREVIEW_MODIFICATION, meshoptSource, originalSource, withDeliveryVariant } from "./delivery-variants";
import { createApplicationExperience } from "./experience-config";
import { MESHOPT_SOURCES } from "./meshopt-sources";

// Variantes de entrega (ADR 0018): cada uma é comparada com o original que a
// gerou, pelo mesmo GLTFLoader e decodificador do navegador.
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const manifest = JSON.parse(readFileSync(`${ROOT}docs/assets/meshopt-variants.v1.json`, "utf8")) as {
  variants: { assetId: string; source: string; sourceSha256: string; output: string; bytes: number; sha256: string }[];
};
const scientific = JSON.parse(readFileSync(ROOT + "docs/assets/scientific-meshopt-variants.v1.json", "utf8")) as typeof manifest;
const archived = new Set(["rat-spinal-motoneuron", "nucleosome-1kx5-dna", "nucleosome-1kx5-histones"]);
const variants = [...manifest.variants, ...scientific.variants];
const sha256 = (path: string) => createHash("sha256").update(readFileSync(ROOT + path)).digest("hex");
const { assets } = createApplicationExperience();

async function load(path: string): Promise<Object3D> {
  const bytes = readFileSync(ROOT + path);
  const loader = new GLTFLoader();
  configureGltfLoader(loader);
  const { scene } = await loader.parseAsync(new Uint8Array(bytes).buffer, "");
  return scene;
}

type Attribute = BufferAttribute | InterleavedBufferAttribute;

const meshesOf = (root: Object3D) => {
  const meshes: Mesh[] = [];
  root.traverse((object) => { if (object instanceof Mesh) meshes.push(object); });
  return meshes;
};

const scratch = new DataView(new ArrayBuffer(4));
const bitsOf = (value: number) => {
  scratch.setFloat32(0, value);
  return scratch.getUint32(0);
};

/**
 * Resumo dos triângulos independente da ordem dos vértices, da ordem dos
 * triângulos e do vértice inicial, mas sensível ao sentido e a qualquer bit
 * das posições e cores. A normal entra só pelo valor arredondado.
 */
function surfaceDigest(mesh: Mesh) {
  const position = mesh.geometry.getAttribute("position") as Attribute;
  const color = mesh.geometry.getAttribute("color") as Attribute | undefined;
  const index = mesh.geometry.index!;
  const hashes = new Float64Array(position.count);
  for (let i = 0; i < position.count; i += 1) {
    let hash = 0x811c9dc5;
    const mix = (value: number) => { hash = Math.imul(hash ^ value, 0x01000193) ^ (hash >>> 15); };
    mix(bitsOf(position.getX(i)));
    mix(bitsOf(position.getY(i)));
    mix(bitsOf(position.getZ(i)));
    if (color) for (let k = 0; k < color.itemSize; k += 1) mix(bitsOf(color.getComponent(i, k)));
    hashes[i] = hash >>> 0;
  }
  const edge = (a: number, b: number) => Math.imul(a ^ Math.imul(b, 0x9e3779b1), 0x85ebca6b) >>> 0;
  let sum = 0;
  let squares = 0;
  for (let i = 0; i < index.count; i += 3) {
    const a = hashes[index.getX(i)]!;
    const b = hashes[index.getX(i + 1)]!;
    const c = hashes[index.getX(i + 2)]!;
    const hash = (edge(a, b) + edge(b, c) + edge(c, a)) >>> 0;
    sum = (sum + hash) >>> 0;
    squares = (squares + Math.imul(hash, hash | 1)) >>> 0;
  }
  return { vertices: position.count, triangles: index.count / 3, sum, squares };
}

describe("Meshopt delivery variants", () => {
  it("can deliver the same complete model without its experimental preview", () => {
    const entry = assets.assets.find(({ preview }) => preview !== undefined)!;
    const { preview, ...descriptor } = entry;
    expect(preview).toBeDefined();
    const full = withDeliveryVariant({
      ...descriptor,
      source: originalSource(entry.source),
      credit: { ...entry.credit, modifications: [] },
    }, false);
    expect(full.source).toBe(entry.source);
    expect(full.preview).toBeUndefined();
    expect(full.credit.modifications).not.toContain(PREVIEW_MODIFICATION);
  });
  it("keeps the manifest, the list of sources and the served files in agreement", () => {
    expect(manifest.variants.length).toBeGreaterThan(0);
    expect(variants.filter(({ assetId }) => !archived.has(assetId)).map(({ source }) => source.replace(/^public/, "")).sort()).toEqual([...MESHOPT_SOURCES].sort());
    for (const { assetId, source, sourceSha256, output, bytes, sha256: expected } of variants) {
      expect(sha256(source), source).toBe(sourceSha256);
      expect(sha256(output), output).toBe(expected);
      expect(readFileSync(ROOT + output).length, output).toBe(bytes);
      expect(output).toBe("public" + meshoptSource(source.replace(/^public/, "")));
      expect(assets.getAsset(assetId)?.source, assetId).toBe(archived.has(assetId) ? undefined : output.replace(/^public/, ""));
    }
  });

  it("delivers one address per asset and credits the compression, without touching the identity", () => {
    const served = assets.assets.map(({ source }) => source);
    expect(new Set(served).size).toBe(112);
    for (const source of MESHOPT_SOURCES) {
      expect(served).not.toContain(source);
      expect(existsSync(`${ROOT}public${source}`)).toBe(true);
    }
    for (const { source, credit } of assets.assets) {
      expect(credit.modifications.includes(MESHOPT_MODIFICATION), source).toBe(source.includes(".meshopt."));
    }
    const light = assets.assets.find(({ source }) => !source.includes(".meshopt."))!;
    expect(withDeliveryVariant(light)).toBe(light);
  });

  it("preserves every position, triangle, winding, name, transform and material of the originals", async () => {
    for (const { source, output } of variants) {
      const before = await load(source);
      const after = await load(output);
      const names = (root: Object3D) => { const out: string[] = []; root.traverse(({ name, type }) => out.push(`${type}:${name}`)); return out; };
      expect(names(after), output).toEqual(names(before));
      const originals = meshesOf(before);
      const variants = meshesOf(after);
      expect(variants, output).toHaveLength(originals.length);
      before.updateMatrixWorld(true);
      after.updateMatrixWorld(true);
      originals.forEach((original, i) => {
        const variant = variants[i]!;
        expect(surfaceDigest(variant), `${output} ${original.name}`).toEqual(surfaceDigest(original));
        expect(new Matrix4().copy(variant.matrixWorld).equals(original.matrixWorld), original.name).toBe(true);
        const a = original.material as MeshStandardMaterial;
        const b = variant.material as MeshStandardMaterial;
        expect([b.name, b.color.getHex(), b.opacity, b.transparent, b.side, b.metalness, b.roughness, b.vertexColors], original.name)
          .toEqual([a.name, a.color.getHex(), a.opacity, a.transparent, a.side, a.metalness, a.roughness, a.vertexColors]);
        original.geometry.dispose();
        variant.geometry.dispose();
      });
    }
  }, 120_000);

  it("keeps every normal within 0.1 degrees of the original at the same position", async () => {
    // Os vértices são reordenados: cada normal é comparada com a do vértice de mesma posição e normal mais próxima.
    const { source, output } = manifest.variants.find(({ output }) => output.includes("bp3d-thorax.")) ?? manifest.variants[0]!;
    const [before, after] = [meshesOf(await load(source)), meshesOf(await load(output))];
    let worst = 0;
    before.forEach((original, m) => {
      const variant = after[m]!;
      const key = (p: Attribute, i: number) => `${p.getX(i)},${p.getY(i)},${p.getZ(i)}`;
      const byPosition = new Map<string, number[]>();
      const p = original.geometry.getAttribute("position") as Attribute;
      const n = original.geometry.getAttribute("normal") as Attribute;
      for (let i = 0; i < p.count; i += 1) byPosition.set(key(p, i), [...(byPosition.get(key(p, i)) ?? []), i]);
      const q = variant.geometry.getAttribute("position") as Attribute;
      const r = variant.geometry.getAttribute("normal") as Attribute;
      for (let i = 0; i < q.count; i += 1) {
        const length = Math.hypot(r.getX(i), r.getY(i), r.getZ(i));
        const best = Math.max(...byPosition.get(key(q, i))!.map((j) =>
          (n.getX(j) * r.getX(i) + n.getY(j) * r.getY(i) + n.getZ(j) * r.getZ(i)) / length / Math.hypot(n.getX(j), n.getY(j), n.getZ(j))));
        worst = Math.max(worst, Math.acos(Math.min(1, best)) * 180 / Math.PI);
      }
    });
    // acos perde precisão perto de 1: o gerador confere o limite com atan2 para todas as normais.
    expect(worst).toBeLessThan(0.1);
  }, 60_000);
});
