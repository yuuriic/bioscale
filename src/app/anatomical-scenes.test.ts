import { dbclsOrganAssets, hraOrganAssets } from "@/content/nodes/anatomy/internal-organs-data";
import { internalOrgansScenes } from "./internal-organs-scenes";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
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
  setAssetOpacity,
} from "@/rendering/assets/asset-instance";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";
import { applyCameraState } from "@/rendering/camera/apply-camera-state";
import { isOccludedOnRay, resolvePick } from "@/rendering/selection/resolve-pick";
import { hraDiscNuclei, hraDiscs } from "@/content/nodes/anatomy/hra-discs";
import { NO_INSETS } from "@/rendering/camera/framing";
import { COMPARATIVE_CAMERA, COMPARATIVE_SCENE, SCIENTIFIC_ASSETS } from "@/scientific/scenes";
import { fitScene } from "./scene-framing";
import { originalSource } from "./delivery-variants";
import { createApplicationExperience } from "./experience-config";

// Manifesto de proveniência do atlas (docs/anatomy), lido como dado de teste.
interface AtlasManifest {
  readonly regions: readonly { readonly id: string }[];
  readonly bones: readonly { readonly nodeId: string; readonly objectName: string; readonly region: string; readonly fma: string }[];
}
const atlasManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../docs/anatomy/bodyparts3d-skeleton.v1.json", import.meta.url)), "utf8"),
) as AtlasManifest;
interface MuscleManifest {
  readonly regions: readonly { readonly id: string }[];
  readonly structures: readonly { readonly nodeId: string; readonly objectName: string; readonly region: string; readonly fma: string }[];
}
const muscleManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../docs/anatomy/bodyparts3d-muscles.v1.json", import.meta.url)), "utf8"),
) as MuscleManifest;
interface NeuralOutput {
  readonly id: string;
  readonly file: string;
  readonly sha256: string;
  readonly bytes: number;
}
interface NeuralBinding {
  readonly nodeId: string;
  readonly objectName: string;
  readonly region: string;
  readonly kind: string;
  readonly fma: string;
  readonly parts: readonly { readonly element: string }[];
}
const neuralManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../docs/anatomy/bodyparts3d-nervous-system.v1.json", import.meta.url)), "utf8"),
) as { regions: readonly NeuralOutput[]; structures: readonly NeuralBinding[] };
const spinalManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../docs/anatomy/hra-spinal-regions.v1.json", import.meta.url)), "utf8"),
) as { regions: readonly (NeuralOutput & { segments: readonly {
  nodeId: string; objectName: string; uberon: string;
}[] })[] };
const NEURAL_SCENES = ["central-nervous-system", "brain", "peripheral-nervous-system"];

// Os assets reais das cenas, carregados pelo GLTFLoader do Three.js em Node
// (sem WebGL). Liga a composição espacial, os objetos selecionáveis e a
// calibração das câmeras aos arquivos publicados, sem fit automático.
const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));
const { scenes, assets, graph, transitions } = createApplicationExperience();
const INTERNAL_ASSET_IDS = new Set<string>([...hraOrganAssets, ...dbclsOrganAssets].map(([id]) => id));
// Os objetos destas cenas são conferidos em internal-organs-scenes.test.ts.
const INTERNAL_SCENES = new Set(internalOrgansScenes.map(({ nodeId }) => nodeId));
const HRA_EXPANSION_ASSETS = ["human-pelvis-reference", "human-left-knee", "human-right-knee", "human-intervertebral-disks"];

/** Viewports de referência (ARCHITECTURE.md §27): desktop e celular. */
const VIEWPORTS = [
  { name: "desktop 1440×900", width: 1440, height: 900 },
  { name: "mobile 390×844", width: 390, height: 844 },
] as const;

/**
 * Correspondência verificada de cada objeto selecionável com um termo de
 * ontologia (docs/ASSETS.md): para os arquivos do HRA, o crosswalk oficial
 * (nome do objeto → UBERON); para a reconstrução do NeuroMorpho.Org, o tipo
 * SWC de origem (soma, dendrito, axônio → GO); para o esquema do tecido, o
 * tipo de célula ou estrutura desenhado (CL, GO).
 */
const HRA_CROSSWALK: Readonly<Record<string, string>> = {
  VH_M_skin: "UBERON:0002097",
  VH_M_spinal_cord: "UBERON:0002240",
};
const OBJECT_TERMS: Readonly<Record<string, string>> = {
  VH_M_spinal_cord: HRA_CROSSWALK.VH_M_spinal_cord!,
  neuron_soma: "GO:0043025",
  neuron_dendrites: "GO:0030425",
  neuron_axon: "GO:0030424",
  neurons: "CL:0000540",
  glia: "CL:0000125",
  axons: "GO:0030424",
  // Esquemas intracelulares (Bloco 05): a estrutura desenhada pelo gerador.
  plasma_membrane: "GO:0005886",
  dendrites: "GO:0030425",
  axon: "GO:0030424",
  nucleus: "GO:0005634",
  rough_endoplasmic_reticulum: "GO:0005791",
  golgi_apparatus: "GO:0005794",
  mitochondria: "GO:0005739",
  nuclear_envelope: "GO:0005635",
  nuclear_pores: "GO:0005643",
  chromatin: "GO:0000785",
  nucleolus: "GO:0005730",
  // Bloco 06A.
  chromatin_territories: "GO:0000785",
  condensed_chromosome: "GO:0005694",
  // Bloco 06B: o nucleossomo da estrutura 6KE9 (GO:0000786) não é declarado
  // como objeto: suas partes são (DNA e histonas, sem termo de ontologia no
  // grafo; ver "molecular structures (Block 06B)").
};

const loaded = new Map<string, GLTF>();
const bounds = new Map<string, Box3>();

function load(source: string): Promise<GLTF> {
  const bytes = readFileSync(`${PUBLIC}${source}`);
  const loader = new GLTFLoader();
  configureGltfLoader(loader);
  return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
}

