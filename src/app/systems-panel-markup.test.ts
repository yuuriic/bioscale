import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ExplorationActions } from "@/components/experience/exploration-panel";
import { SystemsPanel, type ExplorationTab } from "@/components/experience/systems-panel";
import { createApplicationExperience } from "./experience-config";
import { describeLayers, describeLayerStructures, sceneEntryOf } from "./exploration-view-model";
import { describeScenes } from "./scene-catalog";

// Painel de sistemas com as linhas abertas, sobre as cenas reais. Sem DOM nos testes: o que se confere é a marcação.
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useState: (initial: unknown) => actual.useState(initial === false ? true : initial) };
});

const actions = new Proxy({} as ExplorationActions, { get: () => () => undefined });

const TABS = [
  { value: "systems", label: "Sistemas" },
  { value: "regions", label: "Regiões" },
  { value: "scenes", label: "Cenas" },
] as const;

function panel(
  sceneId: string,
  prepare: (layers: ReturnType<typeof createApplicationExperience>["runtime"]["layers"]) => void = () => undefined,
  { tab = "systems", focusedRegionId, selectedNodeId }: { tab?: ExplorationTab; focusedRegionId?: string; selectedNodeId?: string } = {},
) {
  const { runtime, graph, scenes, transitions } = createApplicationExperience({ initialNodeId: sceneId, mode: "explore" });
  prepare(runtime.layers);
  const scene = scenes.getScene(sceneId);
  return renderToString(createElement(SystemsPanel, {
    tab,
    tabs: TABS,
    onTab: () => undefined,
    layers: describeLayers(scene, runtime.layers.getState(), describeLayerStructures(graph, scene), {
      sceneEntry: sceneEntryOf(graph, scenes, sceneId),
      focusedRegionId,
    }),
    scenes: describeScenes({
      graph, scenes, transitions, currentNodeId: sceneId, selectedNodeId,
      region: scene?.layerGroups?.find(({ id }) => id === focusedRegionId),
    }),
    selectedNodeId: undefined,
    search: () => [],
    credits: [],
    actions,
  }));
}

const count = (markup: string, pattern: RegExp) => markup.match(pattern)?.length ?? 0;

