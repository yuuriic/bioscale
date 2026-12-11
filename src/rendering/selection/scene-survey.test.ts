import { BoxGeometry, Group, Mesh, Scene, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { setInstanceTransparent, tagDecoration, tagInstanceRoot, tagObjectNode } from "./pick-tags";
import { isCovered, visibleCorners } from "./scene-survey";

/** Uma cena com um cubo por estrutura, cada um numa montagem de asset. */
function sceneWith(cubes: Record<string, { at: readonly [number, number, number]; size?: number }>) {
  const scene = new Scene();
  const roots: Record<string, Group> = {};
  for (const [nodeId, { at, size = 1 }] of Object.entries(cubes)) {
    const layer = new Group();
    const root = new Group();
    tagInstanceRoot(root);
    const mesh = new Mesh(new BoxGeometry(size, size, size));
    mesh.position.set(...at);
    tagObjectNode(mesh, nodeId);
    scene.add(layer.add(root.add(mesh)));
    roots[nodeId] = root;
  }
  return { scene, roots };
}

const only = (nodeId: string) => new Set([nodeId]);
const limits = (points: readonly (readonly [number, number, number])[]) =>
  [Math.min, Math.max].map((pick) => [0, 1, 2].map((i) => pick(...points.map((point) => point[i]!))));

describe("visibleCorners", () => {
  it("bounds everything that is visible, or only the given structures", () => {
    const { scene } = sceneWith({ heart: { at: [0, 0, 0] }, liver: { at: [4, 0, 0], size: 2 } });
    expect(limits(visibleCorners(scene))).toEqual([[-0.5, -1, -1], [5, 1, 1]]);
    expect(limits(visibleCorners(scene, only("liver")))).toEqual([[3, -1, -1], [5, 1, 1]]);
    expect(visibleCorners(scene, only("spleen"))).toEqual([]);
  });

  it("follows the transforms above the mesh", () => {
    const { scene, roots } = sceneWith({ heart: { at: [0, 0, 0] } });
    roots.heart!.position.set(0, 10, 0);
    roots.heart!.scale.setScalar(2);
    expect(limits(visibleCorners(scene))).toEqual([[-1, 9, -1], [1, 11, 1]]);
  });

  it("leaves out what a hidden layer contains, but not what is transparent", () => {
    const { scene, roots } = sceneWith({ skin: { at: [0, 0, 0], size: 4 }, heart: { at: [0, 0, 0] } });
    setInstanceTransparent(roots.skin!, true);
    expect(limits(visibleCorners(scene))).toEqual([[-2, -2, -2], [2, 2, 2]]);
    roots.skin!.parent!.visible = false;
    expect(limits(visibleCorners(scene))).toEqual([[-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]]);
  });

  it("leaves out the selection outline and whatever is not an asset", () => {
    const { scene, roots } = sceneWith({ heart: { at: [0, 0, 0] } });
    const outline = new Mesh(new BoxGeometry(9, 9, 9));
    tagDecoration(outline);
    roots.heart!.children[0]!.add(outline);
    scene.add(new Mesh(new BoxGeometry(20, 0.1, 20))); // sombra de contato
    expect(limits(visibleCorners(scene))).toEqual([[-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]]);
  });

  it("keeps the local box on the geometry, measured once", () => {
    const { scene, roots } = sceneWith({ heart: { at: [0, 0, 0] } });
    const { geometry } = roots.heart!.children[0] as Mesh;
    expect(geometry.boundingBox).toBeNull();
    visibleCorners(scene);
    const box = geometry.boundingBox;
    visibleCorners(scene);
    expect(geometry.boundingBox).toBe(box);
  });
});

describe("isCovered", () => {
  const eye = [0, 0, 10] as const;

  it("is true only when every tested point is behind something else", () => {
    const { scene } = sceneWith({ heart: { at: [0, 0, 0] }, ribs: { at: [0, 0, 3], size: 3 } });
    expect(isCovered(scene, only("heart"), eye)).toBe(true);
    expect(isCovered(scene, only("ribs"), eye)).toBe(false);
    expect(isCovered(scene, only("heart"), [0, 0, -10])).toBe(false);
  });

  it("is false when part of the structure can be seen", () => {
    const { scene } = sceneWith({ heart: { at: [0, 0, 0] }, rib: { at: [0.6, 0, 3] } });
    expect(isCovered(scene, only("heart"), eye)).toBe(false);
  });

  it("sees through transparent and hidden layers", () => {
    const { scene, roots } = sceneWith({ heart: { at: [0, 0, 0] }, skin: { at: [0, 0, 0], size: 4 } });
    expect(isCovered(scene, only("heart"), eye)).toBe(true);
    setInstanceTransparent(roots.skin!, true);
    expect(isCovered(scene, only("heart"), eye)).toBe(false);
    setInstanceTransparent(roots.skin!, false);
    roots.skin!.parent!.visible = false;
    expect(isCovered(scene, only("heart"), eye)).toBe(false);
  });

  it("does not count the structure covering itself, nor a structure the scene does not draw", () => {
    const { scene } = sceneWith({ heart: { at: [0, 0, 0] } });
    expect(isCovered(scene, only("heart"), eye)).toBe(false);
    expect(isCovered(scene, only("spleen"), eye)).toBe(false);
  });

  it("counts the parts of one selection as a whole", () => {
    const { scene } = sceneWith({ left: { at: [0, 0, 0] }, right: { at: [0, 0, 3], size: 3 } });
    expect(isCovered(scene, new Set(["left", "right"]), eye)).toBe(false);
    expect(new Vector3(...eye).length()).toBe(10);
  });
});
