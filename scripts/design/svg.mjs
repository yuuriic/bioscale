/**
 * Base comum dos estudos visuais em SVG: cores lidas de tokens.css e linhas
 * calculadas pelo próprio código do BioWave, para que nenhum estudo divirja do
 * que o Design System usa.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { targetOffset } from "../../src/components/ui/biowave/deformation.ts";
import { BIOWAVE_VARIANTS, createField } from "../../src/components/ui/biowave/field.ts";
import { BIOWAVE_PRESETS } from "../../src/components/ui/biowave/parameters.ts";

const ROOT = new URL("../../", import.meta.url);
const tokens = readFileSync(new URL("src/components/ui/styles/tokens.css", ROOT), "utf8");

/** Valor de um primitivo de cor: `color("teal-600")`. */
export function color(name) {
  const value = new RegExp(`--palette-${name}:\\s*(#[\\da-f]{6})`).exec(tokens)?.[1];
  if (value === undefined) {
    throw new Error(`Unknown color: ${name}`);
  }
  return value;
}

export const COLORS = {
  background: color("ice-50"),
  surface: color("ice-0"),
  sunken: color("ice-100"),
  line: color("ice-200"),
  wave: color("ice-300"),
  border: color("ice-500"),
  textSecondary: color("ice-600"),
  text: color("ice-800"),
  dark: color("ice-950"),
  brand: color("teal-500"),
  brandOnDark: color("teal-300"),
  action: color("teal-600"),
  selection: color("teal-100"),
  subtle: color("teal-50"),
};

export const round = (value, digits = 1) => Number(value.toFixed(digits));

export const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Linhas do BioWave em um único caminho; `pointer` as mostra como sob o cursor. */
export function wavePath(width, height, { variant = "current", preset = "balanced", spacing, pointer } = {}) {
  const parameters = { ...BIOWAVE_PRESETS[preset], ...(spacing === undefined ? {} : { spacing }) };
  const field = createField(width, height, BIOWAVE_VARIANTS[variant], parameters);
  // Estudos não precisam de todas as amostras: uma curva a cada três é indistinguível.
  const stride = pointer === undefined ? 4 : 1;
  const out = { x: 0, y: 0 };
  let path = "";
  for (let line = 0; line < field.lines; line++) {
    const points = [];
    for (let sample = 0; sample < field.samples; sample += stride) {
      const index = line * field.samples + sample;
      let x = field.restX[index];
      let y = field.restY[index];
      if (pointer !== undefined) {
        targetOffset(out, x, y, { ...pointer, velocityX: 0, velocityY: 0 }, parameters);
        x += out.x;
        y += out.y;
      }
      points.push([x, y]);
    }
    const inside = points.filter(([x, y]) => x > -80 && x < width + 80 && y > -80 && y < height + 80);
    if (inside.length < 3) {
      continue;
    }
    const mid = (a, b) => `${round((a[0] + b[0]) / 2)} ${round((a[1] + b[1]) / 2)}`;
    path += `M${mid(inside[0], inside[1])}`;
    for (let i = 1; i < inside.length - 1; i++) {
      path += `Q${round(inside[i][0])} ${round(inside[i][1])} ${mid(inside[i], inside[i + 1])}`;
    }
  }
  return path;
}

export function waves(width, height, options = {}) {
  const preset = BIOWAVE_PRESETS[options.preset ?? "balanced"];
  const stroke = options.color ?? COLORS.wave;
  const opacity = options.opacity ?? preset.lineOpacity;
  return `<path d="${wavePath(width, height, options)}" fill="none" stroke="${stroke}" stroke-width="${preset.lineWidth}" stroke-opacity="${opacity}"/>`;
}

const FONT = "Geist, 'Segoe UI', system-ui, sans-serif";

/** Documento SVG com título e descrição, para quem não o vê. */
export function svg(width, height, title, description, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="t d" font-family="${FONT}">
<title id="t">${escape(title)}</title>
<desc id="d">${escape(description)}</desc>
${content}
</svg>
`;
}

export function save(path, content) {
  const url = new URL(path, ROOT);
  mkdirSync(dirname(fileURLToPath(url)), { recursive: true });
  writeFileSync(url, content);
  console.log(`${path}  ${(content.length / 1024).toFixed(1)} KB`);
}
