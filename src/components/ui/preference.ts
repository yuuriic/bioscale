"use client";

import { useSyncExternalStore } from "react";

/** Uma escolha da pessoa, guardada neste navegador. */
export interface Preference<T extends string> {
  readonly fallback: T;
  readonly subscribe: (listener: () => void) => () => void;
  readonly read: () => T;
  readonly write: (value: T) => void;
}

/**
 * Preferência em `localStorage`, válida em todas as abas. Sem armazenamento
 * (modo privado, bloqueado), a escolha vale até recarregar a página.
 */
export function createPreference<T extends string>(
  key: string,
  fallback: T,
  parse: (stored: string | null) => T,
): Preference<T> {
  const listeners = new Set<() => void>();
  let unsaved: T | undefined;
  return {
    fallback,
    subscribe(listener) {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
    read() {
      if (unsaved !== undefined) {
        return unsaved;
      }
      try {
        return parse(window.localStorage.getItem(key));
      } catch {
        return fallback;
      }
    },
    write(value) {
      unsaved = undefined;
      try {
        window.localStorage.setItem(key, value);
      } catch {
        unsaved = value;
      }
      listeners.forEach((listener) => listener());
    },
  };
}

/** No servidor e na hidratação, o valor padrão; em seguida, o da pessoa. */
export function usePreference<T extends string>({ subscribe, read, fallback }: Preference<T>): T {
  return useSyncExternalStore(subscribe, read, () => fallback);
}
