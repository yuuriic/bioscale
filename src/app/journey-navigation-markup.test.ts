import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { GuidedJourney } from "./guided-journey";
import { SiteHeader } from "./site-header";

// Cabeçalhos e cartões da jornada renderizados no servidor (Bloco 06C).
const { guided } = createApplicationExperience();
const text = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("Explore header journey", () => {
  it("links the single journey, with its whole name for screen readers", () => {
    const [journey] = guided.experiences;
    const markup = renderToString(createElement(SiteHeader, { title: "Cromossomo", journey }));
    expect(markup.match(/href="\/guided\/[^"]*"/g)).toEqual(['href="/guided/do-corpo-ao-dna"']);
    expect(text(markup)).toContain("Do corpo humano ao DNA");
    expect(markup).not.toMatch(/<details/);
  });

  it("has no journey link without a journey", () => {
    expect(renderToString(createElement(SiteHeader, { title: "Sem jornada" }))).not.toContain("/guided/");
  });
});

describe("complete journey markup", () => {
  const markup = renderToString(
    createElement(ExperienceRuntimeProvider, null, createElement(GuidedJourney, { experienceId: "do-corpo-ao-dna" })),
  );
  const content = text(markup);

  it("renders the fourteen steps with representation and, when sourced, the scale of the subject", () => {
    expect(markup.match(/<section[^>]+id="/g)).toHaveLength(14);
    expect(content).toContain("Etapa 14 de 14");
    expect(content).toContain("Diâmetro: 11 nm");
    expect(content).toContain("Diâmetro: 2 nm");
    expect(content).toContain("Estrutura molecular experimental");
    expect(content).toContain("Reconstrução de dados experimentais");
    expect(content).toContain("Modelo anatômico de referência");
  });

  it("closes with the statement that the representations do not describe one individual", () => {
    expect(content).toContain("não descrevem um mesmo indivíduo, célula ou molécula");
    expect(content).toContain("Fim da jornada");
    expect(markup).not.toContain("Continue na próxima jornada");
  });

  it("keeps a single way out to the scene on screen, always at hand", () => {
    expect(content.match(/Explorar esta cena/g)).toHaveLength(1);
  });
});
