import { internalOrganNodes } from "./anatomy/internal-organs";
import { hraOrganSources } from "./anatomy/internal-organs-data";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createBiologicalGraph } from "@/biology/graph/biological-graph";
import {
  NODE_TYPES_BY_DOMAIN,
  isNodeTypeOfDomain,
  type BiologicalNode,
} from "@/biology/graph/biological-node";
import type { BiologicalRelationType } from "@/biology/graph/biological-relation";
import {
  isIsoCalendarDate,
  type ScientificReference,
} from "@/biology/graph/scientific-reference";
import { validateBiologicalNodes } from "@/biology/graph/validate-biological-nodes";
import { atlasMuscleParents } from "./anatomy/atlas-muscles";
import { hraDiscs } from "./anatomy/hra-discs";
import { MUSCULAR_SYSTEM_ID, muscularRegions } from "./anatomy/muscular";
import { mvpBiologicalNodes } from "./mvp-nodes";

// Manifesto de proveniência do atlas (docs/anatomy), lido como dado de teste.
interface AtlasManifest {
  readonly regions: readonly { readonly id: string }[];
  readonly bones: readonly { readonly nodeId: string; readonly objectName: string; readonly region: string; readonly fma: string }[];
}
const atlasManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../../docs/anatomy/bodyparts3d-skeleton.v1.json", import.meta.url)), "utf8"),
) as AtlasManifest;
interface MuscleManifest {
  readonly structures: readonly { readonly nodeId: string; readonly fma: string; readonly kind: string }[];
}
const muscleManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../../docs/anatomy/bodyparts3d-muscles.v1.json", import.meta.url)), "utf8"),
) as MuscleManifest;
const neuralManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../../docs/anatomy/bodyparts3d-nervous-system.v1.json", import.meta.url)), "utf8"),
) as { structures: { nodeId: string; fma: string }[] };
const spinalManifest = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../../docs/anatomy/hra-spinal-regions.v1.json", import.meta.url)), "utf8"),
) as { regions: { id: string; segments: { nodeId: string; uberon: string }[] }[] };
const spinalTerms = spinalManifest.regions.flatMap(({ segments }) => segments);
const neuralGroups = ["peripheral-nervous-system", "oculomotor-nerve", "trigeminal-nerve", "left-cerebral-hemisphere",
  "right-cerebral-hemisphere", "diencephalon", "brainstem", "ventricular-system"];
const NEUROANATOMY = [
  ...neuralGroups, ...neuralManifest.structures.map(({ nodeId }) => nodeId),
  ...spinalTerms.map(({ nodeId }) => nodeId), ...spinalManifest.regions.map(({ id }) => `spinal-cord-${id}`),
];
const HEAD_REGION = "head-neuroanatomy";

// Jornada educacional do MVP (ARCHITECTURE.md §29).
const MVP_JOURNEY = [
  "human",
  "nervous-system",
  "central-nervous-system",
  "brain",
  "nervous-tissue",
  "neuron",
  "nucleus",
  "chromosome",
  "dna",
] as const;

// Estruturas exploradas fora da linha principal da jornada: a medula espinal
// e as células e partes de células das cenas de tecido nervoso e neurônio.
const BRANCHES = ["spinal-cord", "neuroglia", "neuronal-cell-body", "dendrite", "axon"] as const;

// Estruturas subcelulares representadas nas cenas do corpo celular e do núcleo
// (Bloco 05).
const SUBCELLULAR = [
  "plasma-membrane",
  "mitochondrion",
  "rough-endoplasmic-reticulum",
  "golgi-apparatus",
  "nuclear-envelope",
  "nuclear-pore-complex",
  "nucleolus",
  "chromatin",
] as const;

// Estruturas moleculares das cenas do nucleossomo e do DNA (Bloco 06B): o
// nucleossomo, as quatro histonas centrais do octâmero e as partes
// estruturais do DNA. Sem nó de octâmero nem de histona H1.
const MOLECULAR = [
  "nucleosome",
  "histone-h2a",
  "histone-h2b",
  "histone-h3",
  "histone-h4",
  "sugar-phosphate-backbone",
  "nucleobase",
] as const;

const SKELETAL = [
  "skeletal-system", "axial-skeleton", "appendicular-skeleton",
  ...atlasManifest.regions.map(({ id }) => id),
  ...atlasManifest.bones.map(({ nodeId }) => nodeId),
  "coccyx", "ilium", "pubis", "ischium", "left-knee", "right-knee", "intervertebral-disks",
  ...hraDiscs.map(([nodeId]) => nodeId),
];

// Bloco 07B.2: sistema, regiões, estruturas do manifesto e músculos representados só por partes.
const MUSCULAR = [
  MUSCULAR_SYSTEM_ID,
  ...muscularRegions.map(({ id }) => id),
  ...muscleManifest.structures.map(({ nodeId }) => nodeId),
  ...atlasMuscleParents.map(([id]) => id),
];
const ATLAS = [...SKELETAL, ...MUSCULAR];
// Bloco 07B.3: nó científico da composição (UBERON:0002204).
const MUSCULOSKELETAL = ["musculoskeletal-system"];

// Relações que descem um nível de organização biológica.
const STRUCTURAL_RELATIONS: readonly BiologicalRelationType[] = [
  "contains",
  "has_part",
  "composed_of",
];

const ids = mvpBiologicalNodes.map((node) => node.id);
const internalIds = new Set(internalOrganNodes.map(({id}) => id));
const graph = createBiologicalGraph(mvpBiologicalNodes);

