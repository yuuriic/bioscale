"use client";

import type { ReactNode } from "react";
import { THEME_SCRIPT } from "./theme";
import { useTheme } from "./use-theme";

/**
 * Aplica o tema escolhido ao conteúdo. O produto ainda não o usa: até o Bloco
 * 08C revisar o visualizador 3D no escuro, só o catálogo tem os dois temas.
 */
export function ThemeScope({ className, children }: { readonly className?: string | undefined; readonly children: ReactNode }) {
  const { theme } = useTheme();
  return (
    <div className={className} data-theme={theme} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      {children}
    </div>
  );
}
