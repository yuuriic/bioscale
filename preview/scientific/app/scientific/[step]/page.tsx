import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_STEPS, isScientificStep, SCIENTIFIC_ENTRIES } from "@/scientific/recovery";

export const dynamicParams = false;

type Props = { readonly params: Promise<{ readonly step: string }> };

export function generateStaticParams() {
  return ALL_STEPS.map((step) => ({ step }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { step } = await params;
  if (!isScientificStep(step)) notFound();
  return { title: SCIENTIFIC_ENTRIES[step].title + " | BioScale" };
}

export default async function ScientificPage({ params }: Props) {
  const { step } = await params;
  if (!isScientificStep(step)) notFound();
  return null;
}
