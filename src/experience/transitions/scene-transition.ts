import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import type { Vec3 } from "@/experience/scenes/scene-definition";

/**
 * Transição declarada entre a cena de uma estrutura e a cena de uma
 * estrutura de escala menor que ela contém visualmente (ARCHITECTURE.md §15).
 *
 * Pertence à experiência, não ao grafo científico: diz como a apresentação
 * passa de uma cena a outra, não que relação biológica existe entre os nós.
 * `focus` é o ponto, nas coordenadas da cena `from`, onde o conteúdo da cena
 * `to` está: ao descer de escala (`from` → `to`) a câmera se aproxima dele;
 * ao voltar (`to` → `from`) a câmera parte dele e se afasta. Duração, easing
 * e quadros intermediários pertencem ao rendering.
 */
export interface SceneTransition {
  readonly from: string;
  readonly to: string;
  readonly focus: Vec3;
}

/** `descend`: de `from` para `to`; `ascend`: o caminho inverso. */
export type TransitionDirection = "descend" | "ascend";

export interface ResolvedTransition {
  readonly transition: SceneTransition;
  readonly direction: TransitionDirection;
}

export type SceneTransitionIssue =
  | { readonly code: "unknown_scene"; readonly nodeId: string }
  | { readonly code: "same_scene"; readonly nodeId: string }
  | { readonly code: "duplicate_transition"; readonly from: string; readonly to: string }
  | { readonly code: "invalid_focus"; readonly from: string; readonly to: string };

export class SceneTransitionValidationError extends Error {
  readonly issues: readonly SceneTransitionIssue[];

  constructor(issues: readonly SceneTransitionIssue[]) {
    super(`Invalid scene transitions: ${issues.length} issue(s).`);
    this.name = "SceneTransitionValidationError";
    this.issues = issues;
  }
}

/**
 * Valida as transições contra as cenas registradas: as duas cenas existem e
 * são diferentes, o foco é finito, e cada par de cenas tem no máximo uma
 * declaração (em qualquer sentido, pois uma declaração serve aos dois).
 */
export function validateSceneTransitions(
  transitions: readonly SceneTransition[],
  scenes: SceneRegistry,
): SceneTransitionIssue[] {
  const issues: SceneTransitionIssue[] = [];
  const pairs = new Set<string>();
  for (const { from, to, focus } of transitions) {
    for (const nodeId of [from, to]) {
      if (scenes.getScene(nodeId) === undefined) {
        issues.push({ code: "unknown_scene", nodeId });
      }
    }
    if (from === to) {
      issues.push({ code: "same_scene", nodeId: from });
    }
    const pair = [from, to].sort().join("\u0000");
    if (pairs.has(pair)) {
      issues.push({ code: "duplicate_transition", from, to });
    }
    pairs.add(pair);
    if (focus.length !== 3 || !focus.every(Number.isFinite)) {
      issues.push({ code: "invalid_focus", from, to });
    }
  }
  return issues;
}

/**
 * Copia, congela e valida as transições. O resultado é dado puro e
 * serializável, entregue ao rendering pela aplicação.
 */
export function createSceneTransitions(
  input: readonly SceneTransition[],
  scenes: SceneRegistry,
): readonly SceneTransition[] {
  const transitions = Object.freeze(
    input.map(({ from, to, focus }) =>
      Object.freeze({ from, to, focus: Object.freeze([...focus] as unknown as Vec3) }),
    ),
  );
  const issues = validateSceneTransitions(transitions, scenes);
  if (issues.length > 0) {
    throw new SceneTransitionValidationError(issues);
  }
  return transitions;
}

/**
 * Transição entre duas cenas, no sentido pedido, ou `undefined` quando não há
 * declaração para o par. Sem declaração, a apresentação usa a troca padrão
 * (esmaecer e trocar, sem aproximação), definida pelo rendering.
 */
export function resolveSceneTransition(
  transitions: readonly SceneTransition[],
  from: string,
  to: string,
): ResolvedTransition | undefined {
  for (const transition of transitions) {
    if (transition.from === from && transition.to === to) {
      return { transition, direction: "descend" };
    }
    if (transition.from === to && transition.to === from) {
      return { transition, direction: "ascend" };
    }
  }
  return undefined;
}
