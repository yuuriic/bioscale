import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  AssetCatalogValidationError,
  createAssetCatalog,
  type AssetDescriptor,
} from "./asset-catalog";

// Descrições neutras: não apontam para arquivos reais nem representam
// estruturas biológicas.
function descriptor(assetId: string): AssetDescriptor {
  return { assetId, source: `/fixtures/${assetId}.glb`, format: "glb" };
}

function failure(input: readonly AssetDescriptor[]): AssetCatalogValidationError {
  try {
    createAssetCatalog(input);
  } catch (error) {
    if (error instanceof AssetCatalogValidationError) return error;
    throw error;
  }
  throw new Error("expected createAssetCatalog to fail");
}

describe("createAssetCatalog", () => {
  it("accepts an empty catalog", () => {
    const catalog = createAssetCatalog([]);
    expect(catalog.assets).toEqual([]);
    expect(catalog.getAsset("anything")).toBeUndefined();
  });

  it("resolves a registered asset to its description", () => {
    const catalog = createAssetCatalog([descriptor("probe-a"), descriptor("probe-b")]);

    expect(catalog.getAsset("probe-a")).toEqual({
      assetId: "probe-a",
      source: "/fixtures/probe-a.glb",
      format: "glb",
    });
    expect(catalog.assets.map((asset) => asset.assetId)).toEqual(["probe-a", "probe-b"]);
  });

  it("returns undefined for an unknown id", () => {
    expect(createAssetCatalog([descriptor("probe-a")]).getAsset("missing")).toBeUndefined();
  });

  it("returns the same stored reference on repeated lookups", () => {
    const catalog = createAssetCatalog([descriptor("probe-a")]);
    const first = catalog.getAsset("probe-a");

    expect(catalog.getAsset("probe-a")).toBe(first);
    expect(catalog.assets[0]).toBe(first);
  });

  it("rejects a repeated asset id, once per id", () => {
    const error = failure([descriptor("x"), descriptor("x"), descriptor("x")]);
    expect(error.issues).toEqual([{ code: "duplicate_asset_id", assetId: "x" }]);
  });

  it("rejects an unknown format", () => {
    const invalid = { ...descriptor("x"), format: "fbx" } as unknown as AssetDescriptor;
    expect(failure([invalid]).issues).toEqual([
      { code: "unknown_asset_format", assetId: "x", format: "fbx" },
    ]);
  });
});

describe("AssetCatalog immutability", () => {
  it("freezes the collection, the catalog and each description", () => {
    const catalog = createAssetCatalog([descriptor("probe-a")]);
    const stored = catalog.getAsset("probe-a")!;

    expect(Object.isFrozen(catalog)).toBe(true);
    expect(Object.isFrozen(catalog.assets)).toBe(true);
    expect(Object.isFrozen(stored)).toBe(true);
    expect(() => (catalog.assets as AssetDescriptor[]).push(descriptor("late"))).toThrow(TypeError);
    expect(() => {
      (stored as { source: string }).source = "/other.glb";
    }).toThrow(TypeError);
  });

  it("is not affected by later changes to the caller's configuration", () => {
    const input = [descriptor("probe-a")];
    const catalog = createAssetCatalog(input);

    input[0] = { ...descriptor("probe-a"), source: "/changed.glb" };
    input.push(descriptor("late"));

    expect(catalog.getAsset("probe-a")?.source).toBe("/fixtures/probe-a.glb");
    expect(catalog.getAsset("late")).toBeUndefined();
    expect(catalog.assets).toHaveLength(1);
  });

  it("exposes no mutation or loading operations", () => {
    expect(Object.keys(createAssetCatalog([])).sort()).toEqual(["assets", "getAsset"]);
  });
});

describe("assets layer boundaries", () => {
  const directory = fileURLToPath(new URL("..", import.meta.url));
  const sources = readdirSync(directory, { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".test.ts"));

  it("depends only on shared types, never on domain, experience, rendering or app", () => {
    expect(sources).toEqual(["registry/asset-catalog.ts"]);
    for (const file of sources) {
      const source = readFileSync(`${directory}${file}`, "utf8");
      const imports = [...source.matchAll(/from\s*["']([^"']+)["']/g)].map((m) => m[1]);
      expect(imports, file).toEqual(["@/types/asset-reference"]);
    }
  });
});
