/**
 * Wireframes conceituais (docs/design/INFORMATION-ARCHITECTURE.md): propostas
 * para os Blocos 08C a 08H, não telas implementadas. Gera doze SVGs em
 * docs/design/wireframes/.
 *
 *   node scripts/design/wireframes.mjs
 */
import { SYMBOL_PATH } from "../../src/components/ui/brand/symbol.ts";
import * as icons from "../../src/components/ui/icon/icons.ts";
import { COLORS, escape, round, save, svg, waves } from "./svg.mjs";

const DIRECTORY = "docs/design/wireframes";
const { background, surface, sunken, line, border, text, textSecondary, brand, action, selection, subtle } = COLORS;

// ── Peças ─────────────────────────────────────────────────────────────────
const rect = (x, y, width, height, { fill = surface, stroke = "none", radius = 12, opacity = 1, strokeWidth = 1 } = {}) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;

const write = (x, y, content, { size = 14, weight = 400, fill = text, anchor = "start", underline = false, spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${underline ? ' text-decoration="underline"' : ""}${spacing === 0 ? "" : ` letter-spacing="${spacing}"`}>${escape(content)}</text>`;

const paragraph = (x, y, lines, { leading = 1.5, size = 14, ...options } = {}) =>
  lines.map((content, index) => write(x, y + index * size * leading, content, { size, ...options })).join("");

const title = (x, y, content, size = 22, fill = text) => write(x, y, content, { size, weight: 600, fill, spacing: -0.015 * size });

const eyebrow = (x, y, content) => write(x, y, content.toUpperCase(), { size: 12, fill: textSecondary, spacing: 0.7 });

const rule = (x, y, width) => `<path d="M${x} ${y}h${width}" stroke="${line}"/>`;

const icon = (x, y, name, { size = 20, fill = textSecondary } = {}) =>
  `<path transform="translate(${x} ${y}) scale(${round(size / 24, 3)})" d="${icons[`${name}Icon`]}" fill="none" stroke="${fill}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;

const symbol = (x, y, size) => `<path transform="translate(${x} ${y}) scale(${round(size / 64, 4)})" d="${SYMBOL_PATH}" fill="${brand}"/>`;

const logo = (x, y) => symbol(x, y, 24) + write(x + 33, y + 18, "BioScale", { size: 17, weight: 600, spacing: -0.25 });

/** Largura aproximada de um texto em Geist. */
const measure = (content, size = 14) => content.length * size * 0.545;

function button(x, y, content, { primary = false, icon: name, width, height = 36, size = 14 } = {}) {
  const gap = name === undefined ? 0 : 26;
  const inner = measure(content, size);
  const total = width ?? inner + 28 + gap;
  const fill = primary ? surface : text;
  return (
    rect(x, y, total, height, { fill: primary ? action : surface, stroke: primary ? "none" : border, radius: 8 }) +
    (name === undefined ? "" : icon(round(x + (total - inner - gap) / 2), y + (height - 18) / 2, name, { size: 18, fill })) +
    write(x + (total + gap) / 2, y + height / 2 + size * 0.36, content, { size, weight: 500, fill, anchor: "middle" })
  );
}

const iconButton = (x, y, name, { pressed = false, size = 36 } = {}) =>
  rect(x, y, size, size, { fill: pressed ? selection : "none", radius: 8 }) + icon(x + (size - 20) / 2, y + (size - 20) / 2, name, { fill: pressed ? action : textSecondary });

const field = (x, y, width, placeholder, name = "search", height = 40) =>
  rect(x, y, width, height, { stroke: border, radius: 8 }) + icon(x + 12, y + (height - 18) / 2, name, { size: 18 }) + write(x + 40, y + height / 2 + 5, placeholder, { fill: textSecondary });

/** Barra de ícones flutuante. */
const toolbar = (x, y, names, pressed) =>
  rect(x, y, names.length * 40 + 8, 48, { stroke: line, radius: 12 }) + names.map((name, index) => iconButton(x + 6 + index * 40, y + 6, name, { pressed: name === pressed })).join("");

/** Alça da folha inferior, no celular. */
const handle = (x, y) => `<rect x="${x - 20}" y="${y}" width="40" height="4" rx="2" fill="${line}"/>`;

const PROPOSAL = "Proposta conceitual. Ainda não implementada.";

/** Corpo: só um lugar marcado para o modelo 3D, sem anatomia. */
function body(x, y, height, fill = "#c3d1d7") {
  const limb = (d, width) => `<path d="${d}" stroke-width="${width}"/>`;
  return (
    `<g transform="translate(${x} ${y}) scale(${round(height / 400, 3)})" fill="none" stroke="${fill}" stroke-linecap="round" stroke-linejoin="round">` +
    `<ellipse cx="0" cy="28" rx="21" ry="27" fill="${fill}" stroke="none"/>` +
    limb("M0 50V80", 20) +
    limb("M-34 92C-12 82 12 82 34 92L24 150L26 196L-26 196L-24 150Z", 30) +
    `<path d="M-40 88C-12 78 12 78 40 88L30 150L32 206L-32 206L-30 150Z" fill="${fill}" stroke="none"/>` +
    limb("M-45 98L-62 160L-80 216", 22) +
    limb("M45 98L62 160L80 216", 22) +
    limb("M-20 206L-24 290L-28 378", 31) +
    limb("M20 206L24 290L28 378", 31) +
    limb("M-28 384L-40 390M28 384L40 390", 18) +
    "</g>"
  );
}

/** Neurônio: idem, para as escalas menores. */
function neuron(x, y, scale, fill = "#c3d1d7") {
  return (
    `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${fill}" stroke-linecap="round">` +
    `<circle r="34" fill="${fill}" stroke="none"/><circle r="12" fill="${background}" stroke="none"/>` +
    '<path d="M-24 -22C-60 -50 -70 -80 -110 -92M-62 -56C-66 -90 -56 -110 -60 -136M-28 14C-70 20 -96 10 -130 30M-86 18C-104 40 -110 60 -134 70M-6 -32C-2 -80 22 -100 18 -146M8 -82C26 -90 44 -110 66 -116" stroke-width="7"/>' +
    '<path d="M28 18C90 60 120 40 190 80C226 100 240 130 262 138M222 106C244 96 258 98 276 88" stroke-width="9"/>' +
    "</g>"
  );
}

const SCALES = ["Corpo", "Sistema", "Órgão", "Tecido", "Célula", "Organela", "Molécula"];

/** Navegação entre escalas: o percurso do todo à parte. */
function scaleBar(x, y, width, current) {
  const step = width / (SCALES.length - 1);
  return (
    `<path d="M${x} ${y}h${width}" stroke="${line}" stroke-width="2"/>` +
    SCALES.map((name, index) => {
      const at = x + index * step;
      const active = index === current;
      return (
        `<circle cx="${round(at)}" cy="${y}" r="${active ? 8 : 5}" fill="${active ? action : surface}" stroke="${active ? action : border}" stroke-width="1.5"/>` +
        write(round(at), y + 28, name, { size: 13, weight: active ? 600 : 400, fill: active ? text : textSecondary, anchor: "middle" })
      );
    }).join("")
  );
}

/** Fundo branco gelo com BioWave; `fade` desfaz as linhas no centro, atrás do modelo. */
function backdrop(width, height, { fadeX = width / 2, fadeY = height / 2, fade = 0 } = {}) {
  const id = "fade";
  const mask =
    fade === 0
      ? ""
      : `<defs><radialGradient id="${id}g" gradientUnits="userSpaceOnUse" cx="${fadeX}" cy="${fadeY}" r="${fade}"><stop offset="0.45" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="${id}"><rect width="${width}" height="${height}" fill="url(#${id}g)"/></mask></defs>`;
  const lines = waves(width, height, { spacing: 24, opacity: 0.7 });
  return `<rect width="${width}" height="${height}" fill="${background}"/>${mask}${fade === 0 ? lines : `<g mask="url(#${id})">${lines}</g>`}`;
}

const modelNote = (x, y, content = "modelo 3D") => write(x, y, content, { size: 12, fill: textSecondary, anchor: "middle" });

const tabs = (x, y, names, width) =>
  rule(x, y + 34, width) +
  names
    .reduce(
      ({ left, out }, name, index) => ({
        left: left + measure(name) + 28,
        out: [
          ...out,
          write(left, y + 20, name, { weight: index === 0 ? 600 : 400, fill: index === 0 ? text : textSecondary }) +
            (index === 0 ? `<path d="M${left} ${y + 34}h${round(measure(name))}" stroke="${action}" stroke-width="2"/>` : ""),
        ],
      }),
      { left: x, out: [] },
    )
    .out.join("");

const header = (width) =>
  rect(0, 0, width, 64, { fill: background, radius: 0, opacity: 0.92 }) + rule(0, 64, width) + logo(32, 20);

function navigation(x, y, current) {
  return ["Explorar", "Jornadas", "Biblioteca"]
    .map((name, index) => write(x + index * 108, y, name, { size: 15, weight: name === current ? 600 : 400, fill: name === current ? text : textSecondary }))
    .join("");
}

/** Nota numerada ao lado de um painel. */
const note = (x, y, number, lines) =>
  `<circle cx="${x + 12}" cy="${y - 5}" r="12" fill="${subtle}"/>` + write(x + 12, y, String(number), { size: 13, weight: 600, fill: action, anchor: "middle" }) + paragraph(x + 38, y, lines, { size: 15, leading: 1.45 });

const marker = (x, y, number) => `<circle cx="${x}" cy="${y}" r="11" fill="${action}"/>` + write(x, y + 4.5, String(number), { size: 12, weight: 600, fill: surface, anchor: "middle" });

// ── Telas ─────────────────────────────────────────────────────────────────

function home() {
  return (
    backdrop(1440, 900, { fadeX: 1010, fadeY: 430, fade: 520 }) +
    body(1010, 130, 590) +
    modelNote(1010, 750) +
    logo(64, 32) +
    navigation(1040, 50, "") +
    icon(1356, 34, "search", { size: 22 }) +
    title(64, 300, "Explore a vida em", 58) +
    title(64, 366, "todas as escalas.", 58) +
    paragraph(64, 426, ["Do corpo inteiro às moléculas, com modelos de", "referência e fontes que você pode conferir."], { size: 20, fill: textSecondary }) +
    button(64, 496, "Explorar o corpo", { primary: true, height: 48, size: 16, width: 176 }) +
    button(256, 496, "Ver as jornadas", { icon: "journey", height: 48, size: 16, width: 188 }) +
    eyebrow(64, 660, "Comece por uma escala") +
    scaleBar(96, 706, 560, 0) +
    rule(64, 812, 1312) +
    write(64, 846, "Três jornadas guiadas", { fill: textSecondary }) +
    write(300, 846, "Trinta e duas cenas", { fill: textSecondary }) +
    write(520, 846, "Fontes e licenças em cada modelo", { fill: textSecondary })
  );
}

const SYSTEMS = ["Esquelético", "Muscular", "Nervoso", "Cardiovascular", "Respiratório", "Digestório", "Urinário", "Endócrino", "Linfático", "Reprodutor"];

const systemList = (x, y, width, selected, step = 40) =>
  SYSTEMS.map((name, index) => {
    const top = y + index * step;
    const active = name === selected;
    return (
      (active ? rect(x, top, width, step - 4, { fill: selection, radius: 8 }) : "") +
      icon(x + 12, top + (step - 24) / 2, "layers", { size: 18, fill: active ? action : textSecondary }) +
      write(x + 42, top + step / 2 + 3, name, { size: 15, weight: active ? 600 : 400, fill: active ? action : text }) +
      icon(x + width - 28, top + (step - 22) / 2, "chevronRight", { size: 16 })
    );
  }).join("");

function exploreDesktop() {
  return (
    backdrop(1440, 900, { fadeX: 690, fadeY: 480, fade: 480 }) +
    body(690, 160, 590) +
    modelNote(690, 785) +
    header(1440) +
    navigation(220, 38, "Explorar") +
    field(1000, 12, 320, "Buscar estrutura") +
    iconButton(1348, 14, "info") +
    // Sistemas
    rect(24, 88, 264, 484, { stroke: line }) +
    eyebrow(44, 122, "Sistemas") +
    systemList(32, 138, 248, "Nervoso", 42) +
    // Percurso entre escalas
    rect(310, 88, 388, 40, { radius: 20, stroke: line }) +
    write(330, 113, "Corpo humano", { underline: true, fill: action }) +
    icon(434, 99, "chevronRight", { size: 16 }) +
    write(456, 113, "Sistema nervoso", { underline: true, fill: action }) +
    icon(574, 99, "chevronRight", { size: 16 }) +
    write(596, 113, "Medula", { weight: 600 }) +
    // Estrutura
    rect(1080, 88, 336, 560, { stroke: line }) +
    eyebrow(1104, 124, "Órgão · Anatomia") +
    title(1104, 156, "Medula espinal") +
    paragraph(1104, 188, ["Parte do sistema nervoso central, na", "cavidade vertebral da coluna."], { size: 15 }) +
    button(1104, 236, "Ver o tecido nervoso", { primary: true, width: 288, height: 40 }) +
    button(1104, 286, "Isolar", { icon: "isolate", width: 138 }) +
    button(1254, 286, "Enquadrar", { icon: "frame", width: 138 }) +
    tabs(1104, 340, ["Sobre", "Camadas", "Fontes"], 288) +
    eyebrow(1104, 408, "Faz parte de") +
    write(1104, 434, "Sistema nervoso central", { underline: true, fill: action, size: 15 }) +
    eyebrow(1104, 472, "Partes") +
    paragraph(1104, 498, ["Região cervical", "Região torácica", "Região lombar"], { size: 15, leading: 1.65, underline: true, fill: action }) +
    rule(1104, 576, 288) +
    icon(1104, 596, "scale", { size: 18 }) +
    write(1130, 610, "Em escala real", { fill: textSecondary }) +
    icon(1262, 596, "warning", { size: 18 }) +
    write(1288, 610, "Revisão pendente", { fill: textSecondary }) +
    // Câmera
    toolbar(546, 820, ["rotate", "move", "plus", "minus", "frame", "reset"], "rotate")
  );
}

function exploreMobile() {
  return (
    backdrop(390, 844, { fadeX: 180, fadeY: 290, fade: 300 }) +
    body(176, 96, 390) +
    logo(16, 16) +
    iconButton(294, 10, "search", { size: 44 }) +
    iconButton(338, 10, "layers", { size: 44 }) +
    icon(16, 68, "arrowLeft", { size: 18 }) +
    write(40, 82, "Sistema nervoso", { underline: true, fill: action }) +
    rect(330, 180, 48, 184, { stroke: line }) +
    iconButton(332, 184, "plus", { size: 44 }) +
    iconButton(332, 228, "minus", { size: 44 }) +
    iconButton(332, 272, "frame", { size: 44 }) +
    iconButton(332, 316, "reset", { size: 44 }) +
    rect(0, 520, 390, 344, { radius: 20, stroke: line }) +
    handle(195, 532) +
    eyebrow(20, 572, "Órgão · Anatomia") +
    title(20, 602, "Medula espinal") +
    paragraph(20, 634, ["Parte do sistema nervoso central, na cavidade", "vertebral da coluna."], { size: 16 }) +
    button(20, 682, "Ver o tecido nervoso", { primary: true, width: 350, height: 48, size: 16 }) +
    tabs(20, 748, ["Sobre", "Camadas", "Fontes"], 350) +
    paragraph(20, 812, ["Faz parte do sistema nervoso central."], { size: 15, fill: textSecondary })
  );
}

function guidedDesktop() {
  const steps = ["O corpo humano", "A medula espinal no corpo", "A medula espinal", "O tecido nervoso", "Um neurônio", "Dentro do corpo celular", "O núcleo", "A cromatina", "O cromossomo", "O nucleossomo", "A dupla hélice"];
  return (
    backdrop(1440, 900, { fadeX: 960, fadeY: 430, fade: 500 }) +
    neuron(1010, 420, 1.7) +
    modelNote(1010, 720) +
    header(1440) +
    write(220, 38, "Do corpo humano ao DNA", { size: 15, weight: 600 }) +
    write(1408, 38, "Sair da jornada", { size: 15, underline: true, fill: action, anchor: "end" }) +
    steps
      .map((name, index) => {
        const y = 150 + index * 46;
        const done = index < 4;
        const current = index === 4;
        return (
          (index === 0 ? "" : `<path d="M44 ${y - 46 + 9}V${y - 9}" stroke="${index <= 4 ? action : line}" stroke-width="2"/>`) +
          `<circle cx="44" cy="${y}" r="${current ? 9 : 6}" fill="${done || current ? action : surface}" stroke="${done || current ? action : border}" stroke-width="1.5"/>` +
          write(66, y + 5, name, { weight: current ? 600 : 400, fill: current ? text : textSecondary })
        );
      })
      .join("") +
    rect(300, 230, 400, 372, { stroke: line }) +
    eyebrow(328, 270, "Etapa 5 de 11 · Célula") +
    title(328, 308, "Um neurônio", 28) +
    paragraph(328, 348, ["Dendritos recebem informação de outros", "neurônios. O axônio emerge do corpo celular", "e se projeta até as células-alvo."], { size: 17, leading: 1.55 }) +
    rect(328, 436, 344, 64, { fill: subtle, radius: 8 }) +
    icon(342, 456, "info", { fill: action }) +
    paragraph(374, 462, ["Reconstrução de um neurônio de rato.", "Espessura aproximada."], { size: 14 }) +
    button(328, 530, "Anterior", { icon: "arrowLeft", width: 120, height: 44 }) +
    button(462, 530, "Próxima: o corpo celular", { primary: true, width: 210, height: 44 }) +
    scaleBar(540, 826, 780, 4)
  );
}

function guidedMobile() {
  const segments = Array.from({ length: 11 }, (_, index) => `<rect x="${16 + index * 32.8}" y="64" width="28" height="4" rx="2" fill="${index <= 4 ? action : line}"/>`).join("");
  return (
    backdrop(390, 844, { fadeX: 195, fadeY: 260, fade: 260 }) +
    neuron(175, 270, 0.98) +
    logo(16, 16) +
    write(374, 34, "Sair", { size: 15, underline: true, fill: action, anchor: "end" }) +
    segments +
    rect(0, 470, 390, 394, { radius: 20, stroke: line }) +
    eyebrow(20, 506, "Etapa 5 de 11 · Célula") +
    title(20, 540, "Um neurônio", 26) +
    paragraph(20, 576, ["Dendritos recebem informação de outros", "neurônios. O axônio emerge do corpo celular", "e se projeta até as células-alvo."], { size: 17, leading: 1.5 }) +
    rect(20, 660, 350, 64, { fill: subtle, radius: 8 }) +
    icon(34, 680, "info", { fill: action }) +
    paragraph(66, 686, ["Reconstrução de um neurônio de rato.", "Espessura aproximada."], { size: 14 }) +
    rule(0, 756, 390) +
    button(20, 776, "Anterior", { width: 120, height: 48, size: 16 }) +
    button(152, 776, "Próxima etapa", { primary: true, width: 218, height: 48, size: 16 })
  );
}

/** Painel à esquerda e as razões de cada parte à direita. */
const annotated = (name, panel, notes) =>
  `<rect width="960" height="760" fill="${background}"/>${waves(960, 760, { spacing: 26, opacity: 0.5 })}` +
  rect(40, 40, 360, 680, { stroke: line }) +
  panel +
  rect(440, 40, 480, 680, { opacity: 0.92, stroke: line }) +
  title(472, 92, name, 24) +
  notes
    .reduce(({ y, out }, lines, index) => ({ y: y + lines.length * 22 + 26, out: out + note(472, y, index + 1, lines) }), { y: 146, out: "" })
    .out;

function structurePanel() {
  return annotated(
    "Painel de estrutura",
    eyebrow(64, 84, "Órgão · Anatomia") +
      title(64, 116, "Medula espinal") +
      paragraph(64, 152, ["Parte do sistema nervoso central, na", "cavidade vertebral da coluna."], { size: 15 }) +
      button(64, 204, "Ver o tecido nervoso", { primary: true, width: 312, height: 40 }) +
      button(64, 256, "Isolar", { icon: "isolate", width: 150 }) +
      button(226, 256, "Enquadrar", { icon: "frame", width: 150 }) +
      tabs(64, 334, ["Sobre", "Camadas", "Fontes"], 312) +
      eyebrow(64, 406, "Faz parte de") +
      write(64, 432, "Sistema nervoso central", { underline: true, fill: action, size: 15 }) +
      eyebrow(64, 472, "Partes") +
      paragraph(64, 498, ["Região cervical", "Região torácica", "Região lombar"], { size: 15, leading: 1.65, underline: true, fill: action }) +
      rule(64, 580, 312) +
      icon(64, 604, "success", { size: 18 }) +
      write(92, 618, "Em escala real · Human Reference Atlas", { fill: textSecondary }) +
      icon(64, 636, "warning", { size: 18 }) +
      write(92, 650, "Revisão científica pendente", { fill: textSecondary }) +
      [[40, 110], [40, 224], [40, 352], [40, 486], [40, 626]].map(([x, y], index) => marker(x, y, index + 1)).join(""),
    [
      ["O nome e o nível vêm antes de tudo. O título não se", "repete no cabeçalho nem no percurso."],
      ["Uma ação principal: descer de escala. Isolar e", "enquadrar são apoio; não há ação repetida em outro", "lugar da tela."],
      ["Divulgação progressiva: camadas e fontes ficam em", "abas, uma a cada vez."],
      ["As relações do grafo em dois grupos, em vez de uma", "frase igual por linha. Só relações declaradas."],
      ["Escala, referência e revisão sempre visíveis, com", "ícone e palavra. As ressalvas longas abrem aqui, e não", "no topo do painel."],
    ],
  );
}

function systemsPanel() {
  return annotated(
    "Painel de sistemas",
    eyebrow(64, 84, "Explorar por") +
      title(64, 116, "Sistemas") +
      field(64, 138, 312, "Filtrar sistemas") +
      systemList(52, 196, 336, "Nervoso", 44) +
      [[40, 110], [40, 158], [40, 306], [400, 306]].map(([x, y], index) => marker(x, y, index + 1)).join(""),
    [
      ["Primeiro nível do produto, hoje recolhido em", "“Explorar sistemas anatômicos”."],
      ["O filtro só reduz esta lista. A busca por estrutura é", "outra, no cabeçalho."],
      ["O sistema atual tem cor, peso e marca de seleção", "(aria-current); a cor não é o único sinal."],
      ["Cada linha leva à cena do sistema. Sistemas sem cena", "própria não aparecem."],
      ["No celular, a mesma lista abre em tela cheia, com", "linhas de 48 px."],
      ["Ícones por sistema serão desenhados no 08D. Aqui há", "um só, provisório."],
    ],
  );
}

function layersPanel() {
  const group = (y, name, open, rows = []) =>
    icon(60, y - 14, open ? "chevronDown" : "chevronRight", { size: 18 }) +
    write(86, y, name, { size: 15, weight: 600 }) +
    iconButton(300, y - 23, "eye", { pressed: open }) +
    iconButton(340, y - 23, "transparency") +
    rows
      .map(
        ([label, visible], index) =>
          write(86, y + 42 + index * 40, label, { size: 15, fill: visible ? text : textSecondary }) +
          iconButton(300, y + 19 + index * 40, visible ? "eye" : "eyeOff", { pressed: visible }) +
          iconButton(340, y + 19 + index * 40, "transparency"),
      )
      .join("");
  return annotated(
    "Painel de camadas",
    eyebrow(64, 84, "O que aparece no modelo") +
      title(64, 116, "Camadas") +
      button(250, 90, "Restaurar", { icon: "reset", width: 126 }) +
      rule(64, 140, 312) +
      group(180, "Sistema esquelético", true, [["Crânio", true], ["Coluna vertebral", true], ["Caixa torácica", false], ["Membros", true]]) +
      rule(64, 376, 312) +
      group(412, "Sistema muscular", false) +
      rule(64, 436, 312) +
      group(472, "Superfície do corpo", false) +
      rule(64, 504, 312) +
      eyebrow(64, 538, "Ir a uma estrutura do crânio") +
      rect(64, 552, 312, 40, { stroke: border, radius: 8 }) +
      write(78, 577, "Escolha uma estrutura") +
      icon(344, 563, "chevronDown", { size: 18 }) +
      button(64, 620, "Isolar o sistema esquelético", { icon: "isolate", width: 312, height: 40 }) +
      [[40, 110], [40, 180], [400, 262], [40, 572], [40, 640]].map(([x, y], index) => marker(x, y, index + 1)).join(""),
    [
      ["Restaurar fica ao lado do título, sempre à mão."],
      ["Dois níveis, abertos sob demanda: sistema e camada.", "O estado parcial do grupo usa aria-pressed “mixed”."],
      ["Visível e transparente são dois botões por linha, com", "nome acessível completo (“Ocultar crânio”), alvos de", "36 px, e 44 px no celular."],
      ["A lista de estruturas continua um seletor nativo: é o", "que garante teclado e leitores de tela (hotfix do 07D)."],
      ["Isolar é da camada ou do grupo em foco, e some", "quando não se aplica."],
    ],
  );
}

function search() {
  const result = (y, name, detail, active = false) =>
    (active ? rect(436, y - 28, 568, 56, { fill: selection, radius: 8 }) : "") +
    write(456, y - 2, name, { size: 16, weight: 500, fill: active ? action : text }) +
    write(456, y + 18, detail, { size: 13, fill: textSecondary }) +
    (active ? icon(968, y - 10, "arrowRight", { fill: action }) : "");
  return (
    backdrop(1440, 900) +
    body(690, 120, 640) +
    `<rect width="1440" height="900" fill="${background}" fill-opacity="0.72"/>` +
    header(1440) +
    navigation(220, 38, "Explorar") +
    rect(416, 120, 608, 606, { stroke: line }) +
    rect(436, 140, 568, 52, { stroke: action, strokeWidth: 2, radius: 8 }) +
    icon(452, 156, "search", { fill: action }) +
    write(486, 172, "medula", { size: 18 }) +
    write(988, 172, "Esc fecha", { size: 13, fill: textSecondary, anchor: "end" }) +
    eyebrow(456, 230, "Estruturas") +
    result(268, "Medula espinal", "Órgão · Sistema nervoso central", true) +
    result(328, "Região cervical da medula espinal", "Estrutura · Medula espinal") +
    result(388, "Bulbo (medula oblonga)", "Estrutura · Tronco encefálico") +
    rule(436, 428, 568) +
    eyebrow(456, 460, "Jornadas") +
    result(498, "Do corpo humano ao DNA", "Passa pela medula espinal na etapa 3") +
    rule(436, 538, 568) +
    paragraph(456, 574, ["Cada resultado diz onde a estrutura está. Só aparece o que o", "acervo tem."], { size: 14, fill: textSecondary }) +
    rule(436, 626, 568) +
    paragraph(456, 660, ["Sem resultado: “Nenhuma estrutura com este nome no acervo.”", "e a lista de sistemas, para continuar explorando."], { size: 14, fill: textSecondary })
  );
}

function loading() {
  return (
    backdrop(1440, 900, { fadeX: 690, fadeY: 450, fade: 300 }) +
    header(1440) +
    navigation(220, 38, "Explorar") +
    rect(24, 88, 264, 484, { stroke: line }) +
    eyebrow(44, 122, "Sistemas") +
    systemList(32, 138, 248, "Esquelético", 42) +
    rect(1080, 88, 336, 160, { stroke: line }) +
    eyebrow(1104, 124, "Sistema · Anatomia") +
    title(1104, 156, "Sistema esquelético") +
    paragraph(1104, 190, ["O texto e os controles já funcionam", "enquanto o modelo carrega."], { size: 15 }) +
    symbol(658, 350, 64) +
    write(690, 456, "Carregando o sistema esquelético", { size: 20, weight: 600, anchor: "middle" }) +
    write(690, 488, "3 de 14 modelos prontos", { size: 15, fill: textSecondary, anchor: "middle" }) +
    rect(570, 512, 240, 4, { fill: line, radius: 2 }) +
    rect(570, 512, 51, 4, { fill: action, radius: 2 }) +
    paragraph(690, 560, ["A contagem é de arquivos recebidos, a única medida real", "disponível. Sem ela, só o texto, sem porcentagem."], { size: 13, fill: textSecondary, anchor: "middle" })
  );
}

function failure() {
  return (
    backdrop(1440, 900, { fadeX: 690, fadeY: 450, fade: 360 }) +
    header(1440) +
    navigation(220, 38, "Explorar") +
    rect(24, 88, 264, 484, { stroke: line }) +
    eyebrow(44, 122, "Sistemas") +
    systemList(32, 138, 248, "Muscular", 42) +
    rect(460, 300, 460, 260, { stroke: line }) +
    icon(492, 338, "error", { size: 26, fill: "#ae342d" }) +
    title(530, 360, "O modelo não carregou") +
    paragraph(492, 402, ["O sistema muscular não pôde ser baixado.", "O texto, as fontes e as outras cenas continuam", "disponíveis."], { size: 16 }) +
    button(492, 496, "Tentar novamente", { primary: true, height: 40, width: 162 }) +
    button(666, 496, "Ir ao corpo humano", { height: 40, width: 172 }) +
    rect(1080, 88, 336, 160, { stroke: line }) +
    eyebrow(1104, 124, "Sistema · Anatomia") +
    title(1104, 156, "Sistema muscular") +
    paragraph(1104, 190, ["O texto da cena continua aqui, com suas", "relações e fontes."], { size: 15 })
  );
}

function withoutWebgl() {
  return (
    backdrop(1440, 900) +
    header(1440) +
    navigation(220, 38, "Explorar") +
    field(1000, 12, 320, "Buscar estrutura") +
    rect(160, 112, 720, 84, { fill: subtle, radius: 12 }) +
    icon(184, 141, "info", { size: 26, fill: action }) +
    write(226, 148, "Este navegador não mostra os modelos 3D", { size: 17, weight: 600 }) +
    write(226, 174, "Todo o conteúdo continua aqui, em texto.", { size: 15, fill: textSecondary }) +
    rect(160, 220, 720, 568, { stroke: line }) +
    eyebrow(192, 264, "Órgão · Anatomia") +
    title(192, 304, "Medula espinal", 30) +
    paragraph(192, 344, ["Parte do sistema nervoso central, na cavidade vertebral da coluna."], { size: 17 }) +
    eyebrow(192, 400, "Faz parte de") +
    write(192, 428, "Sistema nervoso central", { size: 16, underline: true, fill: action }) +
    eyebrow(192, 472, "Partes") +
    paragraph(192, 500, ["Região cervical", "Região torácica", "Região lombar"], { size: 16, leading: 1.7, underline: true, fill: action }) +
    rule(192, 600, 656) +
    eyebrow(192, 636, "Descer de escala") +
    button(192, 654, "Ver o tecido nervoso", { primary: true, height: 40, width: 190 }) +
    write(192, 752, "Fontes e licenças", { size: 15, underline: true, fill: action }) +
    rect(920, 112, 360, 484, { stroke: line }) +
    eyebrow(944, 148, "Sistemas") +
    systemList(932, 164, 336, "Nervoso", 42)
  );
}

const SCREENS = [
  ["01-home", 1440, 900, "Página inicial", "Apresentação à esquerda, modelo à direita, entrada por escala.", home],
  ["02-explore-desktop", 1440, 900, "Explore Mode no desktop", "Sistemas à esquerda, modelo no centro, estrutura à direita.", exploreDesktop],
  ["03-explore-mobile", 390, 844, "Explore Mode no celular", "Modelo acima, folha inferior com a estrutura.", exploreMobile],
  ["04-guided-desktop", 1440, 900, "Guided Mode no desktop", "Etapas, texto da etapa e modelo.", guidedDesktop],
  ["05-guided-mobile", 390, 844, "Guided Mode no celular", "Progresso acima, modelo, texto e navegação ao alcance do polegar.", guidedMobile],
  ["06-structure-panel", 960, 760, "Painel de estrutura", "Painel anotado.", structurePanel],
  ["07-systems-panel", 960, 760, "Painel de sistemas", "Painel anotado.", systemsPanel],
  ["08-layers-panel", 960, 760, "Painel de camadas", "Painel anotado.", layersPanel],
  ["09-search", 1440, 900, "Busca", "Busca sobre a cena, com resultados por tipo.", search],
  ["10-loading", 1440, 900, "Carregamento", "Interface pronta enquanto o modelo chega.", loading],
  ["11-error", 1440, 900, "Erro", "Falha de um modelo, com o que fazer.", failure],
  ["12-without-webgl", 1440, 900, "Sem WebGL", "Conteúdo completo em texto.", withoutWebgl],
];

const FOOTER = 36;

for (const [file, width, height, name, description, draw] of SCREENS) {
  const footer =
    rect(0, height, width, FOOTER, { fill: sunken, radius: 0 }) +
    write(16, height + 23, width < 600 ? PROPOSAL : `${name}. ${PROPOSAL}`, { size: 13, fill: textSecondary });
  save(`${DIRECTORY}/${file}.svg`, svg(width, height + FOOTER, `${name} (proposta)`, `${description} ${PROPOSAL}`, `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${draw()}</svg>${footer}`));
}
