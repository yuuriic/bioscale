import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import { isScaleUnit } from "@/biology/graph/scale";
import {
  SCENE_CAPABILITIES,
  SCENE_REPRESENTATION_KINDS,
  type SceneAsset,
  type SceneRepresentation,
  type SceneCapability,
  type SceneDefinition,
  type Vec3,
} from "./scene-definition";
import { validateCameraPreset } from "./validate-camera-preset";

export type SceneRegistryIssue =
  | { readonly code: "unknown_scene_node"; readonly nodeId: string }
  | { readonly code: "duplicate_scene_node"; readonly nodeId: string }
  | { readonly code: "duplicate_asset"; readonly nodeId: string; readonly assetId: string }
  | { readonly code: "duplicate_layer"; readonly nodeId: string; readonly layerId: string }
  | {
      readonly code: "unknown_asset_layer";
      readonly nodeId: string;
      readonly assetId: string;
      readonly layerId: string;
    }
  | {
      readonly code: "unknown_object_node";
      readonly nodeId: string;
      readonly assetId: string;
      readonly objectNodeId: string;
    }
  | {
      readonly code: "duplicate_object";
      readonly nodeId: string;
      readonly assetId: string;
      readonly name: string;
    }
  | { readonly code: "empty_object_name"; readonly nodeId: string; readonly assetId: string }
  | { readonly code: "unknown_capability"; readonly nodeId: string; readonly capability: string }
  | {
      readonly code: "duplicate_capability";
      readonly nodeId: string;
      readonly capability: SceneCapability;
    }
  | { readonly code: "invalid_enclosing_layer"; readonly nodeId: string; readonly layerId: string }
  | { readonly code: "invalid_camera"; readonly nodeId: string }
  | { readonly code: "invalid_representation"; readonly nodeId: string }
  | { readonly code: "duplicate_layer_group"; readonly nodeId: string; readonly groupId: string }
  | { readonly code: "invalid_layer_group"; readonly nodeId: string; readonly groupId: string }
  | { readonly code: "invalid_shared_system_layer"; readonly nodeId: string; readonly layerId: string }
  | {
      readonly code: "overlapping_layer_groups";
      readonly nodeId: string;
      readonly kind: "system" | "region";
      readonly layerId: string;
    };

export class SceneRegistryValidationError extends Error {
  readonly issues: readonly SceneRegistryIssue[];

  constructor(issues: readonly SceneRegistryIssue[]) {
    super(`Scene registry is invalid: ${issues.length} issue(s) found.`);
    this.name = "SceneRegistryValidationError";
    this.issues = issues;
  }
}

/**
 * Cenas declaradas para nós do BiologicalGraph.
 *
 * Nem todo nó precisa de cena: o grafo pode conter conhecimento que ainda
 * não possui experiência visual. `getScene` devolve `undefined` nesse caso.
 */
export interface SceneRegistry {
  readonly scenes: readonly SceneDefinition[];
  getScene(nodeId: string): SceneDefinition | undefined;
}

const KNOWN_CAPABILITIES: ReadonlySet<string> = new Set(SCENE_CAPABILITIES);

/**
 * Verifica a consistência de um conjunto de cenas contra o grafo: cada cena
 * aponta para um nó existente, há no máximo uma cena por nó e os dados
 * declarativos são coerentes, incluindo que cada asset aparece uma única vez
 * e que a layer declarada por um asset existe na cena. Não verifica se os
 * assets existem; isso pertence à camada de assets.
 */
