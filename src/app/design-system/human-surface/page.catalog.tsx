import type { Metadata } from "next";
import { EnvironmentLab } from "@/app/design-system/environment/environment-lab";
import { parseEnvironment } from "@/app/design-system/environment/environment-state";

export const metadata: Metadata = { title: "Superfície humana · BioScale" };

export default async function HumanSurfacePage({ searchParams }: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <EnvironmentLab initial={parseEnvironment({ ...await searchParams, scene: "human" })} laboratory="surface" />;
}
