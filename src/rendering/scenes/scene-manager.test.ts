import { isValidElement, type ReactElement } from "react";
import { describe, expect, it } from "vitest";
import {
  createAssetCatalog,
  type AssetCredit,
  type AssetDescriptor,
} from "@/assets/registry/asset-catalog";
import type { LayerControllerState } from "@/experience/layers/layer-state";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { AssetBoundary } from "@/rendering/assets/asset-boundary";
import type { AssetLoadEvent, AssetLoading } from "@/rendering/assets/asset-load-state";
import { AssetModel } from "@/rendering/assets/asset-model";
import { LayerGroups } from "@/rendering/layers/layer-groups";
import { SELECTION_HIGHLIGHT, type AssetSelection } from "@/rendering/selection/selection-highlight";
import { resolveSceneAssets, type ResolvedSceneAsset } from "./resolve-scene-assets";
import { SceneManager } from "./scene-manager";

// Sem WebGL: SceneManager e LayerGroups são funções puras de props, e os
// elementos que devolvem são inspecionados diretamente. O AssetModel não é
// executado, então nada é carregado. Cena, layers e assets neutros.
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
const descriptor = (assetId: string): AssetDescriptor => ({
  assetId,
  source: `/fixtures/${assetId}.glb`,
  format: "glb",
  credit: CREDIT,
});
const catalog = createAssetCatalog([descriptor("skin"), descriptor("bones"), descriptor("base")]);

const reported: AssetLoadEvent[] = [];
const loading: AssetLoading = { attempt: 0, report: (event) => reported.push(event) };
const onPick = (nodeId: string | undefined) => picked.push(nodeId);
const picked: (string | undefined)[] = [];
const selection: AssetSelection = { nodeIds: new Set(["b"]), onPick, profile: SELECTION_HIGHLIGHT };

const scene: SceneDefinition = {
  nodeId: "a",
  assets: [
    { assetId: "skin", layerId: "outer" },
    { assetId: "base" },
    { assetId: "bones", layerId: "inner", objects: [{ name: "Bones", nodeId: "b" }] },
  ],
  camera: { position: [0, 0, 10], target: [0, 0, 0] },
  layers: [
    { id: "outer", label: "outer" },
    { id: "inner", label: "inner" },
  ],
  capabilities: [],
  representation: { kind: "schematic" },
};
const layers: LayerControllerState = Object.freeze({
  layers: [
    { layerId: "outer", visible: true, transparent: false },
    { layerId: "inner", visible: true, transparent: false },
  ],
});

type Element = ReactElement<{
  name?: string;
  visible?: boolean;
  descriptor?: AssetDescriptor;
  objects?: unknown;
  transparent?: boolean;
  loading?: AssetLoading;
  selection?: AssetSelection;
  layers?: LayerControllerState;
  assets?: readonly ResolvedSceneAsset[];
  children?: unknown;
}>;

const childrenOf = (element: Element): Element[] =>
  ([] as unknown[]).concat(element.props.children).flat().filter(isValidElement) as Element[];

function renderGroups(state: LayerControllerState, assets = resolveSceneAssets(scene, catalog)) {
  return childrenOf(LayerGroups({ layers: state, assets, loading, selection }) as Element);
}

describe("resolveSceneAssets", () => {
  it("resolves every scene asset to the catalog's descriptor, in scene order, with its layer", () => {
    expect(resolveSceneAssets(scene, catalog)).toEqual([
      { descriptor: catalog.getAsset("skin"), layerId: "outer", objects: undefined },
      { descriptor: catalog.getAsset("base"), layerId: undefined, objects: undefined },
      { descriptor: catalog.getAsset("bones"), layerId: "inner", objects: [{ name: "Bones", nodeId: "b" }] },
    ]);
    expect(resolveSceneAssets(scene, catalog)[0]?.descriptor).toBe(catalog.getAsset("skin"));
  });

  it("fails loudly for an asset missing from the catalog", () => {
    const invalid = { ...scene, assets: [{ assetId: "missing" }] };
    expect(() => resolveSceneAssets(invalid, catalog)).toThrow(
      'Asset "missing" of scene "a" is not in the asset catalog.',
    );
  });
});

