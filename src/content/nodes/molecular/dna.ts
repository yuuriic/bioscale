import type { BiologicalNode } from "@/biology/graph/biological-node";
import { drewBDnaDodecamer1981, shuiBDnaDodecamer1998 } from "@/content/references/literature";
import { medlinePlusDna } from "@/content/references/medlineplus";
import { openStaxBiologyDnaStructure } from "@/content/references/openstax";
import { pdbEntry6ke9, somanTelomericNucleosome2020 } from "@/content/references/protein-data-bank";

export const dna: BiologicalNode = {
  id: "dna",
  name: "DNA",
  scientificName: "Ácido desoxirribonucleico",
  domain: "molecular",
  type: "dna",
  scale: { dimension: "diameter", value: 2, unit: "nm" },
  educationalContent: {
    summary:
      "O DNA é o material hereditário dos seres humanos e de quase todos os outros organismos. É formado por duas longas fitas de nucleotídeos dispostas em dupla hélice, e sua informação é codificada por quatro bases: adenina (A), guanina (G), citosina (C) e timina (T).",
    characteristics: [
      "A maior parte do DNA está no núcleo (DNA nuclear); uma pequena quantidade está nas mitocôndrias (DNA mitocondrial).",
      "Na conformação B, a dupla hélice tem cerca de 2 nm de diâmetro e gira para a direita (dextrógira).",
      "As duas fitas são antiparalelas: a extremidade 3′ de uma fica voltada para a extremidade 5′ da outra.",
      "O açúcar e o fosfato dos nucleotídeos formam o esqueleto, do lado de fora; as bases pareadas ficam empilhadas do lado de dentro.",
      "Na conformação B, a distância média entre pares de bases consecutivos é de 0,34 nm, e cada volta da hélice mede cerca de 3,4 nm: cerca de 10 pares de bases por volta.",
      "O enrolamento das fitas forma dois sulcos regularmente espaçados ao longo da hélice: o sulco maior e o sulco menor.",
      "No núcleo, o DNA se enrola em octâmeros de histonas, formando nucleossomos.",
      "A estrutura cristalográfica 6KE9 contém DNA telomérico de laboratório com 145 pares de bases. A fita I tem 23 repetições centrais de TTAGGG, e a fita J é complementar. A curvatura corresponde ao DNA ligado às histonas.",
    ],
    sources: [medlinePlusDna, openStaxBiologyDnaStructure, drewBDnaDodecamer1981, shuiBDnaDodecamer1998, pdbEntry6ke9, somanTelomericNucleosome2020],
    reviewStatus: "pending_review",
  },
  relations: [
    { source: "dna", target: "sugar-phosphate-backbone", type: "has_part" },
    { source: "dna", target: "nucleobase", type: "has_part" },
  ],
};
