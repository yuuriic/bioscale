/**
 * Estudos de marca (docs/design/VISUAL-IDENTITY.md). Gera as três pranchas e
 * os arquivos da identidade provisória em docs/design/studies/brand/.
 *
 *   node scripts/design/brand-studies.mjs
 */
import { SMALL_SYMBOL_PATH, SYMBOL_PATH } from "../../src/components/ui/brand/symbol.ts";
import { COLORS, round, save, svg } from "./svg.mjs";
import { CAP_HEIGHT, WORDMARK_PATH, WORDMARK_WIDTH } from "./wordmark.mjs";

const DIRECTORY = "docs/design/studies/brand";

/** Cada símbolo: um desenho de 64 × 64 na cor pedida, e outro para tamanhos pequenos. */
const STUDIES = [
  {
    file: "study-1-scales",
    name: "Estudo 1 · Escalas",
    note: "Círculos aninhados que se tocam em um ponto: o organismo contém o órgão, que contém a célula.",
    draw: (fill) =>
      `<circle cx="32" cy="32" r="26.4" fill="none" stroke="${fill}" stroke-width="3.6"/><circle cx="32" cy="39.2" r="17.2" fill="none" stroke="${fill}" stroke-width="3.6"/><circle cx="32" cy="47" r="8" fill="${fill}"/>`,
    small: (fill) => `<circle cx="32" cy="32" r="25" fill="none" stroke="${fill}" stroke-width="7"/><circle cx="32" cy="43" r="12" fill="${fill}"/>`,
  },
  {
    file: "study-2-wave",
    name: "Estudo 2 · Onda (selecionado)",
    note: "Um disco, a estrutura inteira, dividido por ondas em faixas cada vez mais finas: as escalas. As ondas são as do BioWave.",
    draw: (fill) => `<path d="${SYMBOL_PATH}" fill="${fill}"/>`,
    small: (fill) => `<path d="${SMALL_SYMBOL_PATH}" fill="${fill}"/>`,
  },
  {
    file: "study-3-monogram",
    name: "Estudo 3 · Monograma",
    note: "A letra B com dois vazios circulares de tamanhos diferentes: duas escalas da mesma estrutura.",
    draw: (fill) =>
      `<path fill-rule="evenodd" d="M12 4H31A15 15 0 0 1 43.6 27.2A17 17 0 0 1 36.5 60H12A3 3 0 0 1 9 57V7A3 3 0 0 1 12 4ZM29.5 12.5A6.5 6.5 0 1 0 29.5 25.5A6.5 6.5 0 1 0 29.5 12.5ZM33.5 33.5A9.5 9.5 0 1 0 33.5 52.5A9.5 9.5 0 1 0 33.5 33.5Z" fill="${fill}"/>`,
  },
];

const at = (x, y, scale, content) => `<g transform="translate(${round(x)} ${round(y)}) scale(${round(scale, 4)})">${content}</g>`;
const box = (x, y, width, height, fill, stroke = "none") => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="12" fill="${fill}" stroke="${stroke}"/>`;
const label = (x, y, text, size = 13, fill = COLORS.textSecondary, weight = 400) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}">${text}</text>`;

/** Símbolo e nome lado a lado; `size` é o lado do símbolo. Devolve também a largura. */
function horizontal(draw, size, symbolFill, nameFill) {
  const scale = (size * 0.5) / CAP_HEIGHT;
  const gap = size * 0.28;
  return {
    width: size + gap + WORDMARK_WIDTH * scale,
    content:
      at(0, 0, size / 64, draw(symbolFill)) +
      at(size + gap, size / 2 + (CAP_HEIGHT * scale) / 2, scale, `<path d="${WORDMARK_PATH}" fill="${nameFill}"/>`),
  };
}

/** Símbolo sobre o nome, centrados. */
function compact(draw, size, symbolFill, nameFill) {
  const scale = (size * 0.2) / CAP_HEIGHT;
  const width = WORDMARK_WIDTH * scale;
  return {
    width: Math.max(size, width),
    content:
      at((Math.max(size, width) - size) / 2, 0, size / 64, draw(symbolFill)) +
      at((Math.max(size, width) - width) / 2, size * 1.42, scale, `<path d="${WORDMARK_PATH}" fill="${nameFill}"/>`),
  };
}