// Os arquivos entregues ao navegador, comprimidos ou não (ADR 0018).
beforeAll(async () => {
  for (const { assetId, source } of assets.assets) {
    const gltf = await load(source);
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

  it("uses the simplified mesh without moving the skin node out of the HRA frame", () => {
    const [mesh] = meshesOf(loaded.get("human-body-surface")!.scene);
    expect(mesh?.name).toBe("VH_M_skin");
    expect(mesh?.position.toArray()).toEqual([0, 0, 0]);
    expect(mesh?.quaternion.toArray()).toEqual([0, 0, 0, 1]);
    expect(mesh?.scale.toArray()).toEqual([1, 1, 1]);
    expect(mesh?.geometry.getAttribute("position").count).toBe(186_568);
    expect(mesh?.geometry.getIndex()?.count).toBe(373_132 * 3);
  });
});

describe("contact shadow", () => {
  it("belongs only to the model that stands, just under its feet: one under each, one around both", () => {
    const standing = assets.assets.filter(({ contactShadows }) => contactShadows !== undefined);
    expect(standing.map(({ assetId }) => assetId)).toEqual(["human-body-surface"]);
    const [around, left, right] = standing[0]!.contactShadows!;
    const box = bounds.get("human-body-surface")!;
    const [leftFoot, rightFoot] = [new Box3(), new Box3()];
    for (const mesh of meshesOf(loaded.get("human-body-surface")!.scene)) {
      const position = mesh.geometry.getAttribute("position");
      for (let i = 0; i < position.count; i++) {
        const vertex = new Vector3().fromBufferAttribute(position, i);
        if (vertex.y < box.min.y + 0.04) {
          (vertex.x < 0 ? leftFoot : rightFoot).expandByPoint(vertex);
        }
      }
    }
    const both = leftFoot.clone().union(rightFoot);
    for (const [shadow, foot] of [[around!, both], [left!, leftFoot], [right!, rightFoot]] as const) {
      const [x, y, z] = shadow.center;
      expect(y).toBeLessThan(box.min.y);
      expect(y).toBeGreaterThan(box.min.y - 0.005);
      expect(x - shadow.radii[0]).toBeLessThan(foot.min.x);
      expect(x + shadow.radii[0]).toBeGreaterThan(foot.max.x);
      expect(z - shadow.radii[1]).toBeLessThan(foot.min.z);
      expect(z + shadow.radii[1]).toBeGreaterThan(foot.max.z);
    }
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

describe("neuroanatomical source geometry", () => {
  it("preserves every HRA segment's vertices, normals, indices and world-space transform", async () => {
    // Originais: a variante de entrega reordena os vértices (delivery-variants.test.ts).
    const fromSource = async (assetId: string) => (await load(originalSource(assets.getAsset(assetId)!.source))).scene;
    const original = await fromSource("human-spinal-cord");
    original.updateMatrixWorld(true);
    for (const { id, segments } of spinalManifest.regions) {
      const region = await fromSource(`hra-spinal-${id}`);
      region.updateMatrixWorld(true);
      expect(meshesOf(region).map(({ name }) => name).sort()).toEqual(segments.map(({ objectName }) => objectName).sort());
      for (const { objectName } of segments) {
        const from = original.getObjectByName(objectName) as Mesh;
        const to = region.getObjectByName(objectName) as Mesh;
        expect(to.matrixWorld.elements, objectName).toEqual(from.matrixWorld.elements);
        for (const attribute of ["position", "normal"] as const) {
          const a = from.geometry.getAttribute(attribute);
          const b = to.geometry.getAttribute(attribute);
          const packed = (value: typeof a) => Array.from({ length: value.count }, (_, i) =>
            [value.getX(i), value.getY(i), value.getZ(i)]);
          expect(packed(b), objectName).toEqual(packed(a));
        }
        expect(Array.from(to.geometry.index!.array), objectName).toEqual(Array.from(from.geometry.index!.array));
      }
    }
  });

  it("pins all 13 published GLBs and includes each of the 90 DBCLS elements in one region only", () => {
    const anatomy = "/assets/models/anatomy/nervous-system/";
    for (const { file, bytes, sha256 } of [...neuralManifest.regions, ...spinalManifest.regions]) {
      const data = readFileSync(PUBLIC + anatomy + file.split("/").at(-1));
      expect(data.byteLength, file).toBe(bytes);
      expect(createHash("sha256").update(data).digest("hex"), file).toBe(sha256);
    }
    const elements = neuralManifest.structures.flatMap(({ parts }) => parts.map(({ element }) => element));
    expect(elements).toHaveLength(90);
    expect(new Set(elements).size).toBe(90);
  });

  it("preserves orbit laterality and centers each new camera on its declared mesh bounds", () => {
    for (const { nodeId, assets: composition, camera } of scenes.scenes.filter(({ nodeId }) => NEURAL_SCENES.includes(nodeId))) {
      const box = new Box3();
      composition.forEach(({ assetId }) => box.union(bounds.get(assetId)!));
      expect(box.getCenter(new Vector3()).distanceTo(new Vector3(...camera.target)), nodeId).toBeLessThan(0.01);
    }
    expect(bounds.get("bp3d-neuro-orbit-left")!.getCenter(new Vector3()).x).toBeGreaterThan(0);
    expect(bounds.get("bp3d-neuro-orbit-right")!.getCenter(new Vector3()).x).toBeLessThan(0);
  });

  it("picks the thin left trochlear nerve at a visible triangle and ignores its hidden layer", () => {
    const definition = scenes.getScene("peripheral-nervous-system")!;
    const scene = new Scene();
    const roots = definition.assets.filter(({ layerId }) => layerId !== "orbit-ciliary").map(({ assetId, objects }) => {
      const instance = createAssetInstance(loaded.get(assetId)!.scene, objects);
      setAssetInteractive(instance, true);
      const layer = new Group();
      layer.add(instance.root);
      scene.add(layer);
      return layer;
    });
    const target = scene.getObjectByName("FMA_50882") as Mesh;
    scene.updateMatrixWorld(true);
    const origin = new Vector3(...definition.camera.position);
    const raycaster = new Raycaster();
    const { geometry } = target;
    const indices = geometry.index!;
    const positions = geometry.getAttribute("position");
    const vertex = (i: number) => new Vector3().fromBufferAttribute(positions, indices.getX(i));
    const pick = () => resolvePick(
      raycaster.intersectObjects(roots, true),
      (distance) => isOccludedOnRay(raycaster.ray, scene, distance),
    );
    let hit = false;
    for (let triangle = 0; triangle < indices.count; triangle += 9) {
      const center = vertex(triangle).add(vertex(triangle + 1)).add(vertex(triangle + 2))
        .divideScalar(3).applyMatrix4(target.matrixWorld);
      raycaster.set(origin, center.sub(origin).normalize());
      if (pick() === "left-trochlear-nerve") {
        hit = true;
        break;
      }
    }
    expect(hit).toBe(true);
    roots[0]!.visible = false;
    expect(pick()).not.toBe("left-trochlear-nerve");
  });
});

describe("selectable objects declared by the scenes", () => {
  const declared = scenes.scenes.flatMap((scene) =>
    scene.assets.flatMap(({ assetId, objects = [] }) =>
      objects.map((object) => ({ sceneId: scene.nodeId, assetId, ...object })),
    ),
  );

  it("declares the selectable objects of every scene", () => {
    const hra = declared.filter(({ assetId }) => HRA_EXPANSION_ASSETS.includes(assetId));
    const atlas = declared.filter(({ sceneId }) => sceneId === "skeletal-system");
    const muscles = declared.filter(({ sceneId }) => sceneId === "muscular-system");
    const integrated = declared.filter(({ sceneId }) => sceneId === "musculoskeletal-system");
    const integratedHead = declared.filter(({ sceneId }) => sceneId === "head-neuroanatomy");
    expect(declared.filter((binding) => !hra.includes(binding) && !atlas.includes(binding) &&
      !muscles.includes(binding) && !integrated.includes(binding) && !integratedHead.includes(binding)
      && binding.sceneId !== "anatomy" && !NEURAL_SCENES.includes(binding.sceneId) && !INTERNAL_SCENES.has(binding.sceneId) && !INTERNAL_ASSET_IDS.has(binding.assetId))
      .map(({ sceneId, name, nodeId }) => [sceneId, name, nodeId])).toEqual([
      ["human", "VH_M_spinal_cord", "spinal-cord"],
      ["spinal-cord", "VH_M_spinal_cord", "spinal-cord"],
      ["nervous-tissue", "neurons", "neuron"],
      ["nervous-tissue", "glia", "neuroglia"],
      ["nervous-tissue", "axons", "axon"],
      ["neuronal-cell-body", "plasma_membrane", "plasma-membrane"],
      ["neuronal-cell-body", "dendrites", "dendrite"],
      ["neuronal-cell-body", "axon", "axon"],
      ["neuronal-cell-body", "nucleus", "nucleus"],
      ["neuronal-cell-body", "rough_endoplasmic_reticulum", "rough-endoplasmic-reticulum"],
      ["neuronal-cell-body", "golgi_apparatus", "golgi-apparatus"],
      ["neuronal-cell-body", "mitochondria", "mitochondrion"],
      ["nucleus", "nuclear_envelope", "nuclear-envelope"],
      ["nucleus", "nuclear_pores", "nuclear-pore-complex"],
      ["nucleus", "chromatin", "chromatin"],
      ["nucleus", "nucleolus", "nucleolus"],
      ["chromatin", "chromatin_territories", "chromatin"],
      ["chromosome", "condensed_chromosome", "chromosome"],
      ["nucleosome", "nucleosomal_dna", "dna"],
      ["nucleosome", "histone_h3", "histone-h3"],
      ["nucleosome", "histone_h4", "histone-h4"],
      ["nucleosome", "histone_h2a", "histone-h2a"],
      ["nucleosome", "histone_h2b", "histone-h2b"],
      ["dna", "dna_strand_I", "sugar-phosphate-backbone"],
      ["dna", "dna_strand_J", "sugar-phosphate-backbone"],
      ["dna", "dna_bases", "nucleobase"],
    ]);
    expect(hra.filter(({ assetId }) => assetId === "human-pelvis-reference").map(({ nodeId }) => nodeId)).toEqual([
      "bony-pelvis", "sacrum", "coccyx", "ilium", "pubis", "ischium",
    ]);
    for (const side of ["left", "right"]) {
      expect(hra.filter(({ assetId }) => assetId === `human-${side}-knee`).map(({ nodeId }) => nodeId)).toEqual(
        ["knee", "femur", "tibia", "fibula", "patella"].map((part) => `${side}-${part}`),
      );
    }
    expect(hra.filter(({ assetId }) => assetId === "human-intervertebral-disks").map(({ name, nodeId }) => [name, nodeId]))
      .toEqual([
        ["VH_M_intervertebral_disk", "intervertebral-disks"],
        ...hraDiscs.map(([nodeId, , name]) => [name, nodeId]),
        ...hraDiscNuclei.map(([name]) => [name, "intervertebral-disks"]),
      ]);
    expect(atlas.map(({ assetId, name, nodeId }) => [assetId, name, nodeId]).sort()).toEqual(
      atlasManifest.bones.map(({ region, objectName, nodeId }) => [`bp3d-${region}`, objectName, nodeId]).sort(),
    );
    expect(muscles.map(({ assetId, name, nodeId }) => [assetId, name, nodeId]).sort()).toEqual(
      muscleManifest.structures.map(({ region, objectName, nodeId }) => [`bp3d-muscles-${region}`, objectName, nodeId]).sort(),
    );
    expect(integrated.map(({ assetId, name, nodeId }) => [assetId, name, nodeId])).toEqual(
      [...atlas, ...muscles].map(({ assetId, name, nodeId }) => [assetId, name, nodeId]),
    );
    expect(new Set(integrated.map(({ nodeId }) => nodeId)).size).toBe(596);
    const mappings = (rows: typeof declared) => rows.map(({ assetId, name, nodeId }) => [assetId, name, nodeId]);
    expect(mappings(integratedHead)).toEqual(mappings([
      ...atlas.filter(({ assetId }) => assetId === "bp3d-skull"),
      ...muscles.filter(({ assetId }) => assetId === "bp3d-muscles-head"),
      ...declared.filter(({ sceneId }) => sceneId === "brain" || sceneId === "peripheral-nervous-system"),
    ]));
    expect(new Set(integratedHead.map(({ nodeId }) => nodeId)).size).toBe(138);
  });

  it("binds each of the 94 new selectable structures to its authoritative object exactly once", () => {
    const targets = declared.filter(({ sceneId }) => NEURAL_SCENES.includes(sceneId));
    expect(targets.map(({ sceneId, assetId, name, nodeId }) => [sceneId, assetId, name, nodeId]).sort()).toEqual([
      ...spinalManifest.regions.flatMap(({ id, segments }) => segments.map(({ objectName, nodeId }) =>
        ["central-nervous-system", `hra-spinal-${id}`, objectName, nodeId])),
      ...neuralManifest.structures.map(({ kind, region, objectName, nodeId }) => [
        kind === "central" ? "brain" : "peripheral-nervous-system", `bp3d-neuro-${region}`, objectName, nodeId,
      ]),
    ].sort());
    expect(NEURAL_SCENES.map((id) => targets.filter(({ sceneId }) => sceneId === id).length)).toEqual([30, 33, 31]);
    expect(new Set(targets.map(({ nodeId }) => nodeId)).size).toBe(94);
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

  it("maps each object to the node whose ontology term the object's source gives it", () => {
    // Objetos moleculares: a correspondência vem das cadeias do depósito PDB
    // (testada em "molecular structures (Block 06B)"), não de uma ontologia.
    const skeletalTerms = Object.fromEntries([
      ...atlasManifest.bones.map(({ objectName, fma }) => [objectName, fma]),
      ...muscleManifest.structures.map(({ objectName, fma }) => [objectName, fma]),
      ...neuralManifest.structures.map(({ objectName, fma }) => [objectName, fma]),
      ...spinalManifest.regions.flatMap(({ segments }) => segments.map(({ objectName, uberon }) => [objectName, uberon])),
      ...hraDiscs.map(([, , name, term]) => [name, term]),
      ["VH_M_intervertebral_disk", "UBERON:0001066"],
      ["VH_M_pelvis", "UBERON:0001270"], ["VH_M_sacrum", "UBERON:0003690"], ["VH_M_coccyx", "UBERON:0001350"],
      ["VH_M_ilium", "UBERON:0001273"], ["VH_M_pubis", "UBERON:0001275"], ["VH_M_ischium", "UBERON:0001274"],
      ["VH_M_knee_L", "FMA:24978"], ["VH_M_knee_R", "FMA:24977"],
      ["VH_M_femur_L", "FMA:24475"], ["VH_M_femur_R", "FMA:24474"],
      ["VH_M_tibia_L", "FMA:24478"], ["VH_M_tibia_R", "FMA:24477"],
      ["VH_M_fibula_L", "FMA:24481"], ["VH_M_fibula_R", "FMA:24480"],
      ["VH_M_patella_L", "FMA:24487"], ["VH_M_patella_R", "FMA:24486"],
    ]);
    for (const { name, nodeId } of declared.filter(({ sceneId, assetId }) => sceneId !== "nucleosome" && sceneId !== "dna" && !INTERNAL_SCENES.has(sceneId) && !INTERNAL_ASSET_IDS.has(assetId))) {
      const terms = graph.getNode(nodeId)?.externalIds?.map((x) => x.id) ?? [];
      const disc = hraDiscNuclei.find(([mesh]) => mesh === name);
      const term = disc ? "UBERON:0001066" : OBJECT_TERMS[name] ?? skeletalTerms[name];
      expect(term, name).toBeDefined();
      expect(terms, `${name} → ${nodeId}`).toContain(term);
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
    "nervous-tissue": ["nervous-tissue-neurons", "nervous-tissue-glia", "nervous-tissue-axons"],
    // O corpo celular é enquadrado pela membrana, pelo núcleo e pelas organelas;
    // os prolongamentos truncados podem sair do quadro.
    "neuronal-cell-body": [
      "neuronal-soma-surface",
      "neuronal-soma-nucleus",
      "neuronal-soma-rough-er",
      "neuronal-soma-golgi",
      "neuronal-soma-mitochondria",
    ],
    nucleus: ["nucleus-envelope", "nucleus-chromatin", "nucleus-nucleolus"],
    chromatin: ["interphase-chromatin"],
    chromosome: ["condensed-chromosome"],
    // As duas vistas preservam o mesmo centro de rotação da partícula.
    nucleosome: ["nucleosome-6ke9-dna", "nucleosome-6ke9-histones"],
    dna: ["nucleosome-6ke9-dna", "nucleosome-6ke9-histones"],
    "skeletal-system": atlasManifest.regions.map(({ id }) => `bp3d-${id}`),
    // Todas as camadas, inclusive as inicialmente ocultas: a câmera enquadra o atlas inteiro.
    "muscular-system": muscleManifest.regions.map(({ id }) => `bp3d-muscles-${id}`),
    "musculoskeletal-system": [
      ...atlasManifest.regions.map(({ id }) => `bp3d-${id}`),
      ...muscleManifest.regions.map(({ id }) => `bp3d-muscles-${id}`),
    ],
  };
  /**
   * Ocupação vertical mínima. O esquema do tecido é largo demais para ocupar
   * mais da metade da altura em paisagem e ainda caber na largura em retrato
   * com o mesmo enquadramento. Corpo celular e núcleo são quase tão largos
   * quanto altos: a largura de um celular em retrato limita a altura ocupada.
   */
  const minimumHeight: Readonly<Record<string, number>> = {
    "nervous-tissue": 0.5,
    "neuronal-cell-body": 0.45,
    nucleus: 0.35,
    chromatin: 0.5,
    "skeletal-system": 0.5,
    "muscular-system": 0.5,
    "musculoskeletal-system": 0.5,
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
        if (sceneId === "nucleosome" || sceneId === "dna") {
          // O fragmento curvado é quase quadrado. No retrato, quem limita é a largura.
          // O preset comum precisa caber e a pose efetiva precisa preencher a área útil.
          expect(extent("x") * width / height).toBeGreaterThan(0.33);
          const scene = scenes.getScene(sceneId)!;
          applyCameraState(camera, fitScene(scene, { width, height, insets: NO_INSETS }));
          camera.updateMatrixWorld();
          const visible = new Box3();
          for (const { assetId } of scene.assets) {
            loaded.get(assetId)!.scene.traverse((mesh) => {
              if (!(mesh instanceof Mesh)) return;
              const vertices = mesh.geometry.getAttribute("position");
              for (let i = 0; i < vertices.count; i++) {
                visible.expandByPoint(new Vector3().fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld).project(camera));
              }
            });
          }
          expect(visible.min.z).toBeGreaterThan(-1);
          expect(visible.max.z).toBeLessThan(1);
          expect(Math.max(-visible.min.x, visible.max.x, -visible.min.y, visible.max.y)).toBeLessThan(0.9);
          const size = visible.getSize(new Vector3());
          // Fração de tela medida nos vértices projetados de 6KE9. A caixa da vista
          // inclui espaço vazio nas extremidades, sobretudo em torno das histonas.
          const fill = width > height
            ? { nucleosome: 0.6972, dna: 0.7015 }
            : { nucleosome: 0.7772, dna: 0.7796 };
          expect(Math.max(size.x, size.y) / 2).toBeCloseTo(fill[sceneId], 3);
        } else {
          expect(extent("y")).toBeGreaterThan(minimumHeight[sceneId] ?? 0.55);
        }
      });
    });
  }
});

describe("anatomical picking with the real assets", () => {
  /** Cena `human` montada como no rendering: cada asset numa layer, sem transformações. */
  function humanScene() {
    const human = scenes.getScene("human")!;
    const scene = new Scene();
    const instances = human.assets.filter(({ layerId }) =>
      !human.layers.find(({ id }) => id === layerId)?.initiallyHidden,
    ).map(({ assetId, objects }) => {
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
    setAssetOpacity(fixture.skin, 0.3);
    expect(clickOnCord(fixture)).toBe("spinal-cord");
  });

  it("reveals a selectable ventricle through transparent skin and excludes a hidden heart layer", () => {
    const { scene, skin } = humanScene();
    const { objects } = scenes.getScene("human")!.assets.find(({ assetId }) => assetId === "hra-heart-chambers")!;
    const heart = createAssetInstance(loaded.get("hra-heart-chambers")!.scene, objects);
    setAssetInteractive(heart, true);
    const layer = new Group();
    layer.add(heart.root);
    scene.add(layer);
    scene.updateMatrixWorld(true);
    const ventricle = heart.root.getObjectByName("VH_M_heart_left_ventricle")!;
    const target = new Box3().setFromObject(ventricle).getCenter(new Vector3());
    const ray = new Raycaster(new Vector3(target.x, target.y, 3), new Vector3(0, 0, -1));
    const pickHeart = () => resolvePick(ray.intersectObject(heart.root, true), (distance) => isOccludedOnRay(ray.ray, scene, distance));
    expect(pickHeart()).toBeUndefined();
    setAssetOpacity(skin, 0.3);
    // Neste raio, a parte anterior do ventrículo direito recobre o esquerdo.
    expect(pickHeart()).toBe("right-ventricle");
    layer.visible = false;
    expect(pickHeart()).toBeUndefined();
  });
});

describe("scale transitions focus on the content of the origin scene", () => {
  const verticesOf = (assetId: string) => {
    const points: Vector3[] = [];
    for (const mesh of meshesOf(loaded.get(assetId)!.scene)) {
      mesh.updateWorldMatrix(true, false);
      const position = mesh.geometry.getAttribute("position");
      for (let i = 0; i < position.count; i += 1) {
        points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld));
      }
    }
    return points;
  };

  it("descends from the body and from the spinal cord into a point on the cord", () => {
    const cord = verticesOf("human-spinal-cord");
    for (const { from, focus } of transitions.filter(({ from: origin }) => origin === "human" || origin === "spinal-cord")) {
      const nearest = Math.min(...cord.map((vertex) => vertex.distanceTo(new Vector3(...focus))));
      expect(nearest, from).toBeLessThan(0.012); // dentro do raio da medula (~1 cm)
    }
  });

  it("descends from the tissue into the cell body of the featured schematic neuron", () => {
    const transition = transitions.find(({ to }) => to === "neuron")!;
    const focus = new Vector3(...transition.focus);
    // O corpo celular em destaque é uma esfera de raio 0,095 centrada no foco.
    const onSoma = verticesOf("nervous-tissue-neurons").filter(
      (vertex) => Math.abs(vertex.distanceTo(focus) - 0.095) < 1e-4,
    );
    expect(onSoma.length).toBeGreaterThanOrEqual(150);
  });
});

describe("scale transitions into the intracellular schematics (Block 05)", () => {
  const verticesOfObject = (assetId: string, name: string) => {
    const points: Vector3[] = [];
    const object = loaded.get(assetId)!.scene.getObjectByName(name)!;
    object.updateWorldMatrix(true, true);
    object.traverse((child) => {
      if (child instanceof Mesh) {
        const position = child.geometry.getAttribute("position");
        for (let i = 0; i < position.count; i += 1) {
          points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld));
        }
      }
    });
    return points;
  };

  it("blocks the human motor neuron with no mesh or implied physical transition to its soma", () => {
    const blocked = scenes.getScene("neuron")!;
    expect(blocked.assets).toEqual([]);
    expect(blocked.capabilities).toEqual([]);
    expect(blocked.representation).toMatchObject({ note: expect.stringContaining("indisponível") });
    expect(transitions.some(({ from, to }) => from === "neuron" || to === "neuronal-cell-body")).toBe(false);
    expect(assets.getAsset("rat-spinal-motoneuron")).toBeUndefined();
    expect(assets.assets.some(({ source }) => source.includes("nmo32021"))).toBe(false);
  });

  it("keeps the measured rat soma and neurites only in the species comparison, without organelles", async () => {
    const rat = SCIENTIFIC_ASSETS.getAsset("rat-spinal-motoneuron")!;
    expect(COMPARATIVE_SCENE.assets).toEqual([{
      assetId: rat.assetId,
      objects: [
        { name: "neuron_soma", nodeId: "neuronal-cell-body" },
        { name: "neuron_dendrites", nodeId: "dendrite" },
        { name: "neuron_axon", nodeId: "axon" },
      ],
    }]);
    expect(COMPARATIVE_SCENE.representation).toMatchObject({ origin: expect.stringContaining("Rattus norvegicus") });
    const { scene } = await load(rat.source);
    for (const { name, nodeId } of COMPARATIVE_SCENE.assets[0]!.objects!) {
      expect(scene.getObjectByName(name)).toBeDefined();
      expect(graph.getNode(nodeId)?.externalIds?.map((term) => term.id)).toContain(OBJECT_TERMS[name]);
    }
    scene.traverse((object) => {
      expect(object.name).not.toMatch(/nucle|mitochond|golgi|reticul/i);
    });
    const soma = meshesOf(scene.getObjectByName("neuron_soma")!);
    const vertices: Vector3[] = [];
    scene.updateMatrixWorld(true);
    for (const mesh of soma) {
      const positions = mesh.geometry.getAttribute("position");
      for (let i = 0; i < positions.count; i++) {
        vertices.push(new Vector3().fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld));
      }
    }
    const center = vertices.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(vertices.length);
    const measured = new Vector3(-0.0032, 0.0121, -0.0225);
    expect(center.distanceTo(measured)).toBeLessThan(1e-4);
    expect(new Box3().setFromPoints(vertices).containsPoint(measured)).toBe(true);
    // No comparativo o recorte do canvas móvel é 1,1, não o aspecto da tela inteira.
    for (const aspect of [1.1, 1440 / 900]) {
      const camera = new PerspectiveCamera(75, aspect, 0.1, 1000);
      applyCameraState(camera, COMPARATIVE_CAMERA);
      camera.updateMatrixWorld();
      const projected = new Box3();
      for (const mesh of meshesOf(scene)) {
        const position = mesh.geometry.getAttribute("position");
        for (let i = 0; i < position.count; i++) {
          projected.expandByPoint(new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).project(camera));
        }
      }
      expect(Math.max(-projected.min.x, projected.max.x)).toBeLessThan(0.9);
      expect(Math.max(-projected.min.y, projected.max.y)).toBeLessThan(0.95);
      expect(projected.max.y - projected.min.y).toBeGreaterThan(1.7);
    }
  });

  it("descends from the cell body scheme into the center of its schematic nucleus", () => {
    const transition = transitions.find(({ to }) => to === "nucleus")!;
    expect(transition.from).toBe("neuronal-cell-body");
    const focus = new Vector3(...transition.focus);
    const distances = verticesOfObject("neuronal-soma-nucleus", "nucleus_envelope").map((vertex) => vertex.distanceTo(focus));
    expect(Math.min(...distances)).toBeGreaterThan(0.29);
    expect(Math.max(...distances)).toBeLessThan(0.36);
  });
});