describe("systems panel", () => {
  it("keeps in the open row everything that the previous panel did, for every layer", () => {
    const markup = panel("human", (layers) => layers.setTransparent("surface", true));
    // Uma opacidade por sistema, além da pele, e as ações do sistema.
    expect(count(markup, /<input id="[^"]*" type="range"/g)).toBe(1 + 9);
    expect(count(markup, /aria-label="Restaurar [^"]+"/g)).toBe(9);
    expect(count(markup, /aria-label="Enquadrar [^"]+"/g)).toBe(0); // sistemas do corpo não declaram enquadramento
    // Cada camada de um sistema com várias: visibilidade, transparência e isolamento.
    for (const label of ["Câmaras do coração", "Pulmão esquerdo"]) {
      const found = [...markup.matchAll(/aria-label="(Transparente: |Isolar |Ocultar )([^"]*)"/g)].filter(([, , name]) => name === label);
      if (found.length > 0) {
        expect(found.map(([, verb]) => verb), label).toEqual(["Transparente: ", "Isolar ", "Ocultar "]);
      }
    }
    expect(count(markup, /aria-label="Transparente: /g)).toBeGreaterThan(15);
    expect(count(markup, /<select/g)).toBeGreaterThan(15);
    // Por que cada sistema é parcial.
    expect(count(markup, />Parcial</g)).toBe(9);
  });

  it("names every control differently, apart from layers that two systems share", () => {
    for (const sceneId of ["human", "anatomy", "great-vessels", "musculoskeletal-system"]) {
      const names = [...panel(sceneId).matchAll(/<button[^>]*aria-label="([^"]+)"/g)].map(([, name]) => name!);
      const repeated = [...new Set(names.filter((name, i) => names.indexOf(name) !== i))];
      for (const name of repeated) {
        expect(name, sceneId).toMatch(/^(Transparente: |Isolar |Ocultar |Mostrar )/);
      }
    }
  });

  it("marks the current state of each control", () => {
    const markup = panel("human", (layers) => {
      layers.setOpacity("surface", 0.45);
      layers.hideGroup("internal-urinary");
      layers.isolateGroup("internal-heart");
    });
    expect(markup).toMatch(/type="radio" name="enclosing-layer" checked="" value="transparent"/);
    expect(markup).toContain('aria-valuetext="45%"');
    expect(markup).toContain('aria-label="Mostrar Urinário"');
    expect(markup).toMatch(/aria-label="Isolar Urinário"[^>]*disabled=""/);
    expect(markup).toMatch(/aria-label="Isolar Cardiovascular"[^>]*aria-pressed="true"/);
    expect(markup).toMatch(/Só <!-- -->Cardiovascular<!-- --> aparece\./);
    expect(markup).toMatch(/>Sair do isolamento</);
  });

  it("says when nothing is left to see, in a region that was already there", () => {
    const status = (markup: string) => [...markup.matchAll(/<p role="status"[^>]*>([^<]*)<\/p>/g)].at(-1)?.[1];
    expect(status(panel("human"))).toBe("");
    const empty = panel("human", (layers) => {
      layers.hideAll();
      layers.setVisibility("surface", false);
    });
    expect(status(empty)).toBe("Nada está à vista. Mostre um sistema para continuar.");
    expect(empty).toMatch(/<button type="button"[^>]*disabled=""[^>]*>Ocultar todos<\/button>/);
  });

  // Bloco 09.2: o que o modelo da cena não traz não é "indisponível": está em outra cena, aberta dali mesmo.
  // Um limite do HRA não é uma indisponibilidade do BioScale.
  it("names the systems that the model does not have as in another scene, with access to it", () => {
    const rows = (markup: string, detail: string) =>
      [...markup.matchAll(/>([^<>]+)<span class="[^"]*">([^<]+)<\/span>/g)].filter(([, , found]) => found === detail).map(([, name]) => name);
    expect(rows(panel("human"), "Em outra cena")).toEqual(["Muscular"]);
    expect(rows(panel("anatomy"), "Em outra cena")).toEqual(["Respiratório", "Linfático"]);
    expect(rows(panel("human"), "Parcial")).toHaveLength(9);
    expect(panel("human")).toContain("Este modelo não publica músculos.");
    expect(panel("human")).toContain(">Abrir <!-- -->Atlas muscular (outro modelo anatômico)</button>");
    expect(panel("human")).toContain(">Abrir <!-- -->Atlas esquelético (outro modelo anatômico)</button>");
    expect(panel("anatomy")).toContain(">Abrir <!-- -->Sistema respiratório (outro modelo anatômico)</button>");
    expect(rows(panel("brain"), "Em outra cena")).toEqual([]);
    for (const sceneId of ["human", "anatomy", "brain"]) {
      expect(panel(sceneId)).not.toMatch(/Indisponível neste modelo|Outras cenas/);
    }
  });

  it("shows the three tabs, with regions that put the model in focus", () => {
    const markup = panel("anatomy", undefined, { tab: "regions" });
    expect([...markup.matchAll(/name="exploration-tab"[^>]*value="([a-z]+)"/g)].map(([, value]) => value)).toEqual(["systems", "regions", "scenes"]);
    expect(markup).toContain(">Cabeça e pescoço<");
    expect(markup).toMatch(/aria-pressed="false"[^>]*>.*Cabeça e pescoço/);
    const focused = panel("anatomy", undefined, { tab: "regions", focusedRegionId: "global-head" });
    expect(focused).toMatch(/Em foco: <!-- -->Cabeça e pescoço/);
    expect(focused).toMatch(/aria-pressed="true"[^>]*>.*Cabeça e pescoço/);
    // Em foco, a aba Sistemas mostra só os sistemas que têm camadas na região.
    const systems = panel("anatomy", undefined, { focusedRegionId: "global-head" });
    expect(systems).toContain(">Esquelético<");
    expect(panel("brain", undefined, { tab: "regions" })).not.toContain("não divide o modelo em regiões");
    // A cena 6KE9 mostra apenas o DNA telomérico. Não há camada extra de histonas.
    expect(panel("dna", undefined, { tab: "regions" })).toContain("Esta cena não tem camadas");
    expect(panel("spinal-cord", undefined, { tab: "regions" })).toContain("Esta cena não tem camadas");
  });

  it("offers scenes as elements of the panel, in context and in groups, never as a list of links", () => {
    const markup = panel("anatomy", undefined, { tab: "scenes", focusedRegionId: "global-head" });
    expect(markup).not.toMatch(/<a /);
    expect(markup).toMatch(/Na região cabeça e pescoço/);
    expect(markup).toContain("Neuroanatomia da cabeça");
    for (const group of ["Corpo inteiro", "Sistema nervoso", "Tecidos, células e moléculas"]) {
      expect(markup, group).toContain(`<summary>${group}</summary>`);
    }
    expect(markup).toMatch(/aria-current="page" disabled=""[^>]*><span[^>]*>Atlas integrado</);
  });

  it("offers the global controls in every scene with layers, and nothing in a scene without them", () => {
    const { scenes } = createApplicationExperience();
    for (const { nodeId, layers } of scenes.scenes) {
      const markup = panel(nodeId);
      for (const label of ["Mostrar todos", "Ocultar todos", "Restaurar visualização"]) {
        expect(markup.includes(`>${label}</button>`), `${nodeId}: ${label}`).toBe(layers.length > 0);
      }
    }
  });
});
