import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExplorationPanel, type ExplorationActions } from "@/components/experience/exploration-panel";
import type { LayerView } from "@/components/experience/exploration-views";
import { createApplicationExperience, type ApplicationExperience } from "./experience-config";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { ExplorationInterface } from "./exploration-interface";
import { describeLayerStructures, describeStructure } from "./exploration-view-model";

// Lista "Selecionar estrutura" percorrida pelo teclado (defeito posterior ao Bloco 07D). Com a lista fechada, o
// navegador parte da opção exibida, escolhe a vizinha e dispara `change`. Sem DOM nos testes, essa regra da
// plataforma é aplicada sobre a marcação real; as teclas verdadeiras são ensaiadas no navegador.

// As listas só são montadas quando o <details> abre; aqui já começam abertas.
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useState: (initial: unknown) => actual.useState(initial === false ? true : initial),
  };
});

const composition = vi.hoisted(() => ({ current: undefined as ApplicationExperience | undefined }));
vi.mock("./experience-config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./experience-config")>();
  return {
    ...actual,
    createApplicationExperience: () => composition.current ?? actual.createApplicationExperience(),
  };
});

beforeEach(() => {
  composition.current = undefined;
});

interface Option {
  readonly value: string;
  readonly disabled: boolean;
}

/** Uma lista como o navegador a exibe: as opções e a posição da que está escolhida. */
interface StructureList {
  readonly label: string;
  readonly options: readonly Option[];
  readonly index: number;
}

function structureLists(markup: string): StructureList[] {
  return [...markup.matchAll(/<select[^>]*aria-label="Selecionar estrutura em ([^"]*)"[^>]*>(.*?)<\/select>/gs)]
    .map(([, label, body]) => {
      const tags = [...body!.matchAll(/<option([^>]*)>/g)].map(([, attributes]) => attributes!);
      return {
        label: label!,
        options: tags.map((tag) => ({
          value: /value="([^"]*)"/.exec(tag)![1]!,
          disabled: /\sdisabled=/.test(tag),
        })),
        index: tags.findIndex((tag) => /\sselected=/.test(tag)),
      };
    });
}

const valuesOf = ({ options }: StructureList) => options.filter(({ disabled }) => !disabled).map(({ value }) => value);

/** Tecla com a lista fechada: a opção habilitada vizinha, ou a própria quando não há outra. */
function press(list: StructureList, key: "ArrowDown" | "ArrowUp" | "Home" | "End"): string | undefined {
  const enabled = (options: readonly Option[]) => options.filter(({ disabled }) => !disabled);
  const shown = list.options[list.index];
  const current = shown === undefined || shown.disabled ? undefined : shown.value;
  switch (key) {
    case "ArrowDown": return enabled(list.options.slice(list.index + 1))[0]?.value ?? current;
    case "ArrowUp": return enabled(list.options.slice(0, Math.max(list.index, 0))).at(-1)?.value ?? current;
    case "Home": return enabled(list.options)[0]?.value;
    case "End": return enabled(list.options).at(-1)?.value;
  }
}

const noop = () => undefined;
const actions: ExplorationActions = {
  onBack: noop, onExplore: noop, onGoToScale: noop, onConsult: noop, onFind: noop, onClearSelection: noop, onSetVisibility: noop,
  onSetTransparent: noop, onSetOpacity: noop, onSeeThrough: noop, onIsolate: noop, onShowGroup: noop, onHideGroup: noop,
  onSetGroupOpacity: noop, onResetGroup: noop, onIsolateGroup: noop, onFocusRegion: noop, onShowAll: noop, onHideAll: noop, onRestore: noop, onResetCamera: noop,
};

const { graph, scenes } = createApplicationExperience();
const sceneIds = graph.nodes.map(({ id }) => id).filter((id) => scenes.getScene(id)?.layerGroups !== undefined);