describe("SceneManager", () => {
  it("mounts nothing when there is no registered scene", () => {
    expect(SceneManager({ scene: undefined, layers, assets: catalog, loading, selection })).toBeNull();
  });

  it("mounts a scene group identified by the node, with base content and the layer groups", () => {
    const element = SceneManager({ scene, layers, assets: catalog, loading, selection }) as Element;

    expect(isValidElement(element)).toBe(true);
    expect(element.type).toBe("group");
    expect(element.key).toBe("a");
    expect(element.props.name).toBe("scene:a");

    const [base, groups, ...rest] = childrenOf(element);
    expect(rest).toEqual([]);
    // Conteúdo base: fora das layers, montado diretamente no grupo da cena, nunca transparente.
    expect(base?.type).toBe(AssetModel);
    expect(base?.key).toBe("base");
    expect(base?.props.descriptor).toBe(catalog.getAsset("base"));
    expect(base?.props.transparent).toBe(false);
    expect(base?.props.loading).toBe(loading);
    expect(base?.props.selection).toBe(selection);
    expect(base?.props.objects).toBeUndefined();

    expect(groups?.type).toBe(LayerGroups);
    expect(groups?.props.layers).toBe(layers);
    expect(groups?.props.assets).toEqual(resolveSceneAssets(scene, catalog));
    expect(groups?.props.loading).toBe(loading);
    expect(groups?.props.selection).toBe(selection);
  });

  it("changes the scene identity when the node changes", () => {
    const other = SceneManager({
      scene: { ...scene, nodeId: "b" },
      layers,
      assets: catalog,
      loading,
      selection,
    }) as Element;
    expect(other.key).toBe("b");
  });

  it("does not interpret camera or capabilities", () => {
    const withExtras = SceneManager({
      scene: {
        ...scene,
        camera: { position: [9, 9, 9], target: [1, 1, 1], fieldOfView: 20 },
        capabilities: ["rotate", "explode"],
        representation: { kind: "schematic" },
      },
      layers,
      assets: catalog,
      loading,
      selection,
    });
    expect(withExtras).toEqual(SceneManager({ scene, layers, assets: catalog, loading, selection }));
  });

  it("keeps base content opaque even when every layer is transparent", () => {
    const transparentLayers: LayerControllerState = {
      layers: layers.layers.map((layer) => ({ ...layer, transparent: true })),
    };
    const [base] = childrenOf(
      SceneManager({ scene, layers: transparentLayers, assets: catalog, loading, selection }) as Element,
    );
    expect(base?.props.transparent).toBe(false);
  });

  it("mounts only the layer groups when the scene has no assets", () => {
    const [groups, ...rest] = childrenOf(
      SceneManager({ scene: { ...scene, assets: [] }, layers, assets: catalog, loading, selection }) as Element,
    );
    expect(rest).toEqual([]);
    expect(groups?.type).toBe(LayerGroups);
    expect(groups?.props.assets).toEqual([]);
  });

  it("renders the layers it receives, without correcting a configuration from another scene", () => {
    // Estado de layers que não é o da cena: o SceneManager não inventa nem
    // remove grupos; monta os da configuração recebida (a coerência é do Engine).
    const foreign: LayerControllerState = {
      layers: [{ layerId: "core", visible: true, transparent: false }],
    };
    const [, groups] = childrenOf(
      SceneManager({ scene, layers: foreign, assets: catalog, loading, selection }) as Element,
    );
    expect(groups?.props.layers).toBe(foreign);
  });
});

