/**
 * Estudos do BioWave (docs/design/BIOWAVE-CONCEPT.md): as três variações em
 * repouso e, ao lado, como ficam sob o cursor. São imagens estáticas do
 * resultado do código; o efeito real está em /design-system/biowave.
 *
 *   node scripts/design/biowave-studies.mjs
 */
import { COLORS, save, svg, waves } from "./svg.mjs";

const WIDTH = 560;
const HEIGHT = 380;
const POINTER = { x: 300, y: 200 };

const STUDIES = [
  ["study-1-current", "current", "Estudo 1 · Corrente (selecionado)", "Curvas de fluxo que se aproximam e se afastam."],
  ["study-2-tide", "tide", "Estudo 2 · Maré", "Ondas horizontais calmas, quase regulares."],
  ["study-3-fiber", "fiber", "Estudo 3 · Fibra", "Feixe diagonal, como um tecido."],
];

const frame = (x, caption, content) =>
  `<svg x="${x}" y="100" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}"><rect width="${WIDTH}" height="${HEIGHT}" fill="${COLORS.background}"/>${content}</svg>` +
  `<text x="${x}" y="${100 + HEIGHT + 28}" font-size="14" fill="${COLORS.textSecondary}">${caption}</text>`;

for (const [file, variant, name, note] of STUDIES) {
  const cursor = `<circle cx="${POINTER.x}" cy="${POINTER.y}" r="5" fill="none" stroke="${COLORS.action}" stroke-width="1.5"/>`;
  const content =
    `<rect width="1200" height="540" fill="${COLORS.surface}"/>` +
    `<text x="24" y="46" font-size="24" font-weight="600" fill="${COLORS.text}">${name}</text>` +
    `<text x="24" y="74" font-size="15" fill="${COLORS.textSecondary}">${note}</text>` +
    frame(24, "Em repouso", waves(WIDTH, HEIGHT, { variant })) +
    frame(24 + WIDTH + 32, "Com o cursor parado no círculo", waves(WIDTH, HEIGHT, { variant, pointer: POINTER }) + cursor);
  save(`docs/design/studies/biowave/${file}.svg`, svg(1200, 540, `BioWave: ${name}`, note, content));
}
