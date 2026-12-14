import type { CreditLink } from "@/assets/registry/asset-catalog";

export const HUMAN_STEPS = ["motoneuronio", "nucleossomo", "dna"] as const;
export type HumanStep = (typeof HUMAN_STEPS)[number];
export const RAT_STEP = "comparativo-rato";
export type ScientificStep = HumanStep | typeof RAT_STEP;

export interface ScientificEntry {
  readonly scale: string;
  readonly title: string;
  readonly status: string;
  readonly description: string;
  readonly limit: string;
  readonly attribution?: string;
  readonly sources: readonly CreditLink[];
  readonly specimen: "blocked" | "6ke9" | "rat";
}

const MOLECULAR_SOURCES = [
  { label: "Depósito experimental PDB 6KE9", url: "https://www.rcsb.org/structure/6KE9" },
  { label: "Artigo de Soman e colaboradores (2020)", url: "https://doi.org/10.1093/nar/gkaa289" },
  { label: "Licença CC0 dos dados do PDB", url: "https://www.wwpdb.org/about/usage-policies" },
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
  return value === RAT_STEP || HUMAN_STEPS.some((step) => step === value);
}

export function scientificPath(step: ScientificStep): string {
  return "/scientific/" + step;
}
