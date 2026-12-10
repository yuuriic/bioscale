import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AssetLoader, awaitDownload, configureGltfLoader } from "./gltf-loading";

const PUBLIC = fileURLToPath(new URL("../../../public/assets/models/", import.meta.url));
const file = (path: string) => new Uint8Array(readFileSync(PUBLIC + path)).buffer;
const PLAIN = "molecular/dna/dna-355d-strand-a.v1.glb";
const COMPRESSED = "anatomy/skeleton/bp3d-thorax.meshopt.v1.glb";

describe("configureGltfLoader", () => {
  it("releases the parser, which would keep a copy of the whole file for the session", async () => {
    const before = await new GLTFLoader().parseAsync(file(PLAIN), "");
    expect(before.parser).toBeDefined();
    const loader = new GLTFLoader();
    configureGltfLoader(loader);
    const after = await loader.parseAsync(file(PLAIN), "");
    expect("parser" in after).toBe(false);
    expect(after.scene.children.length).toBe(before.scene.children.length);
  });

  it("is idempotent: R3F configures the same loader for every file", () => {
    const loader = new GLTFLoader() as GLTFLoader & { pluginCallbacks: unknown[] };
    const builtIn = loader.pluginCallbacks.length;
    configureGltfLoader(loader);
    configureGltfLoader(loader);
    expect(loader.pluginCallbacks).toHaveLength(builtIn + 1);
  });

  it("decodes Meshopt files, which fail instead of loading something else when they cannot be decoded", async () => {
    await expect(new GLTFLoader().parseAsync(file(COMPRESSED), "")).rejects.toThrow("setMeshoptDecoder");
    const loader = new GLTFLoader();
    configureGltfLoader(loader);
    const { scene } = await loader.parseAsync(file(COMPRESSED), "");
    expect(scene.children.length).toBeGreaterThan(0);
    const damaged = new Uint8Array(file(COMPRESSED));
    damaged.fill(0xff, damaged.length - 4096);
    await expect(loader.parseAsync(damaged.buffer, "")).rejects.toThrow();
  });
});

describe("AssetLoader", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Rede sob controle: cada pedido fica pendente até ser respondido ou cancelado. */
  function network() {
    const requests = new Map<string, { signal: AbortSignal; respond: (response: Response) => void }>();
    vi.stubGlobal("fetch", (url: string, { signal }: { signal: AbortSignal }) =>
      new Promise<Response>((resolve, reject) => {
        requests.set(url, { signal, respond: resolve });
        signal.addEventListener("abort", () => reject(signal.reason as Error));
      }),
    );
    return requests;
  }
  const load = (url: string) =>
    new Promise((resolve, reject) => new AssetLoader().load(url, resolve, undefined, reject));
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  it("loads and decodes a file", async () => {
    const requests = network();
    const loaded = load("/a.glb");
    requests.get("/a.glb")!.respond(new Response(file(COMPRESSED)));
    await expect(loaded).resolves.toMatchObject({ scene: expect.anything() });
  });

  it("reports HTTP errors, network errors and invalid files", async () => {
    const requests = network();
    const missing = load("/missing.glb");
    requests.get("/missing.glb")!.respond(new Response(null, { status: 404 }));
    await expect(missing).rejects.toThrow("404");
    const invalid = load("/invalid.glb");
    requests.get("/invalid.glb")!.respond(new Response("not a model"));
    await expect(invalid).rejects.toThrow();
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
    await expect(load("/offline.glb")).rejects.toThrow("Failed to fetch");
  });

  it("cancels the download of a file that nothing is waiting for any more, and only that one", async () => {
    const requests = network();
    const cancelled = load("/left.glb");
    const kept = load("/kept.glb");
    const forget = vi.fn();
    const leave = awaitDownload("/left.glb", forget);
    awaitDownload("/kept.glb", forget);
    leave();
    await expect(cancelled).rejects.toThrow();
    expect(forget).toHaveBeenCalledTimes(1);
    expect(requests.get("/left.glb")!.signal.aborted).toBe(true);
    expect(requests.get("/kept.glb")!.signal.aborted).toBe(false);
    requests.get("/kept.glb")!.respond(new Response(file(PLAIN)));
    await expect(kept).resolves.toBeDefined();
  });

  it("keeps a download that the next scene also needs, and one that another asset still awaits", async () => {
    const requests = network();
    const loaded = load("/shared.glb");
    const forget = vi.fn();
    const first = awaitDownload("/shared.glb", forget);
    const second = awaitDownload("/shared.glb", forget);
    first();
    await settle();
    // Troca de cena: uma desiste e a outra passa a esperar no mesmo commit.
    second();
    awaitDownload("/shared.glb", forget);
    await settle();
    expect(forget).not.toHaveBeenCalled();
    requests.get("/shared.glb")!.respond(new Response(file(PLAIN)));
    await expect(loaded).resolves.toBeDefined();
  });

  it("keeps a file that has already arrived", async () => {
    const requests = network();
    const loaded = load("/done.glb");
    const forget = vi.fn();
    const leave = awaitDownload("/done.glb", forget);
    requests.get("/done.glb")!.respond(new Response(file(COMPRESSED)));
    await loaded;
    leave();
    await settle();
    expect(forget).not.toHaveBeenCalled();
  });

  it("downloads again a file whose download was cancelled", async () => {
    const requests = network();
    const cancelled = load("/again.glb");
    awaitDownload("/again.glb", () => undefined)();
    await expect(cancelled).rejects.toThrow();
    const again = load("/again.glb");
    requests.get("/again.glb")!.respond(new Response(file(PLAIN)));
    await expect(again).resolves.toBeDefined();
  });
});