describe("intracellular schematics (Block 05)", () => {
  const SOMA_CUT_Z = 0.25;
  const NUCLEUS_CUT_Z = 0.22;
  const pointsOf = (assetId: string, name?: string) => {
    const root = loaded.get(assetId)!.scene;
    const object = name === undefined ? root : root.getObjectByName(name)!;
    object.updateWorldMatrix(true, true);
    const points: Vector3[] = [];
    object.traverse((child) => {
      if (child instanceof Mesh) {
        const position = child.geometry.getAttribute("position");
        for (let i = 0; i < position.count; i += 1) {
          points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld));
        }
      }
    });
    return points;
  };
  const sample = (points: readonly Vector3[], count: number) =>
    points.filter((_, i) => i % Math.max(1, Math.floor(points.length / count)) === 0);
  /** Um raio horizontal, para fora, a partir de cada ponto amostrado encontra a membrana (abaixo do corte, ela é fechada). */
  const enclosedBy = (points: readonly Vector3[], shell: Object3D) =>
    points.every((point) => {
      const direction = new Vector3(point.x, point.y, 0).normalize();
      return new Raycaster(point, direction).intersectObject(shell, true).length > 0;
    });

  it("opens the membrane and the nuclear envelope only by a flat frontal cut, drawn as a separate cut face", () => {
    expect(Math.max(...pointsOf("neuronal-soma-surface", "plasma_membrane_surface").map((p) => p.z))).toBeLessThanOrEqual(SOMA_CUT_Z + 1e-6);
    for (const p of pointsOf("neuronal-soma-surface", "plasma_membrane_cut_face")) {
      expect(Math.abs(p.z - SOMA_CUT_Z)).toBeLessThan(1e-6);
    }
    expect(Math.max(...pointsOf("nucleus-envelope", "nuclear_membranes").map((p) => p.z))).toBeLessThanOrEqual(NUCLEUS_CUT_Z + 1e-6);
    for (const p of pointsOf("nucleus-envelope", "nuclear_envelope_cut_face")) {
      expect(Math.abs(p.z - NUCLEUS_CUT_Z)).toBeLessThan(1e-6);
    }
  });

  it("keeps the organelles inside the cell body, behind the cut and away from the axon hillock", () => {
    const axon = pointsOf("neuronal-soma-processes", "axon");
    const axonDirection = axon.reduce((sum, p) => sum.add(p), new Vector3()).normalize();
    const membrane = loaded.get("neuronal-soma-surface")!.scene.getObjectByName("plasma_membrane_surface")!;
    for (const assetId of ["neuronal-soma-rough-er", "neuronal-soma-golgi", "neuronal-soma-mitochondria"]) {
      const points = pointsOf(assetId);
      expect(Math.max(...points.map((p) => p.z)), assetId).toBeLessThan(SOMA_CUT_Z);
      // Cone de implantação: livre de ribossomos e da maioria das organelas (Neuroscience Online).
      expect(Math.min(...points.map((p) => p.angleTo(axonDirection))), assetId).toBeGreaterThan(0.6);
      expect(enclosedBy(sample(points, 150), membrane), assetId).toBe(true);
    }
  });

  it("draws the nucleus as a non-spherical body and places chromatin and nucleolus inside the inner membrane", () => {
    const center = new Vector3(0.03, 0.05, 0);
    const radii = pointsOf("neuronal-soma-nucleus", "nucleus_envelope").map((p) => p.distanceTo(center));
    expect(Math.max(...radii) / Math.min(...radii)).toBeGreaterThan(1.05);
    const membranes = loaded.get("nucleus-envelope")!.scene.getObjectByName("nuclear_membranes")!;
    for (const assetId of ["nucleus-chromatin", "nucleus-nucleolus"]) {
      const points = pointsOf(assetId);
      expect(Math.max(...points.map((p) => p.z)), assetId).toBeLessThan(NUCLEUS_CUT_Z);
      expect(enclosedBy(sample(points, 200), membranes), assetId).toBe(true);
    }
  });

  it("represents interphase chromatin as a single object, without individual chromosomes", () => {
    expect(loaded.get("nucleus-chromatin")!.scene.children.map((child) => child.name)).toEqual(["chromatin"]);
    // Só a cena do cromossomo (Bloco 06A) desenha um cromossomo condensado.
    for (const assetId of assets.assets.map((asset) => asset.assetId).filter((id) => id !== "condensed-chromosome")) {
      loaded.get(assetId)!.scene.traverse((object) => {
        expect(object.name, assetId).not.toMatch(/chromosom/i);
      });
    }
  });

  /** Cena montada como no rendering: cada asset numa layer, interativo quando declara objetos. */
  function mountScene(sceneId: string) {
    const definition = scenes.getScene(sceneId)!;
    const scene = new Scene();
    const layers = new Map<string, Group>();
    const instances = new Map<string, ReturnType<typeof createAssetInstance>>();
    for (const { assetId, layerId, objects } of definition.assets) {
      const instance = createAssetInstance(loaded.get(assetId)!.scene, objects);
      setAssetInteractive(instance, (objects ?? []).length > 0);
      const layer = layers.get(layerId ?? "") ?? new Group();
      layers.set(layerId ?? "", layer);
      layer.add(instance.root);
      scene.add(layer);
      instances.set(assetId, instance);
    }
    scene.updateMatrixWorld(true);
    return { scene, layers, instances };
  }

  function pick(mounted: ReturnType<typeof mountScene>, from: Vector3, toward: Vector3) {
    const raycaster = new Raycaster(from, toward.clone().sub(from).normalize());
    const intersections = raycaster.intersectObjects([...mounted.instances.values()].map((instance) => instance.root), true);
    return resolvePick(intersections, (distance) => isOccludedOnRay(raycaster.ray, mounted.scene, distance));
  }

  it("selects the nucleus through the illustrative opening, and the membrane when the opening faces away", () => {
    const camera = new Vector3(...scenes.getScene("neuronal-cell-body")!.camera.position);
    const nucleusCenter = new Vector3(0.03, 0.05, 0);
    const mounted = mountScene("neuronal-cell-body");
    expect(pick(mounted, camera, nucleusCenter)).toBe("nucleus");
    const behind = new Vector3(0.03, 0.05, -6);
    expect(pick(mounted, behind, nucleusCenter)).toBe("plasma-membrane");
    // Com a membrana transparente, a política de picking a atravessa.
    setAssetOpacity(mounted.instances.get("neuronal-soma-surface")!, 0.3);
    expect(pick(mounted, behind, nucleusCenter)).toBe("nucleus");
  });

  it("selects the nucleolus once the chromatin layer is hidden, and a nuclear pore on the envelope", () => {
    const camera = new Vector3(...scenes.getScene("nucleus")!.camera.position);
    const mounted = mountScene("nucleus");
    const nucleolusCenter = new Box3().setFromObject(loaded.get("nucleus-nucleolus")!.scene).getCenter(new Vector3());
    mounted.layers.get("chromatin")!.visible = false;
    expect(pick(mounted, camera, nucleolusCenter)).toBe("nucleolus");
    mounted.layers.get("chromatin")!.visible = true;
    // O ponto mais externo em +X de um canal de poro, visto de fora do núcleo.
    const porePoint = pointsOf("nucleus-envelope", "nuclear_pore_channels").reduce((best, p) => (p.x > best.x ? p : best));
    const outside = porePoint.clone().multiplyScalar(1.5);
    expect(pick(mounted, outside, porePoint.clone().multiplyScalar(0.99))).toBe("nuclear-pore-complex");
  });
});

