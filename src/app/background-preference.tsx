"use client";

import { Switch } from "@/components/ui/form/choice";
import { createPreference, usePreference } from "@/components/ui/preference";

/** Fundo com as ondas do BioWave ou liso. Um valor desconhecido vale o padrão. */
export type Background = "waves" | "plain";

export const BACKGROUND_STORAGE_KEY = "bioscale-background";

export function parseBackground(stored: string | null): Background {
  return stored === "plain" ? "plain" : "waves";
}

const background = createPreference<Background>(BACKGROUND_STORAGE_KEY, "waves", parseBackground);

export function useBackground(): Background {
  return usePreference(background);
}

/** Liga e desliga as ondas do fundo. Só aparência: nenhuma função depende delas. */
export function BackgroundSwitch() {
  return (
    <Switch
      checked={useBackground() === "waves"}
      onChange={(event) => background.write(event.currentTarget.checked ? "waves" : "plain")}
    >
      Ondas no fundo
    </Switch>
  );
}
