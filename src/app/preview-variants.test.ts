import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { Box3, Matrix4, Mesh, type MeshStandardMaterial, type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";
import { PREVIEW_MODIFICATION, previewSource } from "./delivery-variants";
import { createApplicationExperience } from "./experience-config";
import { PREVIEW_SOURCES } from "./preview-sources";

// Prévias de carregamento (Bloco 09.2): mostradas só enquanto o arquivo
// completo chega. Cada uma é comparada com o original que a gerou.
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const manifest = JSON.parse(readFileSync(`${ROOT}docs/assets/preview-variants.v1.json`, "utf8")) as {
  previews: { assetId: string; source: string; sourceSha256: string; output: string; sha256: string; bytes: number; deliveryBytes: number; triangles: { original: number; preview: number } }[];
};
const sha256 = (path: string) => createHash("sha256").update(readFileSync(ROOT + path)).digest("hex");
const { assets } = createApplicationExperience();
const archived = new Set(["rat-spinal-motoneuron", "nucleosome-1kx5-dna", "nucleosome-1kx5-histones"]);

async function load(path: string): Promise<Object3D> {
  const loader = new GLTFLoader();
  configureGltfLoader(loader);
  const { scene } = await loader.parseAsync(new Uint8Array(readFileSync(ROOT + path)).buffer, "");
  return scene;
}

const meshesOf = (root: Object3D) => {
  const meshes: Mesh[] = [];
  root.traverse((object) => { if (object instanceof Mesh) meshes.push(object); });
  return meshes;
};

describe("loading previews", () => {
  it("keeps the manifest, the list of sources, the files and the catalog in agreement", () => {
    expect(manifest.previews.length).toBeGreaterThan(0);
    expect(manifest.previews.map(({ source }) => source.replace(/^public/, "")).sort()).toEqual([...PREVIEW_SOURCES].sort());
    for (const { assetId, source, sourceSha256, output, sha256: expected, bytes, deliveryBytes } of manifest.previews) {
      expect(sha256(source), source).toBe(sourceSha256);
      expect(sha256(output), output).toBe(expected);
      expect(readFileSync(ROOT + output).length, output).toBe(bytes);
      expect(output).toBe("public" + previewSource(source.replace(/^public/, "")));
      expect(bytes, output).toBeLessThan(deliveryBytes);
      const descriptor = assets.getAsset(assetId);
      if (archived.has(assetId)) {
        expect(descriptor, assetId).toBeUndefined();
        continue;
      }
      if (descriptor === undefined) throw new Error(`Ativo de prévia sem descritor: ${assetId}`);
      expect(descriptor.preview, assetId).toBe(output.replace(/^public/, ""));
      expect(descriptor.credit.modifications, assetId).toContain(PREVIEW_MODIFICATION);
    }
    for (const { assetId, preview, credit } of assets.assets) {
      expect(credit.modifications.includes(PREVIEW_MODIFICATION), assetId).toBe(preview !== undefined);
    }
  });

  it("keeps every name, transform and material, and the place of every mesh, with fewer triangles", async () => {
    for (const { source, output, triangles } of manifest.previews) {
      const [before, after] = [await load(source), await load(output)];
      const names = (root: Object3D) => { const out: string[] = []; root.traverse(({ name, type }) => out.push(`${type}:${name}`)); return out; };
      expect(names(after), output).toEqual(names(before));
      before.updateMatrixWorld(true);
      after.updateMatrixWorld(true);
      const [originals, previews] = [meshesOf(before), meshesOf(after)];
      let count = 0;
      originals.forEach((original, i) => {
        const preview = previews[i]!;
        expect(new Matrix4().copy(preview.matrixWorld).equals(original.matrixWorld), original.name).toBe(true);
        const a = original.material as MeshStandardMaterial;
        const b = preview.material as MeshStandardMaterial;
        expect([b.name, b.color.getHex(), b.opacity, b.side, b.metalness, b.roughness], original.name).toEqual([a.name, a.color.getHex(), a.opacity, a.side, a.metalness, a.roughness]);
        // A prévia fica dentro da caixa do original, com folga do erro aceito (2 %).
        const box = new Box3().setFromObject(original);
        const size = box.getSize(original.position.clone()).length();
        expect(box.expandByScalar(size * 0.02).containsBox(new Box3().setFromObject(preview)), original.name).toBe(true);
        count += preview.geometry.index!.count / 3;
        original.geometry.dispose();
        preview.geometry.dispose();
      });
      expect(count, output).toBe(triangles.preview);
      expect(triangles.preview, output).toBeLessThan(triangles.original);
    }
  }, 180_000);
});
