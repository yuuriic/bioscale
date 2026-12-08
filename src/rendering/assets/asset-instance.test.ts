import {
  BoxGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  type Material,
  type Object3D,
} from "three";
import { describe, expect, it, vi } from "vitest";
import { TRANSPARENT_LAYER_OPACITY } from "@/rendering/layers/layer-transparency";
import {
  createAssetInstance,
  disposeAssetInstance,
  setAssetTransparency,
  type AssetInstance,
} from "./asset-instance";

// Grafo como o do GLTFLoader: malhas que compartilham um material (como as 254
// regiões do primeiro asset), um material já translúcido (alphaMode BLEND, que
// o GLTFLoader carrega com depthWrite false) e uma malha com array de materiais.
function loadedScene() {
  const geometry = new BoxGeometry();
  const shared = new MeshStandardMaterial({ name: "shared" });
  const blend = new MeshStandardMaterial({
    name: "blend",
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const extra = new MeshStandardMaterial({ name: "extra" });
  const root = new Group();
  const [a, b, c, d] = [
    new Mesh(geometry, shared),
    new Mesh(geometry, shared),
    new Mesh(geometry, blend),
    new Mesh(geometry, [shared, extra]),
  ];
  for (const [mesh, name] of [[a, "a"], [b, "b"], [c, "c"], [d, "d"]] as const) {
    mesh.name = name;
  }
  root.add(a, b, c);
  a.add(d);
  return { root, geometry, shared, blend, extra };
}

/** Malhas do grafo pelo nome, em vez da ordem de travessia (profundidade primeiro). */
function meshesOf(root: Object3D): Record<"a" | "b" | "c" | "d", Mesh> {
  const meshes: Record<string, Mesh> = {};
  root.traverse((object) => {
    if (object instanceof Mesh) {
      meshes[object.name] = object;
    }
  });
  return meshes as Record<"a" | "b" | "c" | "d", Mesh>;
}

/** Material próprio da instância pelo nome (o clone preserva o nome do original). */
function owned(instance: AssetInstance, name: string): Material {
  const material = [...instance.materials.keys()].find((candidate) => candidate.name === name);
  if (material === undefined) {
    throw new Error(`No owned material named "${name}".`);
  }
  return material;
}

const appearance = ({ transparent, opacity, depthWrite }: Material) => ({
  transparent,
  opacity,
  depthWrite,
});

describe("createAssetInstance", () => {
  it("clones the scene graph and owns cloned materials, sharing the geometry with the cache", () => {
    const source = loadedScene();
    const instance = createAssetInstance(source.root);

    expect(instance.root).not.toBe(source.root);
    const { a, b, c, d } = meshesOf(instance.root);
    expect(a.geometry).toBe(source.geometry);
    expect(a.material).not.toBe(source.shared);
    expect(a.material).toBe(owned(instance, "shared"));
    // Malhas que compartilhavam um material compartilham o mesmo clone.
    expect(b.material).toBe(a.material);
    expect(c.material).toBe(owned(instance, "blend"));
    expect(c.material).not.toBe(source.blend);
    expect(d.material).toEqual([owned(instance, "shared"), owned(instance, "extra")]);
    expect((d.material as Material[])[1]).not.toBe(source.extra);
    expect(instance.materials.size).toBe(3);
  });

  it("leaves the loaded scene untouched", () => {
    const source = loadedScene();
    createAssetInstance(source.root);
    const { a, b, c, d } = meshesOf(source.root);
    expect(a.material).toBe(source.shared);
    expect(b.material).toBe(source.shared);
    expect(c.material).toBe(source.blend);
    expect(d.material).toEqual([source.shared, source.extra]);
  });

  it("records the original appearance of every owned material", () => {
    const instance = createAssetInstance(loadedScene().root);
    const original = (name: string) => instance.materials.get(owned(instance, name));
    expect(original("shared")).toEqual({ transparent: false, opacity: 1, depthWrite: true });
    expect(original("blend")).toEqual({ transparent: true, opacity: 0.65, depthWrite: false });
    expect(original("extra")).toEqual({ transparent: false, opacity: 1, depthWrite: true });
  });
});

describe("setAssetTransparency", () => {
  it("attenuates opacity by the rendering policy and stops depth writes", () => {
    const instance = createAssetInstance(loadedScene().root);
    setAssetTransparency(instance, true);

    const [opaque, blend] = [owned(instance, "shared"), owned(instance, "blend")];
    expect(appearance(opaque!)).toEqual({
      transparent: true,
      opacity: TRANSPARENT_LAYER_OPACITY,
      depthWrite: false,
    });
    // Um material já translúcido mantém a proporção da sua opacidade.
    expect(appearance(blend!)).toEqual({
      transparent: true,
      opacity: 0.65 * TRANSPARENT_LAYER_OPACITY,
      depthWrite: false,
    });
  });

  it("restores exactly the original appearance", () => {
    const instance = createAssetInstance(loadedScene().root);
    const originals = [...instance.materials.keys()].map(appearance);

    setAssetTransparency(instance, true);
    setAssetTransparency(instance, false);

    expect([...instance.materials.keys()].map(appearance)).toEqual(originals);
  });

  it("requests recompilation only when the transparent flag changes, and is idempotent", () => {
    const instance = createAssetInstance(loadedScene().root);
    const [opaque, blend] = [owned(instance, "shared"), owned(instance, "blend")];
    const versions = () => [opaque!.version, blend!.version];
    const initial = versions();

    setAssetTransparency(instance, true);
    expect(versions()).toEqual([initial[0]! + 1, initial[1]]);

    setAssetTransparency(instance, true);
    expect(versions()).toEqual([initial[0]! + 1, initial[1]]);

    setAssetTransparency(instance, false);
    expect(versions()).toEqual([initial[0]! + 2, initial[1]]);
  });

  it("keeps instances of the same asset independent from each other and from the cache", () => {
    const source = loadedScene();
    const first = createAssetInstance(source.root);
    const second = createAssetInstance(source.root);

    setAssetTransparency(first, true);

    expect([...second.materials.keys()].map(appearance)).toEqual([...second.materials.values()]);
    expect(appearance(source.shared)).toEqual({ transparent: false, opacity: 1, depthWrite: true });
    expect(appearance(source.blend)).toEqual({ transparent: true, opacity: 0.65, depthWrite: false });
  });
});

describe("disposeAssetInstance", () => {
  it("disposes only the materials owned by the instance, never the cached resources", () => {
    const source = loadedScene();
    const instance = createAssetInstance(source.root);
    const owned = [...instance.materials.keys()].map((material) => vi.spyOn(material, "dispose"));
    const cached = [source.shared, source.blend, source.extra].map((material) =>
      vi.spyOn(material, "dispose"),
    );
    const geometry = vi.spyOn(source.geometry, "dispose");

    disposeAssetInstance(instance);

    for (const spy of owned) {
      expect(spy).toHaveBeenCalledTimes(1);
    }
    for (const spy of cached) {
      expect(spy).not.toHaveBeenCalled();
    }
    expect(geometry).not.toHaveBeenCalled();
  });
});
