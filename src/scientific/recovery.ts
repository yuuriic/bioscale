import type { CreditLink } from "@/assets/registry/asset-catalog";
import { cremerChromosomeTerritories2010 } from "@/content/references/literature";

export const HUMAN_STEPS = ["motoneuronio", "nucleossomo", "dna"] as const;
export type HumanStep = (typeof HUMAN_STEPS)[number];
export const RAT_STEP = "comparativo-rato";
export const COMPARISONS = [RAT_STEP, "hela", "cromossomo"] as const;
export const REVIEW_STEPS = ["motoneuronio", "soma", "nucleo", "cromatina", "nucleossomo", "dna"] as const;
export type ScientificStep = (typeof REVIEW_STEPS)[number] | (typeof COMPARISONS)[number];
export const ALL_STEPS: readonly ScientificStep[] = [...REVIEW_STEPS, ...COMPARISONS];

export interface ScientificEntry {
  readonly scale: string;
  readonly title: string;
  readonly status: string;
  readonly description: string;
  readonly limit: string;
  readonly attribution?: string;
  readonly sources: readonly CreditLink[];
  readonly specimen: "blocked" | "6ke9" | "rat" | "diagram" | "hela";
}

const MOLECULAR_SOURCES = [
  { label: "Depósito experimental PDB 6KE9", url: "https://www.rcsb.org/structure/6KE9" },
  { label: "Artigo de Soman e colaboradores (2020)", url: "https://doi.org/10.1093/nar/gkaa289" },
  { label: "Licença CC0 dos dados do PDB", url: "https://www.wwpdb.org/about/usage-policies" },
] as const;

const CELL_SOURCES = [
  { label: "Organização celular neuronal · UTHealth", url: "https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html" },
  { label: "Células eucarióticas · OpenStax", url: "https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells" },
  { label: "Sistema de endomembranas · OpenStax", url: "https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins" },
  { label: "Divisão celular · OpenStax", url: "https://openstax.org/books/biology-2e/pages/10-1-cell-division" },
] as const;