describe("MVP biological dataset", () => {
  it("contains the full scientific dataset, including the published anatomical coverage", () => {
    expect([...ids].sort()).toEqual([...MVP_JOURNEY, ...BRANCHES, ...SUBCELLULAR, ...MOLECULAR,
      ...SKELETAL, ...MUSCULAR, ...MUSCULOSKELETAL, ...NEUROANATOMY, HEAD_REGION, ...internalIds, "anatomy"].sort());
  });

  it("has unique ids", () => {
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is accepted by the BiologicalGraph without validation issues", () => {
    expect(validateBiologicalNodes(mvpBiologicalNodes)).toEqual([]);
    expect(graph.nodes).toHaveLength(1019);
  });

  it("only declares relations to nodes that exist in the graph", () => {
    for (const node of graph.nodes) {
      for (const relation of graph.getOutgoingRelations(node.id)) {
        expect(graph.getNode(relation.target), `${node.id} → ${relation.target}`).toBeDefined();
      }
    }
  });

  it("classifies every node with a known domain and a type of that domain", () => {
    for (const node of mvpBiologicalNodes) {
      expect(Object.keys(NODE_TYPES_BY_DOMAIN)).toContain(node.domain);
      expect(isNodeTypeOfDomain(node.type, node.domain), node.id).toBe(true);
    }
  });

  it("covers the four scientific domains in journey order", () => {
    const domains = MVP_JOURNEY.map((id) => graph.getNode(id)?.domain);
    expect([...new Set(domains)]).toEqual(["anatomy", "histology", "cellular", "molecular"]);
  });
});

describe("MVP journey", () => {
  it("can be walked through declared structural relations, one step at a time", () => {
    for (let i = 0; i < MVP_JOURNEY.length - 1; i++) {
      const from = MVP_JOURNEY[i]!;
      const to = MVP_JOURNEY[i + 1]!;
      const step = graph
        .getOutgoingRelations(from)
        .find((r) => r.target === to && STRUCTURAL_RELATIONS.includes(r.type));
      expect(step, `${from} → ${to}`).toBeDefined();
    }
  });

  it("can be walked backwards through incoming relations without inferred inverses", () => {
    for (let i = MVP_JOURNEY.length - 1; i > 0; i--) {
      const sources = graph.getIncomingRelations(MVP_JOURNEY[i]!).map((r) => r.source);
      expect(sources).toContain(MVP_JOURNEY[i - 1]);
    }
    const declared = graph.nodes.flatMap((n) => graph.getOutgoingRelations(n.id));
    expect(declared.filter((r) => r.type === "part_of")).toEqual([
      { source: HEAD_REGION, target: "human", type: "part_of" },
      { source: "anatomy", target: "human", type: "part_of" },
    ]);
  });

  it("does not encode interface navigation as biological transitions", () => {
    const declared = graph.nodes.flatMap((n) => graph.getOutgoingRelations(n.id));
    expect(declared.some((r) => r.type === "transitions_to")).toBe(false);
  });
});

describe("shared structures", () => {
  // Estrutura neutra de teste: apenas prova que outro caminho pode reutilizar
  // os nós compartilhados. Não representa um tipo celular real.
  const otherPath: BiologicalNode = {
    id: "other-structure",
    name: "fixture",
    domain: "cellular",
    type: "cell",
    relations: [
      { source: "other-structure", target: "nucleus", type: "contains" },
      { source: "other-structure", target: "chromosome", type: "contains" },
      { source: "other-structure", target: "dna", type: "contains" },
    ],
  };
  const extended = createBiologicalGraph([...mvpBiologicalNodes, otherPath]);

  it.each([
    ["chromosome", "chromosome"],
    ["dna", "dna"],
  ] as const)("%s exists as a single node of its type", (id, type) => {
    expect(mvpBiologicalNodes.filter((n) => n.type === type).map((n) => n.id)).toEqual([id]);
  });

  // Desde o Bloco 05 há outras organelas (mitocôndria, Golgi, nucléolo): o
  // núcleo deixa de ser o único nó do tipo, mas continua sendo uma única
  // estrutura, sem duplicata por nome ou termo de ontologia.
  it("nucleus exists as a single organelle node, without duplicates by name or ontology term", () => {
    const nucleusLike = mvpBiologicalNodes.filter(
      (n) =>
        n.id === "nucleus" ||
        n.name === "Núcleo" ||
        (n.externalIds ?? []).some((x) => x.id === "GO:0005634"),
    );
    expect(nucleusLike.map((n) => [n.id, n.type])).toEqual([["nucleus", "organelle"]]);
  });

  it.each(["nucleus", "chromosome", "dna"])(
    "%s can be reached from another path without being duplicated",
    (id) => {
      const sources = extended.getIncomingRelations(id).map((r) => r.source);
      expect(sources).toContain("other-structure");
      expect(extended.nodes.filter((n) => n.id === id)).toHaveLength(1);
    },
  );

  it("keeps shared nodes free of references to the path that reaches them", () => {
    const upstream = new Set([
      "human",
      "nervous-system",
      "central-nervous-system",
      "brain",
      "spinal-cord",
      "nervous-tissue",
      "neuron",
      "neuronal-cell-body",
    ]);
    for (const id of ["nucleus", "chromosome", "dna", ...SUBCELLULAR]) {
      const targets = graph.getOutgoingRelations(id).map((r) => r.target);
      expect(targets.filter((t) => upstream.has(t)), id).toEqual([]);
    }
  });
});

