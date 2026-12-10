/**
 * Leitura de tokens.css para o catálogo e para os testes: a folha de estilo é
 * a única fonte dos valores, sem uma cópia em TypeScript.
 */
export interface TokenSheet {
  readonly light: ReadonlyMap<string, string>;
  readonly dark: ReadonlyMap<string, string>;
}

const DECLARATION = /(--[\w-]+)\s*:\s*([^;]+);/g;

export function parseTokenSheet(css: string): TokenSheet {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  const light = new Map<string, string>();
  const dark = new Map<string, string>();
  for (const [, selector, body] of plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const onlyDark = selector!.trim() === '[data-theme="dark"]';
    for (const [, name, value] of body!.matchAll(DECLARATION)) {
      dark.set(name!, value!.trim());
      if (!onlyDark) {
        light.set(name!, value!.trim());
      }
    }
  }
  return { light: resolveAll(light), dark: resolveAll(dark) };
}

function resolveAll(tokens: ReadonlyMap<string, string>): ReadonlyMap<string, string> {
  const resolve = (value: string): string =>
    value.replace(/var\((--[\w-]+)(?:,\s*([^)]*))?\)/g, (_, name: string, fallback?: string) => {
      const found = tokens.get(name);
      return found === undefined ? (fallback ?? "") : resolve(found);
    });
  return new Map([...tokens].map(([name, value]) => [name, resolve(value)]));
}

/** Razão de contraste da WCAG 2.2 entre duas cores `#rrggbb`. */
export function contrastRatio(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance(hex: string): number {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  if (match === null) {
    throw new RangeError(`Not a #rrggbb color: ${hex}`);
  }
  const [red, green, blue] = match.slice(1).map((channel) => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export interface ContrastPair {
  readonly use: string;
  readonly color: string;
  readonly on: readonly string[];
  /** 4,5 para texto (WCAG 1.4.3); 3 para bordas de controle, ícones e foco (1.4.11). */
  readonly minimum: 3 | 4.5;
}

const SURFACES = ["--color-background", "--color-surface", "--color-surface-raised", "--color-surface-sunken"];
const PAGE = ["--color-background", "--color-surface"];

/** Pares de cores que a interface usa, com o contraste mínimo de cada um. */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  { use: "Texto", color: "--color-text", on: [...SURFACES, "--biowave-line-color"], minimum: 4.5 },
  { use: "Texto secundário", color: "--color-text-secondary", on: SURFACES, minimum: 4.5 },
  { use: "Link e ação discreta", color: "--color-link", on: [...PAGE, "--color-action-subtle"], minimum: 4.5 },
  { use: "Ação apontada", color: "--color-action-hover", on: ["--color-surface", "--color-action-subtle"], minimum: 4.5 },
  { use: "Texto do botão principal", color: "--color-text-on-action", on: ["--color-action", "--color-action-hover", "--color-action-pressed"], minimum: 4.5 },
  { use: "Texto selecionado", color: "--color-selection-text", on: ["--color-selection", "--color-action-subtle"], minimum: 4.5 },
  { use: "Informação", color: "--color-info", on: [...PAGE, "--color-info-subtle"], minimum: 4.5 },
  { use: "Sucesso", color: "--color-success", on: [...PAGE, "--color-success-subtle"], minimum: 4.5 },
  { use: "Atenção", color: "--color-warning", on: [...PAGE, "--color-warning-subtle"], minimum: 4.5 },
  { use: "Erro", color: "--color-danger", on: [...PAGE, "--color-danger-subtle"], minimum: 4.5 },
  { use: "Erro apontado", color: "--color-danger-hover", on: ["--color-danger-subtle"], minimum: 4.5 },
  { use: "Borda de controle", color: "--color-border-strong", on: PAGE, minimum: 3 },
  { use: "Foco", color: "--color-focus", on: [...PAGE, "--color-selection"], minimum: 3 },
  { use: "Símbolo", color: "--color-brand", on: PAGE, minimum: 3 },
];