export const HELA_SOURCES = [
  { label: "Aquisição jrc_hela-2 · Janelia", url: "https://doi.org/10.25378/janelia.13114211.v2" },
  { label: "Segmentações · OpenOrganelle", url: "https://openorganelle.janelia.org/datasets/jrc_hela-2" },
  { label: "Método · Heinrich e colaboradores (2021)", url: "https://doi.org/10.1038/s41586-021-03977-3" },
  { label: "Acervo COSEM · registro público", url: "https://registry.opendata.aws/janelia-cosem/" },
  { label: "Licença CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
] as const;

export const SCIENTIFIC_ENTRIES: Readonly<Record<ScientificStep, ScientificEntry>> = {
  motoneuronio: {
    scale: "Escala celular",
    title: "Motoneurônio espinal humano",
    status: "Modelo 3D indisponível",
    description: "O motoneurônio espinal transmite sinais da medula aos músculos. Seu corpo celular recebe sinais pelos dendritos, e o axônio conduz a resposta para fora da medula.",
    limit: "As fontes consultadas descrevem células e grupos motores humanos. A etapa aguarda uma reconstrução 3D pública de uma célula individual, com dendritos rastreáveis, escala física e licença verificável.",
    sources: [
      { label: "Taxonomia celular da medula espinal humana", url: "https://doi.org/10.1016/j.neuron.2023.01.007" },
      { label: "Imagens 3D da medula sacral humana", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13740047/" },
    ],
    specimen: "blocked",
  },
  soma: {
    title: "Corpo celular",
    scale: "Neurônio · soma",
    status: "Esquema BioScale · sem escala",
    description: "O soma reúne o núcleo e as organelas que sustentam a atividade do neurônio. Os ribossomos junto ao retículo rugoso participam da produção de proteínas.",
    limit: "Este corte ilustrativo mostra uma organização típica. A posição das organelas e o início dos prolongamentos são esquemáticos. Nenhuma estrutura foi medida no motoneurônio da etapa anterior.",
    sources: CELL_SOURCES,
    specimen: "diagram",
  },
  nucleo: {
    title: "Núcleo",
    scale: "Interior do soma",
    status: "Esquema BioScale · sem escala",
    description: "O envelope separa o conteúdo nuclear do citoplasma. Seus poros regulam trocas. No nucléolo, a célula inicia a montagem das subunidades dos ribossomos.",
    limit: "A abertura do envelope permite ver a cromatina e o nucléolo. A posição, o número e o tamanho das estruturas são ilustrativos.",
    sources: CELL_SOURCES,
    specimen: "diagram",
  },
  cromatina: {
    title: "Cromatina",
    scale: "Núcleo · intérfase",
    status: "Esquema BioScale · sem escala",
    description: "A cromatina reúne DNA e proteínas. As cores distinguem territórios de cromossomos no núcleo em intérfase.",
    limit: "As fibras representam uma organização possível. A próxima vista muda para uma partícula telomérica reconstituída em laboratório, de outra fonte.",
    sources: [
      { label: "Territórios cromossômicos · Cremer e Cremer (2010)", url: cremerChromosomeTerritories2010.url! },
      ...CELL_SOURCES,
    ],
    specimen: "diagram",
  },
  cromossomo: {
    title: "Cromossomo condensado",
    scale: "Comparação · divisão celular",
    status: "Esquema BioScale · sem escala",
    description: "As duas cromátides-irmãs de um cromossomo replicado aparecem unidas na região do centrômero.",
    limit: "Este exemplo pertence a uma célula em divisão. Um motoneurônio maduro normalmente permanece fora do ciclo de divisão. A forma e as proporções são ilustrativas.",
    sources: CELL_SOURCES,
    specimen: "diagram",
  },
  hela: {
    title: "Interior de uma célula HeLa",
    scale: "Comparação · linhagem humana",
    status: "FIB-SEM · segmentação automática",
    description: "Este recorte vem de uma célula de linhagem tumoral humana em intérfase. A comparação mostra como as organelas se distribuem em um contexto diferente do neurônio.",
    limit: "As superfícies terminam nas bordas do recorte. O algoritmo pode unir estruturas próximas ou marcar o mesmo ponto em mais de uma classe. Não use a imagem para contar organelas ou inferir contatos.",
    attribution: "Janelia Research Campus · FIB-SEM Technology Group, CellMap e equipe COSEM. O BioScale recortou as máscaras jrc_hela-2 no nível s4, agrupou os rótulos por classe e gerou cortes e superfícies em micrômetros, com cores ilustrativas.",
    sources: HELA_SOURCES,
    specimen: "hela",
  },
  nucleossomo: {
    scale: "Escala molecular",
    title: "Nucleossomo telomérico humano",
    status: "Estrutura experimental · PDB 6KE9",
    description: "O DNA se enrola ao redor de oito histonas. Neste nucleossomo reconstituído em laboratório, há duas cópias de cada histona humana H2A, H2B, H3.1 e H4.",
    limit: "A difração de raios X resolveu a estrutura a 2,22 Å. O depósito representa uma partícula isolada e a reconstrução mostra as regiões de histonas com coordenadas depositadas. As cores e espessuras distinguem componentes.",
    sources: MOLECULAR_SOURCES,
    specimen: "6ke9",
  },
  dna: {
    scale: "Escala molecular",
    title: "DNA telomérico",
    status: "Estrutura experimental · PDB 6KE9",
    description: "A vista mostra o mesmo DNA da etapa anterior em sua conformação ligada, com as histonas ocultas. Cada fita tem 145 bases. O trecho central de 138 bases corresponde a 23 repetições do motivo telomérico humano ou de seu complemento.",
    limit: "As 7 bases fora do bloco de repetições integram o desenho das extremidades do fragmento de laboratório. A curvatura foi medida no nucleossomo, e a sequência repetitiva não identifica um cromossomo, doador ou neurônio específico.",
    sources: MOLECULAR_SOURCES,
    specimen: "6ke9",
  },
  "comparativo-rato": {
    scale: "Escala celular · comparação entre espécies",
    title: "Motoneurônio de rato",
    status: "Comparativo · Rattus norvegicus",
    description: "Reconstrução experimental de um motoneurônio alfa do gastrocnêmio, na medula lombar de um rato Wistar adulto. O NeuroMorpho.Org disponibiliza o traçado como NMO_32021.",
    limit: "A reconstrução preserva o corpo celular e a arborização medida. O axônio está incompleto no traçado original. O modelo tem escala em milímetros e pertence exclusivamente à comparação entre espécies.",
    attribution: "Traçado de Rotterman, Nardelli, Cope e Alvarez, via NeuroMorpho.Org (RRID:SCR_002145). O BioScale converteu o SWC para tubos em milímetros e simplificou trechos sem ramificação com tolerância de 1,5 µm.",
    sources: [
      { label: "Registro NMO_32021 no NeuroMorpho.Org", url: "https://neuromorpho.org/neuron_info.jsp?neuron_name=Alvarez-Control-Cell-1" },
      { label: "Artigo de Rotterman e colaboradores", url: "https://doi.org/10.1523/JNEUROSCI.4768-13.2014" },
      { label: "Coleção NeuroMorpho.Org · Tecuatl, Ljungquist e Ascoli (2024)", url: "https://doi.org/10.1096/fba.2024-00048" },
      { label: "Licença CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    ],
    specimen: "rat",
  },
};

export function isScientificStep(value: string | null): value is ScientificStep {
  return ALL_STEPS.some((step) => step === value);
}

export function scientificPath(step: ScientificStep): string {
  return "/scientific/" + step;
}