describe("node ids", () => {
  it("are URL-safe, readable slugs", () => {
    // Dígitos só depois de uma letra, como em nomes científicos (histone-h3).
    for (const id of ids) {
      expect(id).toMatch(/^[a-z][a-z0-9]*(?:-[a-z][a-z0-9]*)*$/);
    }
  });

  it("are not composed from other node ids (e.g. neuron-nucleus)", () => {
    // Únicas exceções: nomes anatômicos em que a parte leva o nome do órgão. Os núcleos caudados (FMA)
    // não são o núcleo celular.
    const organParts: Readonly<Record<string, readonly string[]>> = {
      nucleus: ["left-caudate-nucleus", "right-caudate-nucleus"],
      pancreas: ["pancreas-body", "pancreas-tail", "pancreas-head", "pancreas-neck", "pancreas-uncinate"],
      liver: ["liver-capsule", "left-liver-lobe", "right-liver-lobe"],
      thymus: ["left-thymus-lobe", "right-thymus-lobe"],
      prostate: ["prostate-apex", "prostate-base", "prostate-peripheral-zone", "prostate-transition-zone",
        "prostate-central-zone", "prostate-fibromuscular-stroma"],
      penis: ["glans-penis"],
    };
    for (const id of ids) {
      const segments = id.split("-");
      const embedded = ids.filter((other) => other !== id && segments.includes(other));
      expect(embedded, id).toEqual(Object.keys(organParts).filter((organ) => organParts[organ]!.includes(id)));
    }
  });
});

describe("educational content", () => {
  const withContent = mvpBiologicalNodes.filter((n) => n.educationalContent);
  const references = withContent.flatMap((n) => n.educationalContent?.sources ?? []);

  it("cites at least one scientific reference wherever content exists", () => {
    for (const node of withContent) {
      expect(node.educationalContent?.sources.length, node.id).toBeGreaterThan(0);
    }
  });

  it("uses references that are traceable through an https url or a doi", () => {
    for (const reference of references) {
      expect(reference.id).not.toBe("");
      expect(reference.citation.trim()).not.toBe("");
      const traceable =
        reference.url?.startsWith("https://") === true || (reference.doi ?? "") !== "";
      expect(traceable, reference.id).toBe(true);
    }
  });

  it("uses each reference id for a single, consistent reference", () => {
    const byId = new Map<string, ScientificReference>();
    for (const reference of references) {
      const known = byId.get(reference.id);
      if (known) {
        expect(reference).toEqual(known);
      }
      byId.set(reference.id, reference);
    }
  });
});

describe("brain identity", () => {
  // O nó representa o encéfalo inteiro, não o cerebrum ("cérebro").
  const brain = graph.getNode("brain");

  it("is the whole encephalon: an organ that is part of the central nervous system", () => {
    expect(brain?.type).toBe("organ");
    expect(graph.getIncomingRelations("brain")).toEqual([
      { source: "central-nervous-system", target: "brain", type: "has_part" },
      { source: HEAD_REGION, target: "brain", type: "contains" },
    ]);
  });

  it("keeps the encephalon distinct from its anatomical parts", () => {
    expect(brain?.name).toBe("Encéfalo");
    expect(graph.getOutgoingRelations("brain").map(({ type, target }) => [type, target])).toEqual([
      ["composed_of", "nervous-tissue"],
      ["has_part", "left-cerebral-hemisphere"], ["has_part", "right-cerebral-hemisphere"],
      ["has_part", "diencephalon"], ["has_part", "brainstem"], ["has_part", "cerebellum"],
      ["has_part", "ventricular-system"], ["has_part", "corpus-callosum"],
    ]);
    expect(ids).not.toContain("cerebrum");
  });
});

describe("central nervous system", () => {
  const cns = graph.getNode("central-nervous-system");

  it("is the division of the nervous system formed by the brain and the spinal cord", () => {
    expect(cns?.name).toBe("Sistema nervoso central");
    expect(cns?.type).toBe("system");
    expect(graph.getOutgoingRelations("central-nervous-system")).toEqual([
      { source: "central-nervous-system", target: "brain", type: "has_part" },
      { source: "central-nervous-system", target: "spinal-cord", type: "has_part" },
    ]);
    expect(graph.getIncomingRelations("central-nervous-system")).toEqual([
      { source: "nervous-system", target: "central-nervous-system", type: "has_part" },
    ]);
  });

  it("is not the whole nervous system: the brain is no longer a direct part of it", () => {
    expect(graph.getOutgoingRelations("nervous-system").map((r) => r.target)).toEqual([
      "central-nervous-system",
      "peripheral-nervous-system",
    ]);
  });
});

describe("spinal cord identity", () => {
  const spinalCord = graph.getNode("spinal-cord");

  it("is the spinal cord: an organ of the central nervous system made of nervous tissue", () => {
    expect(spinalCord?.name).toBe("Medula espinal");
    expect(spinalCord?.type).toBe("organ");
    expect(graph.getIncomingRelations("spinal-cord")).toEqual([
      { source: "central-nervous-system", target: "spinal-cord", type: "has_part" },
      { source: "brainstem", target: "spinal-cord", type: "connected_to" },
    ]);
    expect(graph.getOutgoingRelations("spinal-cord")).toEqual([
      { source: "spinal-cord", target: "nervous-tissue", type: "composed_of" },
      ...spinalManifest.regions.map(({ id }) => ({ source: "spinal-cord", target: `spinal-cord-${id}`, type: "has_part" })),
    ]);
  });

  it("is not confused with the vertebral column, the vertebral canal or the spinal nerves", () => {
    for (const other of ["vertebral-column", "vertebral-canal", "spinal-nerve"]) {
      expect(ids).not.toContain(other);
    }
    const spine = graph.getNode("spine");
    expect(spine?.name).toBe("Coluna vertebral");
    expect(spine?.id).not.toBe(spinalCord?.id);
    expect(graph.getOutgoingRelations("spine").map(({ target }) => target)).not.toContain("spinal-cord");
  });

  it("declares no scale, since no verified source sustains one yet", () => {
    expect(spinalCord?.scale).toBeUndefined();
  });
});

