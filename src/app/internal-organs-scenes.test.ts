
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { Box3, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { dbclsOrganAssets, dbclsOrganStructures, hraOrganAssets, hraOrganSources, hraOrganStructures } from "@/content/nodes/anatomy/internal-organs-data";
import { originalSource } from "./delivery-variants";
import { applicationStartFor, createApplicationExperience } from "./experience-config";
import { describeAnatomicalDestinations, describeLayers, describeLayerStructures } from "./exploration-view-model";
import { explorePath, parseExperiencePath } from "./experience-routes";
import { internalOrgansScenes } from "./internal-organs-scenes";

// Manifestos de proveniência (docs/anatomy), lidos como dados de teste: o produto usa só o módulo compacto.
interface HraManifest {
  readonly sources: Readonly<Record<string, { title: string; version: string; doi: string; creators: string[]; reference: string }>>;
  readonly assets: readonly {
    id: string; file: string; label: string; sourceId: string;
    output: { sha256: string; bytes: number; repairedNormals: number; minimum: number[]; maximum: number[] };
    selections: readonly { nodeId: string; name: string; kind: string; term: string; sourceObjects: string[]; parentId: string }[];
  }[];
}
interface DbclsManifest {
  readonly regions: readonly { id: string; label: string; file: string; sha256: string; bytes: number }[];
  readonly structures: readonly { nodeId: string; name: string; fma: string; en: string; region: string; objectName: string; parts: { element: string; sha256: string }[] }[];
}
const manifest = <T>(file: string) => JSON.parse(readFileSync(new URL("../../docs/anatomy/" + file, import.meta.url), "utf8")) as T;
const hra = manifest<HraManifest>("hra-internal-organs.v1.json");
const dbcls = manifest<DbclsManifest>("bodyparts3d-internal-organs.v1.json");

const { assets, graph, scenes, guided, transitions } = createApplicationExperience();
const published = [...hra.assets.map(({ id, file, output }) => ({ id, file, ...output })),
  ...dbcls.regions.map((region) => ({ ...region, id: "bp3d-" + region.id }))];
const entries = hra.assets.flatMap(({ sourceId, selections }) => selections.map(s => ({ ...s, sourceId })));
const publicPath = new URL("../../public/assets/models/anatomy/internal-organs/", import.meta.url);

describe("internal anatomical systems", () => {
  it("ships a compact data module identical to the provenance manifests", () => {
    expect(hraOrganSources).toEqual(Object.fromEntries(Object.entries(hra.sources)
      .map(([id, { title, version, doi, creators }]) => [id, [title, version, doi.slice("https://doi.org/".length), creators]])));
    expect(hraOrganAssets).toEqual(hra.assets.map(({ id, label, sourceId, output }) => [id, label, sourceId, output.repairedNormals > 0]));
    expect(hraOrganStructures).toEqual(hra.assets.flatMap(({ id, selections }) => selections
      .map(({ nodeId, name, kind, term, parentId }) => [nodeId, name, id, kind, term, parentId])));
    expect(dbclsOrganAssets).toEqual(dbcls.regions.map(({ id, label, file }) => ["bp3d-" + id, label, file]));
    expect(dbclsOrganStructures.map((structure) => structure.slice(0, 5))).toEqual(dbcls.structures
      .map(({ nodeId, name, objectName, region, en }) => [nodeId, name, objectName, "bp3d-" + region, en]));
    expect(hra.assets.every(({ id, file }) => file === id + ".v1.glb")).toBe(true);
    expect(dbcls.structures.every(({ fma, objectName }) => fma.replace(":", "_") === objectName)).toBe(true);
  });

  it("pins every distributed GLB and preserves unique catalog URLs", () => {
    expect(published).toHaveLength(53);
    expect(assets.assets).toHaveLength(115);
    expect(new Set(assets.assets.map(a => a.source)).size).toBe(115);
    for (const {id, file, bytes, sha256} of published) {
      const binary = readFileSync(new URL(file, publicPath));
      expect(binary.length, file).toBe(bytes);
      expect(createHash("sha256").update(binary).digest("hex"), file).toBe(sha256);
      expect(originalSource(assets.getAsset(id)!.source)).toBe("/assets/models/anatomy/internal-organs/" + file);
      expect(assets.getAsset(id)?.credit.license?.label).toBe("CC BY 4.0");
    }
  });

  it("keeps the original HRA mesh names, with one geometry owner and a distinct biological selection", () => {
    const leaves = entries.flatMap(({ sourceId, sourceObjects }) => sourceObjects.map(name => sourceId + "/" + name));
    expect(new Set(leaves).size).toBe(leaves.length);
    expect(new Set(entries.map(({nodeId}) => nodeId)).size).toBe(entries.length);
    const termCounts = new Map<string, number>();
    for (const { term } of entries) termCounts.set(term, (termCounts.get(term) ?? 0) + 1);
    for (const { file, selections } of hra.assets) {
      const binary = readFileSync(new URL(file, publicPath));
      const gltf = JSON.parse(binary.toString("utf8", 20, 20 + binary.readUInt32LE(12))) as {
        nodes: {name: string; mesh?: number; children?: number[]}[];
      };
      for (const { nodeId, sourceObjects, term } of selections) {
        const root = gltf.nodes.find(({name}) => name === "bioscale_" + nodeId);
        expect(root?.children?.map(index => gltf.nodes[index]?.name), nodeId).toEqual(sourceObjects);
        expect(root?.children?.every(index => gltf.nodes[index]?.mesh !== undefined), nodeId).toBe(true);
        expect(graph.getNode(nodeId)?.educationalContent?.reviewStatus).toBe("pending_review");
        // O UBERON genérico no crosswalk de alguns pares não denota uma das duas lateralidades.
        expect(graph.getNode(nodeId)?.externalIds?.[0]?.id, nodeId).toBe(termCounts.get(term) === 1 ? term : undefined);
      }
    }
    const parts = dbcls.structures.flatMap(item => item.parts.map(part => part.sha256));
    expect(new Set(parts).size).toBe(parts.length);
  });

  it("makes all new scenes deep-linkable and leaves all original guided journeys intact", () => {
    expect(scenes.scenes).toHaveLength(32);
    expect(guided.experiences.map(({id}) => id)).toEqual(["do-corpo-ao-neuronio", "do-neuronio-ao-nucleo", "do-corpo-ao-dna"]);
    expect(internalOrgansScenes).toHaveLength(14);
    const newIds = new Set(internalOrgansScenes.map(({nodeId}) => nodeId));
    expect(transitions.some(({from, to}) => newIds.has(from) || newIds.has(to))).toBe(false);
    for (const {nodeId} of internalOrgansScenes) {
      const {runtime} = createApplicationExperience(applicationStartFor(parseExperiencePath(explorePath(nodeId))));
      expect(runtime.navigation.getState()).toEqual({currentNode: nodeId, history: [], mode: "explore"});
      expect(runtime.layers.getState().layers.some(({visible}) => visible)).toBe(true);
    }
  });

  it("places only VHMale in the body and reuses the pancreas in all three compositions", () => {
    const body = scenes.getScene("human")!;
    const catalogSources = new Map(Object.entries(hra.sources));
    const byId = new Map(hra.assets.map(asset => [asset.id, asset]));
    const newBody = body.assets.filter(({assetId}) => byId.has(assetId));
    expect(newBody).toHaveLength(22);
    expect(body.assets.every(({assetId}) => !assetId.startsWith("bp3d-"))).toBe(true);
    for (const {assetId} of newBody) {
      expect(catalogSources.get(byId.get(assetId)!.sourceId)?.reference, assetId).toBe("VHMale");
      expect(body.layers.find(({id}) => id === assetId)?.initiallyHidden, assetId).toBe(true);
    }
    const pancreas = ["human", "digestive-system", "endocrine-system"].map(sceneId =>
      scenes.getScene(sceneId)?.assets.find(a => a.assetId === "hra-pancreas"));
    expect(pancreas[0]?.objects).toHaveLength(5);
    expect(pancreas[0]).toEqual(pancreas[1]);
    expect(pancreas[1]).toEqual(pancreas[2]);
    const female = scenes.getScene("female-reproductive-system")!;
    expect(female.assets.every(({ assetId }) => catalogSources.get(byId.get(assetId)!.sourceId)?.reference === "VHFemale")).toBe(true);
  });

  it("keeps renal and pulmonary laterality in the native HRA frame", () => {
    const bounding = (id: string) => {
      const {minimum, maximum} = hra.assets.find(asset => asset.id === id)!.output;
      return new Box3(new Vector3(...minimum as [number, number, number]), new Vector3(...maximum as [number, number, number]));
    };
    for (const organ of ["lung", "kidney", "ovary"]) {
      expect(bounding("hra-" + organ + "-left").min.x, organ).toBeGreaterThan(0);
      expect(bounding("hra-" + organ + "-right").max.x, organ).toBeLessThan(0);
    }
    expect(bounding("hra-larynx").getCenter(new Vector3()).y)
      .toBeGreaterThan(bounding("hra-trachea").getCenter(new Vector3()).y);
    expect(bounding("hra-kidney-left").getCenter(new Vector3()).y)
      .toBeGreaterThan(bounding("hra-kidney-right").getCenter(new Vector3()).y);
    expect(bounding("hra-bladder").getCenter(new Vector3()).y)
      .toBeGreaterThan(bounding("hra-prostate").getCenter(new Vector3()).y);
  });

  it("exposes the first-body routes and makes reference changes reversible without geometric transitions", () => {
    const bodyLinks = describeAnatomicalDestinations(graph, scenes, "human") ?? [];
    expect(bodyLinks.filter(({nodeId}) => internalOrgansScenes.some(s => s.nodeId === nodeId))).toHaveLength(8);
    expect(bodyLinks.find(({nodeId}) => nodeId === "female-reproductive-system")?.label).toContain("referência feminina HRA");
    expect(describeAnatomicalDestinations(graph, scenes, "female-reproductive-system"))
      .toContainEqual({nodeId: "human", label: "Ir ao corpo humano (referência masculina HRA)"});
    expect(describeAnatomicalDestinations(graph, scenes, "cardiovascular-system"))
      .toContainEqual({nodeId: "great-vessels", label: "Explorar grandes vasos e ramos (outro modelo anatômico)"});
    expect(describeAnatomicalDestinations(graph, scenes, "adrenal-glands"))
      .toContainEqual({nodeId: "endocrine-system", label: "Explorar sistema endócrino (outro modelo anatômico)"});
  });

  it("reaches shared organs through the scene of another reference, in both directions", () => {
    const targets = (nodeId: string) => (describeAnatomicalDestinations(graph, scenes, nodeId) ?? []).map((destination) => destination.nodeId);
    for (const [system, context] of [["endocrine-system", "female-reproductive-system"], ["endocrine-system", "male-genital-organs"],
      ["urinary-system", "great-vessels"], ["urinary-system", "male-genital-organs"], ["digestive-system", "gastrointestinal-tract"],
      ["digestive-system", "salivary-glands"], ["endocrine-system", "cranial-endocrine-glands"],
      ["male-reproductive-system", "male-genital-organs"]] as const) {
      expect(targets(system), system).toContain(context);
      expect(targets(context), context).toContain(system);
    }
    expect(describeAnatomicalDestinations(graph, scenes, "digestive-system"))
      .toContainEqual({ nodeId: "salivary-glands", label: "Ver as glândulas salivares (mesmo referencial HRA)" });
    expect(targets("cardiovascular-system")).not.toContain("male-genital-organs");
  });

  it("never mixes reference individuals or atlases inside a scene", () => {
    const references = new Map<string, string>([
      ...hra.assets.map(({ id, sourceId }): [string, string] => [id, hra.sources[sourceId]!.reference]),
      ...dbcls.regions.map(({ id }): [string, string] => ["bp3d-" + id, "BodyParts3D"]),
      ["bp3d-neuro-deep", "BodyParts3D"],
    ]);
    for (const { nodeId, assets: composition } of internalOrgansScenes) {
      const used = new Set(composition.map(({ assetId }) => references.get(assetId)));
      expect([...used], nodeId).toHaveLength(1);
      expect(used.has(undefined), nodeId).toBe(false);
    }
    const deep = (sceneId: string) => scenes.getScene(sceneId)?.assets.find(({ assetId }) => assetId === "bp3d-neuro-deep")?.objects;
    expect(deep("cranial-endocrine-glands")).toEqual(deep("brain"));
    const used = new Set(scenes.scenes.flatMap(({ assets: composition }) => composition.map(({ assetId }) => assetId)));
    expect(published.filter(({ id }) => !used.has(id))).toEqual([]);
  });

  it("binds every BodyParts3D selection to its mesh, on the side its name declares", () => {
    for (const { id, file } of dbcls.regions) {
      const binary = readFileSync(new URL(file, publicPath));
      const gltf = JSON.parse(binary.toString("utf8", 20, 20 + binary.readUInt32LE(12))) as {
        nodes: { name: string; mesh: number }[];
        meshes: { primitives: { attributes: { POSITION: number } }[] }[];
        accessors: { min: number[]; max: number[] }[];
      };
      const declared = dbcls.structures.filter(({ region }) => region === id);
      expect(gltf.nodes.map(({ name }) => name), file).toEqual(declared.map(({ objectName }) => objectName));
      for (const { nodeId, objectName } of declared) {
        const mesh = gltf.meshes[gltf.nodes.find(({ name }) => name === objectName)!.mesh]!;
        const extents = mesh.primitives.map(({ attributes }) => gltf.accessors[attributes.POSITION]!);
        const center = (Math.min(...extents.map(({ min }) => min[0]!)) + Math.max(...extents.map(({ max }) => max[0]!))) / 2;
        // Vasos que cruzam a linha média e o tronco da coronária esquerda não servem de prova de lateralidade.
        if (/^left-(?!.*(brachiocephalic|hepatic|coronary))/.test(nodeId)) expect(center, nodeId).toBeGreaterThan(0);
        if (/^right-(?!.*(brachiocephalic|hepatic|coronary))/.test(nodeId)) expect(center, nodeId).toBeLessThan(0);
      }
    }
  });

  it("atomically loads optional regions, preserves mixed transparency and purges hidden keyboard selections", () => {
    const {runtime} = createApplicationExperience({initialNodeId:"human", mode:"explore"});
    const scene = scenes.getScene("human")!;
    const structureLists = describeLayerStructures(graph, scene);
    const state = () => describeLayers(scene, runtime.layers.getState(), structureLists);
    let notifications = 0;
    runtime.subscribe(() => { notifications++; });
    runtime.layers.showGroup("internal-heart");
    expect(notifications).toBe(1);
    runtime.layers.setTransparent("hra-heart-chambers",true);
    expect(state().groups?.systems.find(({id}) => id === "internal-heart")?.transparent).toBe("mixed");
    runtime.layers.isolateGroup("internal-heart");
    expect(state().layers.find(({id}) => id === "hra-heart-valves")?.structures?.map(x => x.nodeId)).toContain("mitral-valve");
    expect(state().layers.find(({id}) => id === "central-nervous-system")?.structures).toBeUndefined();
    runtime.layers.reset();
    expect(notifications).toBe(4);
    expect(state().layers.filter(({visible}) => visible).map(({id}) => id)).toEqual(["surface","central-nervous-system"]);
  });

  it("loads internal renal parts selectively while preserving the comparison between both kidneys", () => {
    const {runtime} = createApplicationExperience({initialNodeId:"urinary-system", mode:"explore"});
    const scene = scenes.getScene("urinary-system")!;
    const view = () => describeLayers(scene, runtime.layers.getState(), describeLayerStructures(graph, scene));
    expect(view().layers.find(({id}) => id === "hra-collecting-left")?.structures).toBeUndefined();
    runtime.layers.showGroup("renal-left", true);
    runtime.layers.isolateGroup("renal-left");
    expect(view().layers.find(({id}) => id === "hra-collecting-left")?.structures).toHaveLength(3);
    expect(view().layers.find(({id}) => id === "hra-kidney-right")?.structures).toBeUndefined();
    runtime.layers.reset();
    expect(view().layers.find(({id}) => id === "hra-kidney-right")?.structures).toHaveLength(2);
  });
});
