import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { GuidedJourney } from "./guided-journey";
import { SiteHeader } from "./site-header";

// Cabeçalhos e cartões da jornada renderizados no servidor (Bloco 06C).
const { guided, scenes } = createApplicationExperience();
const text = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("Explore header journeys", () => {
  it("offers, for every scene, only journeys that pass through it", () => {
    for (const { nodeId } of scenes.scenes) {
      const journeys = guided.getExperiencesWithScene(nodeId);
      const markup = renderToString(
        createElement(SiteHeader, { title: nodeId, journeys: { scope: "scene", journeys: journeys.map(({ id, title }) => ({ id, title })) } }),
      );
      for (const experience of guided.experiences) {
        const listed = markup.includes(`href="/guided/${experience.id}"`);
        const contains = experience.steps.some((step) => step.sceneNodeId === nodeId);
        expect(listed, `${nodeId} / ${experience.id}`).toBe(contains);
      }
    }
  });

  it("links a single journey directly and groups several in a native disclosure", () => {
    const single = renderToString(createElement(SiteHeader, { title: "Cromossomo", journeys: { scope: "scene", journeys: [{ id: "do-corpo-ao-dna", title: "Do corpo humano ao DNA" }] } }));
    expect(text(single)).toContain("Jornada guiada: Do corpo humano ao DNA");
    const several = guided.getExperiencesWithScene("neuron").map(({ id, title }) => ({ id, title }));
    expect(several).toHaveLength(3);
    const markup = renderToString(createElement(SiteHeader, { title: "Neurônio", journeys: { scope: "scene", journeys: several } }));
    expect(markup).toMatch(/<details[^>]*><summary>Jornadas guiadas que passam por esta cena \(3\)<\/summary>/);
  });

  it("labels the fallback as the available journeys, never as journeys of the scene", () => {
    const markup = renderToString(
      createElement(SiteHeader, { title: "Sem jornada", journeys: { scope: "available", journeys: guided.experiences.map(({ id, title }) => ({ id, title })) } }),
    );
    expect(text(markup)).toContain("Jornadas guiadas disponíveis");
    expect(text(markup)).not.toContain("passam por esta cena");
    expect(text(markup)).not.toContain("Jornada guiada:");
  });
});

describe("complete journey markup", () => {
  const markup = renderToString(
    createElement(ExperienceRuntimeProvider, null, createElement(GuidedJourney, { experienceId: "do-corpo-ao-dna" })),
  );
  const content = text(markup);

  it("renders the eleven steps with representation and, when sourced, the scale of the subject", () => {
    expect(markup.match(/<section[^>]+id="/g)).toHaveLength(11);
    expect(content).toContain("Etapa 11 de 11");
    expect(content).toContain("Diâmetro: 11 nm");
    expect(content).toContain("Diâmetro: 2 nm");
    expect(content).toContain("Estrutura molecular experimental");
    expect(content).toContain("Reconstrução de dados experimentais");
    expect(content).toContain("Modelo anatômico de referência");
  });

  it("closes with the statement that the representations do not describe one individual", () => {
    expect(content).toContain("não descrevem um mesmo indivíduo, célula ou molécula");
    expect(markup).not.toContain("Continue na próxima jornada");
  });
});
