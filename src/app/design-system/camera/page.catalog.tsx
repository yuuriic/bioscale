import type { Metadata } from "next";
import { EnvironmentLab } from "@/app/design-system/environment/environment-lab";
import { parseEnvironment } from "@/app/design-system/environment/environment-state";

export const metadata: Metadata = { title: "Câmera · BioScale" };

export default async function CameraPage({ searchParams }: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <EnvironmentLab initial={parseEnvironment(await searchParams)} laboratory="camera" />;
}