describe("LayerGroups", () => {
  it("mounts each asset inside the group of its layer, and base content in none", () => {
    const groups = renderGroups(layers);

    expect(groups.map((group) => group.props.name)).toEqual(["outer", "inner"]);
    const contents = groups.map((group) => childrenOf(group));
    expect(contents.map((models) => models.map((model) => model.key))).toEqual([["skin"], ["bones"]]);
    expect(contents[0]?.[0]?.type).toBe(AssetModel);
    expect(contents[0]?.[0]?.props.descriptor).toBe(catalog.getAsset("skin"));
    expect(contents[0]?.[0]?.props.loading).toBe(loading);
    expect(contents[0]?.[0]?.props.selection).toBe(selection);
    // Os objetos declarados pela cena chegam ao asset que os contém.
    expect(contents[1]?.[0]?.props.objects).toEqual([{ name: "Bones", nodeId: "b" }]);
    expect(contents[0]?.[0]?.props.objects).toBeUndefined();
  });

  it("applies the layer visibility to the group that contains the asset", () => {
    const visibility = (state: LayerControllerState) =>
      renderGroups(state).map((group) => [group.props.name, group.props.visible]);

    expect(visibility(layers)).toEqual([["outer", true], ["inner", true]]);
    expect(
      visibility({
        layers: [
          { layerId: "outer", visible: false, transparent: false },
          { layerId: "inner", visible: true, transparent: false },
        ],
      }),
    ).toEqual([["outer", false], ["inner", true]]);
    expect(visibility({ ...layers, isolatedLayerId: "inner" })).toEqual([
      ["outer", false],
      ["inner", true],
    ]);
  });

  it("keeps the asset mounted while its layer is hidden, so visibility does not reload it", () => {
    const hidden = renderGroups({
      layers: [
        { layerId: "outer", visible: false, transparent: false },
        { layerId: "inner", visible: true, transparent: false },
      ],
    });
    expect(childrenOf(hidden[0]!).map((model) => model.key)).toEqual(["skin"]);
  });

  it("passes each layer's logical transparency to its assets, independently of visibility", () => {
    const transparency = (state: LayerControllerState) =>
      renderGroups(state).map((group) => childrenOf(group).map((model) => model.props.transparent));

    expect(transparency(layers)).toEqual([[false], [false]]);
    expect(
      transparency({
        layers: [
          { layerId: "outer", visible: false, transparent: true },
          { layerId: "inner", visible: true, transparent: false },
        ],
        isolatedLayerId: "inner",
      }),
    ).toEqual([[true], [false]]);
  });
});

describe("AssetModel", () => {
  type BoundaryElement = ReactElement<{
    descriptor: AssetDescriptor;
    report: AssetLoading["report"];
    children: ReactElement<{
      fallback: ReactElement<{ descriptor: AssetDescriptor; report: AssetLoading["report"] }>;
      children: ReactElement<{
        source: string;
        objects: unknown;
        transparent: boolean;
        selection: AssetSelection;
      }>;
    }>;
  }>;

  it("contains failures in a per-asset boundary keyed by the attempt, around a Suspense", () => {
    const objects = [{ name: "Skin", nodeId: "b" }];
    const element = AssetModel({
      descriptor: descriptor("skin"),
      objects,
      transparent: true,
      loading: { ...loading, attempt: 3 },
      selection,
    }) as BoundaryElement;

    expect(element.type).toBe(AssetBoundary);
    expect(element.key).toBe("3");
    expect(element.props.descriptor).toEqual(descriptor("skin"));
    expect(element.props.report).toBe(loading.report);

    const suspense = element.props.children;
    // O fallback não desenha nada; informa o carregamento deste asset e pode desistir dele.
    expect(suspense.props.fallback.props).toEqual({ descriptor: descriptor("skin"), report: loading.report });
    expect(suspense.props.children.props).toEqual({
      source: "/fixtures/skin.glb",
      objects,
      alternateHighlight: false,
      transparent: true,
      selection,
    });
  });

  it("passes a stable empty object list for an asset without declared objects", () => {
    const first = AssetModel({ descriptor: descriptor("base"), objects: undefined, transparent: false, loading, selection }) as BoundaryElement;
    const second = AssetModel({ descriptor: descriptor("base"), objects: undefined, transparent: false, loading, selection }) as BoundaryElement;
    expect(first.props.children.props.children.props.objects).toEqual([]);
    expect(first.props.children.props.children.props.objects).toBe(second.props.children.props.children.props.objects);
  });
});
