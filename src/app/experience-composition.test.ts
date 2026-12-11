import { internalOrgansScenes } from "./internal-organs-scenes";
import { dbclsOrganAssets, hraOrganAssets } from "@/content/nodes/anatomy/internal-organs-data";
import { internalBodyLayers } from "./internal-organs-scenes";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createAssetCatalog, type AssetCatalog } from "@/assets/registry/asset-catalog";
import { createBiologicalGraph } from "@/biology/graph/biological-graph";
import { mvpBiologicalNodes } from "@/content/nodes/mvp-nodes";
import { DEFAULT_FIELD_OF_VIEW } from "@/experience/camera/camera-controller";
import type { ExperienceRuntime } from "@/experience/engine/create-experience";
import { SceneNotAvailableError } from "@/experience/engine/experience-controller";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { createSceneRegistry, type SceneRegistry } from "@/experience/scenes/scene-registry";
import { MESHOPT_MODIFICATION, originalSource } from "./delivery-variants";
import {
  assertSceneAssetsInCatalog,
  createApplicationExperience,
  INITIAL_NODE_ID,
  SceneAssetCatalogError,
} from "./experience-config";
import {
  ExperienceRuntimeProvider,
  useExperienceAssets,
  useExperienceRuntime,
  useExperienceScenes,
} from "./experience-runtime-provider";

// Composição React ↔ Experience Engine (ARCHITECTURE.md §17.2). Sem DOM nem
// WebGL: o Provider e o hook são exercitados por renderização no servidor.
const SRC = fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(directory: string): string[] {
  return readdirSync(`${SRC}${directory}`, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => `${directory}/${file.replaceAll("\\", "/")}`);
}

const read = (file: string) => readFileSync(`${SRC}${file}`, "utf8");

const importsOf = (file: string) =>
  [...read(file).matchAll(/(?:from|import)\s*["']([^"']+)["']/g)].flatMap((m) => m[1] ?? []);

/** Renderiza consumidores do hook e devolve os runtimes que eles receberam. */
function renderConsumers(count: number, wrap: (children: ReactNode) => ReactNode) {
  const received: ExperienceRuntime[] = [];
  function Consumer() {
    received.push(useExperienceRuntime());
    return null;
  }
  const consumers = Array.from({ length: count }, (_, key) => createElement(Consumer, { key }));
  renderToString(wrap(consumers));
  return received;
}

const withProvider = (children: ReactNode) =>
  createElement(ExperienceRuntimeProvider, null, children);

describe("createApplicationExperience", () => {
  it("returns a frozen composition of references: runtime, graph, scenes, assets, transitions and guided experiences", () => {
    const composition = createApplicationExperience();
    expect(Object.keys(composition).sort()).toEqual(["assets", "graph", "guided", "runtime", "scenes", "transitions"]);
    expect(Object.isFrozen(composition)).toBe(true);
  });

  it("starts at the initial node with empty history and selection and the surface layer visible", () => {
    const { runtime } = createApplicationExperience();

    expect(INITIAL_NODE_ID).toBe("human");
    expect(runtime.navigation.getState()).toEqual({
      currentNode: "human",
      history: [],
      // A aplicação começa em Explore Mode na rota "/" (ADR 0006).
      mode: "explore",
    });
    expect(runtime.selection.getState()).toEqual({});
    expect(runtime.camera.getState()).toEqual({
      position: [0, 0, 3],
      target: [0, 0, 0],
      fieldOfView: DEFAULT_FIELD_OF_VIEW,
    });
    expect(runtime.layers.getState()).toEqual({
      layers: [
        { layerId: "surface", visible: true, transparent: false },
        { layerId: "central-nervous-system", visible: true, transparent: false },
        { layerId: "skeletal-hra", visible: false, transparent: false },
        { layerId: "intervertebral-disks-hra", visible: false, transparent: false },
        ...internalBodyLayers.map(({ id }) => ({ layerId: id, visible: false, transparent: false })),
      ],
    });
  });

  it("creates an independent runtime on every call", () => {
    const first = createApplicationExperience();
    const second = createApplicationExperience();

    expect(second).not.toBe(first);
    expect(second.runtime).not.toBe(first.runtime);
    expect(second.scenes).not.toBe(first.scenes);
    expect(second.assets).not.toBe(first.assets);
    first.runtime.selection.select("brain");
    expect(second.runtime.selection.getState()).toEqual({});
  });

  it("exposes the scene of the initial node, always as the same frozen reference", () => {
    const { scenes } = createApplicationExperience();
    const scene = scenes.getScene(INITIAL_NODE_ID);

    expect(scene?.nodeId).toBe("human");
    expect(scene?.assets.slice(0, 2)).toEqual([
      { assetId: "human-body-surface", layerId: "surface" },
      {
        assetId: "human-spinal-cord",
        layerId: "central-nervous-system",
        objects: [{ name: "VH_M_spinal_cord", nodeId: "spinal-cord" }],
      },
    ]);
    expect(scene?.layers).toEqual([
      { id: "surface", label: "Superfície" },
      { id: "central-nervous-system", label: "Sistema nervoso central (medula espinal)" },
      { id: "skeletal-hra", label: "Pelve e joelhos HRA (amostra)", initiallyHidden: true },
      { id: "intervertebral-disks-hra", label: "Discos intervertebrais HRA", initiallyHidden: true },
      ...internalBodyLayers,
    ]);
    expect(scenes.getScene(INITIAL_NODE_ID)).toBe(scene);
    expect(Object.isFrozen(scene)).toBe(true);
    expect(scenes.scenes.filter((candidate) => candidate.nodeId === "human")).toEqual([scene]);
  });

  it("keeps the runtime camera and layers coherent with the exposed initial scene", () => {
    const { runtime, scenes } = createApplicationExperience();
    const scene = scenes.getScene(INITIAL_NODE_ID);

    expect(runtime.camera.getState()).toEqual({
      ...scene?.camera,
      fieldOfView: scene?.camera.fieldOfView ?? DEFAULT_FIELD_OF_VIEW,
    });
    expect(runtime.layers.getState().layers.map((layer) => layer.layerId)).toEqual(
      scene?.layers.map((layer) => layer.id),
    );
  });
});

