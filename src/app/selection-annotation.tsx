"use client";

import { SelectionTag } from "@/components/experience/selection-tag";
import { useBiologicalGraph, useExperienceRuntime, useExperienceScenes } from "./experience-runtime-provider";
import { useExperienceSnapshot } from "./use-experience-snapshot";

/**
 * Rótulo da estrutura selecionada, preso a ela no modelo. O aprofundamento só
 * é oferecido quando há cena para ele, e não é a atual.
 */
export function SelectionAnnotation({ nodeId }: { readonly nodeId: string }) {
  const runtime = useExperienceRuntime();
  const scenes = useExperienceScenes();
  const { currentNode } = useExperienceSnapshot().navigation;
  const name = useBiologicalGraph().getNode(nodeId)?.name;
  if (name === undefined) {
    return null;
  }
  const canEnter = nodeId !== currentNode && scenes.getScene(nodeId) !== undefined;
  const enter = () => {
    // O rótulo some com a troca de cena: o foco segue para a estrutura, no painel.
    document.getElementById("exploration-structure")?.focus();
    runtime.experience.enter(nodeId);
  };
  return <SelectionTag name={name} onEnter={canEnter ? enter : undefined} />;
}
