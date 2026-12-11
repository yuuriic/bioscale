import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExplorationPanel } from "@/components/experience/exploration-panel";
import type { StructureView } from "@/components/experience/exploration-views";
import { MESHOPT_MODIFICATION } from "./delivery-variants";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { ExplorationInterface } from "./exploration-interface";

// Marcação da interface de exploração renderizada no servidor, com a
// composição real: semântica, conteúdo e créditos (ARCHITECTURE.md §28).
const markup = renderToString(
  createElement(ExperienceRuntimeProvider, null, createElement(ExplorationInterface)),
);
const text = markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("ExplorationInterface markup", () => {
  it("is a labelled complementary region with headed sections", () => {
    expect(markup).toMatch(/^<aside[^>]*aria-label="Exploração"/);
    expect(markup).toMatch(/<h2[^>]*>Cena atual: <!-- -->Corpo humano<\/h2>/);
    expect(markup).toMatch(/<nav aria-label="Percurso">/);
    expect(markup).toMatch(/<span aria-current="page">Corpo humano<\/span>/);
    expect(markup).toMatch(/<button type="button"[^>]*disabled=""[^>]*>Voltar<\/button>/);
  });

  it("shows the current structure with its scientific content, without offering to explore it again", () => {
    expect(text).toContain("Você está explorando");
    expect(text).toContain("Corpo · Anatomia");
    expect(text).toContain("O corpo humano se organiza em níveis estruturais");
    expect(text).not.toMatch(/Explorar Corpo humano/);
    expect(markup).toMatch(/aria-live="polite"/);
  });

  it("offers labelled controls for every layer of the scene", () => {
    for (const label of ["Superfície", "Sistema nervoso central (medula espinal)", "Pelve e joelhos HRA (amostra)", "Discos intervertebrais HRA"]) {
      expect(text).toContain(label);
    }
    // Um controle por camada, e o interruptor do fundo.
    expect(markup.match(/<input type="checkbox"(?! role="switch")/g)).toHaveLength(52);
    expect(markup.match(/<input type="checkbox" role="switch"/g)).toHaveLength(1);
    expect(markup.match(/aria-pressed="false"[^>]*>Isolar</g)).toHaveLength(42);
    // As camadas esqueléticas do HRA começam ocultas: isolá-las não mostraria nada.
    expect(markup.match(/disabled=""[^>]*aria-pressed="false"[^>]*>Isolar</g)).toHaveLength(37);
    expect(text).toContain("Restaurar camadas");
  });

  it("names every layer control with its visible text and the layer it applies to", () => {
    // WCAG 2.5.3: quem usa comando de voz diz o que está escrito no controle.
    const boxes = [...markup.matchAll(/<label><input([^>]*)\/>\s*(?:<!-- -->)?([^<]+)<\/label>/g)];
    expect(boxes).toHaveLength(52);
    for (const [, attributes, visible] of boxes) {
      expect(attributes).toMatch(new RegExp(`aria-label="${visible}: [^"]+"`));
    }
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

  it("offers the framing actions and the six views by name, for the keyboard as for the mouse", () => {
    for (const name of [
      "Enquadrar modelo", "Restaurar visualização",
      "Anterior", "Posterior", "Lateral esquerda", "Lateral direita", "Superior", "Inferior",
    ]) {
      expect(markup).toMatch(new RegExp(`<button type="button"(?![^>]*disabled)[^>]*>${name}</button>`));
    }
    expect(markup).toMatch(/<button type="button"[^>]*disabled=""[^>]*>Voltar à vista de antes<\/button>/);
    expect(markup).toMatch(/<div role="group" aria-labelledby="exploration-views">/);
    expect(text).toContain("Vista anterior.");
    expect(text).toContain("Esquerda e direita são as do corpo mostrado");
    // O resultado das ações é anunciado numa região que já existe antes delas.
    expect(markup).toMatch(/<p role="status"[^>]*><\/p>/);
    // Sem seleção, não há estrutura a enquadrar.
    expect(text).not.toContain("Enquadrar seleção");
  });

  it("names the direct spinal cord destination as a navigation button, with a gender-neutral label", () => {
    // O rótulo anterior ("Ir à cena da …") só concordava com nomes femininos;
    // as novas descidas levam ao corpo celular e ao núcleo.
    expect(markup).toMatch(/<button type="button"[^>]*>Ver mais de perto: <!-- -->Medula espinal<\/button>/);
    expect(text).not.toContain("Ir à cena da");
    expect(markup).toMatch(/<button type="button"[^>]*>Explorar atlas esquelético \(outro modelo anatômico\)<\/button>/);
    expect(markup).toMatch(/<button type="button"[^>]*>Explorar atlas muscular \(outro modelo anatômico\)<\/button>/);
  });

  it("explains the camera interaction and offers to restore the view", () => {
    expect(text).toContain("Arraste para girar");
    expect(text).toContain("clique ou toque numa estrutura para selecioná-la");
    expect(text).toContain("Torne uma camada transparente para selecionar as estruturas que ficam atrás dela");
    expect(text).toContain("Restaurar visualização");
  });

  it("credits every 3D model with authors, source, license (or its absence), modifications and notices", () => {
    expect(text).toContain("Créditos dos modelos 3D");
    expect(text).toContain("3D Reference Organ for Skin, Male v1.4");
    expect(text).toContain("3D Reference Organ for Spinal Cord, Male v1.1");
    expect(markup).toContain('href="https://doi.org/10.48539/HBM953.DCMN.563"');
    expect(markup).toContain('href="https://doi.org/10.48539/HBM575.VDJW.494"');
    expect(markup.match(/href="https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/"/g)).toHaveLength(97);
    expect(markup).toContain('href="https://doi.org/10.1523/JNEUROSCI.4768-13.2014"');
    expect(text).toContain("NeuroMorpho.Org (RRID:SCR_002145)");
    // 3 esquemas do tecido nervoso, 9 intracelulares (Bloco 05) e 2 de cromatina e cromossomo (Bloco 06A).
    expect(text.match(/Obra original do BioScale; licença ainda não definida pelo proprietário\./g)).toHaveLength(14);
    expect(text.match(/Representação esquemática fora de escala/g)).toHaveLength(14);
    expect(text.match(/não é o interior do motoneurônio NMO_32021 nem de outro espécime/g)).toHaveLength(9);
    expect(text.match(/são recursos de visualização, não estruturas biológicas/g)).toHaveLength(9);
    expect(text).toContain("Kristen Browne, Heidi Schlehlein");
    expect(text).toContain("Modificações do BioScale: Material de visualização substituído");
    // Os arquivos oficiais em uso chegam comprimidos, e a modificação é declarada (ADR 0018).
    expect(text).not.toContain("Arquivo original, sem modificações do BioScale.");
    expect(text.split(MESHOPT_MODIFICATION)).toHaveLength(1 + 79);
    expect(text.match(/Courtesy of the U\.S\. National Library of Medicine/g)).toHaveLength(46);
  });

  const noop = () => undefined;
  const panel = (structure: StructureView | undefined) =>
    renderToString(
      createElement(ExplorationPanel, {
        navigation: { locationName: "Medula espinal", breadcrumbs: [], canGoBack: true },
        structure,
        layers: { layers: [], canIsolate: false, canMakeTransparent: false, isolatedLayerId: undefined },
        hints: { select: true, rotate: true, zoom: true },
        credits: [],
        actions: {
          onBack: noop, onReturnTo: noop, onExplore: noop, onConsult: noop, onClearSelection: noop,
          onSetVisibility: noop, onSetTransparent: noop, onIsolate: noop, onShowGroup: noop, onHideGroup: noop, onSetGroupTransparent: noop, onResetGroup: noop, onIsolateGroup: noop, onResetLayers: noop, onResetCamera: noop,
        },
      }),
    );

  it("does not call unavailable a structure that the scene shows in part", () => {
    const heart: StructureView = {
      nodeId: "heart", name: "Coração", selected: true, level: "Órgão · Anatomia", summary: undefined, characteristics: [],
      scale: undefined, relations: [], sources: [], reviewStatus: undefined, exploration: "unavailable",
    };
    expect(panel(heart)).toContain("Representação visual ainda não disponível");
    expect(panel({ ...heart, partlyShown: true })).not.toContain("Representação visual ainda não disponível");
    expect(panel({ ...heart, partlyShown: true })).toContain("Esta estrutura ainda não tem cena própria para explorar.");
  });

  it("suggests the transparent surface only in scenes that can make a layer transparent", () => {
    const spinalCordScene = panel(undefined);
    expect(spinalCordScene).toContain("clique ou toque numa estrutura para selecioná-la");
    expect(spinalCordScene).not.toContain("Torne uma camada transparente");
  });

  it("opens external links safely", () => {
    for (const anchor of markup.match(/<a [^>]+>/g) ?? []) {
      expect(anchor).toMatch(/target="_blank"/);
      expect(anchor).toMatch(/rel="noreferrer( license)?"/);
    }
  });
});
