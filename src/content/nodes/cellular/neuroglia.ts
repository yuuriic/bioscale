import type { BiologicalNode } from "@/biology/graph/biological-node";
import { clGlialCell } from "@/content/references/ontology-terms";
import { openStaxAnatomyNervousTissue } from "@/content/references/openstax";

export const neuroglia: BiologicalNode = {
  id: "neuroglia",
  name: "Células da glia",
  scientificName: "neuroglia",
  domain: "cellular",
  type: "cell",
  educationalContent: {
    summary:
      "As células da glia formam o tecido nervoso junto com os neurônios. No sistema nervoso central, os tipos são astrócitos, oligodendrócitos, micróglia e células ependimárias.",
    function: "Dão suporte aos neurônios e ao funcionamento do tecido nervoso.",
    characteristics: [
      "Astrócitos ajudam a manter as concentrações químicas do meio extracelular, removem o excesso de moléculas sinalizadoras e contribuem para a barreira hematoencefálica.",
      "Oligodendrócitos formam a mielina que isola os axônios no sistema nervoso central; um único oligodendrócito pode mielinizar segmentos de vários axônios.",
      "A micróglia faz vigilância imune e fagocitose no sistema nervoso central.",
      "Células ependimárias revestem os ventrículos e participam da produção do líquido cerebrospinal.",
    ],
    sources: [openStaxAnatomyNervousTissue],
    reviewStatus: "pending_review",
  },
  relations: [],
  externalIds: [{ scheme: "CL", id: "CL:0000125", source: clGlialCell }],
};
