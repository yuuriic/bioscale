import { createApplicationExperience } from "@/app/experience-config";
import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import { CameraController } from "@/experience/camera/camera-controller";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { HELA_SOURCES } from "./recovery";

const schematicIds = {
  soma: "neuronal-cell-body",
  nucleo: "nucleus",
  cromatina: "chromatin",
  cromossomo: "chromosome",
} as const;

const structures = [
  ["nucleus", "Núcleo", "Contorno do volume nuclear segmentado. O recorte atravessa o núcleo."],
  ["nucleolus", "Nucléolo", "Regiões identificadas como nucleolares na máscara do mesmo campo."],
  ["mito", "Mitocôndrias", "A máscara agrupa as mitocôndrias visíveis. O DNA mitocondrial não está resolvido."],
  ["golgi", "Golgi", "Regiões atribuídas ao complexo de Golgi, que processa e distribui proteínas."],
] as const;

const helaAssets: AssetDescriptor[] = structures.map(([id, label]) => ({
  assetId: "hela-" + id,
  source: `/assets/models/cellular/hela/hela-${id}.meshopt.v1.glb`,
  format: "glb",
  credit: {
    origin: "third-party",
    title: label + " · jrc_hela-2",
    creators: ["Janelia COSEM Project", "FIB-SEM Technology Group", "CellMap Project Team"],
    publisher: "Janelia Research Campus",
    source: HELA_SOURCES[1],
    license: HELA_SOURCES[4],
    modifications: ["Recorte s4 por classe, superfície de isovalor 0,5 em µm, cores ilustrativas e compressão Meshopt."],
    notices: ["Segmentação automática de FIB-SEM. Heinrich et al. doi:10.1038/s41586-021-03977-3."],
  },
}));

const hela: SceneDefinition = {
  nodeId: "hela",
  assets: structures.map(([id]) => ({
    assetId: "hela-" + id, layerId: id, objects: [{ name: "hela_" + id, nodeId: id }],
  })),
  layers: structures.map(([id,label]) => ({ id, label, initiallyHidden: id === "nucleus" })),
  camera: { position: [3, 4.2, 20.5], target: [0, 0, 0], fieldOfView: 40 },
  capabilities: ["rotate", "zoom", "select", "isolate"],
  representation: { kind: "reconstruction", sceneUnit: { value: 1, unit: "µm" }, origin: "Janelia COSEM · jrc_hela-2 · classificação automática FIB-SEM s4" },
};

export interface Part {
  id: string;
  label: string;
  description: string;
  layer?: string;
}

// Server-only composition. Keep controllers, registries and unrelated descriptors out of the client payload.
export function cellularModels() {
  const app = createApplicationExperience();
  const assets = [...helaAssets];
  function diagram(id: string) {
    const scene = app.scenes.getScene(id);
    if (scene?.representation?.kind !== "schematic") throw new Error("Expected schematic " + id);
    const parts: Part[] = [];
    for (const { assetId, objects, layerId } of scene.assets) {
      const descriptor = app.assets.getAsset(assetId);
      if (!descriptor) throw new Error("Missing " + assetId);
      assets.push(descriptor);
      for (const { nodeId } of objects ?? []) {
        const node = app.graph.getNode(nodeId);
        if (!node?.educationalContent) throw new Error("Missing content " + nodeId);
        parts.push({ id: nodeId, label: node.name, description: node.educationalContent.summary, ...(layerId && { layer: layerId }) });
      }
    }
    return { scene, parts, camera: new CameraController(scene.camera).getState() };
  }
  const ids = new Set<string>(Object.values(schematicIds));
  const diagrams = {
    soma: diagram(schematicIds.soma),
    nucleo: diagram(schematicIds.nucleo),
    cromatina: diagram(schematicIds.cromatina),
    cromossomo: diagram(schematicIds.cromossomo),
    hela: {
      scene: hela,
      parts: structures.map(([id,label,description]) => ({ id, label, description, layer: id })),
      camera: new CameraController(hela.camera).getState(),
    },
  };
  return { diagrams, assets, transitions: app.transitions.filter(t => ids.has(t.from) && ids.has(t.to)) };
}

export type CellularModels = ReturnType<typeof cellularModels>;
