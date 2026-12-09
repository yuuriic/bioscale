import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { ExperienceRuntime } from "@/experience/engine/create-experience";
import { navigateTo } from "@/experience/engine/navigate-to";
import type { CameraPreset } from "@/experience/scenes/scene-definition";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import { validateCameraPreset } from "@/experience/scenes/validate-camera-preset";

/**
 * Ajuste de uma VisualLayer da cena numa etapa; o que não é declarado fica no
 * estado inicial da cena.
 */
export interface GuidedLayerOverride {
  readonly layerId: string;
  readonly visible?: boolean;
  readonly transparent?: boolean;
}

/**
 * Etapa de uma experiência guiada (ARCHITECTURE.md §12). Declarativa e
 * independente de React: diz qual cena mostrar e como enquadrá-la. O texto
 * da etapa é narrativo (orientação de leitura), não conhecimento científico:
 * o conteúdo científico exibido vem do BiologicalNode `subjectNodeId`, com
 * suas referências (§22).
 */
export interface GuidedStep {
  /** Identificador estável e legível em URL (fragmento `#id`). */
  readonly id: string;
  readonly title: string;
  /** Orientação narrativa curta, sem afirmações científicas. */
  readonly lead: string;
  /** Nó cuja cena é exibida; precisa ter cena registrada. */
  readonly sceneNodeId: string;
  /** Nó de que a etapa trata; o padrão é o da cena. */
  readonly subjectNodeId?: string;
  /**
   * Enquadramento da etapa, completo (com campo de visão); o padrão é o
   * preset da cena.
   */
  readonly camera?: Required<CameraPreset>;
  readonly layers?: readonly GuidedLayerOverride[];
  /** Nó destacado na cena; precisa ser um objeto selecionável dela. */
  readonly highlight?: string;
}

/**
 * Trajetória educacional específica pelo conhecimento (§12). Não é o grafo:
 * o grafo diz o que existe e como se relaciona; a experiência guiada escolhe
 * uma sequência de cenas disponíveis para contar uma história.
 */
export interface GuidedExperience {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly steps: readonly GuidedStep[];
  /**
   * Experiência registrada que continua esta a partir do seu fim, oferecida
   * no encerramento. Liga trajetórias sem fundi-las nem criar um catálogo.
   */
  readonly continuation?: string;
  /** Texto narrativo do encerramento, sem afirmações científicas. */
  readonly closing?: string;
}

export type GuidedExperienceIssue =
  | { readonly code: "invalid_id"; readonly experienceId: string; readonly stepId?: string }
  | { readonly code: "duplicate_experience"; readonly experienceId: string }
  | { readonly code: "empty_experience"; readonly experienceId: string }
  | { readonly code: "duplicate_step"; readonly experienceId: string; readonly stepId: string }
  | { readonly code: "empty_text"; readonly experienceId: string; readonly stepId?: string }
  | { readonly code: "unknown_scene"; readonly experienceId: string; readonly stepId: string }
  | { readonly code: "unknown_subject"; readonly experienceId: string; readonly stepId: string }
  | { readonly code: "invalid_camera"; readonly experienceId: string; readonly stepId: string }
  | {
      readonly code: "unknown_layer";
      readonly experienceId: string;
      readonly stepId: string;
      readonly layerId: string;
    }
  | {
      readonly code: "highlight_not_selectable";
      readonly experienceId: string;
      readonly stepId: string;
      readonly nodeId: string;
    }
  | { readonly code: "unknown_continuation"; readonly experienceId: string; readonly continuation: string };

export class GuidedExperienceValidationError extends Error {
  readonly issues: readonly GuidedExperienceIssue[];

  constructor(issues: readonly GuidedExperienceIssue[]) {
    super(`Invalid guided experiences: ${issues.length} issue(s).`);
    this.name = "GuidedExperienceValidationError";
    this.issues = issues;
  }
}

/** Slug em minúsculas, dígitos e hífens: serve de caminho e de fragmento de URL. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateGuidedExperiences(
  experiences: readonly GuidedExperience[],
  scenes: SceneRegistry,
  graph: BiologicalGraph,
): GuidedExperienceIssue[] {
  const issues: GuidedExperienceIssue[] = [];
  const ids = new Set<string>();
  const registered = new Set(experiences.map((experience) => experience.id));
  for (const experience of experiences) {
    const experienceId = experience.id;
    if (!SLUG.test(experienceId)) {
      issues.push({ code: "invalid_id", experienceId });
    }
    if (ids.has(experienceId)) {
      issues.push({ code: "duplicate_experience", experienceId });
    }
    ids.add(experienceId);
    if (
      experience.title.trim() === "" ||
      experience.description.trim() === "" ||
      (experience.closing !== undefined && experience.closing.trim() === "")
    ) {
      issues.push({ code: "empty_text", experienceId });
    }
    const { continuation } = experience;
    if (continuation !== undefined && (continuation === experienceId || !registered.has(continuation))) {
      issues.push({ code: "unknown_continuation", experienceId, continuation });
    }
    if (experience.steps.length === 0) {
      issues.push({ code: "empty_experience", experienceId });
    }
    const stepIds = new Set<string>();
    for (const step of experience.steps) {
      const stepId = step.id;
      if (!SLUG.test(stepId)) {
        issues.push({ code: "invalid_id", experienceId, stepId });
      }
      if (stepIds.has(stepId)) {
        issues.push({ code: "duplicate_step", experienceId, stepId });
      }
      stepIds.add(stepId);
      if (step.title.trim() === "" || step.lead.trim() === "") {
        issues.push({ code: "empty_text", experienceId, stepId });
      }
      const scene = scenes.getScene(step.sceneNodeId);
      if (scene === undefined) {
        issues.push({ code: "unknown_scene", experienceId, stepId });
        continue;
      }
      if (step.subjectNodeId !== undefined && graph.getNode(step.subjectNodeId) === undefined) {
        issues.push({ code: "unknown_subject", experienceId, stepId });
      }
      if (
        step.camera !== undefined &&
        (step.camera.fieldOfView === undefined || validateCameraPreset(step.camera).length > 0)
      ) {
        issues.push({ code: "invalid_camera", experienceId, stepId });
      }
      const layerIds = new Set(scene.layers.map((layer) => layer.id));
      for (const { layerId } of step.layers ?? []) {
        if (!layerIds.has(layerId)) {
          issues.push({ code: "unknown_layer", experienceId, stepId, layerId });
        }
      }
      if (step.highlight !== undefined) {
        const selectable = scene.assets.some(({ objects = [] }) =>
          objects.some((object) => object.nodeId === step.highlight),
        );
        if (!selectable) {
          issues.push({ code: "highlight_not_selectable", experienceId, stepId, nodeId: step.highlight });
        }
      }
    }
  }
  return issues;
}

export interface GuidedExperienceRegistry {
  readonly experiences: readonly GuidedExperience[];
  getExperience(id: string): GuidedExperience | undefined;
  /** Experiência cujo encerramento continua nesta, se houver. */
  getPrecedingExperience(id: string): GuidedExperience | undefined;
  /**
   * Experiências com alguma etapa que mostra a cena do nó, na ordem do
   * registro; vazio quando nenhuma passa por ela (nenhuma associação inventada).
   */
  getExperiencesWithScene(sceneNodeId: string): readonly GuidedExperience[];
}

