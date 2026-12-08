import { createAssetCatalog, type AssetCatalog, type AssetDescriptor } from "@/assets/registry/asset-catalog";
import { createBiologicalGraph } from "@/biology/graph/biological-graph";
import { mvpBiologicalNodes } from "@/content/nodes/mvp-nodes";
import { createExperience, type ExperienceRuntime } from "@/experience/engine/create-experience";
import type { SceneDefinition } from "@/experience/scenes/scene-definition";
import { createSceneRegistry, type SceneRegistry } from "@/experience/scenes/scene-registry";

/** Nó inicial da experiência atual; ainda não derivado da URL. */
export const INITIAL_NODE_ID = "human";

/**
 * Recursos visuais servidos pela aplicação (ARCHITECTURE.md §21). O `source`
 * é a URL pública do arquivo em `public/`; proveniência e licença de cada
 * recurso estão em docs/ASSETS.md.
 */
const APPLICATION_ASSETS: readonly AssetDescriptor[] = [
  {
    assetId: "human-body-surface",
    source: "/assets/models/anatomy/human/human-body-surface.v2.glb",
    format: "glb",
  },
];

/**
 * Cenas da aplicação. `human` é a primeira cena com conteúdo visual real: a
 * superfície externa do corpo na layer `surface`.
 *
 * A câmera é o alvo lógico do Engine, aplicado ao Canvas pelo Camera Adapter.
 * Calibração da cena `human` (sem ajuste automático): o asset tem 1,824 SU de
 * altura e 1,043 SU de largura, centrado na origem, com a frente voltada para
 * +Z (docs/ASSETS.md). A câmera olha para o centro, de frente e na
 * horizontal, a 3 SU: com o campo de visão padrão (50°), o corpo ocupa cerca
 * de 69% da altura do viewport, e a largura cabe com margem em telas estreitas
 * (390 × 844). `human-scene-camera.test.ts` verifica esse enquadramento.
 */
const APPLICATION_SCENES: readonly SceneDefinition[] = [
  {
    nodeId: INITIAL_NODE_ID,
    assets: [{ assetId: "human-body-surface", layerId: "surface" }],
    camera: { position: [0, 0, 3], target: [0, 0, 0] },
    layers: [{ id: "surface", label: "Superfície" }],
    capabilities: [],
  },
];

/**
 * Composição da experiência na aplicação (ARCHITECTURE.md §17.2): o runtime, o
 * SceneRegistry com que ele foi criado e o catálogo de assets usado pelo
 * rendering. Apenas referências; não é store e não contém snapshot.
 */
export interface ApplicationExperience {
  readonly runtime: ExperienceRuntime;
  /** A mesma instância entregue ao Engine; somente leitura. */
  readonly scenes: SceneRegistry;
  /** Catálogo que resolve os assets das cenas; somente leitura. */
  readonly assets: AssetCatalog;
}

/** Entrada de cena que referencia um asset ausente do catálogo. */
export interface MissingSceneAsset {
  readonly nodeId: string;
  readonly assetId: string;
}

export class SceneAssetCatalogError extends Error {
  readonly missing: readonly MissingSceneAsset[];

  constructor(missing: readonly MissingSceneAsset[]) {
    super(`Scenes reference ${missing.length} asset(s) missing from the asset catalog.`);
    this.name = "SceneAssetCatalogError";
    this.missing = missing;
  }
}

/**
 * Validação cruzada da composição: todo asset usado pelas cenas precisa de
 * um AssetDescriptor no catálogo. Fica na aplicação, o único ponto que
 * conhece cenas e assets; o SceneRegistry não conhece o catálogo.
 */
export function assertSceneAssetsInCatalog(scenes: SceneRegistry, assets: AssetCatalog): void {
  const missing = scenes.scenes.flatMap(({ nodeId, assets: entries }) =>
    entries
      .filter(({ assetId }) => assets.getAsset(assetId) === undefined)
      .map(({ assetId }) => ({ nodeId, assetId })),
  );
  if (missing.length > 0) {
    throw new SceneAssetCatalogError(missing);
  }
}

/**
 * Cria uma nova composição da aplicação a partir do dataset científico e dos
 * assets existentes. O mesmo SceneRegistry é entregue a `createExperience`
 * (e daí ao ExperienceController) e devolvido na composição, de modo que a
 * aplicação e o Engine consultam a mesma autoridade de cenas. Cada chamada
 * produz instâncias independentes: nada fica no escopo do módulo.
 */
export function createApplicationExperience(): ApplicationExperience {
  const graph = createBiologicalGraph(mvpBiologicalNodes);
  const scenes = createSceneRegistry(APPLICATION_SCENES, graph);
  const assets = createAssetCatalog(APPLICATION_ASSETS);
  assertSceneAssetsInCatalog(scenes, assets);
  const runtime = createExperience({ graph, scenes, initialNodeId: INITIAL_NODE_ID });
  return Object.freeze({ runtime, scenes, assets });
}
