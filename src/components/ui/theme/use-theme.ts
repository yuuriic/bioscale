"use client";

import { useSyncExternalStore } from "react";
import { createPreference, usePreference } from "@/components/ui/preference";
import { DARK_QUERY, DEFAULT_PREFERENCE, parsePreference, resolveTheme, THEME_STORAGE_KEY, type Theme, type ThemePreference } from "./theme";

const themePreference = createPreference(THEME_STORAGE_KEY, DEFAULT_PREFERENCE, parsePreference);

function subscribe(listener: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  const unsubscribe = themePreference.subscribe(listener);
  media.addEventListener("change", listener);
  return () => {
    unsubscribe();
    media.removeEventListener("change", listener);
  };
}

const readTheme = () => resolveTheme(themePreference.read(), window.matchMedia(DARK_QUERY).matches);

export const setThemePreference = themePreference.write;

/** No servidor e na hidratação, o tema padrão; em seguida, o da pessoa. */
export function useTheme(): { readonly preference: ThemePreference; readonly theme: Theme } {
  const preference = usePreference(themePreference);
  const theme = useSyncExternalStore(subscribe, readTheme, () => resolveTheme(DEFAULT_PREFERENCE, false));
  return { preference, theme };
}