export function validateSceneDefinitions(
  scenes: readonly SceneDefinition[],
  graph: BiologicalGraph,
): SceneRegistryIssue[] {
  const issues: SceneRegistryIssue[] = [];
  const nodeIds = new Set<string>();

  for (const scene of scenes) {
    const { nodeId } = scene;
    if (graph.getNode(nodeId) === undefined) {
      issues.push({ code: "unknown_scene_node", nodeId });
    }
    if (nodeIds.has(nodeId)) {
      issues.push({ code: "duplicate_scene_node", nodeId });
    }
    nodeIds.add(nodeId);

    for (const assetId of duplicates(scene.assets.map((asset) => asset.assetId))) {
      issues.push({ code: "duplicate_asset", nodeId, assetId });
    }
    for (const layerId of duplicates(scene.layers.map((layer) => layer.id))) {
      issues.push({ code: "duplicate_layer", nodeId, layerId });
    }
    const layerIds = new Set(scene.layers.map((layer) => layer.id));
    const enclosedIds = new Set(scene.layers.filter(({ enclosedBy }) => enclosedBy !== undefined).map(({ id }) => id));
    for (const { id, enclosedBy, initiallyHidden } of scene.layers) {
      // Um só nível: a envolvente existe, não está dentro de outra, e o que ela envolve começa visível.
      if (enclosedBy !== undefined && (!layerIds.has(enclosedBy) || enclosedIds.has(enclosedBy) || initiallyHidden === true)) {
        issues.push({ code: "invalid_enclosing_layer", nodeId, layerId: id });
      }
    }
    for (const { assetId, layerId, objects = [] } of scene.assets) {
      if (layerId !== undefined && !layerIds.has(layerId)) {
        issues.push({ code: "unknown_asset_layer", nodeId, assetId, layerId });
      }
      for (const object of objects) {
        if (object.name.trim() === "") {
          issues.push({ code: "empty_object_name", nodeId, assetId });
        }
        if (graph.getNode(object.nodeId) === undefined) {
          issues.push({ code: "unknown_object_node", nodeId, assetId, objectNodeId: object.nodeId });
        }
      }
      for (const name of duplicates(objects.map((object) => object.name))) {
        issues.push({ code: "duplicate_object", nodeId, assetId, name });
      }
    }
    for (const capability of scene.capabilities) {
      if (!KNOWN_CAPABILITIES.has(capability)) {
        issues.push({ code: "unknown_capability", nodeId, capability });
      }
    }
    for (const capability of duplicates(scene.capabilities)) {
      issues.push({ code: "duplicate_capability", nodeId, capability });
    }
    if (validateCameraPreset(scene.camera).length > 0) {
      issues.push({ code: "invalid_camera", nodeId });
    }
    if (!isValidRepresentation(scene.representation)) {
      issues.push({ code: "invalid_representation", nodeId });
    }
    const groups = scene.layerGroups ?? [];
    for (const groupId of duplicates(groups.map((group) => group.id))) {
      issues.push({ code: "duplicate_layer_group", nodeId, groupId });
    }
    for (const group of groups) {
      const valid =
        group.id.trim() !== "" && group.label.trim() !== "" &&
        (group.kind === "system" || group.kind === "region") &&
        group.layerIds.length > 0 &&
        group.layerIds.every((layerId) => layerIds.has(layerId)) &&
        duplicates(group.layerIds).length === 0 &&
        (group.defaultLayerIds === undefined || (group.defaultLayerIds.length > 0 &&
          duplicates(group.defaultLayerIds).length === 0 &&
          group.defaultLayerIds.every((layerId) => group.layerIds.includes(layerId)))) &&
        (group.focus === undefined || (group.kind === "region" && validateCameraPreset(group.focus).length === 0));
      if (!valid) {
        issues.push({ code: "invalid_layer_group", nodeId, groupId: group.id });
      }
    }
    const sharedLayers = new Set(scene.sharedSystemLayerIds);
    const repeatedSystems = new Set(duplicates(groups.filter(({ kind }) => kind === "system").flatMap(({ layerIds }) => layerIds)));
    for (const layerId of sharedLayers) {
      if (!layerIds.has(layerId) || !repeatedSystems.has(layerId)) {
        issues.push({ code: "invalid_shared_system_layer", nodeId, layerId });
      }
    }
    for (const layerId of duplicates(scene.sharedSystemLayerIds ?? [])) {
      issues.push({ code: "invalid_shared_system_layer", nodeId, layerId });
    }
    for (const kind of ["system", "region"] as const) {
      const members = groups.filter((group) => group.kind === kind).flatMap((group) => group.layerIds);
      for (const layerId of duplicates(members)) {
        if (kind === "region" || !sharedLayers.has(layerId)) {
          issues.push({ code: "overlapping_layer_groups", nodeId, kind, layerId });
        }
      }
    }
  }

  return issues;
}

/**
 * Compõe o registro a partir de cenas explícitas, validadas contra o grafo
 * recebido. As cenas são copiadas e congeladas: mutações posteriores nos
 * objetos do chamador não alcançam o registro, e consumidores não podem
 * alterar o que ele devolve.
 */
export function createSceneRegistry(
  input: readonly SceneDefinition[],
  graph: BiologicalGraph,
): SceneRegistry {
  const scenes = Object.freeze(input.map(freezeScene));
  const issues = validateSceneDefinitions(scenes, graph);
  if (issues.length > 0) {
    throw new SceneRegistryValidationError(issues);
  }

  const scenesByNodeId = new Map(scenes.map((scene) => [scene.nodeId, scene]));

  return Object.freeze({
    scenes,
    getScene: (nodeId: string) => scenesByNodeId.get(nodeId),
  });
}