describe("external identifiers", () => {
  // Termos verificados no EMBL-EBI OLS4 em 2026-12-07 e 2026-12-08
  // (src/content/references/uberon.ts e ontology-terms.ts).
  const VERIFIED_TERMS: Readonly<Record<string, string>> = {
    "nervous-system": "UBERON:0001016",
    "central-nervous-system": "UBERON:0001017",
    brain: "UBERON:0000955",
    [HEAD_REGION]: "UBERON:0000033",
    "spinal-cord": "UBERON:0002240",
    "nervous-tissue": "UBERON:0003714",
    neuron: "CL:0000540",
    neuroglia: "CL:0000125",
    "neuronal-cell-body": "GO:0043025",
    dendrite: "GO:0030425",
    axon: "GO:0030424",
    // Bloco 05: GO release 2026-07-26, consultado pela API do OLS4 em 2026-12-08.
    "plasma-membrane": "GO:0005886",
    mitochondrion: "GO:0005739",
    "rough-endoplasmic-reticulum": "GO:0005791",
    "golgi-apparatus": "GO:0005794",
    nucleus: "GO:0005634",
    "nuclear-envelope": "GO:0005635",
    "nuclear-pore-complex": "GO:0005643",
    nucleolus: "GO:0005730",
    chromatin: "GO:0000785",
    chromosome: "GO:0005694",
    // Bloco 06B: consultado pela API do OLS4 em 2026-12-08.
    nucleosome: "GO:0000786",
    // Bloco 07B.3: consultado no OLS4 em 2026-12-09.
    "musculoskeletal-system": "UBERON:0002204",
  };

  it("maps exactly the verified structures to their ontology terms", () => {
    const legacyTerms = mvpBiologicalNodes.filter(({ id }) => !ATLAS.includes(id) && !NEUROANATOMY.includes(id) && !internalIds.has(id))
      .flatMap(({ id, externalIds }) => (externalIds ?? []).map((term) => [id, term.id]));
    expect(Object.fromEntries(legacyTerms)).toEqual(VERIFIED_TERMS);
    expect(legacyTerms).toHaveLength(Object.keys(VERIFIED_TERMS).length);
    for (const { nodeId, fma } of atlasManifest.bones) {
      expect(graph.getNode(nodeId)?.externalIds?.map(({ id }) => id), nodeId).toContain(fma);
    }
    for (const { nodeId, fma } of muscleManifest.structures) {
      expect(graph.getNode(nodeId)?.externalIds?.map(({ id }) => id), nodeId).toEqual([fma]);
    }
    for (const { nodeId, fma } of neuralManifest.structures) {
      expect(graph.getNode(nodeId)?.externalIds?.map(({ id }) => id), nodeId).toEqual([fma]);
    }
    for (const { nodeId, uberon } of spinalTerms) {
      expect(graph.getNode(nodeId)?.externalIds?.map(({ id }) => id), nodeId).toEqual([uberon]);
    }
    expect(graph.getNode("peripheral-nervous-system")?.externalIds?.map(({ id }) => id)).toEqual(["UBERON:0000010"]);
    // Sem conceito do músculo inteiro no índice: sem identificador inventado.
    for (const [id] of atlasMuscleParents) expect(graph.getNode(id)?.externalIds, id).toBeUndefined();
  });

  it("records a traceable, dated source for every external identifier", () => {
    for (const node of mvpBiologicalNodes) {
      for (const identifier of node.externalIds ?? []) {
        expect(identifier.id.startsWith(`${identifier.scheme}:`), node.id).toBe(true);
        if (ATLAS.includes(node.id) || (NEUROANATOMY.includes(node.id) && identifier.scheme === "FMA")) {
          expect([
            "https://humanatlas.io/3d-reference-library",
            "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html",
          ]).toContain(identifier.source.url);
        } else if (node.id === "peripheral-nervous-system") {
          expect(identifier.source.url).toBe("https://amigo.geneontology.org/amigo/term/UBERON:0000010");
        } else if (node.id === HEAD_REGION) {
          expect(identifier.source.url).toBe("https://amigo.geneontology.org/amigo/term/UBERON:0000033");
        } else if (internalIds.has(node.id)) {
          expect(["https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html", ...Object.values(hraOrganSources).map(([, , doi]) => "https://doi.org/" + doi)])
            .toContain(identifier.source.url);
        } else if (spinalTerms.some(({ nodeId }) => nodeId === node.id)) {
          expect(identifier.source.doi).toBe("10.48539/HBM575.VDJW.494");
        } else {
          expect(identifier.source.url?.startsWith("https://www.ebi.ac.uk/ols4/"), node.id).toBe(true);
          expect(identifier.source.url, node.id).toContain(identifier.id.replace(":", "_"));
        }
        expect(isIsoCalendarDate(identifier.source.accessedOn ?? ""), node.id).toBe(true);
      }
    }
  });

  it("keeps the BiologicalNode id independent from the external identifier", () => {
    for (const node of mvpBiologicalNodes) {
      for (const identifier of node.externalIds ?? []) {
        expect(node.id).not.toBe(identifier.id);
      }
    }
  });
});

