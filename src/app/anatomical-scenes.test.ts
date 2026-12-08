import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  Box3,
  Group,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { beforeAll, describe, expect, it } from "vitest";
import {
  createAssetInstance,
  setAssetInteractive,
  setAssetTransparency,
} from "@/rendering/assets/asset-instance";
import { applyCameraState } from "@/rendering/camera/apply-camera-state";
import { isOccludedOnRay, resolvePick } from "@/rendering/selection/resolve-pick";
import { createApplicationExperience } from "./experience-config";

// Os assets reais das cenas, carregados pelo GLTFLoader do Three.js em Node
// (sem WebGL). Liga a composição espacial, os objetos selecionáveis e a
// calibração das câmeras aos arquivos publicados, sem fit automático.
const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));
const { scenes, assets, graph } = createApplicationExperience();

/** Viewports de referência (ARCHITECTURE.md §27): desktop e celular. */
const VIEWPORTS = [
  { name: "desktop 1440×900", width: 1440, height: 900 },
  { name: "mobile 390×844", width: 390, height: 844 },
] as const;

/**
 * Linhas do crosswalk oficial do HRA usadas pelas cenas (docs/ASSETS.md):
 * nome do objeto no arquivo → termo UBERON.
 */
const HRA_CROSSWALK: Readonly<Record<string, string>> = {
  VH_M_skin: "UBERON:0002097",
  VH_M_spinal_cord: "UBERON:0002240",
};

const loaded = new Map<string, GLTF>();
const bounds = new Map<string, Box3>();

beforeAll(async () => {
  for (const { assetId, source } of assets.assets) {
    const bytes = readFileSync(`${PUBLIC}${source}`);
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const gltf = await new Promise<GLTF>((resolve, reject) => {
      new GLTFLoader().parse(buffer, "", resolve, reject);
    });
    loaded.set(assetId, gltf);
    bounds.set(assetId, new Box3().setFromObject(gltf.scene));
  }
});

const meshesOf = (root: Object3D) => {
  const meshes: Mesh[] = [];
  root.traverse((object) => {
    if (object instanceof Mesh) {
      meshes.push(object);
    }
  });
  return meshes;
};

describe("human body surface in Three.js", () => {
  it("loads as a single static mesh with an opaque, untextured material", () => {
    const gltf = loaded.get("human-body-surface")!;
    const meshes = meshesOf(gltf.scene);
    expect(meshes).toHaveLength(1);
    expect(gltf.animations).toEqual([]);
    const material = meshes[0]?.material as Material & { map?: unknown };
    expect(material.transparent).toBe(false);
    expect(material.opacity).toBe(1);
    expect(material.map ?? null).toBeNull();
  });

  it("keeps its native frame: Y up, about 1.82 tall, centered on the origin", () => {
    const box = bounds.get("human-body-surface")!;
    const size = box.getSize(new Vector3());
    expect(size.x).toBeCloseTo(1.0432, 3);
    expect(size.y).toBeCloseTo(1.8243, 3);
    expect(size.z).toBeCloseTo(0.3256, 3);
    expect(box.getCenter(new Vector3()).length()).toBeLessThan(0.01);
  });
});

describe("spinal cord in the shared HRA frame", () => {
  it("loads the official file unchanged: 30 segment meshes under a single root", () => {
    const gltf = loaded.get("human-spinal-cord")!;
    expect(gltf.scene.children.map((child) => child.name)).toEqual(["VH_M_spinal_cord"]);
    expect(meshesOf(gltf.scene)).toHaveLength(30);
  });

  it("lies inside the body, posterior to its center and below the top of the head", () => {
    const body = bounds.get("human-body-surface")!;
    const cord = bounds.get("human-spinal-cord")!;
    expect(body.containsBox(cord)).toBe(true);
    expect(cord.max.z).toBeLessThan(0);
    expect(cord.max.y).toBeLessThan(body.max.y);
    expect(cord.getSize(new Vector3()).y).toBeCloseTo(0.4652, 3);
  });
});

describe("selectable objects declared by the scenes", () => {
  const declared = scenes.scenes.flatMap((scene) =>
    scene.assets.flatMap(({ assetId, objects = [] }) =>
      objects.map((object) => ({ sceneId: scene.nodeId, assetId, ...object })),
    ),
  );

  it("declares the spinal cord in both scenes that show it", () => {
    expect(declared.map(({ sceneId, name, nodeId }) => [sceneId, name, nodeId])).toEqual([
      ["human", "VH_M_spinal_cord", "spinal-cord"],
      ["spinal-cord", "VH_M_spinal_cord", "spinal-cord"],
    ]);
  });

  it("names objects that exist exactly once in the loaded file", () => {
    for (const { assetId, name } of declared) {
      const matches: Object3D[] = [];
      loaded.get(assetId)!.scene.traverse((object) => {
        if (object.name === name) {
          matches.push(object);
        }
      });
      expect(matches, `${assetId}/${name}`).toHaveLength(1);
    }
  });

  it("maps each object to the node whose UBERON term the official HRA crosswalk gives it", () => {
    for (const { name, nodeId } of declared) {
      const uberon = graph.getNode(nodeId)?.externalIds?.find((x) => x.scheme === "UBERON")?.id;
      expect(uberon, `${name} → ${nodeId}`).toBe(HRA_CROSSWALK[name]);
    }
  });

  it("leaves the body surface unselectable: there is no skin node in the graph", () => {
    expect(declared.some(({ assetId }) => assetId === "human-body-surface")).toBe(false);
    expect(graph.nodes.some((node) => node.externalIds?.some((x) => x.id === HRA_CROSSWALK.VH_M_skin))).toBe(false);
  });
});

