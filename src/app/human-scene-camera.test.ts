import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Box3, Mesh, PerspectiveCamera, Vector3, type Material } from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { beforeAll, describe, expect, it } from "vitest";
import { applyCameraState } from "@/rendering/camera/apply-camera-state";
import { createApplicationExperience, INITIAL_NODE_ID } from "./experience-config";

// O asset real da cena `human`, carregado pelo GLTFLoader do Three.js em Node
// (sem WebGL), e a câmera lógica da cena aplicada pelo Camera Adapter. Liga a
// calibração da câmera às dimensões medidas do arquivo, sem fit automático.
const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));

/** Viewports de referência (ARCHITECTURE.md §27): desktop e celular. */
const VIEWPORTS = [
  { name: "desktop 1440×900", width: 1440, height: 900 },
  { name: "mobile 390×844", width: 390, height: 844 },
] as const;

let gltf: GLTF;
let bounds: Box3;

beforeAll(async () => {
  const { assets, scenes } = createApplicationExperience();
  const [entry] = scenes.getScene(INITIAL_NODE_ID)?.assets ?? [];
  const source = assets.getAsset(entry?.assetId ?? "")?.source ?? "";
  const bytes = readFileSync(`${PUBLIC}${source}`);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  gltf = await new Promise<GLTF>((resolve, reject) => {
    new GLTFLoader().parse(buffer, "", resolve, reject);
  });
  bounds = new Box3().setFromObject(gltf.scene);
});

describe("human body surface asset in Three.js", () => {
  it("loads as a single static mesh with an opaque, untextured material", () => {
    const meshes: Mesh[] = [];
    gltf.scene.traverse((object) => {
      if (object instanceof Mesh) {
        meshes.push(object);
      }
    });
    expect(meshes).toHaveLength(1);
    expect(gltf.animations).toEqual([]);
    const material = meshes[0]?.material as Material & { map?: unknown };
    expect(material.transparent).toBe(false);
    expect(material.opacity).toBe(1);
    expect(material.map ?? null).toBeNull();
  });

  it("keeps its native frame: Y up, about 1.82 tall, centered on the origin", () => {
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    expect(size.x).toBeCloseTo(1.0432, 3);
    expect(size.y).toBeCloseTo(1.8243, 3);
    expect(size.z).toBeCloseTo(0.3256, 3);
    expect(center.length()).toBeLessThan(0.01);
  });
});

describe("human scene camera calibration", () => {
  const { runtime, scenes } = createApplicationExperience();
  const state = runtime.camera.getState();

  it("starts at the scene preset, looking at the asset center from its front (+Z)", () => {
    expect(state).toEqual({ ...scenes.getScene(INITIAL_NODE_ID)?.camera, fieldOfView: 50 });
    expect(new Vector3(...state.target).distanceTo(bounds.getCenter(new Vector3()))).toBeLessThan(0.01);
    expect(state.position[2]).toBeGreaterThan(bounds.max.z);
  });

  it.each(VIEWPORTS)("frames the whole body with a margin on $name", ({ width, height }) => {
    const camera = new PerspectiveCamera(75, width / height, 0.1, 1000);
    applyCameraState(camera, state);
    camera.updateMatrixWorld();

    const corners = [bounds.min, bounds.max].flatMap((x) =>
      [bounds.min, bounds.max].flatMap((y) =>
        [bounds.min, bounds.max].map((z) => new Vector3(x.x, y.y, z.z).project(camera)),
      ),
    );
    const extent = (axis: "x" | "y") => Math.max(...corners.map((corner) => Math.abs(corner[axis])));

    // Dentro de 90% do viewport em cada eixo: nada cortado, com margem.
    expect(extent("x")).toBeLessThan(0.9);
    expect(extent("y")).toBeLessThan(0.9);
    // E grande o bastante para ser o foco: pelo menos 60% da altura.
    expect(extent("y")).toBeGreaterThan(0.6);
  });
});