/** Copia, congela e valida as experiências guiadas contra as cenas e o grafo. */
export function createGuidedExperienceRegistry(
  input: readonly GuidedExperience[],
  scenes: SceneRegistry,
  graph: BiologicalGraph,
): GuidedExperienceRegistry {
  const experiences = Object.freeze(input.map(freezeExperience));
  const issues = validateGuidedExperiences(experiences, scenes, graph);
  if (issues.length > 0) {
    throw new GuidedExperienceValidationError(issues);
  }
  const byId = new Map(experiences.map((experience) => [experience.id, experience]));
  return Object.freeze({
    experiences,
    getExperience: (id: string) => byId.get(id),
    getPrecedingExperience: (id: string) => experiences.find((experience) => experience.continuation === id),
    getExperiencesWithScene: (sceneNodeId: string) =>
      Object.freeze(experiences.filter(({ steps }) => steps.some((step) => step.sceneNodeId === sceneNodeId))),
  });
}

/** Nó cujo conteúdo científico a etapa apresenta. */
export function stepSubject(step: GuidedStep): string {
  return step.subjectNodeId ?? step.sceneNodeId;
}

/**
 * Aplica uma etapa pelas operações permitidas do runtime, sem estado próprio
 * (§12): navega até a cena (`navigateTo`: entra ao avançar, volta pelo
 * percurso ao retroceder), leva as layers ao estado inicial com os ajustes da etapa,
 * aplica o enquadramento (ou o preset da cena) e destaca o nó da etapa (ou
 * limpa a seleção). Aplicar a mesma etapa de novo não muda nada.
 */
export function applyGuidedStep(runtime: ExperienceRuntime, step: GuidedStep): void {
  navigateTo(runtime, step.sceneNodeId);

  // Cada layer vai direto ao estado da etapa (o inicial da cena — visível,
  // opaca, sem isolamento — com os ajustes declarados), sem passar pelo
  // `reset`: as operações não mudam nada quando o valor já é o pedido.
  const overrides = new Map((step.layers ?? []).map((override) => [override.layerId, override]));
  for (const { layerId } of runtime.layers.getState().layers) {
    const override = overrides.get(layerId);
    runtime.layers.setVisibility(layerId, override?.visible ?? true);
    runtime.layers.setTransparent(layerId, override?.transparent ?? false);
  }
  runtime.layers.clearIsolation();

  // Enquadramentos de etapa são completos: nada de uma etapa anterior na
  // mesma cena (ex.: campo de visão) permanece, e sem estado intermediário.
  if (step.camera === undefined) {
    runtime.camera.reset();
  } else {
    runtime.camera.setPositionAndTarget(step.camera.position, step.camera.target);
    runtime.camera.setFieldOfView(step.camera.fieldOfView);
  }

  if (step.highlight === undefined) {
    runtime.selection.clearSelection();
  } else {
    runtime.selection.select(step.highlight);
  }
}

function freezeExperience(experience: GuidedExperience): GuidedExperience {
  return Object.freeze({
    id: experience.id,
    title: experience.title,
    description: experience.description,
    ...(experience.continuation === undefined ? {} : { continuation: experience.continuation }),
    ...(experience.closing === undefined ? {} : { closing: experience.closing }),
    steps: Object.freeze(
      experience.steps.map((step) =>
        Object.freeze({
          ...step,
          ...(step.camera === undefined
            ? {}
            : {
                camera: Object.freeze({
                  ...step.camera,
                  position: Object.freeze([...step.camera.position]) as unknown as CameraPreset["position"],
                  target: Object.freeze([...step.camera.target]) as unknown as CameraPreset["target"],
                  fieldOfView: step.camera.fieldOfView,
                }),
              }),
          ...(step.layers === undefined
            ? {}
            : { layers: Object.freeze(step.layers.map((layer) => Object.freeze({ ...layer }))) }),
        }),
      ),
    ),
  });
}
