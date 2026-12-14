/**
 * Máscaras que enfraquecem as ondas sob o modelo e sob o texto das jornadas
 * (docs/design/BIOWAVE-INTEGRATION.md): PNGs minúsculos, só com opacidade, que
 * o navegador amplia. Gradientes dariam a mesma imagem, mas a placa os prepara
 * na primeira visita, e a página demoraria 0,1 s a mais para aparecer.
 *
 *   node scripts/design/backdrop-masks.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const TARGET = new URL("../../src/app/backdrop-masks/", import.meta.url);
const SIZE = 64;
/** Raio da elipse, em fração da imagem. experience-backdrop.module.css divide por ele. */
const RADIUS = 0.3;

/** [distância ao centro, opacidade], com a borda da elipse em 1. */
const STANDARD = [[0, 0.16], [0.3, 0.2], [0.6, 0.42], [0.85, 0.78], [1.1, 1]];
const QUIET = [[0, 0.06], [0.4, 0.1], [0.7, 0.26], [1, 0.6], [1.4, 0.9]];
/** [posição em px, opacidade], numa imagem de 2.560 px. */
const TEXT = [[400, 0.3], [640, 1]];

function interpolate(stops, at) {
  const next = stops.findIndex(([position]) => position > at);
  if (next <= 0) {
    return stops.at(next)[1];
  }
  const [[from, start], [to, end]] = [stops[next - 1], stops[next]];
  return start + ((end - start) * (at - from)) / (to - from);
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
}

/** PNG preto, com a opacidade de cada ponto: cinza e alfa, 8 bits, cada linha como diferença da de cima. */
function png(width, height, opacity) {
  const stride = 1 + width * 2;
  const rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const alpha = (x, row) => (row < 0 ? 0 : Math.round(255 * opacity((x + 0.5) / width, (row + 0.5) / height)));
    rows[y * stride] = 2;
    for (let x = 0; x < width; x += 1) {
      rows[y * stride + 2 + x * 2] = (alpha(x, y) - alpha(x, y - 1)) & 255;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 4], 8);
  return Buffer.concat([
    Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const around = (stops) => (x, y) => interpolate(stops, Math.hypot(x - 0.5, y - 0.5) / RADIUS);

mkdirSync(TARGET, { recursive: true });
for (const [name, image] of [
  ["standard", png(SIZE, SIZE, around(STANDARD))],
  ["quiet", png(SIZE, SIZE, around(QUIET))],
  ["text", png(SIZE, 1, (x) => interpolate(TEXT, x * 2560))],
]) {
  writeFileSync(new URL(`${name}.png`, TARGET), image);
  console.log(`${name}.png`, image.length);
}
