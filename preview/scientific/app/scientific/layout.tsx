import { cellularModels } from "@/scientific/cellular";
import type { ReactNode } from "react";
import { ScientificExperience } from "../../ui/scientific-experience";

export default function ScientificLayout({ children }: { readonly children: ReactNode }) {
  return <ScientificExperience models={cellularModels()}>{children}</ScientificExperience>;
}
