import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Box3, Mesh, Vector3, type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";
import { cameraAxes } from "@/rendering/camera/framing";
import { createApplicationExperience } from "./experience-config";
import { SCENE_BOUNDS } from "./scene-bounds";

const { scenes, assets } = createApplicationExperience();
const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));

/** Os arquivos servidos, pelo mesmo GLTFLoader e decodificador do navegador. */
const loaded = new Map<string, Promise<Object3D>>();
function load(source: string): Promise<Object3D> {
  const pending = loaded.get(source) ?? (async () => {
    const loader = new GLTFLoader();
    configureGltfLoader(loader);
    const { scene } = await loader.parseAsync(new Uint8Array(readFileSync(PUBLIC + source)).buffer, "");
    scene.updateMatrixWorld(true);
    return scene;
  })();
  loaded.set(source, pending);
  return pending;
}

describe("scene bounds", () => {
  it("frames exactly the scenes with geometry and excludes the blocked neuron", () => {
    expect(Object.keys(SCENE_BOUNDS).sort()).toEqual(scenes.scenes.filter(({ assets }) => assets.length).map(({ nodeId }) => nodeId).sort());
  });

  it("matches the models each scene shows when it opens, vertex by vertex", async () => {
    for (const scene of scenes.scenes) {
      if (!scene.assets.length) {
        expect(scene.nodeId).toBe("neuron");
        expect(SCENE_BOUNDS[scene.nodeId]).toBeUndefined();
        continue;
      }
      const hidden = new Set(scene.layers.filter(({ initiallyHidden }) => initiallyHidden).map(({ id }) => id));
      const { right, up, back } = cameraAxes(scene.camera);
      const box = new Box3();
      const vertex = new Vector3();
      const shown = scene.assets.filter(({ layerId }) => layerId === undefined || !hidden.has(layerId));
      for (const model of await Promise.all(shown.map(({ assetId }) => load(assets.getAsset(assetId)!.source)))) {
        model.traverse((object) => {
          if (object instanceof Mesh) {
            const positions = object.geometry.getAttribute("position");
            for (let i = 0; i < positions.count; i++) {
              vertex.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld);
              box.expandByPoint(new Vector3(vertex.dot(right), vertex.dot(up), vertex.dot(back)));
            }
          }
        });
      }
      const { min, max } = SCENE_BOUNDS[scene.nodeId]!;
      [...min].forEach((value, i) => expect(value, `${scene.nodeId} min ${i}`).toBeCloseTo(box.min.getComponent(i), 3));
      [...max].forEach((value, i) => expect(value, `${scene.nodeId} max ${i}`).toBeCloseTo(box.max.getComponent(i), 3));
    }
  }, 60_000);
});