describe("scale", () => {
  it("states that DNA measures 2 nm in diameter", () => {
    expect(graph.getNode("dna")?.scale).toEqual({ dimension: "diameter", value: 2, unit: "nm" });
  });

  it("declares no universal dimension for the nucleus, the cell body or any organelle", () => {
    for (const id of ["neuronal-cell-body", "nucleus", ...SUBCELLULAR]) {
      expect(graph.getNode(id)?.scale, id).toBeUndefined();
    }
  });

  it("states the neuronal nuclear size only as a range qualified by context, with its source", () => {
    const content = graph.getNode("nucleus")?.educationalContent;
    const sized = content?.characteristics?.filter((text) => /µm/.test(text)) ?? [];
    expect(sized).toEqual([expect.stringMatching(/^Em neurônios, .*3 a 18 µm conforme o tamanho do neurônio\.$/)]);
    expect(content?.sources.map((s) => s.id)).toContain("uthealth-neuroscience-online-1-8");
  });
});

describe("subcellular organization (Block 05)", () => {
  const relation = (source: string, type: BiologicalRelationType, target: string) =>
    graph.getOutgoingRelations(source).some((r) => r.target === target && r.type === type);

  it("descends from the neuron to the nucleus through the cell body, keeping the direct containment", () => {
    expect(relation("neuron", "has_part", "neuronal-cell-body")).toBe(true);
    expect(relation("neuronal-cell-body", "contains", "nucleus")).toBe(true);
    // A navegação visual passa pelo corpo celular, mas o grafo não é uma árvore.
    expect(relation("neuron", "contains", "nucleus")).toBe(true);
  });

  it("places the organelles in the cell body and the mitochondria in the whole neuron", () => {
    for (const organelle of ["rough-endoplasmic-reticulum", "golgi-apparatus", "mitochondrion"]) {
      expect(relation("neuronal-cell-body", "contains", organelle), organelle).toBe(true);
    }
    expect(relation("neuron", "contains", "mitochondrion")).toBe(true);
    expect(relation("neuron", "has_part", "plasma-membrane")).toBe(true);
  });

  it("follows the Gene Ontology part_of structure inside the nucleus", () => {
    // GO: nuclear envelope part_of nucleus; nuclear pore part_of nuclear envelope;
    // nucleolus part_of nuclear lumen; chromatin part_of chromosome.
    expect(relation("nucleus", "has_part", "nuclear-envelope")).toBe(true);
    expect(relation("nuclear-envelope", "has_part", "nuclear-pore-complex")).toBe(true);
    expect(relation("nucleus", "has_part", "nucleolus")).toBe(true);
    expect(relation("nucleus", "contains", "chromatin")).toBe(true);
    expect(relation("chromosome", "composed_of", "chromatin")).toBe(true);
  });

  it("distinguishes chromatin, chromosome and DNA as separate nodes, keeping chromosome → DNA", () => {
    expect(graph.getNode("chromatin")?.type).toBe("cellular_structure");
    expect(graph.getNode("chromosome")?.type).toBe("chromosome");
    expect(graph.getNode("dna")?.type).toBe("dna");
    expect(relation("chromatin", "composed_of", "dna")).toBe(true);
    expect(relation("chromosome", "composed_of", "dna")).toBe(true);
    expect(relation("mitochondrion", "contains", "dna")).toBe(true);
  });

  it("connects the rough ER to the nuclear envelope and to the Golgi without containment", () => {
    expect(graph.getOutgoingRelations("rough-endoplasmic-reticulum")).toEqual([
      { source: "rough-endoplasmic-reticulum", target: "nuclear-envelope", type: "connected_to" },
      { source: "rough-endoplasmic-reticulum", target: "golgi-apparatus", type: "associated_with" },
    ]);
  });

  it("does not duplicate the generic endoplasmic reticulum, the cytoplasm or the nuclear membranes", () => {
    for (const absent of ["endoplasmic-reticulum", "cytoplasm", "nucleoplasm", "nuclear-inner-membrane", "nuclear-outer-membrane"]) {
      expect(ids, absent).not.toContain(absent);
    }
  });

  it("supports neuron-specific characteristics with a neuron-specific source", () => {
    for (const id of ["neuronal-cell-body", "rough-endoplasmic-reticulum", "mitochondrion", "nucleolus", "nucleus"]) {
      const content = graph.getNode(id)?.educationalContent;
      const neuronal = content?.characteristics?.filter((text) => /neurônio/.test(text)) ?? [];
      expect(neuronal.length, id).toBeGreaterThan(0);
      expect(content?.sources.map((s) => s.id), id).toContain("uthealth-neuroscience-online-1-8");
    }
  });

  it("describes Nissl substance as rough ER, absent from the axon hillock, without claiming a uniform appearance", () => {
    const soma = graph.getNode("neuronal-cell-body")?.educationalContent?.characteristics?.join(" ") ?? "";
    expect(soma).toMatch(/substância de Nissl/);
    expect(soma).toMatch(/varia entre tipos de neurônio/);
    expect(soma).toMatch(/cone de implantação é livre de ribossomos/);
  });
});

