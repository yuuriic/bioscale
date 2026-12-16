import type { BiologicalNode } from "@/biology/graph/biological-node";
import {
  daveyNucleosomeCoreParticle2002,
  fyodorovLinkerHistones2018,
  lugerNucleosomeCoreParticle1997,
  simpsonChromatosome1978,
} from "@/content/references/literature";
import { goNucleosome } from "@/content/references/ontology-terms";
import { openStaxBiologyDnaStructure } from "@/content/references/openstax";
import { pdbEntry6ke9, somanTelomericNucleosome2020 } from "@/content/references/protein-data-bank";

/**
 * Nucleossomo (GO:0000786): complexo de DNA e histonas, distinto da
 * cromatina que ele compõe e do DNA que contém. O octâmero de histonas não é
 * um nó próprio: suas quatro histonas são partes declaradas do nucleossomo.
 * A histona H1 não faz parte do octâmero e não é representada.
 */
export const nucleosome: BiologicalNode = {
  id: "nucleosome",
  name: "Nucleossomo",
  domain: "molecular",
  type: "molecular_complex",
  scale: { dimension: "diameter", value: 11, unit: "nm" },
  educationalContent: {
    summary:
      "O nucleossomo é a unidade básica de empacotamento do DNA na cromatina: um trecho de DNA enrolado ao redor de um núcleo formado por oito proteínas, as histonas.",
    characteristics: [
      "O núcleo é um octâmero de histonas: duas moléculas de cada uma de quatro histonas, H2A, H2B, H3 e H4.",
      "As histonas são proteínas conservadas na evolução e ricas em aminoácidos básicos; o DNA, de carga negativa por causa dos grupos fosfato, fica firmemente enrolado ao redor delas.",
      "Em partículas centrais típicas, 146 a 147 pares de bases de DNA formam uma superhélice ao redor do octâmero; o DNA se desvia de uma superhélice ideal porque os pontos de contato com as histonas não são uniformes.",
      "As caudas das histonas, na ponta amino-terminal, passam sobre e entre as voltas do DNA.",
      "Um trecho de DNA de ligação une um nucleossomo ao seguinte, no arranjo conhecido como “contas num colar”.",
      "A histona H1, chamada histona de ligação, não faz parte do octâmero: ela se liga ao nucleossomo e forma o cromatossomo. O estudo de Simpson identificou uma partícula com cerca de 160 pares de bases de DNA protegidos da digestão enzimática.",
      "A estrutura cristalográfica 6KE9, determinada por difração de raios X a 2,22 Å, contém 145 pares de bases de DNA telomérico de laboratório e um octâmero de histonas humanas recombinantes.",
    ],
    sources: [
      goNucleosome,
      openStaxBiologyDnaStructure,
      lugerNucleosomeCoreParticle1997,
      daveyNucleosomeCoreParticle2002,
      fyodorovLinkerHistones2018,
      simpsonChromatosome1978,
      pdbEntry6ke9,
      somanTelomericNucleosome2020,
    ],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "nucleosome", target: "dna", type: "composed_of" },
    { source: "nucleosome", target: "histone-h2a", type: "has_part" },
    { source: "nucleosome", target: "histone-h2b", type: "has_part" },
    { source: "nucleosome", target: "histone-h3", type: "has_part" },
    { source: "nucleosome", target: "histone-h4", type: "has_part" },
  ],
  externalIds: [{ scheme: "GO", id: "GO:0000786", source: goNucleosome }],
};
