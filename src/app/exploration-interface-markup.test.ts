import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExplorationPanel, type ExplorationActions } from "@/components/experience/exploration-panel";
import type { StructureView } from "@/components/experience/exploration-views";
import { CreditsSection } from "@/components/experience/credits-section";
import { createApplicationExperience } from "./experience-config";
import { describeCredits } from "./exploration-view-model";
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
const systems = regionOf("Explorar").slice(0, regionOf("Explorar").indexOf("</aside>"));
const credits = renderToString(createElement(CreditsSection, { credits: describeCredits(createApplicationExperience().assets) }));
const creditText = credits.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const bar = markup.slice(markup.indexOf('<div role="group" aria-label="Câmera"'));
const button = (name: string) => new RegExp(`<button type="button"[^>]*aria-label="${name}"[^>]*>`).exec(markup)?.[0];

describe("ExplorationInterface markup", () => {
  it("is a set of labelled regions around the model, with headed sections", () => {
    expect([...markup.matchAll(/<aside[^>]*aria-label="([^"]*)"/g)].map(([, label]) => label)).toEqual(["Explorar", "Estrutura"]);
    expect([...markup.matchAll(/<nav[^>]*aria-label="([^"]*)"/g)].map(([, label]) => label)).toEqual(["Escalas"]);
    expect(markup).toMatch(/<div role="group" aria-label="Câmera"/);
    expect([...markup.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, title]) => title!.replace(/<[^>]+>/g, "").trim())).toEqual([
      "Explorar", "Corpo humano",
    ]);
    // Na primeira cena, não há percurso a mostrar nem para onde voltar.
    expect(markup).not.toMatch(/aria-label="(Percurso|Voltar[^"]*|Limpar seleção)"/);
  });

  // Bloco 09.2: o painel da esquerda explora por Sistemas | Regiões | Cenas, num só controle.
  it("explores by systems, regions and scenes, in one panel", () => {
    expect([...systems.matchAll(/name="exploration-tab"[^>]*\/><span>([^<]+)</g)].map(([, label]) => label))
      .toEqual(["Sistemas", "Regiões", "Cenas"]);
    expect(markup).not.toMatch(/Outras cenas/);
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

  // Bloco 09.2: a ficha só traz o que a ciência diz da estrutura; navegação, relações, fontes e créditos saíram dela.
  it("shows the current structure with its scientific content only", () => {
    expect(text).toContain("Corpo · Anatomia");
    expect(text).toContain("O corpo humano se organiza em níveis estruturais");
    const structure = regionOf("Estrutura").slice(0, regionOf("Estrutura").indexOf("</aside>"));
    expect(structure).not.toMatch(/Explorar|Relações|Outras escalas|Fontes, modelo e licença|Créditos|Percurso|Ver mais de perto|<button/);
    expect(markup).not.toMatch(/<details[^>]* open/);
  });

  it("leaves technical diagnostics, identifiers and repeated headings out of the interface", () => {
    const visible = text;
    expect(visible).not.toMatch(/Você está explorando|Representação da cena|Características|Cena atual|Aparência|FMA|UBERON|\bBloco\b|\d+ de \d+/);
  });

  // Bloco 10.2: a ficha inteira deixou de ser região viva (era relida a cada seleção e a cada seta numa lista);
  // um status curto, no início da ficha, anuncia nome e classificação.
  it("announces the selected structure briefly, not the whole panel", () => {
    expect(markup).toMatch(/<section[^>]*aria-labelledby="exploration-structure"[^>]*>\s*<p role="status"/);
    expect(markup).not.toMatch(/aria-labelledby="exploration-structure"[^>]*aria-live/);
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
    // Bloco 09.2: o que este modelo não traz está em outra cena, não "indisponível".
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

  // Bloco 09.2: exatamente cinco controles, nesta ordem, sem menus, gestos em botões nem textos explicativos.
  // Girar, mover e aproximar continuam diretos sobre o modelo, com o mouse, o toque e o teclado.
  it("has a camera bar with exactly five controls, in order", () => {
    const group = bar.slice(0, bar.indexOf("</div>"));
    const controls = [...group.matchAll(/<button[^>]*>/g)].map(([tag]) => tag);
    expect(controls).toHaveLength(5);
    const names = [...group.matchAll(/<button([^>]*)>([^<]*)/g)].map(([, attributes, content]) => /aria-label="([^"]+)"/.exec(attributes!)?.[1] ?? content);
    expect(names).toEqual(["De frente", "De trás", "De um lado", "Enquadrar", "Restaurar câmera"]);
    // A vista anatômica fica na dica, num modelo anatômico.
    expect(group).toMatch(/title="Vista anterior"[^>]*>De frente</);
    expect(group).toMatch(/title="Vista lateral esquerda"[^>]*>De um lado</);
    for (const name of ["Enquadrar", "Restaurar câmera"]) {
      expect(button(name), name).not.toContain("disabled");
    }
    expect(markup).not.toMatch(/popover="auto"[^>]*aria-label="Vistas|Girar para|Mover para|aria-label="(Aproximar|Afastar)"|Do outro lado|De cima|De baixo|Voltar à vista de antes|Arraste para girar/);
    // O resultado das ações é anunciado numa região que já existe antes delas.
    expect(markup).toMatch(/<p role="status"[^>]*><\/p>/);
  });

  // Bloco 09.2: os créditos saíram da ficha. A CC BY 4.0 exige atribuição: ela segue na aba Cenas e na jornada.
  it("credits every 3D model with authors, source, license (or its absence), modifications and notices", () => {
    const markup = credits;
    const text = creditText;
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
        scales: { steps: [] },
        structure,
        layers: { layers: [], canIsolate: false, canMakeTransparent: false, isolatedLayerId: undefined, canShowAll: false, canHideAll: false, empty: false },
        scenes: { groups: [] },
        credits: [],
        search: () => [],
        actions,
      }),
    );

  it("does not call unavailable a structure that the scene shows in part", () => {
    const heart: StructureView = {
      nodeId: "heart", name: "Coração", selected: true, level: "Órgão · Anatomia", summary: undefined, characteristics: [],
      scale: undefined, reviewStatus: undefined, exploration: "unavailable",
    };
    expect(panel(heart)).toContain("Representação visual ainda não disponível");
    expect(panel({ ...heart, partlyShown: true })).not.toContain("Representação visual ainda não disponível");
  });

  it("keeps the search in a scene without systems, and says where a hidden structure is", () => {
    const cord: StructureView = {
      nodeId: "spinal-cord", name: "Medula espinal", selected: true, level: "Órgão · Anatomia", summary: undefined, characteristics: [],
      scale: undefined, reviewStatus: undefined, exploration: "available",
      systems: "Sistema nervoso central", highlight: "Está dentro da camada pele, que está opaca.",
    };
    const alone = panel(cord);
    expect(alone).toContain('role="search" aria-label="Estruturas"');
    expect(alone).not.toMatch(/Mostrar todos|Ocultar todos/);
    expect(alone).toContain("Órgão · Anatomia · Sistema nervoso central");
    // Bloco 09.2: a ficha diz onde ela está; a pele e a navegação ficam no painel da esquerda e na barra de escalas.
    expect(alone).toContain("Está dentro da camada pele, que está opaca.");
    expect(alone).not.toMatch(/Ver através da camada|Explorar <!-- -->Medula espinal/);
  });

  it("opens with the function, and offers to leave the selection", () => {
    const femur: StructureView = {
      nodeId: "left-femur", name: "Fêmur esquerdo", selected: true, level: "Estrutura anatômica · Anatomia", summary: "Osso da coxa.", function: "Sustenta o corpo.",
      characteristics: ["É par."], scale: undefined, reviewStatus: undefined, exploration: "represented",
    };
    const shown = panel(femur);
    expect(shown).toMatch(/Função<\/h3><p[^>]*>Sustenta o corpo\.<\/p>/);
    expect(shown).toMatch(/aria-label="Limpar seleção"/);
    expect(shown).toContain("<summary>Mais informações</summary>");
    // Bloco 09.2: sem "Isolar", "Outras escalas" nem "Relações" na ficha.
    expect(shown).not.toMatch(/>Isolar<|Outras escalas|<summary>Relações<\/summary>/);
  });

  it("opens external links safely", () => {
    for (const anchor of [...markup.match(/<a [^>]+>/g) ?? [], ...credits.match(/<a [^>]+>/g) ?? []]) {
      expect(anchor).toMatch(/target="_blank"/);
      expect(anchor).toMatch(/rel="noreferrer( license)?"/);
    }
  });
});
