import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "@/components/ui/styles/tokens.css";
import "@/components/ui/styles/base.css";

const geist = localFont({
  src: "../../../src/app/fonts/geist-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Revisão científica | BioScale",
  description: "Revisão local da procedência e das representações experimentais do BioScale.",
  robots: { index: false, follow: false },
};

export default function ReviewLayout({ children }: { readonly children: ReactNode }) {
  return <html lang="pt-BR" className={geist.variable}><body>{children}</body></html>;
}
