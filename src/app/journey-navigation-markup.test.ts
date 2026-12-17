import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createGuidedExperienceRegistry } from "@/experience/guided/guided-experience";
import { createApplicationExperience } from "./experience-config";
import * as provider from "./experience-runtime-provider";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { GuidedJourney } from "./guided-journey";
import { SiteHeader } from "./site-header";

vi.mock("next/navigation", async (importOriginal) => ({
  ...await importOriginal<typeof import("next/navigation")>(),
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}));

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
    expect(content).toContain("Representação esquemática do BioScale");
    expect(content).toContain("Modelo anatômico de referência");
  });

  it("keeps the historical anchors but explicitly separates the unavailable neuron from the diagrams", () => {
    const neuron = markup.match(/<section[^>]*id="neuronio"[\s\S]*?<\/section>/)?.[0] ?? "";
    expect(text(neuron)).toContain("A reconstrução 3D humana está indisponível");
    expect(text(neuron)).not.toMatch(/Reconstrução de dados experimentais|Representação esquemática/);
    expect(markup).toContain('id="corpo-celular-reconstruido"');
    expect(content).not.toMatch(/1KX5|355D|NMO_32021|neurônio de rato/);
    expect(content).toContain("PDB 6KE9");
    expect(content).toContain("145 pares de bases");
  });

  it("closes once, distinguishing independent sources and the two views of one particle", () => {
    expect(content).toContain("origens distintas");
    expect(content).toContain("mesma estrutura com e sem as histonas");
    expect(content.match(/Jornada concluída/g)).toHaveLength(1);
    expect(markup).not.toContain('data-continuing="true"');
    expect(markup).not.toContain("Continue na próxima jornada");
  });

  it("keeps a single way out to the scene on screen, always at hand", () => {
    expect(content.match(/Pausar jornada/g)).toHaveLength(1);
    expect(content.match(/Encerrar jornada/g)).toHaveLength(1);
    expect(markup).toContain('href="/explore/human"');
    expect(markup.match(/aria-label="Etapa anterior,/g)).toHaveLength(13);
    expect(markup.match(/aria-label="Próxima etapa,/g)).toHaveLength(13);
  });

  it("starts at the correct progress and exit scene even before hydration of an old URL", () => {
    const alias = renderToString(createElement(ExperienceRuntimeProvider, null, createElement(GuidedJourney, {
      experienceId: "do-corpo-ao-dna", routeId: "do-neuronio-ao-nucleo", startStepId: "neuronio",
    })));
    expect(text(alias)).toMatch(/^\s*Etapa 5 de 14\s*\./);
    expect(alias).toContain('href="/explore/neuron"');
    expect(alias).toContain('href="#neuronio" aria-current="step"');
  });
});

describe("linked journeys", () => {
  it("reserves completion for the terminal journey and links back to the preceding step", () => {
    const { scenes, graph } = createApplicationExperience();
    const journey = guided.experiences[0]!;
    const registry = createGuidedExperienceRegistry([
      { ...journey, id: "second", steps: journey.steps.slice(1) },
      { ...journey, id: "first", steps: journey.steps.slice(0, 1), continuation: "second" },
    ], scenes, graph);
    const spy = vi.spyOn(provider, "useGuidedExperiences").mockReturnValue(registry);
    const render = (experienceId: string) => renderToString(
      createElement(ExperienceRuntimeProvider, null, createElement(GuidedJourney, { experienceId })),
    );
    try {
      const first = render("first");
      expect(first).toContain('data-continuing="true"');
      expect(first).not.toContain("Jornada concluída");
      expect(first).not.toContain("Continue na próxima jornada");
      const second = render("second");
      expect(second).toContain('href="/guided/first#corpo-humano"');
      expect(second).toContain("Jornada concluída");
    } finally {
      spy.mockRestore();
    }
  });
});