/**
 * Tipo conhecido; cenas em escala exigem 1 SU positivo, finito e em unidade
 * conhecida, com origem; a nota opcional (esquemas e estruturas moleculares)
 * não pode ser vazia.
 */
function isValidRepresentation(representation: SceneRepresentation | undefined): boolean {
  if (representation === undefined || !(SCENE_REPRESENTATION_KINDS as readonly string[]).includes(representation.kind)) {
    return false;
  }
  const { note } = representation as { note?: unknown };
  const validNote = note === undefined || (typeof note === "string" && note.trim() !== "");
  if (representation.kind === "schematic") {
    return validNote;
  }
  const { value, unit } = representation.sceneUnit ?? {};
  const origin = (representation as { origin?: unknown }).origin;
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0 &&
    typeof unit === "string" &&
    isScaleUnit(unit) &&
    typeof origin === "string" &&
    origin.trim() !== "" &&
    // Só estruturas moleculares têm nota; nos outros tipos medidos ela é descartada.
    (representation.kind !== "molecular-structure" || validNote)
  );
}

function freezeRepresentation(representation: SceneRepresentation): SceneRepresentation {
  if (representation.kind === "schematic") {
    return Object.freeze(
      representation.note === undefined ? { kind: representation.kind } : { kind: representation.kind, note: representation.note },
    );
  }
  const { value, unit } = representation.sceneUnit;
  const measured = { sceneUnit: Object.freeze({ value, unit }), origin: representation.origin };
  if (representation.kind === "molecular-structure") {
    return Object.freeze({
      kind: representation.kind,
      ...measured,
      ...(representation.note === undefined ? {} : { note: representation.note }),
    });
  }
  return Object.freeze({ kind: representation.kind, ...measured });
}

function duplicates<T>(values: readonly T[]): T[] {
  const seen = new Set<T>();
  const repeated = new Set<T>();
  for (const value of values) {
    if (seen.has(value)) {
      repeated.add(value);
    }
    seen.add(value);
  }
  return [...repeated];
}

function freezeVec3([x, y, z]: Vec3): Vec3 {
  return Object.freeze([x, y, z] as const);
}

function freezeSceneAsset({ assetId, layerId, objects }: SceneAsset): SceneAsset {
  return Object.freeze({
    assetId,
    ...(layerId === undefined ? {} : { layerId }),
    ...(objects === undefined
      ? {}
      : {
          objects: Object.freeze(
            objects.map(({ name, nodeId }) => Object.freeze({ name, nodeId })),
          ),
        }),
  });
}

function freezeScene(scene: SceneDefinition): SceneDefinition {
  const { position, target, fieldOfView } = scene.camera;
  return Object.freeze({
    nodeId: scene.nodeId,
    assets: Object.freeze(scene.assets.map(freezeSceneAsset)),
    camera: Object.freeze({
      position: freezeVec3(position),
      target: freezeVec3(target),
      ...(fieldOfView === undefined ? {} : { fieldOfView }),
    }),
    layers: Object.freeze(scene.layers.map(({ id, label, initiallyHidden, initiallyTransparent, enclosedBy }) =>
      Object.freeze({
        id,
        label,
        ...(initiallyHidden === undefined ? {} : { initiallyHidden }),
        ...(initiallyTransparent === undefined ? {} : { initiallyTransparent }),
        ...(enclosedBy === undefined ? {} : { enclosedBy }),
      }),
    )),
    capabilities: Object.freeze([...scene.capabilities]),
    ...(scene.layerGroups === undefined
      ? {}
      : {
          layerGroups: Object.freeze(scene.layerGroups.map(({ id, label, kind, layerIds, defaultLayerIds, focus }) =>
            Object.freeze({
              id, label, kind, layerIds: Object.freeze([...layerIds]),
              ...(defaultLayerIds === undefined ? {} : { defaultLayerIds: Object.freeze([...defaultLayerIds]) }),
              ...(focus === undefined ? {} : {
                focus: Object.freeze({ position: freezeVec3(focus.position), target: freezeVec3(focus.target) }),
              }),
            }),
          )),
        }),
    ...(scene.sharedSystemLayerIds === undefined ? {} : { sharedSystemLayerIds: Object.freeze([...scene.sharedSystemLayerIds]) }),
    // Uma declaração ausente ou malformada chega à validação como está.
    representation:
      scene.representation === undefined || !isValidRepresentation(scene.representation)
        ? scene.representation
        : freezeRepresentation(scene.representation),
  });
}