describe("scientific review", () => {
  it("gives every educational content a review status", () => {
    for (const node of mvpBiologicalNodes) {
      expect(node.educationalContent?.reviewStatus, node.id).toBeDefined();
    }
  });

  it("does not mark content as approved before specialist review", () => {
    for (const node of mvpBiologicalNodes) {
      expect(node.educationalContent?.reviewStatus, node.id).not.toBe("approved");
    }
  });
});

describe("provenance", () => {
  // Campos do nó que não são texto científico: identidade, classificação,
  // metadados e relações. Qualquer outro campo textual quebraria a regra de
  // que texto científico vive em EducationalContent, com fontes.
  const NON_SCIENTIFIC_TEXT_FIELDS = new Set([
    "id",
    "name",
    "scientificName",
    "domain",
    "type",
    "organizationLevel",
    "scale",
    "externalIds",
    "relations",
    "educationalContent",
  ]);

  it("declares no visual representation on any node", () => {
    for (const node of mvpBiologicalNodes) {
      expect("model" in node, node.id).toBe(false);
    }
  });

  it("keeps all scientific text inside referenced educational content", () => {
    for (const node of mvpBiologicalNodes) {
      const extraFields = Object.keys(node).filter((key) => !NON_SCIENTIFIC_TEXT_FIELDS.has(key));
      expect(extraFields, node.id).toEqual([]);
      expect(node.educationalContent?.sources.length ?? 0, node.id).toBeGreaterThan(0);
    }
  });

  it("records a valid ISO 8601 access date for every web reference", () => {
    const references = mvpBiologicalNodes.flatMap((n) => n.educationalContent?.sources ?? []);
    for (const reference of references.filter((r) => r.url)) {
      expect(isIsoCalendarDate(reference.accessedOn ?? ""), reference.id).toBe(true);
    }
  });
});

describe("chromatin and chromosome content (Block 06A)", () => {
  const chromatinContent = graph.getNode("chromatin")?.educationalContent;
  const chromosomeContent = graph.getNode("chromosome")?.educationalContent;

  it("describes interphase chromatin territories with a peer-reviewed source", () => {
    const text = chromatinContent?.characteristics?.join(" ") ?? "";
    expect(text).toMatch(/microscopia óptica sem marcação específica/);
    expect(text).toMatch(/regiões com diferentes graus de compactação/);
    expect(text).toMatch(/território cromossômico.*hibridização fluorescente in situ \(FISH\)/);
    expect(chromatinContent?.sources.map((s) => s.id)).toEqual(
      expect.arrayContaining(["cremer-2010-chromosome-territories", "openstax-biology-2e-10-2"]),
    );
    const cremer = chromatinContent?.sources.find((s) => s.id === "cremer-2010-chromosome-territories");
    expect(cremer?.doi).toBe("10.1101/cshperspect.a003889");
  });

  it("describes condensation, sister chromatids and the centromere, with the size only in context", () => {
    const text = chromosomeContent?.characteristics?.join(" ") ?? "";
    expect(text).toMatch(/prófase/);
    expect(text).toMatch(/cromátides-irmãs/);
    expect(text).toMatch(/centrômero, que aparece como uma constrição/);
    expect(text).toContain("A condensação durante a divisão celular facilita distinguir cromossomos individuais");
    expect(text).toContain("célula somática humana diploide típica tem 46 cromossomos");
    expect(text).toMatch(/Condensadas e unidas, as cromátides-irmãs têm diâmetro de cerca de 1 µm/);
    expect(graph.getNode("chromosome")?.scale).toBeUndefined();
    expect(chromosomeContent?.sources.map((s) => s.id)).toEqual(
      expect.arrayContaining(["openstax-biology-2e-10-1", "openstax-biology-2e-10-2"]),
    );
  });

  it("keeps chromatin, chromosome and DNA as distinct, non-linear relations", () => {
    expect(graph.getOutgoingRelations("chromosome").map((r) => [r.type, r.target])).toEqual([
      ["composed_of", "dna"],
      ["composed_of", "chromatin"],
    ]);
    // Desde o Bloco 06B a cromatina também é composta por nucleossomos.
    expect(graph.getOutgoingRelations("chromatin").map((r) => [r.type, r.target])).toEqual([
      ["composed_of", "dna"],
      ["composed_of", "nucleosome"],
    ]);
  });
});

