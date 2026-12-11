import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BIOWAVE_LIMITS, BIOWAVE_PRESETS, RECOMMENDED_PRESET } from "@/components/ui/biowave/parameters";
import { CONTRAST_PAIRS, contrastRatio, parseTokenSheet } from "./token-sheet";

const SRC = fileURLToPath(new URL("../..", import.meta.url));
const read = (file: string) => readFileSync(`${SRC}${file}`, "utf8");
const css = read("components/ui/styles/tokens.css");
const sheet = parseTokenSheet(css);

const stylesheets = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".css") && !file.endsWith("styles/tokens.css"));

const withoutComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "");

/** Faixas da interface de exploração, declaradas uma vez e lidas por várias folhas. */
const layout = new Set([...read("components/experience/explore-layout.css").matchAll(/(--explore-[\w-]+)\s*:/g)].map((match) => match[1]!));

describe("design tokens", () => {
  it("has the colors of the visual identity", () => {
    expect(sheet.light.get("--color-background")).toBe("#f5f7fa");
    expect(sheet.light.get("--color-surface")).toBe("#ffffff");
    expect(sheet.light.get("--color-text")).toBe("#20343d");
    expect(sheet.light.get("--color-brand")).toBe("#248e88");
    expect(sheet.light.get("--biowave-line-color")).toBe("#b8cdd4");
  });

  it("gives every color role a value in both themes", () => {
    const roles = [...sheet.light.keys()].filter((name) => /^--(color|shadow)-/.test(name) || name === "--biowave-line-color");
    expect(roles.length).toBeGreaterThan(30);
    const darkRoles = /\[data-theme="dark"\] \{([^}]*)\}/.exec(css)![1]!;
    for (const role of roles) {
      expect(darkRoles, role).toContain(`${role}:`);
      expect(sheet.dark.get(role), role).not.toBe("");
    }
  });

  it("resolves every reference between tokens", () => {
    for (const tokens of [sheet.light, sheet.dark]) {
      for (const [name, value] of tokens) {
        expect(value, name).not.toBe("");
        expect(value, name).not.toContain("var(--color");
      }
    }
  });

  it.each([
    ["light", sheet.light],
    ["dark", sheet.dark],
  ] as const)("meets the minimum contrast of each use in the %s theme", (_, tokens) => {
    for (const { use, color, on, minimum } of CONTRAST_PAIRS) {
      for (const background of on) {
        expect(contrastRatio(tokens.get(color)!, tokens.get(background)!), `${use}: ${color} em ${background}`).toBeGreaterThanOrEqual(minimum);
      }
    }
  });

  it("measures contrast as WCAG does", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
    expect(() => contrastRatio("red", "#ffffff")).toThrow(RangeError);
  });

  it("keeps the BioWave tokens equal to the recommended preset", () => {
    for (const name of Object.keys(BIOWAVE_LIMITS) as (keyof typeof BIOWAVE_LIMITS)[]) {
      const token = `--biowave-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
      expect(Number(sheet.light.get(token)), token).toBe(BIOWAVE_PRESETS[RECOMMENDED_PRESET][name]);
    }
  });

  it("removes transition times with reduced motion", () => {
    const reduced = /@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/.exec(css)![1]!;
    for (const name of [...sheet.light.keys()].filter((token) => token.startsWith("--duration-"))) {
      expect(reduced).toContain(`${name}: 0s;`);
    }
  });
});

describe("stylesheets", () => {
  it.each(stylesheets)("%s uses only tokens that exist, and roles instead of primitives", (file) => {
    const text = withoutComments(read(file));
    const local = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]!));
    for (const [, name] of text.matchAll(/var\((--[\w-]+)/g)) {
      // Variáveis recebidas por `style` ou por um ancestral, e a da fonte, definida pelo Next.js.
      const known = sheet.light.has(name!) || local.has(name!) || layout.has(name!) || ["--gap", "--font-geist", "--bar-height"].includes(name!);
      expect(known, `${file}: ${name}`).toBe(true);
      expect(name, file).not.toMatch(/^--palette-/);
    }
    expect(text, file).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
  });

  it("leaves no color in the inline styles of the interface", () => {
    const components = readdirSync(SRC, { recursive: true, encoding: "utf8" })
      .map((file) => file.replaceAll("\\", "/"))
      .filter((file) => /^(app|components|rendering)\/.*\.tsx$/.test(file) && !file.startsWith("app/design-system/"));
    for (const file of components) {
      const styles = [...read(file).matchAll(/style=\{\{([^}]*)\}\}/g)].map((match) => match[1]!).join(" ");
      expect(styles, file).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(/i);
    }
  });

  it("shows focus everywhere, from a single rule", () => {
    expect(read("components/ui/styles/base.css")).toMatch(/:focus-visible \{\s*outline: 2px solid var\(--color-focus\);/);
    for (const file of stylesheets) {
      expect(read(file), file).not.toMatch(/outline:\s*(none|0)\b/);
    }
  });

  it("animates nothing forever without an alternative for reduced motion", () => {
    for (const file of stylesheets) {
      if (/animation:[^;]*infinite/.test(read(file))) {
        expect(read(file), file).toContain("prefers-reduced-motion: reduce");
      }
    }
  });
});