describe("application asset catalog", () => {
  const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));

  it("describes the anatomical, histological, cellular and molecular assets, with versioned sources", () => {
    const { assets } = createApplicationExperience();

    expect(assets.assets.map((asset) => asset.assetId)).toEqual([
      "human-body-surface",
      "human-spinal-cord",
      "nervous-tissue-neurons",
      "nervous-tissue-glia",
      "nervous-tissue-axons",
      "rat-spinal-motoneuron",
      "neuronal-soma-surface",
      "neuronal-soma-processes",
      "neuronal-soma-nucleus",
      "neuronal-soma-rough-er",
      "neuronal-soma-golgi",
      "neuronal-soma-mitochondria",
      "nucleus-envelope",
      "nucleus-chromatin",
      "nucleus-nucleolus",
      "interphase-chromatin",
      "condensed-chromosome",
      "nucleosome-1kx5-dna",
      "nucleosome-1kx5-histones",
      "dna-355d-strand-a",
      "dna-355d-strand-b",
      "human-pelvis-reference",
      "human-left-knee",
      "human-right-knee",
      "human-intervertebral-disks",
      "bp3d-skull",
      "bp3d-spine",
      "bp3d-thorax",
      "bp3d-shoulder-girdle",
      "bp3d-bony-pelvis",
      "bp3d-upper-limb-bones",
      "bp3d-hand-bones",
      "bp3d-lower-limb-bones",
      "bp3d-foot-bones",
      "bp3d-muscles-head",
      "bp3d-muscles-neck",
      "bp3d-muscles-back-extrinsic",
      "bp3d-muscles-back-postvertebral",
      "bp3d-muscles-back-deep",
      "bp3d-muscles-thorax-abdomen",
      "bp3d-muscles-thoracic-wall",
      "bp3d-muscles-shoulder-arm",
      "bp3d-muscles-forearm-superficial",
      "bp3d-muscles-forearm-deep",
      "bp3d-muscles-hand",
      "bp3d-muscles-pelvis-hip",
      "bp3d-muscles-thigh",
      "bp3d-muscles-leg",
      "bp3d-muscles-foot",
      "hra-spinal-cervical",
      "hra-spinal-thoracic",
      "hra-spinal-lumbar",
      "hra-spinal-sacral",
      "bp3d-neuro-left-hemisphere",
      "bp3d-neuro-right-hemisphere",
      "bp3d-neuro-cerebellum",
      "bp3d-neuro-brainstem",
      "bp3d-neuro-deep",
      "bp3d-neuro-ventricles",
      "bp3d-neuro-orbit-left",
      "bp3d-neuro-orbit-right",
      "bp3d-neuro-orbit-ciliary",
      ...[...hraOrganAssets, ...dbclsOrganAssets].map(([id]) => id),
    ]);
    expect(assets.getAsset("nucleosome-1kx5-histones")?.source).toBe(
      "/assets/models/molecular/nucleosome/nucleosome-1kx5-histones.meshopt.v1.glb",
    );
    expect(assets.getAsset("dna-355d-strand-b")?.source).toBe("/assets/models/molecular/dna/dna-355d-strand-b.v1.glb");
    expect(assets.getAsset("nucleus-chromatin")?.source).toBe(
      "/assets/models/cellular/nucleus/nucleus-chromatin.schematic.meshopt.v1.glb",
    );
    expect(assets.getAsset("rat-spinal-motoneuron")?.source).toBe(
      "/assets/models/cellular/neuron/rat-spinal-motoneuron-nmo32021.meshopt.v1.glb",
    );
    expect(assets.getAsset("human-body-surface")?.source).toBe(
      "/assets/models/anatomy/human/human-body-surface.meshopt.v3.glb",
    );
    expect(assets.getAsset("human-spinal-cord")?.source).toBe(
      "/assets/models/anatomy/human/human-spinal-cord.meshopt.v1.glb",
    );
    expect(Object.isFrozen(assets)).toBe(true);
  });

  it("credits the HRA assets with the verified attribution, CC BY 4.0 and the NLM notice", () => {
    const { assets } = createApplicationExperience();
    const credits = Object.fromEntries(assets.assets.map((asset) => [asset.assetId, asset.credit]));

    expect(credits["human-body-surface"]).toMatchObject({
      title: "3D Reference Organ for Skin, Male v1.4",
      creators: ["Kristen Browne", "Heidi Schlehlein"],
      source: { url: "https://doi.org/10.48539/HBM953.DCMN.563" },
      license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    });
    expect(credits["human-body-surface"]?.modifications).toEqual([
      expect.stringContaining("material neutro e opaco"),
      expect.stringContaining("referencial original do HRA"),
      MESHOPT_MODIFICATION,
    ]);
    expect(credits["human-spinal-cord"]).toMatchObject({
      title: "3D Reference Organ for Spinal Cord, Male v1.1",
      creators: ["Kristen Browne", "Heidi Schlehlein"],
      source: { url: "https://doi.org/10.48539/HBM575.VDJW.494" },
      license: { label: "CC BY 4.0" },
      modifications: [MESHOPT_MODIFICATION],
    });
    for (const assetId of ["human-body-surface", "human-spinal-cord"]) {
      expect(credits[assetId]?.notices, assetId).toEqual([
        "Dados do Visible Human Project: Courtesy of the U.S. National Library of Medicine.",
      ]);
    }
  });

  it("credits the neuron reconstruction with its three required NeuroMorpho.Org citations and CC BY 4.0", () => {
    const credit = createApplicationExperience().assets.getAsset("rat-spinal-motoneuron")?.credit;
    expect(credit).toMatchObject({
      origin: "third-party",
      creators: ["Rotterman TM", "Nardelli P", "Cope TC", "Alvarez FJ"],
      source: { url: "https://doi.org/10.1523/JNEUROSCI.4768-13.2014" },
      license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    });
    const text = [credit?.publisher, ...(credit?.notices ?? [])].join(" ");
    expect(text).toContain("NeuroMorpho.Org (RRID:SCR_002145)");
    expect(text).toContain("doi:10.1096/fba.2024-00048");
    expect(text).toMatch(/rato/);
    expect(credit?.modifications.join(" ")).toMatch(/simplificados com tolerância de 1,5 µm/);
  });

  it("marks the nervous tissue assets as original BioScale schematics, without claiming a license", () => {
    const { assets } = createApplicationExperience();
    for (const assetId of ["nervous-tissue-neurons", "nervous-tissue-glia", "nervous-tissue-axons"]) {
      const credit = assets.getAsset(assetId)?.credit;
      expect(credit?.origin, assetId).toBe("bioscale");
      expect(credit, assetId).not.toHaveProperty("license");
      expect(credit?.notices.join(" "), assetId).toMatch(/esquemática fora de escala/);
    }
  });

  it("marks the intracellular assets as original schematics, unrelated to the reconstructed specimen", () => {
    const { assets } = createApplicationExperience();
    const subcellular = assets.assets.filter(({ source }) => /\/cellular\/(neuronal-cell-body|nucleus)\//.test(source));
    expect(subcellular).toHaveLength(9);
    for (const { assetId, source, credit } of subcellular) {
      expect(originalSource(source), assetId).toMatch(/\.schematic\.v1\.glb$/);
      expect(credit.origin, assetId).toBe("bioscale");
      expect(credit, assetId).not.toHaveProperty("license");
      expect(credit.source.url, assetId).toBe(
        "https://github.com/yuuriic/bioscale/blob/main/scripts/assets/generate-subcellular-schematic.mjs",
      );
      const notices = credit.notices.join(" ");
      expect(notices, assetId).toMatch(/esquemática fora de escala: não é o interior do motoneurônio NMO_32021/);
      expect(notices, assetId).toMatch(/corte frontal.*recursos de visualização/);
      expect(notices, assetId).toMatch(/OpenStax Biology 2e.*Gene Ontology.*Neuroscience Online/);
    }
  });

  it("marks the chromatin and chromosome assets as schematics without nucleosomes or DNA (Block 06A)", () => {
    const { assets } = createApplicationExperience();
    for (const assetId of ["interphase-chromatin", "condensed-chromosome"]) {
      const credit = assets.getAsset(assetId)?.credit;
      expect(credit?.origin, assetId).toBe("bioscale");
      expect(credit, assetId).not.toHaveProperty("license");
      expect(credit?.notices.join(" "), assetId).toMatch(/^Representação esquemática fora de escala/);
      expect(credit?.notices, assetId).toContain("Nucleossomos e DNA não são representados.");
      expect(credit?.notices.join(" "), assetId).toMatch(/OpenStax Biology 2e \(seções 10\.1 e 10\.2\)/);
    }
    expect(assets.getAsset("condensed-chromosome")?.credit.notices[0]).toMatch(/ausente nesta forma do núcleo em intérfase/);
  });

  it("credits the PDB structures to their depositors, under CC0 1.0, with the article and the derivation (Block 06B)", () => {
    const { assets } = createApplicationExperience();
    const entries = [
      ["nucleosome-1kx5-dna", "1kx5", ["Davey CA", "Sargent DF", "Luger K", "Maeder AW", "Richmond TJ"], "doi:10.1016/S0022-2836(02)00386-8"],
      ["nucleosome-1kx5-histones", "1kx5", ["Davey CA", "Sargent DF", "Luger K", "Maeder AW", "Richmond TJ"], "doi:10.1016/S0022-2836(02)00386-8"],
      ["dna-355d-strand-a", "355d", ["Hu LD", "Shui X", "McFail-Isom L", "Williams GG"], "doi:10.1021/bi973073c"],
      ["dna-355d-strand-b", "355d", ["Hu LD", "Shui X", "McFail-Isom L", "Williams GG"], "doi:10.1021/bi973073c"],
    ] as const;
    for (const [assetId, pdb, creators, article] of entries) {
      const credit = assets.getAsset(assetId)?.credit;
      expect(credit, assetId).toMatchObject({
        origin: "third-party",
        creators,
        publisher: "Worldwide Protein Data Bank (wwPDB), arquivo PDB",
        source: { label: `doi:10.2210/pdb${pdb}/pdb`, url: `https://doi.org/10.2210/pdb${pdb}/pdb` },
        license: { label: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
      });
      expect(credit?.title, assetId).toContain(`(PDB ${pdb.toUpperCase()}, revisão 1.3)`);
      const notices = credit?.notices.join(" ") ?? "";
      expect(notices, assetId).toContain(article);
      expect(notices, assetId).toMatch(/CC0 1\.0 \(domínio público\)/);
      expect(notices, assetId).toMatch(/prepare-molecular-structure\.mjs.*SHA-256/);
      const modifications = credit?.modifications.join(" ") ?? "";
      expect(modifications, assetId).toMatch(/ângstrons para nanômetros e movidas por uma transformação rígida/);
      expect(modifications, assetId).toMatch(/Água.*íons.*omitidos/);
    }
    expect(assets.getAsset("dna-355d-strand-a")?.credit.modifications.join(" ")).toMatch(/Ligações de hidrogênio entre bases pareadas não desenhadas/);
    expect(assets.getAsset("nucleosome-1kx5-dna")?.credit.notices.join(" ")).toMatch(/sem DNA de ligação nem histona H1/);
  });

  it("pins every molecular asset to its versioned wwPDB source and output SHA-256 in the pipeline manifest", () => {
    const manifest = readFileSync(fileURLToPath(new URL("../../scripts/assets/molecular-assets.mjs", import.meta.url)), "utf8");
    for (const pdb of ["1kx5", "355d"]) {
      expect(manifest).toContain(`/pdb_0000${pdb}/pdb_0000${pdb}_xyz_v1-3.cif.gz`);
      expect(manifest).toContain(`"https://files-versioned.wwpdb.org/pdb_versioned/data/entries/${pdb.slice(1, 3)}/pdb_0000${pdb}/`);
    }
    const molecular = createApplicationExperience().assets.assets.filter(({ source }) => source.startsWith("/assets/models/molecular/") && !source.includes("chromosome"));
    expect(molecular).toHaveLength(4);
    for (const { source } of molecular) {
      // O pipeline molecular gera o original; a variante de entrega deriva dele (ADR 0018).
      const original = originalSource(source);
      const hash = createHash("sha256").update(readFileSync(`${PUBLIC}${original}`)).digest("hex");
      expect(manifest, source).toContain(`file: "public${original}",
        sha256: "${hash}",`);
    }
  });

  it("documents each credit in docs/ASSETS.md with the same title and DOI", () => {
    const docs = readFileSync(fileURLToPath(new URL("../../docs/ASSETS.md", import.meta.url)), "utf8");
    for (const { credit } of createApplicationExperience().assets.assets) {
      expect(docs, credit.title).toContain(credit.source.url);
      expect(docs, credit.title).toContain(credit.title);
    }
  });

  it("serves models only under versioned names, with the immutable cache header", async () => {
    for (const { source } of createApplicationExperience().assets.assets) {
      expect(source, source).toMatch(/^\/assets\/models\/.+\.v\d+\.glb$/);
    }
    const config = (await import("../../next.config")).default;
    const rules = (await config.headers?.()) ?? [];
    expect(rules).toEqual([
      {
        source: "/assets/models/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ]);
  });

  it("keeps node, asset, layer and file identities distinct", () => {
    const { scenes, assets } = createApplicationExperience();
    const [entry] = scenes.getScene("human")?.assets ?? [];
    const descriptor = assets.getAsset(entry?.assetId ?? "");

    expect(new Set(["human", entry?.assetId, entry?.layerId, descriptor?.source]).size).toBe(4);
    expect(descriptor?.source.endsWith("/human-body-surface.meshopt.v3.glb")).toBe(true);
  });

  it("points every source at a GLB file served from public/", () => {
    for (const { source } of createApplicationExperience().assets.assets) {
      expect(source, source).toMatch(/^\/assets\/.+\.glb$/);
      const header = readFileSync(`${PUBLIC}${source}`).subarray(0, 4).toString("latin1");
      expect(header, source).toBe("glTF");
    }
  });

  it("documents every served file in docs/ASSETS.md with its current SHA-256", () => {
    const docs = readFileSync(fileURLToPath(new URL("../../docs/ASSETS.md", import.meta.url)), "utf8");
    for (const { source } of createApplicationExperience().assets.assets) {
      const hash = createHash("sha256").update(readFileSync(`${PUBLIC}${source}`)).digest("hex");
      expect(docs, source).toContain(`public${source}`);
      expect(docs, source).toContain(hash);
      // A variante de entrega não substitui o registro do seu original.
      expect(docs, source).toContain(`public${originalSource(source)}`);
    }
  });

  it("serves only files that are versioned, never the local-only development assets", () => {
    const ignored = readFileSync(fileURLToPath(new URL("../../.gitignore", import.meta.url)), "utf8");
    for (const { source } of createApplicationExperience().assets.assets) {
      expect(ignored, source).not.toContain(source.split("/").at(-1));
    }
  });

  it("resolves every asset of every application scene", () => {
    const { scenes, assets } = createApplicationExperience();
    for (const scene of scenes.scenes) {
      for (const { assetId } of scene.assets) {
        expect(assets.getAsset(assetId), `${scene.nodeId}/${assetId}`).toBeDefined();
      }
    }
  });
});

describe("application guided experiences", () => {
  const { guided } = createApplicationExperience();
  const first = guided.getExperience("do-corpo-ao-neuronio")!;
  const second = guided.getExperience("do-neuronio-ao-nucleo")!;

  it("keeps the original journey and its steps unchanged", () => {
    expect(first.steps.map((step) => [step.id, step.sceneNodeId])).toEqual([
      ["corpo-humano", "human"],
      ["medula-no-corpo", "human"],
      ["medula-espinal", "spinal-cord"],
      ["tecido-nervoso", "nervous-tissue"],
      ["neuronio", "neuron"],
    ]);
  });

  it("continues from the end of the original journey into the subcellular one", () => {
    expect(first.continuation).toBe("do-neuronio-ao-nucleo");
    expect(guided.getPrecedingExperience("do-neuronio-ao-nucleo")?.id).toBe("do-corpo-ao-neuronio");
    // A nova jornada começa na mesma cena em que a anterior termina.
    expect(second.steps[0]?.sceneNodeId).toBe(first.steps.at(-1)?.sceneNodeId);
    expect(second.continuation).toBeUndefined();
    // Etapas intactas; só o encerramento acompanha as cenas de cromatina e
    // cromossomo (Bloco 06A) e as estruturas moleculares (Bloco 06B).
    expect(second.closing).toBe(
      "A partir da cena do núcleo, continue explorando: a cromatina, o cromossomo condensado e, em escala molecular, estruturas experimentais do nucleossomo e do DNA.",
    );
  });

  it("descends neuron → cell body → nucleus, covering organization, cell body, interior and nucleus", () => {
    expect(second.steps.map((step) => [step.id, step.sceneNodeId, step.subjectNodeId ?? step.sceneNodeId, step.highlight ?? null])).toEqual([
      ["neuronio", "neuron", "neuron", null],
      ["corpo-celular-reconstruido", "neuron", "neuronal-cell-body", "neuronal-cell-body"],
      ["corpo-celular", "neuronal-cell-body", "neuronal-cell-body", null],
      ["organizacao-intracelular", "neuronal-cell-body", "rough-endoplasmic-reticulum", "rough-endoplasmic-reticulum"],
      ["nucleo", "nucleus", "nucleus", null],
      ["cromatina-e-nucleolo", "nucleus", "chromatin", "chromatin"],
    ]);
  });

  it("says where the model changes from the reconstruction to the schematic, and what is illustrative", () => {
    const lead = (id: string) => second.steps.find((step) => step.id === id)!.lead;
    expect(lead("corpo-celular-reconstruido")).toMatch(/registra a forma do neurônio, não o seu interior/);
    expect(lead("corpo-celular")).toMatch(/esquema do BioScale, fora de escala/);
    expect(lead("corpo-celular")).toMatch(/Não é o interior do motoneurônio reconstruído/);
    expect(lead("corpo-celular")).toMatch(/corte ilustrativo/);
    expect(lead("cromatina-e-nucleolo")).toMatch(/não mostra cromossomos individualizados/);
  });

  it("frames close-up steps within the exploration limits of their scene (≥ 0.15 of the preset distance)", () => {
    const { scenes } = createApplicationExperience();
    const distance = (a: readonly number[], b: readonly number[]) => Math.hypot(...a.map((v, i) => v - b[i]!));
    for (const step of second.steps.filter((candidate) => candidate.camera !== undefined)) {
      const preset = scenes.getScene(step.sceneNodeId)!.camera;
      const presetDistance = distance(preset.position, preset.target);
      expect(distance(step.camera!.position, step.camera!.target), step.id).toBeGreaterThanOrEqual(0.15 * presetDistance);
      expect(distance(step.camera!.target, preset.target), step.id).toBeLessThanOrEqual(0.5 * presetDistance);
    }
  });
});

describe("complete journey from the human body to DNA (Block 06C)", () => {
  const { guided, scenes, transitions } = createApplicationExperience();
  const complete = guided.getExperience("do-corpo-ao-dna")!;
  const lead = (id: string) => complete.steps.find((step) => step.id === id)!.lead;

  it("descends body → cord → tissue → neuron → cell body → nucleus → chromatin → nucleosome → DNA, with the chromosome as a declared detour", () => {
    expect(complete.title).toBe("Do corpo humano ao DNA");
    expect(complete.steps.map((step) => [step.id, step.sceneNodeId])).toEqual([
      ["corpo-humano", "human"],
      ["medula-no-corpo", "human"],
      ["medula-espinal", "spinal-cord"],
      ["tecido-nervoso", "nervous-tissue"],
      ["neuronio", "neuron"],
      ["corpo-celular", "neuronal-cell-body"],
      ["nucleo", "nucleus"],
      ["cromatina", "chromatin"],
      ["cromossomo-condensado", "chromosome"],
      ["nucleossomo", "nucleosome"],
      ["dna", "dna"],
    ]);
    const exploreOnly = scenes.scenes
      .filter(({ nodeId }) => guided.getExperiencesWithScene(nodeId).length === 0)
      .map(({ nodeId }) => nodeId);
    // Atlas anatômicos: só em exploração (Blocos 07B.1 e 07B.2); nenhuma jornada nova.
    expect(exploreOnly).toEqual(["skeletal-system", "muscular-system", "musculoskeletal-system",
      "central-nervous-system", "brain", "peripheral-nervous-system", "head-neuroanatomy",
      ...internalOrgansScenes.map(({ nodeId }) => nodeId), "anatomy"]);
  });

  it("does not turn condensation or the molecular hand-offs into spatial approaches", () => {
    for (const pair of [["chromatin", "chromosome"], ["chromosome", "nucleosome"], ["nucleosome", "dna"]]) {
      const declared = transitions.some(({ from, to }) => [from, to].sort().join() === [...pair].sort().join());
      expect(declared, pair.join(" → ")).toBe(false);
    }
    expect(lead("cromossomo-condensado")).toMatch(/^Um desvio, não uma aproximação/);
    expect(lead("cromossomo-condensado")).toMatch(/não existe no núcleo em intérfase/);
    expect(lead("cromossomo-condensado")).toMatch(/a jornada volta à cromatina/);
  });

  it("names every change of representation and keeps the sources apart", () => {
    expect(lead("tecido-nervoso")).toMatch(/esquema do BioScale, fora de escala/);
    expect(lead("neuronio")).toMatch(/muda o organismo.*rato.*Não é uma célula da pessoa representada no modelo do corpo/);
    expect(lead("corpo-celular")).toMatch(/Não é o interior do motoneurônio reconstruído/);
    expect(lead("cromatina")).toMatch(/são ilustrativos/);
    expect(lead("nucleossomo")).toMatch(/estrutura experimental \(PDB 1KX5\).*não foi extraída do esquema da cromatina/);
    expect(lead("dna")).toMatch(/PDB 355D.*Não é o DNA do nucleossomo da etapa anterior/);
    expect(complete.closing).toMatch(/não descrevem um mesmo indivíduo, célula ou molécula/);
    const kinds = complete.steps.map((step) => scenes.getScene(step.sceneNodeId)!.representation.kind);
    expect([...new Set(kinds)]).toEqual(["reference-model", "schematic", "reconstruction", "molecular-structure"]);
  });

  it("reuses the shared steps of the earlier journeys without copying their text", () => {
    const first = guided.getExperience("do-corpo-ao-neuronio")!;
    const second = guided.getExperience("do-neuronio-ao-nucleo")!;
    for (const id of ["corpo-humano", "medula-no-corpo", "medula-espinal", "tecido-nervoso"]) {
      expect(complete.steps.find((step) => step.id === id), id).toEqual(first.steps.find((step) => step.id === id));
    }
    for (const id of ["corpo-celular", "nucleo"]) {
      expect(complete.steps.find((step) => step.id === id), id).toEqual(second.steps.find((step) => step.id === id));
    }
    // As jornadas anteriores não ganharam continuação nova nem perderam etapas.
    expect(first.continuation).toBe("do-neuronio-ao-nucleo");
    expect(second.continuation).toBeUndefined();
    expect(complete.continuation).toBeUndefined();
    expect(guided.getPrecedingExperience("do-corpo-ao-dna")).toBeUndefined();
  });
});

describe("assertSceneAssetsInCatalog", () => {
  const graph = createBiologicalGraph(mvpBiologicalNodes);
  const scene = (nodeId: string, assetIds: readonly string[]): SceneDefinition => ({
    nodeId,
    assets: assetIds.map((assetId) => ({ assetId })),
    camera: { position: [0, 0, 5], target: [0, 0, 0] },
    layers: [],
    capabilities: [],
    representation: { kind: "schematic" },
  });
  const catalog: AssetCatalog = createAssetCatalog([
    {
      assetId: "known",
      source: "/fixtures/known.glb",
      format: "glb",
      credit: {
        origin: "third-party",
        title: "Fixture model v1",
        creators: ["Fixture Author"],
        publisher: "Fixture Publisher",
        source: { label: "fixture", url: "https://example.org/model" },
        license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
        modifications: [],
        notices: [],
      },
    },
  ]);

  it("accepts scenes whose assets are all in the catalog, and scenes without assets", () => {
    const scenes = createSceneRegistry([scene("human", ["known"]), scene("brain", [])], graph);
    expect(() => assertSceneAssetsInCatalog(scenes, catalog)).not.toThrow();
  });

  it("rejects a scene asset without a descriptor, reporting every missing entry", () => {
    const scenes = createSceneRegistry(
      [scene("human", ["known", "missing"]), scene("brain", ["other"])],
      graph,
    );

    let error: unknown;
    try {
      assertSceneAssetsInCatalog(scenes, catalog);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(SceneAssetCatalogError);
    expect((error as SceneAssetCatalogError).missing).toEqual([
      { nodeId: "human", assetId: "missing" },
      { nodeId: "brain", assetId: "other" },
    ]);
  });

  it("runs in the application composition, not in the SceneRegistry", () => {
    const body = read("app/experience-config.ts").split("export function createApplicationExperience")[1];
    expect(body).toMatch(/assertSceneAssetsInCatalog\(scenes, assets\);[\s\S]*const runtime = createExperience/);
    for (const file of sourceFiles("experience")) {
      expect(importsOf(file).filter((s) => s.startsWith("@/assets")), file).toEqual([]);
    }
  });
});

describe("createApplicationExperience scene authority", () => {
  it("lets the ExperienceController enter exactly the nodes the exposed scenes resolve", () => {
    const { runtime, scenes } = createApplicationExperience();
    for (const { id } of mvpBiologicalNodes) {
      if (scenes.getScene(id) === undefined) {
        const before = runtime.navigation.getState();
        expect(() => runtime.experience.enter(id), id).toThrow(SceneNotAvailableError);
        expect(runtime.navigation.getState(), id).toBe(before);
      } else {
        expect(() => runtime.experience.enter(id), id).not.toThrow();
        expect(runtime.navigation.getState().currentNode, id).toBe(id);
      }
    }
  });

  it("passes the same registry variable to the Engine and to the composition", () => {
    const body = read("app/experience-config.ts").split("export function createApplicationExperience")[1];
    expect(body?.match(/createSceneRegistry\(/g)).toHaveLength(1);
    expect(body).toMatch(/const scenes = createSceneRegistry\(/);
    expect(body).toMatch(/createExperience\(\{ graph, scenes, initialNodeId \}\)/);
    expect(body).toMatch(/runtime\.navigation\.setMode\(mode\);/);
    expect(body).toMatch(/const assets = createAssetCatalog\(/);
    expect(body).toMatch(/createSceneTransitions\(APPLICATION_TRANSITIONS, scenes\)/);
    expect(body).toMatch(/createGuidedExperienceRegistry\(APPLICATION_GUIDED_EXPERIENCES, scenes, graph\)/);
    expect(body).toMatch(/return Object\.freeze\(\{ runtime, graph, scenes, assets, transitions, guided \}\);/);
  });
});

describe("ExperienceRuntimeProvider and useExperienceRuntime", () => {
  it("provides one runtime instance to every descendant", () => {
    const received = renderConsumers(3, withProvider);

    expect(received).toHaveLength(3);
    expect(new Set(received).size).toBe(1);
    expect(received[0]?.navigation.getState().currentNode).toBe("human");
  });

  it("creates a separate runtime for each Provider mount, not a module singleton", () => {
    const [first] = renderConsumers(1, withProvider);
    const [second] = renderConsumers(1, withProvider);
    expect(second).not.toBe(first);
  });

  it("throws a clear error outside the Provider", () => {
    expect(() => renderConsumers(1, (children) => children)).toThrow(
      "useExperienceRuntime must be used within an ExperienceRuntimeProvider.",
    );
  });

  it("keeps the composition in lazy useState, which preserves identity across renders", () => {
    // Re-render real exige DOM, indisponível no Vitest atual: a garantia é a
    // semântica de estado do React, verificada estruturalmente.
    const source = read("app/experience-runtime-provider.tsx");
    expect(source).toMatch(
      /const \[experience\] = useState\(\(\) => \{\s*const created = createApplicationExperience\(applicationStartFor\(parseExperiencePath\(pathname\)\)\);\s*return \{ \.\.\.created, director: new CameraDirector\(created\) \};\s*\}\);/,
    );
    expect(source).not.toMatch(/\buseMemo\b|\buseRef\b|\buseEffect\b/);
  });
});

describe("useExperienceScenes", () => {
  /** Renderiza consumidores que leem runtime e cenas do mesmo Provider. */
  function renderBoth(count: number) {
    const received: { runtime: ExperienceRuntime; scenes: SceneRegistry }[] = [];
    function Consumer() {
      received.push({ runtime: useExperienceRuntime(), scenes: useExperienceScenes() });
      return null;
    }
    renderToString(
      withProvider(Array.from({ length: count }, (_, key) => createElement(Consumer, { key }))),
    );
    return received;
  }

  it("provides the scenes of the same composition as the runtime", () => {
    const received = renderBoth(2);
    const [first, second] = received;

    expect(second?.runtime).toBe(first?.runtime);
    expect(second?.scenes).toBe(first?.scenes);
    expect(first?.scenes.getScene("human")).toBe(second?.scenes.getScene("human"));
    expect(first?.runtime.navigation.getState().currentNode).toBe("human");
    // Autoridade única: o Engine recusa exatamente os nós sem cena nesse registry.
    expect(first?.scenes.getScene("brain")?.assets.every(({ assetId }) => assetId.startsWith("bp3d-neuro-"))).toBe(true);
    expect(first?.scenes.getScene("trigeminal-nerve")).toBeUndefined();
    expect(() => first?.runtime.experience.enter("trigeminal-nerve")).toThrow(SceneNotAvailableError);
  });

  it("gives each Provider mount its own scenes and runtime", () => {
    const [first] = renderBoth(1);
    const [second] = renderBoth(1);
    expect(second?.scenes).not.toBe(first?.scenes);
    expect(second?.runtime).not.toBe(first?.runtime);
  });

  it("throws a clear error outside the Provider", () => {
    function Orphan() {
      useExperienceScenes();
      return null;
    }
    expect(() => renderToString(createElement(Orphan))).toThrow(
      "useExperienceScenes must be used within an ExperienceRuntimeProvider.",
    );
  });
});

describe("useExperienceAssets", () => {
  it("provides the catalog of the same composition to every descendant", () => {
    const received: AssetCatalog[] = [];
    function Consumer() {
      received.push(useExperienceAssets());
      return null;
    }
    renderToString(withProvider([createElement(Consumer, { key: 1 }), createElement(Consumer, { key: 2 })]));

    expect(received).toHaveLength(2);
    expect(received[1]).toBe(received[0]);
    expect(received[0]?.getAsset("human-body-surface")?.format).toBe("glb");
  });

  it("throws a clear error outside the Provider", () => {
    function Orphan() {
      useExperienceAssets();
      return null;
    }
    expect(() => renderToString(createElement(Orphan))).toThrow(
      "useExperienceAssets must be used within an ExperienceRuntimeProvider.",
    );
  });
});

describe("client composition boundaries", () => {
  it("places the Provider in the app composition layer", () => {
    expect(sourceFiles("app")).toContain("app/experience-runtime-provider.tsx");
    for (const layer of ["experience", "rendering"]) {
      expect(sourceFiles(layer).some((file) => file.includes("provider")), layer).toBe(false);
    }
  });

  it("keeps the Experience Engine free of React, Next, app and rendering", () => {
    for (const file of sourceFiles("experience")) {
      const forbidden = importsOf(file).filter((specifier) =>
        /^(react|react-dom|next)(\/.*)?$|^@\/(app|rendering)(\/|$)/.test(specifier),
      );
      expect(forbidden, file).toEqual([]);
    }
  });

  it("keeps rendering from importing app or creating the runtime", () => {
    for (const file of sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"))) {
      expect(importsOf(file).filter((s) => s.startsWith("@/app")), file).toEqual([]);
      expect(read(file), file).not.toMatch(/\bcreate(Application)?Experience\b/);
    }
  });

  it("creates runtimes only inside functions, never at module scope", () => {
    for (const file of ["app/experience-config.ts", "app/experience-runtime-provider.tsx"]) {
      expect(read(file), file).not.toMatch(/^(export\s+)?(const|let|var)\s+\w+\s*=\s*create\w*Experience\(/m);
    }
  });

  it("transports the composition in a single Context, never a snapshot, store or subscription", () => {
    const file = "app/experience-runtime-provider.tsx";
    expect(importsOf(file).sort()).toEqual([
      "./camera-director",
      "./experience-config",
      "./experience-routes",
      "@/assets/registry/asset-catalog",
      "@/biology/graph/biological-graph",
      "@/experience/engine/create-experience",
      "@/experience/scenes/scene-registry",
      "next/navigation",
      "react",
    ]);
    expect(read(file)).toMatch(/interface MountedExperience extends ApplicationExperience \{\s*readonly director: CameraDirector;\s*\}/);
    expect(read(file)).toMatch(/createContext<MountedExperience \| null>/);
    expect(read(file)).not.toMatch(/useSyncExternalStore|useReducer|getExperienceSnapshot/);
  });

  it("has a single Context and a single Provider in the application layer", () => {
    const appSources = sourceFiles("app").filter((file) => !file.endsWith(".test.ts"));
    const contexts = appSources.flatMap((file) => [...read(file).matchAll(/\bcreateContext\b\s*[<(]/g)]);
    const providers = appSources.flatMap((file) =>
      [...read(file).matchAll(/export function (\w*Provider)\b/g)].map((match) => match[1]),
    );
    expect(contexts).toHaveLength(1);
    expect(providers).toEqual(["ExperienceRuntimeProvider"]);
  });

  it("keeps scenes out of the rendering layer and the runtime", () => {
    for (const file of sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"))) {
      expect(importsOf(file).filter((s) => s.includes("scene-registry")), file).toEqual([]);
      expect(read(file), file).not.toMatch(/\buseExperienceScenes\b|\bSceneRegistry\b/);
    }
    const { runtime } = createApplicationExperience();
    expect(Object.keys(runtime).sort()).toEqual([
      "camera",
      "experience",
      "layers",
      "navigation",
      "selection",
      "subscribe",
    ]);
  });

  it("keeps guided anchor jumps free of document-wide smooth scrolling", () => {
    expect(read("app/layout.tsx")).not.toContain("data-scroll-behavior");
    expect(read("app/guided-journey.module.css")).not.toMatch(/scroll-behavior\s*:\s*smooth/);
  });

  it("mounts the rendering bridge and the DOM content inside the Provider in the root layout", () => {
    expect(read("app/layout.tsx")).toMatch(
      /<ExperienceRuntimeProvider>[\s\S]*<ExperienceRenderingBridge \/>[\s\S]*\{children\}[\s\S]*<\/ExperienceRuntimeProvider>/,
    );
  });

  it("keeps layout and page as Server Components", () => {
    for (const file of ["app/layout.tsx", "app/page.tsx"]) {
      expect(read(file), file).not.toMatch(/^\s*["']use client["']/m);
    }
  });

  it("adds no dependencies beyond the rendering foundation", () => {
    const { dependencies } = JSON.parse(read("../package.json")) as {
      dependencies: Record<string, string>;
    };
    expect(Object.keys(dependencies).sort()).toEqual([
      "@react-three/fiber",
      "next",
      "react",
      "react-dom",
      "three",
    ]);
  });
});