describe("nucleosome and DNA structure (Block 06B)", () => {
  const nucleosome = graph.getNode("nucleosome");
  const textOf = (id: string) => graph.getNode(id)?.educationalContent?.characteristics?.join(" ") ?? "";
  const sourcesOf = (id: string) => graph.getNode(id)?.educationalContent?.sources.map((s) => s.id) ?? [];
  const CORE_HISTONES = ["histone-h2a", "histone-h2b", "histone-h3", "histone-h4"] as const;

  it("is a molecular complex of DNA and the four core histones, with the Gene Ontology term", () => {
    expect(nucleosome?.domain).toBe("molecular");
    expect(nucleosome?.type).toBe("molecular_complex");
    expect(nucleosome?.externalIds?.map((x) => x.id)).toEqual(["GO:0000786"]);
    expect(graph.getOutgoingRelations("nucleosome").map((r) => [r.type, r.target])).toEqual([
      ["composed_of", "dna"],
      ...CORE_HISTONES.map((id) => ["has_part", id]),
    ]);
  });

  it("represents the octamer through its four histones and has no linker histone H1 node", () => {
    for (const id of CORE_HISTONES) {
      const histone = graph.getNode(id);
      expect(histone?.type, id).toBe("protein");
      expect(histone?.name, id).toBe(`Histona ${id.slice("histone-".length).toUpperCase()}`);
      expect(histone?.educationalContent?.summary, id).toMatch(/duas moléculas de .* integram o octâmero/);
      expect(sourcesOf(id), id).toEqual(expect.arrayContaining(["luger-1997-nucleosome-core-particle", "pdb-6ke9"]));
      expect(graph.getOutgoingRelations(id), id).toEqual([]);
    }
    expect(ids.filter((id) => /octamer|h1$|linker/.test(id))).toEqual([]);
  });

  it("states the deposited entity sequence lengths of the 6KE9 histones, qualified by the structure", () => {
    const lengths = { "histone-h2a": 105, "histone-h2b": 95, "histone-h3": 96, "histone-h4": 87 } as const;
    for (const [id, residues] of Object.entries(lengths)) {
      expect(textOf(id), id).toContain(`No PDB 6KE9, a sequência depositada da histona humana`);
      // Bloco 10.1 (F01): a frase continua, avisando que a cauda não está na sequência depositada.
      expect(textOf(id), id).toContain(`tem ${residues} resíduos e não inclui a maior parte da cauda amino-terminal.`);
    }
  });

  it("distinguishes the core particle, the linker DNA and the chromatosome with H1, with their sources", () => {
    const text = textOf("nucleosome");
    expect(text).toMatch(/octâmero de histonas: duas moléculas de cada uma de quatro histonas, H2A, H2B, H3 e H4/);
    expect(text).toMatch(/partículas centrais típicas, 146 a 147 pares de bases/);
    expect(text).toMatch(/DNA de ligação/);
    expect(text).toMatch(/histona H1, chamada histona de ligação, não faz parte do octâmero.*cromatossomo/);
    expect(text).toMatch(/estudo de Simpson.*160 pares de bases/);
    expect(sourcesOf("nucleosome")).toEqual(
      expect.arrayContaining([
        "go-0000786",
        "openstax-biology-2e-14-2",
        "luger-1997-nucleosome-core-particle",
        "davey-2002-nucleosome-core-particle",
        "fyodorov-2018-linker-histones",
        "simpson-1978-chromatosome",
        "pdb-6ke9",
      ]),
    );
  });

  it("separates typical nucleosome diameter from the measured 6KE9 particle", () => {
    expect(nucleosome?.scale).toEqual({ dimension: "diameter", value: 11, unit: "nm" });
    expect(textOf("nucleosome")).toMatch(/estrutura cristalográfica 6KE9.*difração de raios X a 2,22 Å.*145 pares de bases.*histonas humanas recombinantes/);
  });

  it("describes the B-DNA double helix with context for its dimensions and handedness", () => {
    const text = textOf("dna");
    expect(text).toMatch(/Na conformação B, a dupla hélice tem cerca de 2 nm.*dextrógira/);
    expect(text).toMatch(/antiparalelas: a extremidade 3′ de uma fica voltada para a extremidade 5′ da outra/);
    expect(text).toMatch(/esqueleto, do lado de fora; as bases pareadas ficam empilhadas do lado de dentro/);
    expect(text).toMatch(/0,34 nm.*3,4 nm.*cerca de 10 pares de bases por volta/);
    expect(text).toMatch(/sulco maior e o sulco menor/);
    // A estrutura da cena é um caso particular, citado como tal.
    expect(text).toMatch(/estrutura cristalográfica 6KE9.*145 pares de bases.*23 repetições centrais de TTAGGG/);
    expect(sourcesOf("dna")).toEqual(
      expect.arrayContaining(["drew-1981-b-dna-dodecamer", "shui-1998-b-dna-dodecamer", "pdb-6ke9", "soman-2020-telomeric-nucleosome"]),
    );
  });

  it("makes the backbone and the bases structural parts of DNA, not independent molecules", () => {
    expect(graph.getOutgoingRelations("dna").map((r) => [r.type, r.target])).toEqual([
      ["has_part", "sugar-phosphate-backbone"],
      ["has_part", "nucleobase"],
    ]);
    for (const id of ["sugar-phosphate-backbone", "nucleobase"]) {
      expect(graph.getNode(id)?.type, id).toBe("molecular_structure");
      expect(sourcesOf(id), id).toContain("openstax-biology-2e-14-2");
    }
    expect(textOf("sugar-phosphate-backbone")).toMatch(/ligação fosfodiéster 5′–3′/);
    expect(textOf("sugar-phosphate-backbone")).toMatch(/extremidade 5′.*extremidade 3′/);
  });

  it("states complementary pairing held by hydrogen bonds, two for A–T and three for G–C", () => {
    const text = textOf("nucleobase");
    expect(text).toMatch(/adenina com timina e guanina com citosina, sempre uma purina com uma pirimidina/);
    expect(text).toMatch(/duas entre adenina e timina e três entre guanina e citosina/);
    expect(text).toMatch(/purinas, com dois anéis.*pirimidinas, menores, com um único anel/);
  });

  it("reaches DNA from chromatin, chromosome and nucleosome without forming a tree", () => {
    expect(graph.getIncomingRelations("dna").map((r) => r.source).sort()).toEqual(
      ["chromatin", "chromosome", "mitochondrion", "nucleosome"].sort(),
    );
    expect(graph.getIncomingRelations("nucleosome").map((r) => [r.source, r.type])).toEqual([["chromatin", "composed_of"]]);
  });

  it("cites the structure papers and the PDB entries with their DOIs", () => {
    const references = new Map(
      mvpBiologicalNodes.flatMap((node) => node.educationalContent?.sources ?? []).map((r) => [r.id, r]),
    );
    expect(references.get("luger-1997-nucleosome-core-particle")?.doi).toBe("10.1038/38444");
    expect(references.get("davey-2002-nucleosome-core-particle")?.doi).toBe("10.1016/S0022-2836(02)00386-8");
    expect(references.get("fyodorov-2018-linker-histones")?.doi).toBe("10.1038/nrm.2017.94");
    expect(references.get("simpson-1978-chromatosome")?.doi).toBe("10.1021/bi00618a030");
    expect(references.get("pdb-6ke9")?.doi).toBe("10.2210/pdb6ke9/pdb");
    expect(references.get("pdb-6ke9")?.url).toBe("https://www.rcsb.org/structure/6KE9");
    expect(references.get("drew-1981-b-dna-dodecamer")?.doi).toBe("10.1073/pnas.78.4.2179");
    expect(references.get("shui-1998-b-dna-dodecamer")?.doi).toBe("10.1021/bi973073c");
    expect(references.has("pdb-355d")).toBe(false);
    expect(references.get("soman-2020-telomeric-nucleosome")?.doi).toBe("10.1093/nar/gkaa289");
  });
});

