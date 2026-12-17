import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it, vi } from "vitest";
import type { AssetCredit, AssetDescriptor } from "@/assets/registry/asset-catalog";
import { AssetLoadStatus, assetLoadMessage } from "@/rendering/canvas/asset-load-status";
import { AssetBoundary } from "./asset-boundary";
import {
  INITIAL_ASSET_LOAD_STATE,
  reduceAssetLoadState,
  type AssetLoadEvent,
  type AssetLoadState,
} from "./asset-load-state";

// Ciclo de vida dos assets sem WebGL: a transição de estado é pura, o
// boundary é exercitado pelos seus métodos de ciclo de vida, o GLTFLoader real
// rejeita bytes inválidos e a mensagem é renderizada no servidor.
const CREDIT: AssetCredit = {
  origin: "third-party",
  title: "Fixture model v1",
  creators: ["Fixture Author"],
  publisher: "Fixture Publisher",
  source: { label: "fixture", url: "https://example.org/model" },
  license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  modifications: [],
  notices: [],
};
const SKIN: AssetDescriptor = { assetId: "skin", source: "/fixtures/skin.glb", format: "glb", credit: CREDIT };
const BONES: AssetDescriptor = { assetId: "bones", source: "/fixtures/bones.glb", format: "glb", credit: CREDIT };

const apply = (state: AssetLoadState, ...events: AssetLoadEvent[]) =>
  events.reduce(reduceAssetLoadState, state);

describe("reduceAssetLoadState", () => {
  it("tracks a mounted preview without treating the complete model as loaded", () => {
    const visible = apply(
      INITIAL_ASSET_LOAD_STATE,
      { type: "loading", assetId: "skin", active: true },
      { type: "previews", assetId: "skin", active: true },
    );
    expect([...visible.previews]).toEqual(["skin"]);
    expect([...visible.loading]).toEqual(["skin"]);
    const hidden = apply(visible, { type: "previews", assetId: "skin", active: false });
    expect(hidden.previews.size).toBe(0);
    expect(hidden.loading).toBe(visible.loading);
  });

  it("tracks loading per asset and ends it", () => {
    const loading = apply(INITIAL_ASSET_LOAD_STATE, { type: "loading", assetId: "skin", active: true });
    expect([...loading.loading]).toEqual(["skin"]);
    const done = apply(loading, { type: "loading", assetId: "skin", active: false });
    expect(done.loading.size).toBe(0);
  });

  it("tracks failures with the descriptor that failed, until the asset is unmounted", () => {
    const failed = apply(
      INITIAL_ASSET_LOAD_STATE,
      { type: "failed", descriptor: SKIN, active: true },
      { type: "failed", descriptor: BONES, active: true },
    );
    expect([...failed.failed.values()]).toEqual([SKIN, BONES]);
    const cleared = apply(failed, { type: "failed", descriptor: SKIN, active: false });
    expect([...cleared.failed.keys()]).toEqual(["bones"]);
  });

  it("keeps loading and failures independent, whatever the order of the events", () => {
    // O fim do carregamento e a falha chegam em fases diferentes do commit.
    const failedFirst = apply(
      INITIAL_ASSET_LOAD_STATE,
      { type: "loading", assetId: "skin", active: true },
      { type: "failed", descriptor: SKIN, active: true },
      { type: "loading", assetId: "skin", active: false },
    );
    const endedFirst = apply(
      INITIAL_ASSET_LOAD_STATE,
      { type: "loading", assetId: "skin", active: true },
      { type: "loading", assetId: "skin", active: false },
      { type: "failed", descriptor: SKIN, active: true },
    );
    for (const state of [failedFirst, endedFirst]) {
      expect(state.loading.size).toBe(0);
      expect(state.failed.get("skin")).toBe(SKIN);
    }
  });

  it("returns the same state for events that change nothing, and never mutates", () => {
    const state = INITIAL_ASSET_LOAD_STATE;
    expect(reduceAssetLoadState(state, { type: "loading", assetId: "skin", active: false })).toBe(state);
    expect(reduceAssetLoadState(state, { type: "failed", descriptor: SKIN, active: false })).toBe(state);

    const loading = apply(state, { type: "loading", assetId: "skin", active: true });
    expect(reduceAssetLoadState(loading, { type: "loading", assetId: "skin", active: true })).toBe(loading);
    expect(state.loading.size).toBe(0);
    expect(Object.isFrozen(loading)).toBe(true);
  });
});