describe("chromatin and chromosome schematics (Block 06A)", () => {
  const meshesUnder = (assetId: string, name: string) => meshesOf(loaded.get(assetId)!.scene.getObjectByName(name)!);
  const worldPoints = (mesh: Mesh) => {
    mesh.updateWorldMatrix(true, false);
    const position = mesh.geometry.getAttribute("position");
    return Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld));
  };

  it("descends from the nucleus into a point on its chromatin fibres", () => {
    const transition = transitions.find(({ to }) => to === "chromatin")!;
    expect(transition.from).toBe("nucleus");
    const focus = new Vector3(...transition.focus);
    const nearest = Math.min(...meshesOf(loaded.get("nucleus-chromatin")!.scene).flatMap(worldPoints).map((p) => p.distanceTo(focus)));
    expect(nearest).toBeLessThan(1e-3);
  });

  it("declares no scale transition between chromatin and the condensed chromosome", () => {
    expect(transitions.filter(({ from, to }) => [from, to].includes("chromosome"))).toEqual([]);
    // Da cromatina, só a descida ao nucleossomo (Bloco 06B).
    expect(transitions.filter(({ from }) => from === "chromatin").map(({ to }) => to)).toEqual(["nucleosome"]);
  });

  it("draws each interphase territory as one continuous fibre, inside the illustrative portion of nucleoplasm", () => {
    const territories = meshesUnder("interphase-chromatin", "chromatin_territories");
    expect(territories.map((mesh) => mesh.name)).toEqual([1, 2, 3, 4, 5].map((i) => `chromatin_territory_${i}`));
    /** Componentes conectados pelos índices dos triângulos (union-find). */
    const components = (mesh: Mesh) => {
      const index = mesh.geometry.getIndex()!;
      const parent = Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => i);
      const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
      for (let t = 0; t < index.count; t += 3) {
        const a = find(index.getX(t));
        parent[find(index.getX(t + 1))] = a;
        parent[find(index.getX(t + 2))] = a;
      }
      return new Set(parent.map((_, i) => find(i))).size;
    };
    for (const mesh of territories) {
      const inside = worldPoints(mesh).every(({ x, y, z }) => (x / 0.82) ** 2 + (y / 1.1) ** 2 + (z / 0.82) ** 2 <= 1.0001);
      expect(inside, mesh.name).toBe(true);
      // Uma fibra contínua: o tubo e suas duas tampas, nunca peças independentes.
      expect(components(mesh), mesh.name).toBe(3);
    }
    const materials = new Set(territories.map((mesh) => (mesh.material as Material).name));
    expect(materials.size).toBe(5);
  });

  it("joins two sister chromatids that are closest and narrowest at the centromere", () => {
    const chromatids = meshesUnder("condensed-chromosome", "condensed_chromosome");
    expect(chromatids.map((mesh) => mesh.name)).toEqual(["sister_chromatid_a", "sister_chromatid_b"]);
    const [left, right] = chromatids.map(worldPoints);
    const width = (points: Vector3[], y: number) => {
      const band = points.filter((p) => Math.abs(p.y - y) < 0.03);
      return Math.max(...band.map((p) => p.x)) - Math.min(...band.map((p) => p.x));
    };
    const innerGap = (y: number) =>
      Math.min(...right!.filter((p) => Math.abs(p.y - y) < 0.03).map((p) => p.x)) -
      Math.max(...left!.filter((p) => Math.abs(p.y - y) < 0.03).map((p) => p.x));
    // Centrômero em y = 0: constrição e menor distância entre as cromátides.
    for (const y of [0.6, -0.8, -1.4]) {
      expect(width(left!, 0), `width at ${y}`).toBeLessThan(width(left!, y));
      expect(innerGap(0), `gap at ${y}`).toBeLessThanOrEqual(innerGap(y));
    }
    // Braços de comprimentos diferentes (ilustrativos), como num cromossomo com centrômero fora do meio.
    const box = new Box3().setFromObject(loaded.get("condensed-chromosome")!.scene);
    expect(-box.min.y).toBeGreaterThan(box.max.y);
  });

  it("selects the chromatin and the chromosome in their scenes", () => {
    for (const [sceneId, assetId, expected] of [
      ["chromatin", "interphase-chromatin", "chromatin"],
      ["chromosome", "condensed-chromosome", "chromosome"],
    ] as const) {
      const definition = scenes.getScene(sceneId)!;
      const instance = createAssetInstance(loaded.get(assetId)!.scene, definition.assets[0]!.objects);
      setAssetInteractive(instance, true);
      const scene = new Scene();
      scene.add(instance.root);
      scene.updateMatrixWorld(true);
      const target = meshesOf(instance.root).flatMap(worldPoints)[0]!;
      const camera = new Vector3(...definition.camera.position);
      const raycaster = new Raycaster(camera, target.clone().sub(camera).normalize());
      const hits = raycaster.intersectObject(instance.root, true);
      expect(resolvePick(hits, (distance) => isOccludedOnRay(raycaster.ray, scene, distance)), sceneId).toBe(expected);
    }
  });
});

