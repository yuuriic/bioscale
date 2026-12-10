"use client";

import { SegmentedControl } from "@/components/ui/action/group";
import type { ThemePreference } from "@/components/ui/theme/theme";
import { setThemePreference, useTheme } from "@/components/ui/theme/use-theme";

const OPTIONS: readonly { readonly value: ThemePreference; readonly label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Sistema" },
];

export function ThemeSwitch() {
  const { preference } = useTheme();
  return <SegmentedControl label="Tema" name="theme" value={preference} options={OPTIONS} onChange={setThemePreference} />;
}
