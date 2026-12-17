import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { ExperienceBackdrop } from "./experience-backdrop";
import { ExperienceRenderingBridge } from "./experience-rendering-bridge";
import { ExperienceRuntimeProvider } from "./experience-runtime-provider";
import { ExplorationInterface } from "./exploration-interface";
import { ProductOnly } from "./product-only";
import "@/components/ui/styles/tokens.css";
import "@/components/ui/styles/base.css";
import "@/components/experience/explore-layout.css";

// Geist variável, só o alfabeto latino (docs/design/VISUAL-IDENTITY.md §4; licença em fonts/geist-OFL.txt).
const geist = localFont({
  src: "./fonts/geist-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BioScale",
  description: "Explore a vida em todas as escalas.",
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="pt-BR" className={geist.variable}>
      <body>
        <ExperienceRuntimeProvider>
          {/* Fundo e Canvas únicos e persistentes: o layout raiz não é remontado entre páginas. */}
          <ProductOnly>
            <ExperienceBackdrop />
            <ExperienceRenderingBridge />
          </ProductOnly>
          <div style={{ position: "relative" }}>{children}</div>
          {/* Interface de exploração persistente, sobre o Canvas. */}
          <ProductOnly>
            <ExplorationInterface />
          </ProductOnly>
        </ExperienceRuntimeProvider>
      </body>
    </html>
  );
}
