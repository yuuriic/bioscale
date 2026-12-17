import { redirect } from "next/navigation";
import { HUMAN_STEPS, scientificPath } from "@/scientific/recovery";

export default function ScientificIndex() {
  redirect(scientificPath(HUMAN_STEPS[0]));
}