describe("muscular coverage (Block 07B.2)", () => {
  const kinds = (kind: string) => muscleManifest.structures.filter((structure) => structure.kind === kind);

  it("counts muscles without counting heads, portions, sets or tendons as muscles", () => {
    expect(muscleManifest.structures).toHaveLength(398);
    expect(kinds("muscle")).toHaveLength(295);
    expect(atlasMuscleParents).toHaveLength(31);
    expect(kinds("head").length + kinds("zone").length + kinds("set").length + kinds("tendon").length).toBe(103);
  });

  it("makes every head and portion part of exactly one muscle", () => {
    for (const { nodeId } of [...kinds("head"), ...kinds("zone")]) {
      const owners = graph.getIncomingRelations(nodeId).filter(({ type }) => type === "has_part");
      expect(owners, nodeId).toHaveLength(1);
      expect(ids, nodeId).toContain(owners[0]!.source);
    }
  });

  it("reaches every muscular structure from the muscular system through declared has_part relations", () => {
    const reached = new Set<string>([MUSCULAR_SYSTEM_ID]);
    const queue = [MUSCULAR_SYSTEM_ID];
    for (let current = queue.shift(); current !== undefined; current = queue.shift()) {
      for (const { target, type } of graph.getOutgoingRelations(current)) {
        if (type === "has_part" && !reached.has(target)) {
          reached.add(target);
          queue.push(target);
        }
      }
    }
    expect(MUSCULAR.filter((id) => !reached.has(id))).toEqual([]);
  });

  it("relates the muscular system to the human body and to the skeletal system", () => {
    expect(graph.getOutgoingRelations("human").map(({ target }) => target)).toContain(MUSCULAR_SYSTEM_ID);
    expect(graph.getOutgoingRelations(MUSCULAR_SYSTEM_ID)).toContainEqual({ source: MUSCULAR_SYSTEM_ID, target: "skeletal-system", type: "associated_with" });
  });

  it("keeps the muscular content pending specialist review", () => {
    for (const id of MUSCULAR) expect(graph.getNode(id)?.educationalContent?.reviewStatus, id).toBe("pending_review");
  });
});

// Bloco 10.1: correções documentais da verificação de fontes
// (docs/evaluation/A-revisao-cientifica/VERIFICACAO-FONTES.md, F01, F03, F05, F10, F12).
describe("block 10.1 documentary corrections", () => {
  const text = (id: string) => {
    const content = graph.getNode(id)?.educationalContent;
    return [content?.summary, ...(content?.characteristics ?? [])].join(" ");
  };

  it("gives every node a distinct display name", () => {
    const seen = new Map<string, string>();
    for (const { id, name } of mvpBiologicalNodes) {
      expect(seen.get(name), `${id} repete o nome de ${seen.get(name)}`).toBeUndefined();
      seen.set(name, id);
    }
    expect(graph.getNode("left-trapezium")?.name).toBe("Osso trapézio esquerdo");
    expect(graph.getNode("left-trapezius")?.name).toBe("Músculo trapézio esquerdo");
  });

  it("names the superior mesenteric mesh after its FMA term, the trunk", () => {
    expect(graph.getNode("superior-mesenteric-artery")?.name).toBe("Tronco da artéria mesentérica superior");
  });

  it("does not set the brainstem apart from the brain", () => {
    expect(text("spinal-cord")).not.toMatch(/tronco encefálico a conecta ao encéfalo/);
    expect(text("spinal-cord")).toMatch(/continua com o tronco encefálico, a parte do encéfalo/);
  });

  it("keeps the generic neuron free of journey wording, with a source for the motoneuron example", () => {
    expect(text("neuron")).not.toMatch(/desta jornada/);
    expect(graph.getNode("neuron")?.educationalContent?.sources.length).toBeGreaterThanOrEqual(2);
  });

  it("warns that the 6KE9 histones lack most of their tails", () => {
    for (const id of ["histone-h2a", "histone-h2b", "histone-h3", "histone-h4"]) {
      expect(text(id), id).toMatch(/não inclui a maior parte da cauda amino-terminal/);
    }
  });
});
