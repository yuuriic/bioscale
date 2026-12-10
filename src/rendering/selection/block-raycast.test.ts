import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Mesh, MeshBasicMaterial, Raycaster, SphereGeometry, Vector3, type Intersection, type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it, vi } from "vitest";
import { createAssetInstance } from "@/rendering/assets/asset-instance";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";
import { raycastByBlocks } from "./block-raycast";

const MODELS = fileURLToPath(new URL("../../../public/assets/models/", import.meta.url));

/** Raios de fora para dentro da malha, sempre os mesmos. */
function raysThrough(mesh: Mesh, count: number): Raycaster[] {
  mesh.geometry.computeBoundingBox();
  const bounds = mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld);
  const center = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  const distance = size.length() * 3;
  return Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963;
    const from = new Vector3(Math.cos(angle), ((i % 7) - 3) / 4, Math.sin(angle)).multiplyScalar(distance).add(center);
    const to = new Vector3((i % 5) - 2, (i % 11) - 5, (i % 3) - 1).divide(new Vector3(5, 11, 3)).multiply(size).add(center);
    return new Raycaster(from, to.sub(from).normalize());
  });
}

const summary = (hits: Intersection[]) => hits.map(({ distance, faceIndex, point }) => ({ distance, faceIndex, point }));

function expectSameHits(mesh: Mesh, rays: readonly Raycaster[]): number {
  let hits = 0;
  for (const raycaster of rays) {
    const expected: Intersection[] = [];
    const actual: Intersection[] = [];
    Mesh.prototype.raycast.call(mesh, raycaster, expected);
    raycastByBlocks.call(mesh, raycaster, actual);
    expect(summary(actual)).toEqual(summary(expected));
    hits += expected.length;
  }
  return hits;
}

describe("raycastByBlocks", () => {
  it("finds the same intersections as three.js, in the same order, whatever the transform", () => {
    const mesh = new Mesh(new SphereGeometry(1, 64, 48), new MeshBasicMaterial());
    mesh.position.set(0.3, -0.2, 0.1);
    mesh.rotation.set(0.4, 1.1, -0.3);
    mesh.scale.set(1.2, 0.7, 1);
    mesh.updateMatrixWorld();
    expect(expectSameHits(mesh, raysThrough(mesh, 200))).toBeGreaterThan(50);
  });

  it("finds the same intersections on thin and large distributed structures", async () => {
    const loader = new GLTFLoader();
    configureGltfLoader(loader);
    const files = [
      "anatomy/internal-organs/bp3d-coronary-arteries.meshopt.v1.glb",
      "anatomy/muscles/",
      "anatomy/nervous-system/",
    ].flatMap((path) =>
      path.endsWith("/")
        ? readdirSync(MODELS + path).filter((file) => file.includes(".meshopt.")).slice(0, 2).map((file) => path + file)
        : [path],
    );
    expect(files).toHaveLength(5);
    for (const file of files) {
      const bytes = readFileSync(MODELS + file);
      const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
      scene.updateMatrixWorld(true);
      const meshes: Mesh[] = [];
      scene.traverse((object: Object3D) => {
        if (object instanceof Mesh) meshes.push(object);
      });
      let hits = 0;
      for (const mesh of meshes.slice(0, 6)) hits += expectSameHits(mesh, raysThrough(mesh, 24));
      expect(hits, file).toBeGreaterThan(0);
    }
  }, 30_000);

  it("leaves the draw range of the shared geometry as it was", () => {
    const geometry = new SphereGeometry(1, 64, 48);
    const mesh = new Mesh(geometry, new MeshBasicMaterial());
    const raycaster = new Raycaster(new Vector3(0.1, 0.1, 5), new Vector3(0, 0, -1));
    raycastByBlocks.call(mesh, raycaster, []);
    expect(geometry.drawRange).toEqual({ start: 0, count: Infinity });

    const failure = vi.spyOn(Mesh.prototype, "raycast").mockImplementation(() => {
      throw new Error("raycast");
    });
    try {
      expect(() => raycastByBlocks.call(mesh, raycaster, [])).toThrow("raycast");
    } finally {
      failure.mockRestore();
    }
    expect(geometry.drawRange).toEqual({ start: 0, count: Infinity });
  });

  it("keeps the standard raycast for small, unindexed or partially drawn geometry", () => {
    const small = new Mesh(new SphereGeometry(1, 4, 3), new MeshBasicMaterial());
    const unindexed = new Mesh(new SphereGeometry(1, 64, 48).toNonIndexed(), new MeshBasicMaterial());
    const partial = new Mesh(new SphereGeometry(1, 64, 48), new MeshBasicMaterial());
    partial.geometry.setDrawRange(0, 3000);
    for (const mesh of [small, unindexed, partial]) {
      expectSameHits(mesh, raysThrough(mesh, 40));
    }
    expect(partial.geometry.drawRange).toEqual({ start: 0, count: 3000 });
  });

  it("is used by every mesh of an asset instance, without touching the cached asset", () => {
    const source = new Mesh(new SphereGeometry(1, 64, 48), new MeshBasicMaterial());
    const { root } = createAssetInstance(source.clone().add(source));
    const meshes: Mesh[] = [];
    root.traverse((object) => {
      if (object instanceof Mesh && object !== root) meshes.push(object);
    });
    expect(meshes.length).toBeGreaterThan(0);
    expect(meshes.every((mesh) => mesh.raycast === raycastByBlocks)).toBe(true);
    expect(Object.hasOwn(source, "raycast")).toBe(false);
  });
});
