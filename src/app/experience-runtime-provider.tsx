"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { AssetCatalog } from "@/assets/registry/asset-catalog";
import type { BiologicalGraph } from "@/biology/graph/biological-graph";
import type { ExperienceRuntime } from "@/experience/engine/create-experience";
import type { SceneRegistry } from "@/experience/scenes/scene-registry";
import {
  applicationStartFor,
  createApplicationExperience,
  type ApplicationExperience,
} from "./experience-config";
import { parseExperiencePath } from "./experience-routes";

/**
 * Injeção de dependência da composição da experiência: o runtime, o grafo
 * biológico, o SceneRegistry e o catálogo de assets. Transporta apenas referências: não é store e não contém
 * snapshot. É interno; consumidores usam os acessores abaixo.
 */
const ApplicationExperienceContext = createContext<ApplicationExperience | null>(null);

/**
 * Fronteira de composição entre a aplicação React e o Experience Engine
 * (ARCHITECTURE.md §17.2). Cria a composição uma vez por montagem, com
 * inicialização preguiçosa de `useState`, e mantém as mesmas instâncias em
 * todos os renders. Em Strict Mode o inicializador pode rodar mais de uma vez
 * em desenvolvimento; como `createApplicationExperience` é síncrono e sem
 * efeitos externos, a instância descartada não deixa rastro.
 */
export function ExperienceRuntimeProvider({ children }: { readonly children: ReactNode }) {
  // A rota de entrada decide o nó inicial e o modo (§25); depois disso, a
  // navegação é do Engine e as rotas só a acompanham.
  const pathname = usePathname();
  const [experience] = useState(() => createApplicationExperience(applicationStartFor(parseExperiencePath(pathname))));
  return <ApplicationExperienceContext value={experience}>{children}</ApplicationExperienceContext>;
}

/** Runtime da experiência montada acima; lança erro fora do Provider. */
export function useExperienceRuntime(): ExperienceRuntime {
  return useApplicationExperience("useExperienceRuntime").runtime;
}

/**
 * SceneRegistry da experiência montada acima: a mesma instância usada pelo
 * Engine, somente leitura. Lança erro fora do Provider.
 */
export function useExperienceScenes(): SceneRegistry {
  return useApplicationExperience("useExperienceScenes").scenes;
}

/**
 * Catálogo de assets da experiência montada acima, somente leitura. Lança
 * erro fora do Provider.
 */
export function useExperienceAssets(): AssetCatalog {
  return useApplicationExperience("useExperienceAssets").assets;
}

/** Transições declaradas entre cenas, entregues ao rendering. Lança erro fora do Provider. */
export function useSceneTransitions(): ApplicationExperience["transitions"] {
  return useApplicationExperience("useSceneTransitions").transitions;
}

/** Experiências guiadas disponíveis, somente leitura. Lança erro fora do Provider. */
export function useGuidedExperiences(): ApplicationExperience["guided"] {
  return useApplicationExperience("useGuidedExperiences").guided;
}

/**
 * Grafo biológico da experiência montada acima: o mesmo conhecimento usado
 * pelo Engine, somente leitura. Lança erro fora do Provider.
 */
export function useBiologicalGraph(): BiologicalGraph {
  return useApplicationExperience("useBiologicalGraph").graph;
}

function useApplicationExperience(hookName: string): ApplicationExperience {
  const experience = useContext(ApplicationExperienceContext);
  if (experience === null) {
    throw new Error(`${hookName} must be used within an ExperienceRuntimeProvider.`);
  }
  return experience;
}
