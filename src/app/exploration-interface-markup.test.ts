import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExplorationPanel, type ExplorationActions } from "@/components/experience/exploration-panel";
import type { StructureView } from "@/components/experience/exploration-views";
import { MESHOPT_SOURCES } from "./meshopt-sources";
import { MESHOPT_MODIFICATION } from "./delivery-variants";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { ExplorationInterface } from "./exploration-interface";

// Marcação da interface de exploração renderizada no servidor, com a
// composição real: semântica, conteúdo e créditos (ARCHITECTURE.md §28).
const markup = renderToString(
  createElement(ExperienceRuntimeProvider, null, createElement(ExplorationInterface)),
);
const text = markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const regionOf = (label: string) => markup.slice(markup.indexOf(`aria-label="${label}"`, markup.indexOf("<aside")));
const systems = regionOf("Sistemas").slice(0, regionOf("Sistemas").indexOf("</aside>"));
const bar = markup.slice(markup.indexOf('<div role="group" aria-label="Câmera"'));
const button = (name: string) => new RegExp(`<button type="button"[^>]*aria-label="${name}"[^>]*>`).exec(markup)?.[0];

describe("ExplorationInterface markup", () => {
  it("is a set of labelled regions around the model, with headed sections", () => {
    expect([...markup.matchAll(/<aside[^>]*aria-label="([^"]*)"/g)].map(([, label]) => label)).toEqual(["Sistemas", "Estrutura"]);
    expect([...markup.matchAll(/<nav[^>]*aria-label="([^"]*)"/g)].map(([, label]) => label)).toEqual(["Escalas"]);
    expect(markup).toMatch(/<div role="group" aria-label="Câmera"/);
    expect([...markup.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, title]) => title!.replace(/<[^>]+>/g, "").trim())).toEqual([
      "Sistemas", "Corpo humano",
    ]);
    // Na primeira cena, não há percurso a mostrar nem para onde voltar.
    expect(markup).not.toMatch(/aria-label="(Percurso|Voltar|Limpar seleção)"/);
  });

  it("shows where the scene is among the scales, and which of them it leads to", () => {
    const scales = [...markup.matchAll(/<li class="[^"]*" data-state="(\w+)">(?:(?!<\/li>).)*?<span class="[^"]*">([^<]+)<\/span>/g)]
      .map(([, state, label]) => `${label}: ${state}`);
    expect(scales).toEqual([
      "Organismo: current", "Sistema: available", "Órgão: available", "Tecido: available",
      "Célula: available", "Organela: available", "Molécula: available",
    ]);
    expect(markup).toMatch(/<span class="[^"]*" aria-current="step"/);
    expect(text).toContain("Tecido : ir para Tecido nervoso");
  });

  it("shows the current structure with its scientific content, without offering to explore it again", () => {
    expect(text).toContain("Corpo · Anatomia");
    expect(text).toContain("O corpo humano se organiza em níveis estruturais");
    expect(text).not.toMatch(/Explorar Corpo humano/);
    // O essencial à vista; o resto, em seções fechadas.
    expect([...markup.matchAll(/<summary>([^<]*)<\/summary>/g)].map(([, title]) => title)).toEqual([
      "Relações", "Outras escalas", "Fontes, modelo e licença", "Créditos dos modelos 3D",
    ]);
    expect(systems).toContain('value="scenes"');
    expect(systems).toContain('aria-label="Outras cenas"');
    expect(markup).not.toMatch(/<details[^>]* open/);
  });

  it("leaves technical diagnostics, identifiers and repeated headings out of the interface", () => {
    const visible = text.slice(0, text.indexOf("Créditos dos modelos 3D"));
    expect(visible).not.toMatch(/Você está explorando|Representação da cena|Características|Cena atual|Aparência|FMA|UBERON|\bBloco\b|\d+ de \d+/);
  });

  it("keeps the structure in a live region", () => {
    expect(markup).toMatch(/aria-live="polite"/);
  });

  it("controls the skin apart: three modes, a degree, and what is inside", () => {
    const skin = systems.slice(systems.indexOf('aria-label="Pele"'));
    expect([...skin.matchAll(/<input type="radio" name="enclosing-layer"( checked="")? value="(\w+)"\/><span>([^<]*)</g)]
      .map(([, checked, value, label]) => [value, label, checked !== undefined])).toEqual([
      ["opaque", "Opaca", true], ["transparent", "Transparente", false], ["hidden", "Oculta", false],
    ]);
    expect(skin).toMatch(/<input id="[^"]*" type="range" aria-valuetext="100%" min="0" max="100" step="5" value="100"\/>/);
    expect(text).toContain("O que está dentro aparece quando a pele fica transparente ou oculta.");
  });

  it("lists each system once, with two controls at hand and the rest inside the row", () => {
    const names = [...systems.matchAll(/aria-label="Isolar ([^"]*)"/g)].map(([, name]) => name!);
    expect(names).toEqual([
      "Nervoso", "Esquelético", "Cardiovascular", "Respiratório", "Digestório",
      "Endócrino", "Urinário", "Linfático", "Reprodutor masculino",
    ]);
    for (const name of names) {
      expect(button(`Ocultar ${name}`), name).toBeDefined();
    }
    // Parcial, como está: nenhum sistema do corpo parece completo.
    expect(systems.match(/>Parcial</g)).toHaveLength(names.length);
    expect(systems).not.toContain(">Completo<");
    // As linhas começam fechadas, e o que está nelas nem é montado.
    expect(systems.match(/>Em outra cena</g)).toHaveLength(1);
    expect(systems.match(/aria-expanded="false"/g)).toHaveLength(names.length + 2); // e o botão do painel
    expect(systems).not.toMatch(/Enquadrar|<select/);
    for (const label of ["Mostrar todos", "Ocultar todos", "Restaurar visualização"]) {
      expect(systems).toMatch(new RegExp(`<button type="button"[^>]*>${label}</button>`));
    }
    expect(markup).not.toMatch(/role="switch"/);
  });

  it("names every control with its visible text", () => {
    // WCAG 2.5.3: quem usa comando de voz diz o que está escrito no controle.
    for (const [, name, visible] of markup.matchAll(/<button[^>]*aria-label="([^"]*)"[^>]*>([^<]+)<\/button>/g)) {
      expect(name!.toLowerCase()).toContain(visible!.toLowerCase());
    }
  });

  it("offers buttons for every camera gesture", () => {
    for (const name of [
      "Girar para a esquerda", "Girar para a direita", "Girar para cima", "Girar para baixo", "Aproximar", "Afastar",
      "Mover para a esquerda", "Mover para a direita", "Mover para cima", "Mover para baixo",
    ]) {
      expect(markup).toContain(`aria-label="${name}"`);
    }
  });

  it("offers a single framing action and the six views by name, for the keyboard as for the mouse", () => {
    for (const name of ["Anterior", "Posterior", "Lateral esquerda", "Lateral direita", "Superior", "Inferior"]) {
      expect(bar).toMatch(new RegExp(`<button type="button"(?![^>]*disabled)[^>]*>${name}</button>`));
    }
    expect([...markup.matchAll(/aria-label="(Enquadrar[^"]*)"/g)].map(([, name]) => name)).toEqual(["Enquadrar"]);
    for (const name of ["Enquadrar", "Restaurar câmera"]) {
      expect(button(name), name).not.toContain("disabled");
    }
    expect(button("Voltar à vista de antes")).toContain('disabled=""');
    expect(text).toContain("Vista anterior.");
    expect(text).toContain("Esquerda e direita são as do corpo mostrado");
    // O resultado das ações é anunciado numa região que já existe antes delas.
    expect(markup).toMatch(/<p role="status"[^>]*><\/p>/);
  });

  it("names the direct spinal cord destination as a navigation button, with a gender-neutral label", () => {
    // O rótulo anterior ("Ir à cena da …") só concordava com nomes femininos;
    // as novas descidas levam ao corpo celular e ao núcleo.
    expect(markup).toMatch(/<button type="button"[^>]*>Ver mais de perto: <!-- -->Medula espinal<\/button>/);
    expect(text).not.toContain("Ir à cena da");
    expect(markup).toMatch(/<button type="button"[^>]*>Atlas esquelético \(outro modelo anatômico\)<\/button>/);
    expect(markup).toMatch(/<button type="button"[^>]*>Atlas muscular \(outro modelo anatômico\)<\/button>/);
  });

  it("explains the camera interaction and offers to restore the view", () => {
    expect(text).toContain("Arraste para girar");
    expect(text).toContain("clique ou toque numa estrutura para selecioná-la");
    expect(text).toContain("Restaurar visualização");
  });

  it("credits every 3D model with authors, source, license (or its absence), modifications and notices", () => {
    expect(text).toContain("Créditos dos modelos 3D");
    expect(text).toContain("3D Reference Organ for Skin, Male v1.4");
    expect(text).toContain("3D Reference Organ for Spinal Cord, Male v1.1");
    expect(markup).toContain('href="https://doi.org/10.48539/HBM953.DCMN.563"');
    expect(markup).toContain('href="https://doi.org/10.48539/HBM575.VDJW.494"');
    expect(markup.match(/href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/"/g)).toHaveLength(96);
    expect(markup.match(/href="https:\/\/doi\.org\/10\.2210\/pdb6ke9\/pdb"/g)).toHaveLength(2);
    expect(text).not.toMatch(/NeuroMorpho|1KX5|355D/);
    // 3 esquemas do tecido nervoso, 9 intracelulares (Bloco 05) e 2 de cromatina e cromossomo (Bloco 06A).
    expect(text.match(/Obra original do BioScale; licença ainda não definida pelo proprietário\./g)).toHaveLength(14);
    expect(text.match(/Representação esquemática fora de escala/g)).toHaveLength(14);
    expect(text.match(/sem vínculo com um espécime individual/g)).toHaveLength(9);
    expect(text.match(/são recursos de visualização, não estruturas biológicas/g)).toHaveLength(9);
    expect(text).toContain("Kristen Browne, Heidi Schlehlein");
    expect(text).toContain("Modificações do BioScale: Material de visualização substituído");
    // Os arquivos oficiais em uso chegam comprimidos, e a modificação é declarada (ADR 0018).
    expect(text).not.toContain("Arquivo original, sem modificações do BioScale.");
    expect(text.split(MESHOPT_MODIFICATION)).toHaveLength(1 + MESHOPT_SOURCES.length);
    expect(text.match(/Courtesy of the U\.S\. National Library of Medicine/g)).toHaveLength(46);
  });

  const actions = new Proxy({} as ExplorationActions, { get: () => () => undefined });
  const panel = (structure: StructureView | undefined) =>
    renderToString(
      createElement(ExplorationPanel, {
        navigation: { breadcrumbs: [], canGoBack: true },
        scales: [],
        structure,
        layers: { layers: [], canIsolate: false, canMakeTransparent: false, isolatedLayerId: undefined, canShowAll: false, canHideAll: false, empty: false },
        hints: { select: true, rotate: true, zoom: true },
        credits: [],
        search: () => [],
        actions,
      }),
    );

  it("does not call unavailable a structure that the scene shows in part", () => {
    const heart: StructureView = {
      nodeId: "heart", name: "Coração", selected: true, level: "Órgão · Anatomia", summary: undefined, characteristics: [],
      scale: undefined, relations: [], sources: [], reviewStatus: undefined, exploration: "unavailable",
    };
    expect(panel(heart)).toContain("Representação visual ainda não disponível");
    expect(panel({ ...heart, partlyShown: true })).not.toContain("Representação visual ainda não disponível");
  });

  it("keeps the search in a scene without systems, and says where a hidden structure is", () => {
    const cord: StructureView = {
      nodeId: "spinal-cord", name: "Medula espinal", selected: true, level: "Órgão · Anatomia", summary: undefined, characteristics: [],
      scale: undefined, relations: [], sources: [], reviewStatus: undefined, exploration: "available",
      systems: "Sistema nervoso central", concealedBy: { layerId: "surface", label: "pele" },
    };
    const alone = panel(cord);
    expect(alone).toContain('role="search" aria-label="Estruturas"');
    expect(alone).not.toMatch(/Mostrar todos|Ocultar todos/);
    expect(alone).toContain("Órgão · Anatomia · Sistema nervoso central");
    expect(alone).toMatch(/<button type="button"[^>]*>Ver através da camada <!-- -->pele<\/button>/);
    expect(alone).toMatch(/<button type="button"[^>]*>Explorar <!-- -->Medula espinal<\/button>/);
  });

  it("opens with the function, and offers to leave the selection", () => {
    const femur: StructureView = {
      nodeId: "left-femur", name: "Fêmur esquerdo", selected: true, level: "Estrutura anatômica · Anatomia", summary: "Osso da coxa.", function: "Sustenta o corpo.",
      characteristics: ["É par."], scale: undefined, relations: [], sources: [], reviewStatus: undefined, exploration: "represented",
      layer: { id: "thigh", isolated: false },
      scales: [{ label: "Sistema", state: "available", destinations: [{ nodeId: "skeletal-system", name: "Sistema esquelético" }] }],
    };
    const shown = panel(femur);
    expect(shown).toMatch(/Função<\/h3><p[^>]*>Sustenta o corpo\.<\/p>/);
    expect(shown).toMatch(/aria-pressed="false"[^>]*>Isolar<\/button>/);
    expect(shown).toMatch(/aria-label="Limpar seleção"/);
    expect(shown).toMatch(/<summary>Outras escalas<\/summary>.*Sistema esquelético<\/button>/);
    expect(shown).not.toContain("<summary>Relações</summary>");
  });

  it("opens external links safely", () => {
    for (const anchor of markup.match(/<a [^>]+>/g) ?? []) {
      expect(anchor).toMatch(/target="_blank"/);
      expect(anchor).toMatch(/rel="noreferrer( license)?"/);
    }
  });
});
