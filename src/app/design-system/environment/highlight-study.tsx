import { useState, useSyncExternalStore } from "react";
import { describeStructure } from "@/app/exploration-view-model";
import {
  useBiologicalGraph,
  useCameraDirector,
  useExperienceRuntime,
  useExperienceScenes,
} from "@/app/experience-runtime-provider";
import { useExperienceSnapshot } from "@/app/use-experience-snapshot";
import { Button } from "@/components/ui/action/button";
import { ButtonGroup } from "@/components/ui/action/group";
import { Field } from "@/components/ui/form/field";
import { Select } from "@/components/ui/form/input";
import type { HighlightProfile } from "@/rendering/selection/selection-highlight";
import { HIGHLIGHT_STUDIES, SELECTION_CASES, type HighlightStudyId, type SelectionCase } from "./highlight-studies";

/** Leva o laboratório a uma seleção, pelos mesmos comandos da interface. */
export function useSelectionCase() {
  const runtime = useExperienceRuntime();
  return ({ scene, nodeId, surface, show }: SelectionCase) => {
    if (runtime.navigation.getState().currentNode !== scene) {
      runtime.experience.enter(scene);
    }
    runtime.layers.reset();
    if (surface !== undefined) {
      runtime.layers.setTransparent("surface", surface === "transparent");
    }
    if (show !== undefined) {
      runtime.layers.setVisibility(show, true);
    }
    runtime.selection.select(nodeId);
  };
}

/** Seleções prontas, a mesma lista nos dois laboratórios. */
export function SelectionCases() {
  const choose = useSelectionCase();
  const [chosen, setChosen] = useState("");
  return (
    <Field label="Seleção">
      {(control) => (
        <Select {...control} value={chosen} onChange={({ target }) => {
          setChosen(target.value);
          const selected = SELECTION_CASES.find(({ id }) => id === target.value);
          if (selected !== undefined) {
            choose(selected);
          }
        }}>
          <option value="" disabled>Escolha uma seleção</option>
          {SELECTION_CASES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </Select>
      )}
    </Field>
  );
}

/** Comparação das estratégias de destaque sobre as mesmas seleções (ADR 0028). */
export function HighlightStudy({ onProfile }: { readonly onProfile: (profile: HighlightProfile) => void }) {
  const runtime = useExperienceRuntime();
  const scenes = useExperienceScenes();
  const graph = useBiologicalGraph();
  const director = useCameraDirector();
  const { message } = useSyncExternalStore(director.subscribe, director.getState, director.getState);
  const { navigation, layers, selection } = useExperienceSnapshot();
  const [strategy, setStrategy] = useState<HighlightStudyId>("hybrid");
  const selected = selection.selectedNodeId === undefined
    ? undefined
    : describeStructure(graph, scenes, selection.selectedNodeId, navigation.currentNode, true, layers);
  return (
    <>
      <Field label="Destaque" hint="A mesma seleção, na mesma vista, com cada estratégia.">
        {(control) => (
          <Select {...control} value={strategy} onChange={({ target }) => {
            const next = target.value as HighlightStudyId;
            setStrategy(next);
            onProfile(HIGHLIGHT_STUDIES[next].profile);
          }}>
            {Object.entries(HIGHLIGHT_STUDIES).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </Select>
        )}
      </Field>
      <SelectionCases />
      <p role="status">
        {selected === undefined ? "Nada selecionado." : `Seleção: ${selected.name}. ${selected.highlight ?? ""} ${message ?? ""}`}
      </p>
      <ButtonGroup label="Seleção atual">
        <Button disabled={selected?.canFrame !== true} onClick={() => director.frameSelection()}>Enquadrar seleção</Button>
        <Button disabled={selected === undefined} onClick={() => runtime.selection.clearSelection()}>Limpar seleção</Button>
      </ButtonGroup>
    </>
  );
}
