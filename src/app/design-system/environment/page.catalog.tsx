import type { Metadata } from "next";
import { EnvironmentLab } from "./environment-lab";
import { parseEnvironment } from "./environment-state";

export const metadata: Metadata = { title: "Ambiente 3D · BioScale" };

interface EnvironmentPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Aceita o estado no endereço, para repetir uma comparação: `?scene=brain&light=original&waves=off`. */
export default async function EnvironmentPage({ searchParams }: EnvironmentPageProps) {
  return <EnvironmentLab initial={parseEnvironment(await searchParams)} />;
}
