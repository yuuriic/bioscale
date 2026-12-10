/** Tema escolhido pela pessoa; `system` segue o dispositivo. */
export type ThemePreference = "light" | "dark" | "system";
export type Theme = "light" | "dark";

/** Sem escolha, o BioScale é claro, qualquer que seja o tema do dispositivo. */
export const DEFAULT_PREFERENCE: ThemePreference = "light";
export const THEME_STORAGE_KEY = "bioscale-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Lê uma preferência guardada; um valor desconhecido vale a padrão. */
export function parsePreference(stored: string | null): ThemePreference {
  return stored === "light" || stored === "dark" || stored === "system" ? stored : DEFAULT_PREFERENCE;
}

export function resolveTheme(preference: ThemePreference, systemDark: boolean): Theme {
  if (preference === "system") {
    return systemDark ? "dark" : "light";
  }
  return preference;
}

/**
 * Executado antes da primeira pintura, como primeiro filho do elemento com
 * `data-theme`: o HTML do servidor não conhece a preferência, e sem isto quem
 * escolheu o tema escuro veria um clarão a cada carga.
 */
export const THEME_SCRIPT = `try{var p=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(p==="dark"||p==="system"&&matchMedia(${JSON.stringify(DARK_QUERY)}).matches)document.currentScript.parentElement.dataset.theme="dark"}catch(e){}`;
