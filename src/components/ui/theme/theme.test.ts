import { runInNewContext } from "node:vm";
import { jsx } from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEFAULT_PREFERENCE, parsePreference, resolveTheme, THEME_SCRIPT, THEME_STORAGE_KEY } from "./theme";
import { ThemeScope } from "./theme-scope";

/** Executa o script da primeira pintura contra um navegador mínimo; devolve o tema aplicado. */
function firstPaint(stored: string | null, systemDark: boolean): string {
  const dataset = { theme: "light" };
  runInNewContext(THEME_SCRIPT, {
    localStorage: { getItem: (key: string) => (key === THEME_STORAGE_KEY ? stored : null) },
    matchMedia: () => ({ matches: systemDark }),
    document: { currentScript: { parentElement: { dataset } } },
  });
  return dataset.theme;
}

describe("theme", () => {
  it("is light unless the person chooses otherwise, even on a dark device", () => {
    expect(DEFAULT_PREFERENCE).toBe("light");
    expect(resolveTheme(parsePreference(null), true)).toBe("light");
  });

  it("follows the device only when asked to", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("ignores a stored value it does not know", () => {
    expect(parsePreference("sepia")).toBe(DEFAULT_PREFERENCE);
    expect(parsePreference("dark")).toBe("dark");
    expect(parsePreference("system")).toBe("system");
  });

  it("applies before the first paint the same theme that it resolves later", () => {
    for (const stored of [null, "light", "dark", "system", "sepia"]) {
      for (const systemDark of [true, false]) {
        expect(firstPaint(stored, systemDark), `${stored} ${systemDark}`).toBe(resolveTheme(parsePreference(stored), systemDark));
      }
    }
  });

  it("stays light when storage is blocked", () => {
    const dataset = { theme: "light" };
    const blocked = () => {
      throw new Error("blocked");
    };
    runInNewContext(THEME_SCRIPT, { localStorage: { getItem: blocked }, document: { currentScript: { parentElement: { dataset } } } });
    expect(dataset.theme).toBe("light");
  });

  it("renders the light theme on the server, with the script as the first child", () => {
    const markup = renderToStaticMarkup(jsx(ThemeScope, { children: "conteúdo" }));
    expect(markup).toMatch(/^<div data-theme="light"><script>try\{/);
    expect(markup).toMatch(/<\/script>conteúdo<\/div>$/);
  });
});