describe("AssetBoundary", () => {
  function boundary(report: (event: AssetLoadEvent) => void) {
    return new AssetBoundary({ descriptor: SKIN, report, children: "model" });
  }

  it("renders its children until an error is caught", () => {
    const instance = boundary(() => {});
    expect(instance.render()).toBe("model");
  });

  it("turns a loading error into an absent asset and reports the failure", () => {
    const report = vi.fn();
    const instance = boundary(report);

    instance.state = AssetBoundary.getDerivedStateFromError();
    instance.componentDidCatch();

    expect(instance.render()).toBeNull();
    expect(report).toHaveBeenCalledWith({ type: "failed", descriptor: SKIN, active: true });
  });

  it("ends the failure when unmounted, and reports nothing when unmounting healthy", () => {
    const report = vi.fn();
    const healthy = boundary(report);
    healthy.componentWillUnmount();
    expect(report).not.toHaveBeenCalled();

    const failed = boundary(report);
    failed.state = AssetBoundary.getDerivedStateFromError();
    failed.componentWillUnmount();
    expect(report).toHaveBeenCalledWith({ type: "failed", descriptor: SKIN, active: false });
  });
});

describe("GLTFLoader failures reach the error path", () => {
  const parse = (bytes: Uint8Array) =>
    new Promise<unknown>((resolve, reject) => {
      new GLTFLoader().parse(bytes.buffer as ArrayBuffer, "", resolve, reject);
    });

  it("rejects bytes that are not glTF", async () => {
    await expect(parse(new TextEncoder().encode("<!doctype html><title>404</title>"))).rejects.toThrow();
  });

  it("rejects a truncated GLB", async () => {
    const header = new Uint8Array(12);
    header.set(new TextEncoder().encode("glTF"));
    new DataView(header.buffer).setUint32(4, 2, true);
    new DataView(header.buffer).setUint32(8, 1000, true);
    await expect(parse(header)).rejects.toThrow();
  });
});

describe("AssetLoadStatus", () => {
  const loading = apply(INITIAL_ASSET_LOAD_STATE, { type: "loading", assetId: "skin", active: true });
  const failed = apply(loading, { type: "failed", descriptor: BONES, active: true });

  it("describes nothing, loading or a failure, the failure taking precedence", () => {
    expect(assetLoadMessage(INITIAL_ASSET_LOAD_STATE)).toBe("");
    expect(assetLoadMessage(loading)).toBe("Carregando modelo 3D…");
    expect(assetLoadMessage(failed)).toBe("Não foi possível carregar o modelo 3D.");
  });

  it("always renders a status live region, and the retry button only after a failure", () => {
    const render = (state: AssetLoadState) =>
      renderToString(createElement(AssetLoadStatus, { state, onRetry: () => {} }));

    const idle = render(INITIAL_ASSET_LOAD_STATE);
    expect(idle).toMatch(/<p role="status"[^>]*><\/p>/);
    expect(idle).not.toMatch(/<button/);

    expect(render(loading)).toMatch(/<p role="status"[^>]*>Carregando modelo 3D…<\/p>/);
    expect(render(loading)).not.toMatch(/<button/);

    const failure = render(failed);
    expect(failure).toMatch(/<p role="status"[^>]*>Não foi possível carregar o modelo 3D\.<\/p>/);
    expect(failure).toMatch(/<button type="button"[^>]*>Tentar novamente<\/button>/);
  });
});
