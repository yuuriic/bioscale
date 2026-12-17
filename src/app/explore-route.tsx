"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { navigateTo } from "@/experience/engine/navigate-to";
import { explorePath } from "./experience-routes";
import { useExperienceRuntime, useExperienceScenes } from "./experience-runtime-provider";
import { useExperienceSnapshot } from "./use-experience-snapshot";

/**
 * Liga uma rota de Explore Mode ao Engine, nos dois sentidos e sem estado
 * próprio (ARCHITECTURE.md §25, ADR 0005):
 *
 * - URL → Engine: ao abrir a rota (acesso direto, recarga, voltar/avançar do
 *   navegador), o modo passa a Explore e a experiência vai ao nó da URL por
 *   `navigateTo` (volta pelo percurso se o nó estiver nele; senão, entra);
 * - Engine → URL: quando a navegação interna troca o nó (Explorar, Voltar,
 *   percurso), a URL acompanha com uma nova entrada no histórico do navegador.
 *
 * O ExperienceController continua sendo o único executor. O histórico do
 * navegador registra endereços visitados; o percurso da sessão (breadcrumbs)
 * é do Engine. A comparação usa o estado vivo do runtime, para que uma
 * mudança da URL nunca seja desfeita por uma leitura antiga do snapshot.
 */
export function ExploreRoute({ nodeId }: { readonly nodeId: string }) {
  const runtime = useExperienceRuntime();
  const scenes = useExperienceScenes();
  const router = useRouter();
  const { currentNode } = useExperienceSnapshot().navigation;

  useEffect(() => {
    const guided = runtime.navigation.getState().mode === "guided";
    runtime.navigation.setMode("explore");
    if (scenes.getScene(nodeId) !== undefined) {
      navigateTo(runtime, nodeId);
    }
    if (guided) {
      // As camadas eram as da etapa da jornada; a exploração começa pelas da cena.
      runtime.layers.reset();
    }
  }, [runtime, scenes, nodeId]);

  useEffect(() => {
    const live = runtime.navigation.getState().currentNode;
    if (live !== nodeId) {
      router.push(explorePath(live), { scroll: false });
    }
  }, [runtime, router, nodeId, currentNode]);

  return null;
}
