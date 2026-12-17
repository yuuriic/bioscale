import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Mesh } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createAssetCatalog } from "@/assets/registry/asset-catalog";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";
import { cellularModels } from "./cellular";
import { ALL_STEPS, COMPARISONS, REVIEW_STEPS, SCIENTIFIC_ENTRIES, isScientificStep } from "./recovery";

const { diagrams, assets, transitions } = cellularModels();
const bytes = (path: string) => readFileSync(new URL("../../" + path, import.meta.url));
const digest = (path: string) => createHash("sha256").update(bytes(path)).digest("hex");

const manifest = JSON.parse(bytes("docs/assets/cellular-hela.v1.json").toString("utf8")) as {
  dimensions: number[];
  pitchNm: number[];
  layers: Record<string, {
    blocks: Record<string, string | null>;
    planeCounts: number[];
    occupied: number;
    atlasSha256: string;
    surface?: { output: string; sha256: string; vertices: number };
  }>;
};

describe("Cellular recovery", () => {
  it("separates species, division, experimental lineage and schematic steps", () => {
    expect(REVIEW_STEPS.map(step => SCIENTIFIC_ENTRIES[step].specimen)).toEqual([
      "blocked", "diagram", "diagram", "diagram", "6ke9", "6ke9",
    ]);
    expect(COMPARISONS).toEqual(["comparativo-rato", "hela", "cromossomo"]);
    expect(ALL_STEPS.every(isScientificStep)).toBe(true);
    expect(new Set(ALL_STEPS).size).toBe(Object.keys(SCIENTIFIC_ENTRIES).length);
    expect(transitions.map(t => [t.from, t.to])).toEqual([["neuronal-cell-body", "nucleus"], ["nucleus", "chromatin"]]);
    expect(isScientificStep("constructor")).toBe(false);
    expect(SCIENTIFIC_ENTRIES.cromatina.sources.map(s => s.url)).toContain("https://doi.org/10.1101/cshperspect.a003889");
  });

  it("serializes just the selected diagrams, references and layers", () => {
    const catalog = createAssetCatalog(JSON.parse(JSON.stringify(assets)));
    expect(catalog.assets).toHaveLength(15);
    expect(new Set(assets.map(a => a.source)).size).toBe(15);
    for (const [id, { scene, parts, camera }] of Object.entries(diagrams)) {
      expect(scene.representation?.kind).toBe(id === "hela" ? "reconstruction" : "schematic");
      expect(camera.fieldOfView).toBeGreaterThan(0);
      for (const asset of scene.assets) {
        expect(catalog.getAsset(asset.assetId)?.source).not.toMatch(/rat-|1kx5|355d|6ke9|human-body/i);
        for (const obj of asset.objects ?? []) {
          expect(parts.some(p => p.id === obj.nodeId && p.layer === asset.layerId && p.description.length > 0)).toBe(true);
        }
      }
    }
    expect(diagrams.hela.scene.layers.filter(l => l.initiallyHidden).map(l => l.id)).toEqual(["nucleus"]);
  });

  it("checks all 700 indexed sections, the sparse source index and voxel counts", () => {
    expect(manifest.dimensions).toEqual([192, 100, 128]);
    expect(manifest.pitchNm).toEqual([64, 64, 83.84]);
    const counts = [];
    for (const [name, mask] of Object.entries(manifest.layers)) {
      expect(Object.keys(mask.blocks)).toHaveLength(13);
      expect(mask.planeCounts).toHaveLength(100);
      expect(mask.planeCounts.reduce((sum, n) => sum+n, 0)).toBe(mask.occupied);
      expect(digest("preview/scientific/slices/" + name + ".png")).toBe(mask.atlasSha256);
      counts.push(mask.occupied);
    }
    expect(counts).toEqual([756578, 46782, 59516, 9652, 78876, 143048, 15846]);
  });

  it("decodes all four surfaces in the common calibrated frame with no degenerate faces", async () => {
    let triangles = 0;
    for (const [name, mask] of Object.entries(manifest.layers)) {
      if (!mask.surface) continue;
      const { output, sha256, vertices } = mask.surface;
      expect(digest(output)).toBe(sha256);
      expect(assets.find(a => a.assetId === "hela-" + name)?.source).toBe(output.slice(6));
      const loader = new GLTFLoader();
      configureGltfLoader(loader);
      const model = await loader.parseAsync(new Uint8Array(bytes(output)).buffer, "");
      const mesh = model.scene.getObjectByName("hela_" + name) as Mesh;
      const geometry = mesh.geometry;
      const pos = geometry.getAttribute("position");
      expect(pos.count).toBe(vertices);
      for (let i=0; i<pos.count; i++) {
        const grid = [pos.getX(i)/0.064+95.5, pos.getZ(i)/0.064+49.5, -pos.getY(i)/0.08384+63.5];
        const doubled = grid.map(x => Math.round(2*x));
        if (grid.some((x,k) => x < -0.0001 || x > manifest.dimensions[k]! - 0.9999 ||
            Math.abs(2*x-doubled[k]!) > 0.0001) || doubled.filter(n => n%2===1).length !== 1) {
          throw new Error("Off-grid edge in " + name);
        }
      }
      const idx = geometry.index!.array;
      triangles += idx.length / 3;
      for (let i=0; i<idx.length; i+=3) {
        const a = idx[i]!, b = idx[i+1]!, c = idx[i+2]!;
        if (Math.max(a,b,c) >= pos.count) throw new Error("Invalid index");
        const ux = pos.getX(b)-pos.getX(a), uy = pos.getY(b)-pos.getY(a), uz = pos.getZ(b)-pos.getZ(a);
        const vx = pos.getX(c)-pos.getX(a), vy = pos.getY(c)-pos.getY(a), vz = pos.getZ(c)-pos.getZ(a);
        if (!Math.hypot(uy*vz-uz*vy, uz*vx-ux*vz, ux*vy-uy*vx)) throw new Error("Degenerate triangle");
      }
      geometry.dispose();
      for (const material of [mesh.material].flat()) material.dispose();
    }
    expect(triangles).toBe(345564);
  });
});
