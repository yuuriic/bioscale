"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

/**
 * O Canvas e o painel de exploração são das rotas do produto: o catálogo do
 * Design System (`/design-system`, só em desenvolvimento) não os monta.
 */
export function ProductOnly({ children }: { readonly children: ReactNode }) {
  return useSelectedLayoutSegment() === "design-system" ? null : children;
}
