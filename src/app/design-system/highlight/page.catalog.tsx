import type { Metadata } from "next";
import { EnvironmentLab } from "@/app/design-system/environment/environment-lab";
import { parseEnvironment } from "@/app/design-system/environment/environment-state";

export const metadata: Metadata = { title: "Destaque · BioScale" };

export default async function HighlightPage({ searchParams }: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <EnvironmentLab initial={parseEnvironment(await searchParams)} laboratory="highlight" />;
}
