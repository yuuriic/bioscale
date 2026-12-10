import {
  BoxGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  type Object3D,
} from "three";
import { describe, expect, it } from "vitest";
import {
  createAssetInstance,
  setAssetInteractive,
  setAssetTransparency,
  type AssetInstance,
} from "@/rendering/assets/asset-instance";
import { isEffectivelyVisible, isOccludedOnRay, resolvePick } from "./resolve-pick";

// Raycasts reais do Three.js, sem WebGL. Uma "pele" (caixa grande, sem
// objetos declarados) envolve uma "medula" (caixa pequena declarada como
// `cord`), cada uma numa layer, como na cena `human`. Assets neutros.
function asset(name: string, size: number, z = 0): Object3D {
  const root = new Group();
  const mesh = new Mesh(new BoxGeometry(size, size, size), new MeshStandardMaterial());
  mesh.name = name;
  mesh.position.z = z;
  const part = new Mesh(new BoxGeometry(size / 4, size / 4, size / 4), new MeshStandardMaterial());
  part.name = `${name}-part`;
  mesh.add(part);
  root.add(mesh);
  return root;
}

interface Fixture {
  readonly scene: Scene;
  readonly skinLayer: Group;
  readonly cordLayer: Group;
  readonly skin: AssetInstance;
  readonly cord: AssetInstance;
}

function fixture(): Fixture {
  const skin = createAssetInstance(asset("Skin", 2));
  const cord = createAssetInstance(asset("Cord", 0.5), [{ name: "Cord", nodeId: "cord" }]);
  setAssetInteractive(cord, true);
  const scene = new Scene();
  const skinLayer = new Group();
  const cordLayer = new Group();
  skinLayer.add(skin.root);
  cordLayer.add(cord.root);
  scene.add(skinLayer, cordLayer);
  scene.updateMatrixWorld(true);
  return { scene, skinLayer, cordLayer, skin, cord };
}

/**
 * Clique como o R3F o entrega: interseções dos objetos interativos (aqui, só
 * a medula), em ordem de distância, e o raio para o teste de oclusão.
 */
function click({ scene, cord }: Fixture, ndc: readonly [number, number] = [0, 0]) {
  const camera = new PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 5);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const raycaster = new Raycaster();
  raycaster.setFromCamera(new Vector2(...ndc), camera);
  const intersections = raycaster.intersectObject(cord.root, true);
  return resolvePick(intersections, (distance) => isOccludedOnRay(raycaster.ray, scene, distance));
}

describe("resolvePick", () => {
  it("lets the opaque surface block internal structures: nothing is selected", () => {
    expect(click(fixture())).toBeUndefined();
  });

  it("passes through a transparent surface and selects the internal structure", () => {
    const scene = fixture();
    setAssetTransparency(scene.skin, true);
    expect(click(scene)).toBe("cord");
  });

  it("passes through a hidden surface", () => {
    const scene = fixture();
    scene.skinLayer.visible = false;
    expect(click(scene)).toBe("cord");
  });

  it("never selects a hidden structure, nor one outside the isolated layer", () => {
    const scene = fixture();
    setAssetTransparency(scene.skin, true);
    scene.cordLayer.visible = false;
    expect(click(scene)).toBeUndefined();
  });

  it("does not select a structure in a transparent layer: picks pass through it", () => {
    const scene = fixture();
    setAssetTransparency(scene.skin, true);
    setAssetTransparency(scene.cord, true);
    expect(click(scene)).toBeUndefined();
  });

  it("maps descendants of a declared object to its node", () => {
    const { cord } = fixture();
    const part = cord.root.getObjectByName("Cord-part")!;
    expect(resolvePick([{ object: part, distance: 1 }], () => false)).toBe("cord");
  });

  it("selects nothing when clicking the background", () => {
    const scene = fixture();
    setAssetTransparency(scene.skin, true);
    expect(click(scene, [0.95, 0.95])).toBeUndefined();
  });

  it("lets an opaque, undeclared object in front decide that nothing is selected", () => {
    const unbound = createAssetInstance(asset("Plain", 1));
    const plain = unbound.root.getObjectByName("Plain")!;
    const { cord } = fixture();
    const declared = cord.root.getObjectByName("Cord")!;
    expect(
      resolvePick(
        [
          { object: plain, distance: 1 },
          { object: declared, distance: 2 },
        ],
        () => false,
      ),
    ).toBeUndefined();
  });

  it("ignores objects that are not asset instances", () => {
    const helper = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    const { cord } = fixture();
    const declared = cord.root.getObjectByName("Cord")!;
    expect(
      resolvePick(
        [
          { object: helper, distance: 1 },
          { object: declared, distance: 2 },
        ],
        () => false,
      ),
    ).toBe("cord");
  });
});

describe("isOccludedOnRay", () => {
  it("considers only visible, opaque, non-interactive instances in front of the hit", () => {
    const scene = fixture();
    const raycaster = new Raycaster();
    raycaster.ray.origin.set(0, 0, 5);
    raycaster.ray.direction.set(0, 0, -1);

    expect(isOccludedOnRay(raycaster.ray, scene.scene, 4.75)).toBe(true);
    // Antes da superfície (z = 1): nada à frente.
    expect(isOccludedOnRay(raycaster.ray, scene.scene, 3.9)).toBe(false);

    setAssetTransparency(scene.skin, true);
    expect(isOccludedOnRay(raycaster.ray, scene.scene, 4.75)).toBe(false);
    setAssetTransparency(scene.skin, false);
    scene.skinLayer.visible = false;
    expect(isOccludedOnRay(raycaster.ray, scene.scene, 4.75)).toBe(false);
    scene.skinLayer.visible = true;
    setAssetInteractive(scene.skin, true);
    expect(isOccludedOnRay(raycaster.ray, scene.scene, 4.75)).toBe(false);
  });
});

describe("raycast of an asset instance", () => {
  const rayAt = (root: Object3D) => new Raycaster(new Vector3(0, 0, 5), new Vector3(0, 0, -1)).intersectObject(root, true);

  it("skips the geometry of hidden and transparent instances, which picks ignore anyway", () => {
    const { cord, cordLayer } = fixture();
    expect(rayAt(cord.root).length).toBeGreaterThan(0);
    cordLayer.visible = false;
    expect(rayAt(cord.root)).toEqual([]);
    expect(rayAt(cordLayer)).toEqual([]);
    cordLayer.visible = true;
    setAssetTransparency(cord, true);
    expect(rayAt(cord.root)).toEqual([]);
    setAssetTransparency(cord, false);
    expect(rayAt(cord.root).length).toBeGreaterThan(0);
  });

  it("keeps the geometry of objects that are not asset instances", () => {
    expect(rayAt(asset("Plain", 1)).length).toBeGreaterThan(0);
  });
});

describe("isEffectivelyVisible", () => {
  it("requires the object and all its ancestors to be visible", () => {
    const { cord, cordLayer } = fixture();
    const part = cord.root.getObjectByName("Cord-part")!;
    expect(isEffectivelyVisible(part)).toBe(true);
    cordLayer.visible = false;
    expect(isEffectivelyVisible(part)).toBe(false);
  });
});
