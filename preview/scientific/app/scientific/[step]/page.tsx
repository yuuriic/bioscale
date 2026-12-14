import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HUMAN_STEPS, isScientificStep, RAT_STEP, SCIENTIFIC_ENTRIES } from "@/scientific/recovery";

export const dynamicParams = false;

type Props = { readonly params: Promise<{ readonly step: string }> };

export function generateStaticParams() {
  return [...HUMAN_STEPS, RAT_STEP].map((step) => ({ step }));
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
