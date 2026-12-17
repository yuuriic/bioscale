import {
  BoxGeometry,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  Raycaster,
  ReplaceStencilOp,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import { describe, expect, it, vi } from "vitest";
import { TRANSPARENT_LAYER_OPACITY } from "@/rendering/layers/layer-transparency";
import { isDecoration } from "@/rendering/selection/pick-tags";
import { SELECTION_HIGHLIGHT, type HighlightProfile } from "@/rendering/selection/selection-highlight";
import {
  AssetObjectNotFoundError,
  createAssetInstance,
  disposeAssetInstance,
  setAssetHighlight,
  setAssetOpacity,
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
  it("applies finish only to eligible owned materials, including the highlighted clone", () => {
    const source = loadedScene();
    const finish = { roughness: 0.82, byMaterial: { extra: 0.94 } };
    const instance = createAssetInstance(source.root, [{ name: "a", nodeId: "structure" }], finish);
    const second = createAssetInstance(source.root);
    const { a, b, c, d } = meshesOf(instance.root);
    const normal = a.material as MeshStandardMaterial;
    expect(normal).toBe(b.material);
    expect(normal.roughness).toBe(0.82);
    expect(normal.color.equals(source.shared.color)).toBe(true);
    expect((d.material as MeshStandardMaterial[])[1]!.roughness).toBe(0.94);
    expect((c.material as MeshStandardMaterial).roughness).toBe(source.blend.roughness);
    expect((meshesOf(second.root).a.material as MeshStandardMaterial).roughness).toBe(source.shared.roughness);
    expect(source.shared.roughness).toBe(1);
    setAssetHighlight(instance, new Set(["structure"]));
    setAssetOpacity(instance, 0.3);
    expect(a.material).not.toBe(normal);
    expect((a.material as MeshStandardMaterial).roughness).toBe(0.82);
    expect((a.material as Material).transparent).toBe(true);
    setAssetHighlight(instance, new Set());
    setAssetOpacity(instance, 1);
    expect(a.material).toBe(normal);
    expect(normal.transparent).toBe(false);
    expect(second.root).not.toBe(instance.root);
  });

  it("draws a shell after what is inside it, with its own program, and leaves the loaded scene alone", () => {
    const source = loadedScene();
    const before = source.shared.customProgramCacheKey();
    const shell = createAssetInstance(source.root, [{ name: "a", nodeId: "structure" }], { roughness: 0.8, shell: true });
    const { a } = meshesOf(shell.root);
    expect(a.renderOrder).toBeGreaterThan(0);
    expect((a.material as Material).customProgramCacheKey()).not.toBe(before);
    expect((meshesOf(createAssetInstance(source.root).root).a.material as Material).customProgramCacheKey()).toBe(before);
    expect(source.shared.customProgramCacheKey()).toBe(before);
    expect(meshesOf(source.root as never).a.renderOrder).toBe(0);
  });

  it("leaves materials with vertex color or a nonzero metallic factor as authored", () => {
    const { root, shared, extra } = loadedScene();
    shared.vertexColors = true;
    extra.metalness = 0.2;
    const instance = createAssetInstance(root, [], { roughness: 0.82 });
    expect((owned(instance, "shared") as MeshStandardMaterial).roughness).toBe(1);
    expect((owned(instance, "extra") as MeshStandardMaterial).roughness).toBe(1);
  });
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

describe("setAssetOpacity", () => {
  it("attenuates opacity by the rendering policy and stops depth writes", () => {
    const instance = createAssetInstance(loadedScene().root);
    setAssetOpacity(instance, 0.3);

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

    setAssetOpacity(instance, 0.3);
    setAssetOpacity(instance, 1);

    expect([...instance.materials.keys()].map(appearance)).toEqual(originals);
  });

  it("requests recompilation only when the transparent flag changes, and is idempotent", () => {
    const instance = createAssetInstance(loadedScene().root);
    const [opaque, blend] = [owned(instance, "shared"), owned(instance, "blend")];
    const versions = () => [opaque!.version, blend!.version];
    const initial = versions();

    setAssetOpacity(instance, 0.3);
    expect(versions()).toEqual([initial[0]! + 1, initial[1]]);

    setAssetOpacity(instance, 0.3);
    expect(versions()).toEqual([initial[0]! + 1, initial[1]]);

    setAssetOpacity(instance, 1);
    expect(versions()).toEqual([initial[0]! + 2, initial[1]]);
  });

  it("keeps instances of the same asset independent from each other and from the cache", () => {
    const source = loadedScene();
    const first = createAssetInstance(source.root);
    const second = createAssetInstance(source.root);

    setAssetOpacity(first, 0.3);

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

describe("declared objects", () => {
  // `a` (e o seu filho `d`) representa o nó `n1`; `b` e `c` não são declarados.
  const objects = [{ name: "a", nodeId: "n1" }];

  it("rejects an object name missing from the file", () => {
    expect(() => createAssetInstance(loadedScene().root, [{ name: "missing", nodeId: "n1" }])).toThrow(
      AssetObjectNotFoundError,
    );
  });

  it("shares one material clone among the meshes that share it in the file, declared or not", () => {
    const instance = createAssetInstance(loadedScene().root, objects);
    const { a, b, d } = meshesOf(instance.root);

    expect(a.material).toBe(b.material);
    expect((d.material as Material[])[0]).toBe(a.material);
    expect(instance.highlights.get("n1")?.map((entry) => entry.object)).toEqual([a, d]);
    expect(instance.highlights.has("n2")).toBe(false);
  });

  it("tags the instance and the declared objects for picking, on the clone only", () => {
    const source = loadedScene();
    const instance = createAssetInstance(source.root, objects);
    expect(instance.root.userData).toMatchObject({ bioscaleAssetInstance: true });
    expect(meshesOf(instance.root).a.userData).toMatchObject({ bioscaleNodeId: "n1" });
    expect(meshesOf(source.root).a.userData).toEqual({});
    expect(source.root.userData).toEqual({});
  });
});

describe("setAssetHighlight", () => {
  const objects = [{ name: "a", nodeId: "n1" }];
  const NONE: ReadonlySet<string> = new Set();
  const only = (...nodeIds: string[]): ReadonlySet<string> => new Set(nodeIds);
  /** Tudo o que o destaque pode mudar num material. */
  const look = (material: Material) => {
    const { color, emissive, emissiveIntensity, roughness, metalness, opacity, transparent, depthWrite, stencilWrite } =
      material as MeshStandardMaterial;
    return [color.getHex(), emissive.getHex(), emissiveIntensity, roughness, metalness, opacity, transparent, depthWrite, stencilWrite];
  };
  const tinted = (base: MeshStandardMaterial) =>
    base.color.clone().lerp(new Color(SELECTION_HIGHLIGHT.tint!.color), SELECTION_HIGHLIGHT.tint!.amount).getHex();
  const outlinesIn = (root: Object3D) => {
    const found: Object3D[] = [];
    root.traverse((object) => {
      if (isDecoration(object)) found.push(object);
    });
    return found;
  };

  it("highlights only the objects of the selected node and restores them exactly", () => {
    const source = loadedScene();
    const instance = createAssetInstance(source.root, objects);
    const { a, b, d } = meshesOf(instance.root);
    const before = [a.material, b.material, d.material];
    const original = look(a.material as Material);

    setAssetHighlight(instance, only("n1"));
    for (const material of [a.material as MeshStandardMaterial, ...(d.material as MeshStandardMaterial[])]) {
      expect(material.color.getHex()).toBe(tinted(source.shared));
      expect(material.color.getHex()).not.toBe(source.shared.color.getHex());
      // Sem luz própria: o relevo continua a ser o da iluminação.
      expect(material.emissive.getHex()).toBe(source.shared.emissive.getHex());
      expect([material.roughness, material.metalness]).toEqual([source.shared.roughness, source.shared.metalness]);
    }
    // `b` compartilha o material com `a` e não representa o nó.
    expect(b.material).toBe(before[1]);
    expect(look(b.material as Material)).toEqual(original);

    setAssetHighlight(instance, NONE);
    expect([a.material, b.material, d.material]).toEqual(before);
    expect(a.material).toBe(before[0]);
    expect(look(a.material as Material)).toEqual(original);
  });

  it("moves the highlight between nodes that share a material", () => {
    const instance = createAssetInstance(loadedScene().root, [...objects, { name: "b", nodeId: "n2" }]);
    const { a, b } = meshesOf(instance.root);
    const normal = a.material;

    setAssetHighlight(instance, only("n1"));
    const highlighted = a.material;
    expect([highlighted === normal, b.material === normal]).toEqual([false, true]);

    setAssetHighlight(instance, only("n2"));
    expect([a.material === normal, b.material === highlighted]).toEqual([true, true]);
  });

  it("highlights a set of nodes at once, without new materials", () => {
    const instance = createAssetInstance(loadedScene().root, [...objects, { name: "b", nodeId: "n2" }]);
    const { a, b } = meshesOf(instance.root);
    const normal = a.material;
    const materials = instance.materials.size;

    setAssetHighlight(instance, only("n1", "n2", "elsewhere"));
    expect(a.material).not.toBe(normal);
    expect(b.material).toBe(a.material);
    expect(instance.materials.size).toBe(materials);

    setAssetHighlight(instance, NONE);
    expect([a.material, b.material]).toEqual([normal, normal]);
  });

  it("ignores a selection that no object of the asset represents", () => {
    const instance = createAssetInstance(loadedScene().root, objects);
    const { a } = meshesOf(instance.root);
    const original = look(a.material as Material);
    setAssetHighlight(instance, only("other-node"));
    expect(look(a.material as Material)).toEqual(original);
    expect(outlinesIn(instance.root)).toEqual([]);
  });

  it("coexists with layer transparency, whichever comes first", () => {
    const source = loadedScene();
    const instance = createAssetInstance(source.root, objects);
    const { a } = meshesOf(instance.root);
    const now = () => a.material as MeshStandardMaterial;

    setAssetOpacity(instance, 0.3);
    setAssetHighlight(instance, only("n1"));
    expect(now().opacity).toBe(TRANSPARENT_LAYER_OPACITY);
    expect(now().transparent).toBe(true);
    expect(now().depthWrite).toBe(false);
    expect(now().color.getHex()).toBe(tinted(source.shared));

    setAssetOpacity(instance, 1);
    expect(now().opacity).toBe(1);
    expect(now().color.getHex()).toBe(tinted(source.shared));

    setAssetHighlight(instance, NONE);
    expect(now().color.getHex()).toBe(source.shared.color.getHex());
    expect(now().transparent).toBe(false);
  });

  it("does not touch the loaded materials, nor request shader recompilation", () => {
    const source = loadedScene();
    const loaded = look(source.shared);
    const instance = createAssetInstance(source.root, objects);
    const version = (meshesOf(instance.root).a.material as Material).version;

    setAssetHighlight(instance, only("n1"));
    const once = look(meshesOf(instance.root).a.material as Material);
    setAssetHighlight(instance, only("n1"));

    expect(look(source.shared)).toEqual(loaded);
    expect(look(meshesOf(instance.root).a.material as Material)).toEqual(once);
    expect((meshesOf(instance.root).a.material as Material).version).toBe(version);
    expect(instance.materials.has(meshesOf(instance.root).a.material as Material)).toBe(true);
  });

  it("outlines each highlighted mesh once, over its own geometry, and takes the outline away with the highlight", () => {
    const source = loadedScene();
    const instance = createAssetInstance(source.root, objects);
    const { a, d } = meshesOf(instance.root);

    setAssetHighlight(instance, only("n1"));
    setAssetHighlight(instance, only("n1"));
    const outlines = outlinesIn(instance.root) as Mesh[];
    expect(outlines.map(({ parent }) => parent)).toEqual([d, a]);
    for (const outline of outlines) {
      expect(outline.geometry).toBe(source.geometry);
      // Um só material, de todos os contornos.
      expect(outline.material).toBe(outlines[0]!.material);
      expect(instance.materials.has(outline.material as Material)).toBe(false);
    }
    // O contorno só cobre o que está fora da marca deixada pela estrutura.
    expect(a.material).toMatchObject({ stencilWrite: true, stencilZPass: ReplaceStencilOp });
    expect(outlines[0]!.material).toMatchObject({ stencilWriteMask: 0, depthTest: true, depthWrite: false });

    setAssetHighlight(instance, NONE);
    expect(outlinesIn(instance.root)).toEqual([]);
    expect(instance.outlines.size).toBe(0);
    expect((a.material as Material).stencilWrite).toBe(false);
  });

  it("keeps the outline out of the clicks", () => {
    const source = new Group();
    const mesh = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    mesh.name = "a";
    source.add(mesh);
    const instance = createAssetInstance(source, objects);
    instance.root.updateMatrixWorld(true);
    const hits = () =>
      new Raycaster(new Vector3(0, 0, 5), new Vector3(0, 0, -1)).intersectObject(instance.root, true).map(({ object }) => object.name);
    const before = hits();
    expect(new Set(before)).toEqual(new Set(["a"]));
    setAssetHighlight(instance, only("n1"));
    instance.root.updateMatrixWorld(true);
    expect(hits()).toEqual(before);
  });

  it("accepts another profile, without an outline", () => {
    const emissive: HighlightProfile = { emissive: { color: 0x2f6bff, intensity: 0.55 } };
    const source = loadedScene();
    const instance = createAssetInstance(source.root, objects, undefined, emissive);
    const { a } = meshesOf(instance.root);
    setAssetHighlight(instance, only("n1"));
    const { color, emissive: light, emissiveIntensity, stencilWrite } = a.material as MeshStandardMaterial;
    expect([color.getHex(), light.getHex(), emissiveIntensity, stencilWrite]).toEqual([
      source.shared.color.getHex(), 0x2f6bff, 0.55, false,
    ]);
    expect(outlinesIn(instance.root)).toEqual([]);
  });

  it("disposes the highlighted versions together with the others", () => {
    const instance = createAssetInstance(loadedScene().root, objects);
    const spies = [...instance.materials.keys()].map((material) => vi.spyOn(material, "dispose"));
    // `shared`, `blend` e `extra`, mais as versões destacadas de `shared` e `extra`.
    expect(spies.length).toBe(5);
    disposeAssetInstance(instance);
    for (const spy of spies) {
      expect(spy).toHaveBeenCalledTimes(1);
    }
  });
});
