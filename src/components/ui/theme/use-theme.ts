"use client";

import { useSyncExternalStore } from "react";
import { DARK_QUERY, DEFAULT_PREFERENCE, parsePreference, resolveTheme, THEME_STORAGE_KEY, type Theme, type ThemePreference } from "./theme";

const listeners = new Set<() => void>();
/** Sem armazenamento (modo privado, bloqueado), a escolha vale até recarregar. */
let unsaved: ThemePreference | undefined;

function subscribe(listener: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);
  listeners.add(listener);
  media.addEventListener("change", listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
    window.removeEventListener("storage", listener);
  };
}

function readPreference(): ThemePreference {
  if (unsaved !== undefined) {
    return unsaved;
  }
  try {
    return parsePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

const readTheme = () => resolveTheme(readPreference(), window.matchMedia(DARK_QUERY).matches);

export function setThemePreference(preference: ThemePreference): void {
  unsaved = undefined;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    unsaved = preference;
  }
  listeners.forEach((listener) => listener());
}

/** No servidor e na hidratação, o tema padrão; em seguida, o da pessoa. */
export function useTheme(): { readonly preference: ThemePreference; readonly theme: Theme } {
  const preference = useSyncExternalStore(subscribe, readPreference, () => DEFAULT_PREFERENCE);
  const theme = useSyncExternalStore(subscribe, readTheme, () => resolveTheme(DEFAULT_PREFERENCE, false));
  return { preference, theme };
}
