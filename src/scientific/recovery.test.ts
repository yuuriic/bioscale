import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Box3, type Mesh, type Object3D, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";
import { HUMAN_STEPS, isScientificStep, RAT_STEP, SCIENTIFIC_ENTRIES, scientificPath } from "./recovery";
import { COMPARATIVE_SCENE, MOLECULAR_SCENE, SCIENTIFIC_ASSETS, scientificLayers, visibleParts } from "./scenes";

const bytesAt = (path: string) => readFileSync(new URL("../../" + path, import.meta.url));
const manifest = JSON.parse(bytesAt("docs/assets/scientific-meshopt-variants.v1.json").toString("utf8")) as {
  variants: { assetId: string; source: string; sourceSha256: string; output: string; sha256: string; bytes: number }[];
};

async function load(bytes: Buffer): Promise<Object3D> {
  const loader = new GLTFLoader();
  configureGltfLoader(loader);
  return (await loader.parseAsync(new Uint8Array(bytes).buffer, "")).scene;
}

function dispose(scene: Object3D) {
  scene.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) material.dispose();
  });
}

describe("Scientific recovery", () => {
  it("gates the human neuron and excludes comparative specimens from the human sequence", () => {
    expect(HUMAN_STEPS.map((id) => SCIENTIFIC_ENTRIES[id].specimen)).toEqual(["blocked", "6ke9", "6ke9"]);
    expect(SCIENTIFIC_ENTRIES[RAT_STEP].specimen).toBe("rat");
    expect(scientificPath(RAT_STEP)).toBe("/scientific/comparativo-rato");
    expect(isScientificStep("neuron")).toBe(false);
    expect(COMPARATIVE_SCENE.assets.map(({ assetId }) => assetId)).toEqual(["rat-spinal-motoneuron"]);
    expect(MOLECULAR_SCENE.assets.map(({ assetId }) => assetId)).toEqual([
      "nucleosome-6ke9-dna", "nucleosome-6ke9-histones",
    ]);
  });

  it("leaves histones physically on demand and keeps the same DNA and frame across both views", () => {
    expect(MOLECULAR_SCENE.layers[0]?.initiallyHidden).toBe(true);
    expect(scientificLayers(false, true).layers[0]?.visible).toBe(true);
    expect(scientificLayers(false, false).layers[0]?.visible).toBe(false);
    expect(MOLECULAR_SCENE.assets[0]?.layerId).toBeUndefined();
    expect(visibleParts(false, false).map(({ id }) => id)).toEqual(["fita-i", "fita-j", "bases"]);
    expect(visibleParts(false, true)).toHaveLength(7);
  });

  it("keeps the comparative tracing in millimeters with its own selectable structures", async () => {
    const [asset] = COMPARATIVE_SCENE.assets;
    if (!asset) throw new Error("Missing comparative asset");
    const source = SCIENTIFIC_ASSETS.getAsset(asset.assetId)?.source;
    expect(source).toContain("rat-spinal-motoneuron-nmo32021");
    const model = await load(bytesAt("public" + source));
    try {
      expect(COMPARATIVE_SCENE.representation).toMatchObject({ kind: "reconstruction", sceneUnit: { value: 1, unit: "mm" } });
      expect(MOLECULAR_SCENE.representation).toMatchObject({ kind: "molecular-structure", sceneUnit: { value: 1, unit: "nm" } });
      const size = new Box3().setFromObject(model).getSize(new Vector3());
      expect(size.x).toBeCloseTo(1.884, 3);
      expect(size.y).toBeCloseTo(1.452, 3);
      expect(size.z).toBeCloseTo(0.989, 3);
      for (const { name, nodeId } of asset.objects ?? []) {
        expect(model.getObjectByName(name), name).toBeDefined();
        expect(visibleParts(true, false).some((part) => part.id === nodeId)).toBe(true);
      }
    } finally {
      dispose(model);
    }
  });

  it("preserves variant hashes, dimensions and pickable object names across compression", async () => {
    expect(manifest.variants.map(({ assetId }) => assetId).sort()).toEqual(
      MOLECULAR_SCENE.assets.map(({ assetId }) => assetId).sort(),
    );
    for (const { assetId, source, sourceSha256, output, sha256, bytes } of manifest.variants) {
      const original = bytesAt(source);
      const served = bytesAt(output);
      expect(createHash("sha256").update(original).digest("hex")).toBe(sourceSha256);
      expect(createHash("sha256").update(served).digest("hex")).toBe(sha256);
      expect(served.length).toBe(bytes);
      expect(SCIENTIFIC_ASSETS.getAsset(assetId)?.source).toBe(output.replace(/^public/, ""));
      const [before, after] = await Promise.all([load(original), load(served)]);
      const bounds = new Box3().setFromObject(after);
      expect(bounds.equals(new Box3().setFromObject(before))).toBe(true);
      const size = bounds.max.x - bounds.min.x;
      expect(size).toBeGreaterThan(assetId.endsWith("dna") ? 10 : 6);
      expect(size).toBeLessThan(11);
      const objects = MOLECULAR_SCENE.assets.find((asset) => asset.assetId === assetId)?.objects ?? [];
      for (const { name } of objects) expect(after.getObjectByName(name), name).toBeDefined();
      dispose(before);
      dispose(after);
    }
  });
});