describe("structure list keyboard navigation", () => {
  // Cenários com centenas de opções renderizam a marcação SSR por tecla, inclusive nas duas direções.
  it.each(sceneIds)("walks every structure of %s in order, without returning to the first one", (sceneId) => {
    const scene = scenes.getScene(sceneId)!;
    const lists = [...describeLayerStructures(graph, scene)!];
    expect(lists.length).toBeGreaterThan(0);

    for (const [layerId, structures] of lists) {
      const layer: LayerView = { id: layerId, label: layerId, visible: true, transparent: false, opacity: 1, concealed: false, isolated: false, structures };
      const show = (selected: string | undefined) => structureLists(renderToString(createElement(ExplorationPanel, {
        navigation: { breadcrumbs: [], canGoBack: false },
        scales: { steps: [] },
        structure: describeStructure(graph, scenes, selected ?? sceneId, sceneId, selected !== undefined),
        layers: { layers: [layer], canIsolate: false, canMakeTransparent: false, isolatedLayerId: undefined, canShowAll: false, canHideAll: true, empty: false },
        scenes: { groups: [] },
        credits: [],
        search: () => [],
        actions,
      })))[0]!;

      const expected = valuesOf(show(undefined));
      expect(expected, `${layerId}: estrutura repetida`).toEqual([...new Set(expected)]);

      let selected: string | undefined;
      const down = expected.map(() => (selected = press(show(selected), "ArrowDown")));
      expect(down, `${layerId}: setas para baixo`).toEqual(expected);
      expect(press(show(selected), "ArrowDown"), `${layerId}: fim da lista`).toBe(expected.at(-1));

      const up = expected.slice(1).map(() => (selected = press(show(selected), "ArrowUp")));
      expect(up, `${layerId}: setas para cima`).toEqual(expected.slice(0, -1).reverse());
      expect(press(show(selected), "ArrowUp"), `${layerId}: início da lista`).toBe(expected[0]);

      expect(press(show(selected), "End"), `${layerId}: End`).toBe(expected.at(-1));
      expect(press(show(expected.at(-1)), "Home"), `${layerId}: Home`).toBe(expected[0]);
    }
    // Bloco 09.2: o painel passou a ter abas, busca e folhas do celular (contrato novo), e cada tecla
    // renderiza o painel inteiro no servidor. O atlas (~700 estruturas, ~2.800 renderizações) levava
    // 8,5 s e passou a 14 s isolado, perto de 20 s com a suíte em paralelo. As verificações não mudam.
  }, 60_000);
});

describe("structure list and the current selection", () => {
  /** A interface real no estado atual do runtime; `label` e `values` são da lista que contém `nodeId`. */
  function open(sceneId: string, nodeId: string) {
    const experience = createApplicationExperience();
    composition.current = experience;
    experience.runtime.experience.enter(sceneId);
    const lists = () => structureLists(
      renderToString(createElement(ExperienceRuntimeProvider, null, createElement(ExplorationInterface))),
    );
    const list = (label: string) => lists().find((candidate) => candidate.label === label);
    const shown = (label: string) => {
      const found = list(label);
      return found?.options[found.index]?.value;
    };
    const containing = lists().find((candidate) => valuesOf(candidate).includes(nodeId))!;
    return { runtime: experience.runtime, label: containing.label, values: valuesOf(containing), lists, list, shown };
  }

  it("shows the structure selected in the 3D scene and continues from it", () => {
    const { runtime, label, values, list, shown } = open("great-vessels", "pulmonary-trunk");
    expect(shown(label)).toBe("");

    runtime.selection.select(values[1]!);
    expect(shown(label)).toBe(values[1]);
    expect(press(list(label)!, "ArrowDown")).toBe(values[2]);
    expect(press(list(label)!, "ArrowUp")).toBe(values[0]);
  });

  it("shows the selection only in the lists that contain it and returns to the prompt when it is cleared", () => {
    const { runtime, label, lists, shown } = open("great-vessels", "pulmonary-trunk");
    runtime.selection.select("pulmonary-trunk");
    for (const list of lists()) {
      expect(list.options[list.index]!.value, list.label)
        .toBe(valuesOf(list).includes("pulmonary-trunk") ? "pulmonary-trunk" : "");
    }
    // Consultar uma estrutura que não está em nenhuma lista desta cena.
    runtime.selection.select("spinal-cord");
    expect(lists().every(({ options, index }) => options[index]!.value === "")).toBe(true);

    runtime.selection.select("pulmonary-trunk");
    runtime.selection.clearSelection();
    expect(shown(label)).toBe("");
  });

  it("keeps the selection through hiding, showing, isolating and restoring the layer", () => {
    const { runtime, label, values, list, shown } = open("great-vessels", "pulmonary-trunk");
    const layerId = scenes.getScene("great-vessels")!.layers.find((layer) => layer.label === label)!.id;
    runtime.selection.select(values[2]!);

    runtime.layers.isolate(layerId);
    expect(shown(label)).toBe(values[2]);
    runtime.layers.clearIsolation();
    runtime.layers.setVisibility(layerId, false);
    expect(list(label)).toBeUndefined();
    runtime.layers.setVisibility(layerId, true);
    expect(shown(label)).toBe(values[2]);
    runtime.layers.reset();
    expect(press(list(label)!, "ArrowDown")).toBe(values[3] ?? values[2]);
  });

  it("starts again without a selection after changing scenes", () => {
    const { runtime, lists } = open("great-vessels", "pulmonary-trunk");
    runtime.selection.select("pulmonary-trunk");
    runtime.experience.enter("urinary-system");
    expect(lists().length).toBeGreaterThan(0);
    expect(lists().every(({ options, index }) => options[index]!.value === "")).toBe(true);
    runtime.experience.back();
    runtime.experience.enter("great-vessels");
    expect(lists().every(({ options, index }) => options[index]!.value === "")).toBe(true);
  });
});