describe("molecular structures (Block 06B)", () => {
  // Os três testes do dodecâmero consultam arquivos históricos sem alterar o mapa da aplicação.
  const archived = new Map<string, GLTF>();
  const objectPoints = (assetId: string, name?: string) => {
    const root = (loaded.get(assetId) ?? archived.get(assetId))!.scene;
    const object = name === undefined ? root : root.getObjectByName(name)!;
    object.updateWorldMatrix(true, true);
    const points: Vector3[] = [];
    object.traverse((child) => {
      if (child instanceof Mesh) {
        const position = child.geometry.getAttribute("position");
        for (let i = 0; i < position.count; i += 1) {
          points.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld));
        }
      }
    });
    expect(points.length, `${assetId}/${name ?? ""}`).toBeGreaterThan(0);
    return points;
  };
  const centroid = (points: readonly Vector3[]) => points.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(points.length);
  /** Componentes conectados pelos índices (union-find), com o centroide de cada um. */
  const componentCentroids = (assetId: string, name: string) => {
    const mesh = archived.get(assetId)!.scene.getObjectByName(name) as Mesh;
    mesh.updateWorldMatrix(true, false);
    const position = mesh.geometry.getAttribute("position");
    const index = mesh.geometry.getIndex()!;
    const parent = Array.from({ length: position.count }, (_, i) => i);
    const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
    for (let t = 0; t < index.count; t += 3) {
      const a = find(index.getX(t));
      parent[find(index.getX(t + 1))] = a;
      parent[find(index.getX(t + 2))] = a;
    }
    const groups = new Map<number, Vector3[]>();
    for (let i = 0; i < position.count; i += 1) {
      const root = find(i);
      groups.set(root, [...(groups.get(root) ?? []), new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)]);
    }
    return [...groups.values()].map(centroid);
  };
  const radial = (p: Vector3) => Math.hypot(p.x, p.y);
  const median = (values: readonly number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!;

  it("descends from the chromatin scheme into a point on its fibres, at the center of the chromatin view", () => {
    const transition = transitions.find(({ to }) => to === "nucleosome")!;
    expect(transition.from).toBe("chromatin");
    const focus = new Vector3(...transition.focus);
    const nearest = Math.min(...objectPoints("interphase-chromatin").map((p) => p.distanceTo(focus)));
    expect(nearest).toBeLessThan(1e-3);
    const { position, target } = scenes.getScene("chromatin")!.camera;
    const ray = new Raycaster(new Vector3(...position), new Vector3(...target).sub(new Vector3(...position)).normalize());
    expect(ray.ray.distanceToPoint(focus)).toBeLessThan(0.01);
  });

  it("keeps the same DNA in its histone-bound conformation without a scale change", () => {
    const dna = scenes.getScene("dna")!;
    const nucleosome = scenes.getScene("nucleosome")!;
    expect(dna.camera).toEqual(nucleosome.camera);
    for (const model of [dna, nucleosome]) {
      expect(model.representation).toMatchObject({
        kind: "molecular-structure", sceneUnit: { value: 1, unit: "nm" }, origin: expect.stringContaining("6KE9"),
      });
    }
    expect(dna.assets.map(({ assetId }) => assetId)).toEqual(["nucleosome-6ke9-dna"]);
    expect(nucleosome.assets.map(({ assetId }) => assetId)).toEqual(["nucleosome-6ke9-dna", "nucleosome-6ke9-histones"]);
    expect(assets.assets.some(({ source }) => /355d|1kx5/i.test(source))).toBe(false);
    expect(transitions.filter(({ from, to }) => to === "dna" || from === "dna" || from === "nucleosome")).toEqual([]);
  });

  it("draws the eight histone chains of the octamer, two of each core histone, and no linker histone", () => {
    const octamer = loaded.get("nucleosome-6ke9-histones")!.scene.getObjectByName("histone_octamer")!;
    expect(octamer.children.map((group) => [group.name, group.children.map((chain) => chain.name)])).toEqual([
      ["histone_h3", ["histone_h3_chain_A", "histone_h3_chain_E"]],
      ["histone_h4", ["histone_h4_chain_B", "histone_h4_chain_F"]],
      ["histone_h2a", ["histone_h2a_chain_C", "histone_h2a_chain_G"]],
      ["histone_h2b", ["histone_h2b_chain_D", "histone_h2b_chain_H"]],
    ]);
    for (const assetId of ["nucleosome-6ke9-histones", "nucleosome-6ke9-dna"]) {
      loaded.get(assetId)!.scene.traverse((object) => {
        expect(object.name, assetId).not.toMatch(/h1|linker/i);
      });
    }
  });

  it("wraps the DNA around the histone core, as a disc about 11 nm wide and 5 nm high in nanometres", () => {
    const dna = objectPoints("nucleosome-6ke9-dna", "nucleosomal_dna");
    const strands = [...objectPoints("nucleosome-6ke9-dna", "dna_strand_I"), ...objectPoints("nucleosome-6ke9-dna", "dna_strand_J")];
    const helices = objectPoints("nucleosome-6ke9-histones");
    const box = new Box3().setFromPoints(dna);
    const size = box.getSize(new Vector3());
    expect(size.x).toBeGreaterThan(9.5);
    expect(size.x).toBeLessThan(11.5);
    expect(size.y).toBeGreaterThan(9.5);
    expect(size.y).toBeLessThan(11.5);
    expect(size.z).toBeGreaterThan(4.5);
    expect(size.z).toBeLessThan(6);
    // Superhélice ao redor do eixo Z: a fita fica a ~4,2 nm do eixo; o núcleo de histonas, por dentro.
    const strandRadius = median(strands.map(radial));
    expect(strandRadius).toBeGreaterThan(3.8);
    expect(strandRadius).toBeLessThan(4.8);
    expect(median(helices.map(radial))).toBeLessThan(strandRadius - 1);
  });

  it("preserves both antiparallel 145-residue traces of 6KE9 after Meshopt reordering", async () => {
    const id = "nucleosome-6ke9-dna";
    const raw = await load(originalSource(assets.getAsset(id)!.source));
    raw.scene.updateMatrixWorld(true);
    const trace = (name: string) => {
      // O gerador traça anéis de 8 vértices, com 3 intervalos por passo C4′ e duas tampas.
      // A ordem dos anéis é a da fonte. Meshopt pode reordenar os vértices, mas não deslocá-los.
      const mesh = raw.scene.getObjectByName(name) as Mesh;
      const positions = mesh.geometry.getAttribute("position");
      const points = Array.from({ length: positions.count }, (_, i) =>
        new Vector3().fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld));
      const key = (v: Vector3) => v.toArray().join(",");
      expect(objectPoints(id, name).map(key).sort()).toEqual(points.map(key).sort());
      expect(points).toHaveLength((144 * 3 + 1) * 8 + 2 * 26);
      const centers = Array.from({ length: 145 }, (_, i) => centroid(points.slice(i * 24, i * 24 + 8)));
      let angle = 0;
      for (let i = 1; i < centers.length; i++) {
        const p = centers[i - 1]!, q = centers[i]!;
        expect(p.distanceTo(q)).toBeGreaterThan(0.48);
        expect(p.distanceTo(q)).toBeLessThan(0.71);
        angle += Math.atan2(p.x * q.y - p.y * q.x, p.x * q.x + p.y * q.y);
      }
      return { centers, turns: angle / (2 * Math.PI) };
    };
    const a = trace("dna_strand_I");
    const b = trace("dna_strand_J");
    expect(a.turns).toBeCloseTo(1.8134, 3);
    expect(b.turns).toBeCloseTo(-1.8219, 3);
    // Índices correspondentes I:n e J:−n. A distância C4′–C4′ não mede ligações de hidrogênio.
    const paired = b.centers.reverse();
    const vectors = a.centers.map((p, i) => p.clone().sub(paired[i]!));
    const mids = a.centers.map((p, i) => p.clone().lerp(paired[i]!, 0.5));
    for (const [i, v] of vectors.entries()) {
      expect(v.length()).toBeGreaterThan(1.28);
      expect(v.length()).toBeLessThan(1.66);
      if (i > 0) {
        const axis = mids[i]!.clone().sub(mids[i - 1]!);
        expect(vectors[i - 1]!.clone().cross(v).dot(axis)).toBeGreaterThan(0);
      }
    }
  });

  it("preserves the archived 147-base 1KX5 model separately from the 145-base human model", async () => {
    const archive = "/assets/models/molecular/nucleosome/nucleosome-1kx5-";
    const histones = await load(archive + "histones.v1.glb");
    const dna = await load(archive + "dna.v1.glb");
    expect(meshesOf(histones.scene).map((mesh) => mesh.name.slice(-1)).sort()).toEqual([..."ABCDEFGH"]);
    for (const name of ["dna_strand_I", "dna_strand_J"]) {
      const mesh = dna.scene.getObjectByName(name) as Mesh;
      const position = mesh.geometry.getAttribute("position");
      expect(position.count).toBe((146 * 3 + 1) * 8 + 2 * 26);
      let angle = 0;
      for (let i = 24; i <= 146 * 24; i += 24) {
        const p = new Vector3().fromBufferAttribute(position, i - 24);
        const q = new Vector3().fromBufferAttribute(position, i);
        angle += Math.atan2(p.x * q.y - p.y * q.x, p.x * q.x + p.y * q.y);
      }
      const turns = Math.abs(angle) / (2 * Math.PI);
      expect(turns).toBeGreaterThan(1.5);
      expect(turns).toBeLessThan(1.9);
    }
  });

  describe("archived 355D geometry, excluded from the live catalog", () => {
    beforeAll(async () => {
      for (const id of ["dna-355d-strand-a", "dna-355d-strand-b"]) {
        expect(assets.getAsset(id)).toBeUndefined();
        archived.set(id, await load("/assets/models/molecular/dna/" + id + ".v1.glb"));
      }
    });

    it("orients the dodecamer helix along Y, with the 5′ end of strand A at the top and strand B antiparallel", () => {
      const extremes = (assetId: string, name: string) => {
        const ys = objectPoints(assetId, name).map((p) => p.y);
        return { top: Math.max(...ys), bottom: Math.min(...ys) };
      };
      // d(CGCGAATTCGCG): fita A, 5′-C1 no alto e G12 embaixo; fita B (C13…G24), 5′-C13 embaixo.
      const a = { c: extremes("dna-355d-strand-a", "strand_a_cytosine"), g: extremes("dna-355d-strand-a", "strand_a_guanine") };
      const b = { c: extremes("dna-355d-strand-b", "strand_b_cytosine"), g: extremes("dna-355d-strand-b", "strand_b_guanine") };
      expect(a.c.top).toBeGreaterThan(a.g.top);
      expect(a.g.bottom).toBeLessThan(a.c.bottom);
      expect(b.c.bottom).toBeLessThan(b.g.bottom);
      expect(b.g.top).toBeGreaterThan(b.c.top);
      // A5 A6 acima de T7 T8 na fita A; na fita B, A17 A18 abaixo de T19 T20.
      const y = (assetId: string, name: string) => centroid(objectPoints(assetId, name)).y;
      expect(y("dna-355d-strand-a", "strand_a_adenine")).toBeGreaterThan(y("dna-355d-strand-a", "strand_a_thymine"));
      expect(y("dna-355d-strand-b", "strand_b_adenine")).toBeLessThan(y("dna-355d-strand-b", "strand_b_thymine"));
      const size = new Box3().setFromPoints([...objectPoints("dna-355d-strand-a"), ...objectPoints("dna-355d-strand-b")]).getSize(new Vector3());
      expect(size.y).toBeGreaterThan(3.8); // 12 pares × 0,34 nm, mais as pontas
      expect(size.y).toBeLessThan(4.6);
    });

    it("pairs each base with its complement on the other strand at the same height, leaving the hydrogen bonds undrawn", () => {
      const y = (assetId: string, name: string) => centroid(objectPoints(assetId, name)).y;
      // A5 A6 (fita A) pareiam com T20 T19 (fita B); T7 T8 com A18 A17.
      expect(Math.abs(y("dna-355d-strand-a", "strand_a_adenine") - y("dna-355d-strand-b", "strand_b_thymine"))).toBeLessThan(0.1);
      expect(Math.abs(y("dna-355d-strand-a", "strand_a_thymine") - y("dna-355d-strand-b", "strand_b_adenine"))).toBeLessThan(0.1);
      expect(Math.abs(y("dna-355d-strand-a", "strand_a_adenine") - y("dna-355d-strand-b", "strand_b_adenine"))).toBeGreaterThan(0.4);
      // Nenhuma geometria liga as duas fitas: as malhas das bases pareadas não se tocam.
      const baseNames = (strand: "a" | "b") => ["adenine", "thymine", "guanine", "cytosine"].map((base) => `strand_${strand}_${base}`);
      const pointsA = baseNames("a").flatMap((name) => objectPoints("dna-355d-strand-a", name));
      const pointsB = baseNames("b").flatMap((name) => objectPoints("dna-355d-strand-b", name));
      let closest = Infinity;
      for (const p of pointsA.filter((_, i) => i % 3 === 0)) {
        for (const q of pointsB.filter((_, i) => i % 3 === 0)) {
          closest = Math.min(closest, p.distanceToSquared(q));
        }
      }
      expect(Math.sqrt(closest)).toBeGreaterThan(0.1);
    });

    it("winds both strands as a right-handed helix of about one turn, with eleven phosphorus atoms each", () => {
      for (const [assetId, name] of [
        ["dna-355d-strand-a", "strand_a_phosphorus"],
        ["dna-355d-strand-b", "strand_b_phosphorus"],
      ] as const) {
        // Fósforos 2–12 de cada fita (o fosfato 5′ terminal não existe no depósito).
        const phosphorus = componentCentroids(assetId, name).sort((p, q) => p.y - q.y);
        expect(phosphorus, assetId).toHaveLength(11);
        // Hélice direita ao longo de +Y: o ângulo atan2(x, z) cresce com y.
        let total = 0;
        for (let i = 1; i < phosphorus.length; i += 1) {
          let delta = Math.atan2(phosphorus[i]!.x, phosphorus[i]!.z) - Math.atan2(phosphorus[i - 1]!.x, phosphorus[i - 1]!.z);
          if (delta > Math.PI) delta -= 2 * Math.PI;
          if (delta < -Math.PI) delta += 2 * Math.PI;
          expect(delta, `${assetId} step ${i}`).toBeGreaterThan(0);
          total += delta;
        }
        expect(total / (2 * Math.PI), assetId).toBeGreaterThan(0.8);
        expect(total / (2 * Math.PI), assetId).toBeLessThan(1.2);
        // O esqueleto fica por fora: fósforos a 0,65–1,07 nm do eixo Y (a curvatura
        // do dodecâmero aproxima os das pontas); as bases, por dentro.
        for (const p of phosphorus) {
          expect(Math.hypot(p.x, p.z), assetId).toBeGreaterThan(0.6);
        }
      }
      const bases = ["adenine", "thymine", "guanine", "cytosine"].flatMap((base) => objectPoints("dna-355d-strand-a", `strand_a_${base}`));
      expect(median(bases.map((p) => Math.hypot(p.x, p.z)))).toBeLessThan(0.5);
    });
  });

  /** Cena montada como no rendering: cada asset numa layer, interativo quando declara objetos. */
  function mountMolecular(sceneId: string) {
    const definition = scenes.getScene(sceneId)!;
    const scene = new Scene();
    const layers = new Map<string, Group>();
    const roots: Object3D[] = [];
    for (const { assetId, layerId, objects } of definition.assets) {
      const instance = createAssetInstance(loaded.get(assetId)!.scene, objects);
      setAssetInteractive(instance, (objects ?? []).length > 0);
      const layer = layers.get(layerId ?? "") ?? new Group();
      layers.set(layerId ?? "", layer);
      layer.add(instance.root);
      scene.add(layer);
      roots.push(instance.root);
    }
    scene.updateMatrixWorld(true);
    return { scene, layers, roots, camera: new Vector3(...definition.camera.position) };
  }
  function pickToward(mounted: ReturnType<typeof mountMolecular>, target: Vector3) {
    const raycaster = new Raycaster(mounted.camera, target.clone().sub(mounted.camera).normalize());
    const hits = raycaster.intersectObjects(mounted.roots, true);
    return resolvePick(hits, (distance) => isOccludedOnRay(raycaster.ray, mounted.scene, distance));
  }
  /** Primeiro ponto do objeto visível da câmera da cena (raio que acerta o próprio objeto primeiro). */
  function visiblePoint(mounted: ReturnType<typeof mountMolecular>, points: readonly Vector3[]) {
    for (const point of points.filter((_, i) => i % 97 === 0)) {
      const raycaster = new Raycaster(mounted.camera, point.clone().sub(mounted.camera).normalize());
      const [first] = raycaster.intersectObjects(mounted.roots, true);
      if (first !== undefined && first.point.distanceTo(point) < 0.05) {
        return point;
      }
    }
    return undefined;
  }

  it("selects the DNA and each core histone in the nucleosome scene", () => {
    const mounted = mountMolecular("nucleosome");
    for (const [assetId, name, expected] of [
      ["nucleosome-6ke9-dna", "dna_strand_I", "dna"],
      ["nucleosome-6ke9-histones", "histone_h3", "histone-h3"],
      ["nucleosome-6ke9-histones", "histone_h4", "histone-h4"],
      ["nucleosome-6ke9-histones", "histone_h2a", "histone-h2a"],
      ["nucleosome-6ke9-histones", "histone_h2b", "histone-h2b"],
    ] as const) {
      const point = visiblePoint(mounted, objectPoints(assetId, name));
      expect(point, name).toBeDefined();
      expect(pickToward(mounted, point!), name).toBe(expected);
    }
  });

  it("covers the histone core with the DNA gyres seen edge-on, and selects a histone once the DNA layer is hidden", () => {
    const mounted = mountMolecular("nucleosome");
    // Raios horizontais vindos de +X, paralelos ao plano do disco, em alturas ao longo do eixo da superhélice.
    const rays = Array.from({ length: 41 }, (_, i) => -2 + i * 0.1).map((z) => ({
      ...mounted,
      camera: new Vector3(30, 0, z),
      target: new Vector3(0, 0, z),
    }));
    const blocked = rays.filter((ray) => pickToward(ray, ray.target) === "dna");
    expect(blocked.length).toBeGreaterThan(5);
    mounted.layers.get("dna")!.visible = false;
    const revealed = blocked.map((ray) => pickToward(ray, ray.target));
    expect(revealed.filter((id) => /^histone-h(2a|2b|3|4)$/.test(id ?? "")).length).toBeGreaterThan(blocked.length / 2);
    expect(revealed).not.toContain("dna");
  });

  it("selects the sugar-phosphate backbone and the bases of both strands in the DNA scene", () => {
    const mounted = mountMolecular("dna");
    for (const [assetId, name, expected] of [
      ["nucleosome-6ke9-dna", "dna_strand_I", "sugar-phosphate-backbone"],
      ["nucleosome-6ke9-dna", "dna_strand_J", "sugar-phosphate-backbone"],
      ["nucleosome-6ke9-dna", "dna_bases", "nucleobase"],
    ] as const) {
      const point = visiblePoint(mounted, objectPoints(assetId, name));
      expect(point, name).toBeDefined();
      expect(pickToward(mounted, point!), name).toBe(expected);
    }
  });
});