/** Ícone da aba do navegador, nos tamanhos reais. */
function favicons(draw, x, y) {
  return [48, 32, 16]
    .map((size, index) => {
      const left = x + [0, 72, 128][index];
      return at(left, y + 48 - size, size / 64, draw(COLORS.brand)) + label(left, y + 72, `${size}`, 12);
    })
    .join("");
}

function sheet({ name, note, draw, small = draw }) {
  const cell = (x, y, width, height, title, background, stroke, { content, width: inner }, innerHeight) =>
    box(x, y, width, height, background, stroke) +
    label(x + 16, y + 26, title, 12, background === COLORS.dark ? COLORS.wave : COLORS.textSecondary) +
    at(x + (width - inner) / 2, y + (height - innerHeight) / 2 + 6, 1, content);
  const { background, surface, dark, text, brand, brandOnDark, line } = COLORS;
  return (
    `<rect width="1200" height="820" fill="${surface}"/>` +
    label(40, 56, name, 24, text, 600) +
    label(40, 84, note, 15) +
    cell(40, 116, 360, 320, "Símbolo, fundo branco gelo", background, line, { width: 180, content: at(0, 0, 180 / 64, draw(brand)) }, 180) +
    cell(420, 116, 360, 320, "Símbolo, fundo escuro", dark, "none", { width: 180, content: at(0, 0, 180 / 64, draw(brandOnDark)) }, 180) +
    cell(800, 116, 360, 320, "Composição compacta", background, line, compact(draw, 150, brand, text), 213) +
    cell(40, 456, 550, 156, "Composição horizontal, fundo branco gelo", background, line, horizontal(draw, 72, brand, text), 72) +
    cell(610, 456, 550, 156, "Composição horizontal, fundo escuro", dark, "none", horizontal(draw, 72, brandOnDark, background), 72) +
    cell(40, 632, 360, 148, "Monocromática", surface, line, horizontal(draw, 56, text, text), 56) +
    cell(420, 632, 360, 148, "Nome", background, line, { width: WORDMARK_WIDTH * 0.55, content: at(0, CAP_HEIGHT * 0.55, 0.55, `<path d="${WORDMARK_PATH}" fill="${text}"/>`) }, CAP_HEIGHT * 0.55) +
    box(800, 632, 360, 148, background, line) +
    label(816, 658, "Ícone da aba, em px", 12) +
    favicons(small, 896, 682)
  );
}

for (const study of STUDIES) {
  save(`${DIRECTORY}/${study.file}.svg`, svg(1200, 820, study.name, study.note, sheet(study)));
}

// Arquivos da identidade provisória.
const wave = STUDIES[1].draw;
const HEIGHT = 64;
for (const [file, symbolFill, nameFill, background] of [
  ["logo-light", COLORS.brand, COLORS.text, undefined],
  ["logo-dark", COLORS.brandOnDark, COLORS.background, COLORS.dark],
  ["logo-mono", COLORS.text, COLORS.text, undefined],
]) {
  const { width, content } = horizontal(wave, HEIGHT, symbolFill, nameFill);
  const full = Math.ceil(width) + 32;
  const fill = background === undefined ? "" : `<rect width="${full}" height="${HEIGHT + 32}" fill="${background}"/>`;
  save(`${DIRECTORY}/${file}.svg`, svg(full, HEIGHT + 32, "BioScale", "Símbolo e nome do BioScale.", fill + at(16, 16, 1, content)));
}
save(`${DIRECTORY}/symbol.svg`, svg(64, 64, "BioScale", "Símbolo do BioScale.", wave(COLORS.brand)));
save(`${DIRECTORY}/wordmark.svg`, svg(Math.ceil(WORDMARK_WIDTH), CAP_HEIGHT + 2, "BioScale", "Nome do BioScale.", at(0, CAP_HEIGHT + 1, 1, `<path d="${WORDMARK_PATH}" fill="${COLORS.text}"/>`)));