describe("scene camera calibration", () => {
  const framedAssets: Readonly<Record<string, readonly string[]>> = {
    human: ["human-body-surface"],
    "spinal-cord": ["human-spinal-cord"],
  };

  for (const [sceneId, assetIds] of Object.entries(framedAssets)) {
    describe(sceneId, () => {
      const { runtime } = createApplicationExperience();
      if (sceneId !== "human") {
        runtime.experience.enter(sceneId);
      }
      const state = runtime.camera.getState();

      it("looks at the center of what it frames", () => {
        const box = new Box3();
        for (const assetId of assetIds) {
          box.union(bounds.get(assetId)!);
        }
        expect(new Vector3(...state.target).distanceTo(box.getCenter(new Vector3()))).toBeLessThan(0.01);
      });

      it.each(VIEWPORTS)("frames it whole, with a margin, on $name", ({ width, height }) => {
        const camera = new PerspectiveCamera(75, width / height, 0.1, 1000);
        applyCameraState(camera, state);
        camera.updateMatrixWorld();
        const box = new Box3();
        for (const assetId of assetIds) {
          box.union(bounds.get(assetId)!);
        }
        const corners = [box.min, box.max].flatMap((x) =>
          [box.min, box.max].flatMap((y) =>
            [box.min, box.max].map((z) => new Vector3(x.x, y.y, z.z).project(camera)),
          ),
        );
        const extent = (axis: "x" | "y") => Math.max(...corners.map((corner) => Math.abs(corner[axis])));
        expect(extent("x")).toBeLessThan(0.9);
        expect(extent("y")).toBeLessThan(0.9);
        expect(extent("y")).toBeGreaterThan(0.55);
      });
    });
  }
});

describe("anatomical picking with the real assets", () => {
  /** Cena `human` montada como no rendering: cada asset numa layer, sem transformações. */
  function humanScene() {
    const human = scenes.getScene("human")!;
    const scene = new Scene();
    const instances = human.assets.map(({ assetId, objects }) => {
      const instance = createAssetInstance(loaded.get(assetId)!.scene, objects);
      setAssetInteractive(instance, (objects ?? []).length > 0);
      const layer = new Group();
      layer.add(instance.root);
      scene.add(layer);
      return instance;
    });
    scene.updateMatrixWorld(true);
    const [skin, cord] = instances;
    return { scene, skin: skin!, cord: cord! };
  }

  /**
   * Ponto sobre a medula na meia altura do arquivo: centroide dos vértices numa
   * fatia de ±5 mm. A medula é curva, então o centro da caixa envolvente fica
   * fora dela (ARCHITECTURE.md §17.7).
   */
  function pointOnCord(root: Object3D) {
    const height = bounds.get("human-spinal-cord")!.getCenter(new Vector3()).y;
    const sum = new Vector3();
    const vertex = new Vector3();
    let count = 0;
    for (const mesh of meshesOf(root)) {
      const position = mesh.geometry.getAttribute("position");
      for (let i = 0; i < position.count; i += 1) {
        vertex.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
        if (Math.abs(vertex.y - height) <= 0.005) {
          sum.add(vertex);
          count += 1;
        }
      }
    }
    expect(count).toBeGreaterThan(0);
    return sum.divideScalar(count);
  }

  /** Clique da câmera da cena `human` sobre a medula, na meia altura. */
  function clickOnCord({ scene, cord }: ReturnType<typeof humanScene>) {
    const { runtime } = createApplicationExperience();
    const camera = new PerspectiveCamera(50, 1440 / 900, 0.1, 100);
    applyCameraState(camera, runtime.camera.getState());
    camera.updateMatrixWorld();
    const center = pointOnCord(cord.root).project(camera);
    const raycaster = new Raycaster();
    raycaster.setFromCamera(new Vector2(center.x, center.y), camera);
    const intersections = raycaster.intersectObject(cord.root, true);
    expect(intersections.length).toBeGreaterThan(0);
    return resolvePick(intersections, (distance) => isOccludedOnRay(raycaster.ray, scene, distance));
  }

  it("does not select the spinal cord through the opaque body surface", () => {
    expect(clickOnCord(humanScene())).toBeUndefined();
  });

  it("selects the spinal cord through the transparent body surface", () => {
    const fixture = humanScene();
    setAssetTransparency(fixture.skin, true);
    expect(clickOnCord(fixture)).toBe("spinal-cord");
  });
});
