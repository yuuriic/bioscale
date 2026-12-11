import { internalBodyLayers } from "./internal-organs-scenes";
import { internalOrgansScenes } from "./internal-organs-scenes";
import { dbclsOrganAssets, hraOrganAssets, hraOrganSources } from "@/content/nodes/anatomy/internal-organs-data";
import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import {
  describeAnatomicalDestinations,
  describeCamera,
  describeCredits,
  describeDirectDestination,
  describeLayers,
  describeNavigation,
  describeRepresentation,
  describeScale,
  describeStructure,
} from "./exploration-view-model";

// Modelos da interface a partir da composição real da aplicação.
const { graph, scenes, assets, transitions } = createApplicationExperience();

describe("describeCamera", () => {
  const state = { nodeId: "human", canReturn: true, message: "Modelo enquadrado." };

  it("offers the views of the scene and the result of the last action in it", () => {
    const view = describeCamera(scenes.getScene("human"), state);
    expect(view).toMatchObject({ canReturn: true, message: "Modelo enquadrado." });
    expect(view?.views[2]).toEqual({ id: "left", label: "Lateral esquerda" });
    expect(view?.note).toMatch(/lado esquerdo dele fica à sua direita/);
    expect(describeCamera(scenes.getScene("dna"), state)).toMatchObject({ canReturn: false, message: undefined });
    expect(describeCamera(scenes.getScene("dna"), state)?.note).toMatch(/não tem frente nem lados anatômicos/);
    expect(describeCamera(undefined, state)).toBeUndefined();
  });

  it("leaves the result of framing a structure to the structure", () => {
    const { runtime } = createApplicationExperience();
    const structure = { nodeId: "spinal-cord", layers: runtime.layers.getState() };
    expect(describeCamera(scenes.getScene("human"), { ...state, structure })?.message).toBeUndefined();
  });
});

describe("framing the selected structure", () => {
  it("is offered only when the scene draws the structure in a layer that is showing", () => {
    const { runtime } = createApplicationExperience();
    const canFrame = (nodeId: string, selected = true) =>
      describeStructure(graph, scenes, nodeId, "human", selected, runtime.layers.getState())?.canFrame ?? false;
    expect(canFrame("spinal-cord")).toBe(true);
    expect(canFrame("spinal-cord", false)).toBe(false);
    expect(canFrame("trigeminal-nerve")).toBe(false);
    expect(canFrame("bony-pelvis")).toBe(false); // a camada começa oculta
    runtime.layers.setVisibility("skeletal-hra", true);
    expect(canFrame("bony-pelvis")).toBe(true);
    runtime.layers.setVisibility("central-nervous-system", false);
    expect(canFrame("spinal-cord")).toBe(false);
  });
});

describe("describeStructure", () => {
  it("describes the selected spinal cord with its declared relations and an available scene", () => {
    const view = describeStructure(graph, scenes, "spinal-cord", "human", true);
    expect(view).toMatchObject({
      nodeId: "spinal-cord",
      name: "Medula espinal",
      selected: true,
      level: "Órgão · Anatomia",
      exploration: "available",
      reviewStatus: "Fundamentado em fontes, aguardando revisão por especialista",
      scale: undefined,
    });
    expect(view?.relations).toEqual([
      { direction: "outgoing", phrase: "é composto(a) por", nodeId: "nervous-tissue", name: "Tecido nervoso" },
      { direction: "outgoing", phrase: "tem como parte", nodeId: "spinal-cord-cervical", name: "Região cervical da medula espinal" },
      { direction: "outgoing", phrase: "tem como parte", nodeId: "spinal-cord-thoracic", name: "Região torácica da medula espinal" },
      { direction: "outgoing", phrase: "tem como parte", nodeId: "spinal-cord-lumbar", name: "Região lombar da medula espinal" },
      { direction: "outgoing", phrase: "tem como parte", nodeId: "spinal-cord-sacral", name: "Região sacral da medula espinal" },
      { direction: "incoming", phrase: "tem como parte", nodeId: "central-nervous-system", name: "Sistema nervoso central" },
      { direction: "incoming", phrase: "conecta-se a", nodeId: "brainstem", name: "Tronco encefálico" },
    ]);
    expect(view?.sources.every((source) => source.url?.startsWith("https://"))).toBe(true);
  });

  it("offers no visual exploration for structures without a scene, but keeps their information", () => {
    // Núcleo (Bloco 05), cromatina e cromossomo (Bloco 06A), nucleossomo e DNA
    // (Bloco 06B) têm cena; as histonas e as partes do DNA não têm cena própria.
    for (const nodeId of ["nervous-system", "trigeminal-nerve", "histone-h3", "nucleobase"]) {
      const view = describeStructure(graph, scenes, nodeId, "human", true);
      expect(view?.exploration, nodeId).toBe("unavailable");
      expect(view?.summary, nodeId).toBeTruthy();
    }
  });

  it("tells apart structures drawn in the current scene without a scene of their own", () => {
    expect(describeStructure(graph, scenes, "dendrite", "neuron", true)?.exploration).toBe("represented");
    expect(describeStructure(graph, scenes, "golgi-apparatus", "neuronal-cell-body", true)?.exploration).toBe("represented");
    expect(describeStructure(graph, scenes, "golgi-apparatus", "nucleus", true)?.exploration).toBe("unavailable");
    expect(describeStructure(graph, scenes, "nucleus", "neuronal-cell-body", true)?.exploration).toBe("available");
    // Bloco 06B: histonas e partes do DNA são desenhadas nas cenas moleculares; o DNA também tem cena própria.
    expect(describeStructure(graph, scenes, "histone-h2b", "nucleosome", true)?.exploration).toBe("represented");
    expect(describeStructure(graph, scenes, "sugar-phosphate-backbone", "dna", true)?.exploration).toBe("represented");
    expect(describeStructure(graph, scenes, "dna", "nucleosome", true)?.exploration).toBe("available");
    expect(describeStructure(graph, scenes, "dna", "chromosome", true)?.exploration).toBe("available");
  });

  it("marks the structure of the current scene as current, not explorable again", () => {
    expect(describeStructure(graph, scenes, "human", "human", false)?.exploration).toBe("current");
    expect(describeStructure(graph, scenes, "spinal-cord", "spinal-cord", true)?.exploration).toBe("current");
  });

  it("returns nothing for an unknown node", () => {
    expect(describeStructure(graph, scenes, "missing", "human", true)).toBeUndefined();
  });
});

describe("describeRepresentation", () => {
  it("identifies the change from the experimental reconstruction to the intracellular schematic", () => {
    expect(describeRepresentation(scenes.getScene("neuron"))).toBe(
      "Reconstrução de dados experimentais, em escala real: motoneurônio de rato (Rattus norvegicus), medula espinal lombar; NeuroMorpho.Org NMO_32021.",
    );
    const soma = describeRepresentation(scenes.getScene("neuronal-cell-body"));
    expect(soma).toMatch(/^Representação esquemática do BioScale, fora de escala\. /);
    expect(soma).toContain("não é o interior do motoneurônio reconstruído (NMO_32021)");
    expect(soma).toContain("corte ilustrativo");
    const nucleus = describeRepresentation(scenes.getScene("nucleus"));
    expect(nucleus).toContain("Núcleo em intérfase");
    expect(nucleus).toContain("não há cromossomos individualizados");
    expect(nucleus).toContain("corte ilustrativo");
    const tissue = describeRepresentation(scenes.getScene("nervous-tissue"));
    expect(tissue).toMatch(/^Representação esquemática do BioScale, fora de escala\./);
    expect(tissue).toContain("sistema nervoso central");
    expect(tissue).toContain("reconstrução experimental da medula de um rato");
  });

  it("tells experimental molecular structures apart from schematics, saying what is measured and what is drawn (Block 06B)", () => {
    const nucleosome = describeRepresentation(scenes.getScene("nucleosome"));
    expect(nucleosome).toMatch(/^Estrutura molecular experimental, com as posições dos átomos em escala real: partícula central do nucleossomo, PDB 1KX5 \(difração de raios X, 1,9 Å\)/);
    expect(nucleosome).toContain("Tubos, bastões e placas são formas desenhadas a partir dessas posições.");
    expect(nucleosome).toContain("sem DNA de ligação nem histona H1; não foi extraída do esquema da cromatina");
    const dna = describeRepresentation(scenes.getScene("dna"));
    expect(dna).toContain("PDB 355D");
    expect(dna).toContain("não é o DNA do nucleossomo, e esta conformação não vale para todo DNA");
    expect(dna).toContain("As ligações de hidrogênio entre bases pareadas não são desenhadas");
    // A cor não é o único meio: as purinas têm dois anéis, as pirimidinas um.
    expect(dna).toMatch(/purinas \(adenina em vermelho, guanina em verde\) têm dois anéis, e as pirimidinas \(timina em amarelo, citosina em roxo\), um/);
    // A cromatina esquemática continua dizendo que não mostra nucleossomos nem DNA.
    expect(describeRepresentation(scenes.getScene("chromatin"))).toContain("Nucleossomos e DNA não são representados.");
  });
});

describe("describeDirectDestination", () => {
  it("follows the declared descending transitions, never the ascending ones", () => {
    expect(describeDirectDestination(graph, transitions, "human")).toEqual({ nodeId: "spinal-cord", name: "Medula espinal" });
    expect(describeDirectDestination(graph, transitions, "neuron")).toEqual({ nodeId: "neuronal-cell-body", name: "Corpo celular do neurônio" });
    expect(describeDirectDestination(graph, transitions, "neuronal-cell-body")).toEqual({ nodeId: "nucleus", name: "Núcleo" });
    expect(describeDirectDestination(graph, transitions, "nucleus")).toEqual({ nodeId: "chromatin", name: "Cromatina" });
    // Condensação não é aproximação: nenhuma descida declarada parte do cromossomo.
    expect(describeDirectDestination(graph, transitions, "chromosome")).toBeUndefined();
    // Bloco 06B: da cromatina ao nucleossomo; o fragmento de DNA não é uma aproximação do nucleossomo.
    expect(describeDirectDestination(graph, transitions, "chromatin")).toEqual({ nodeId: "nucleosome", name: "Nucleossomo" });
    expect(describeDirectDestination(graph, transitions, "nucleosome")).toBeUndefined();
    expect(describeDirectDestination(graph, transitions, "dna")).toBeUndefined();
  });

  it("never turns the change of anatomical model into a spatial approach", () => {
    // Corpo HRA e atlas BodyParts3D: indivíduos e referenciais diferentes, sem registro entre eles.
    expect(describeDirectDestination(graph, transitions, "skeletal-system")).toBeUndefined();
    expect(transitions.some(({ from, to }) => [from, to].includes("skeletal-system"))).toBe(false);
  });
});

describe("describeAnatomicalDestinations", () => {
  const ATLAS_SCENES = ["skeletal-system", "muscular-system", "musculoskeletal-system",
    "central-nervous-system", "brain", "peripheral-nervous-system", "head-neuroanatomy"];
  const globalDestination = { nodeId: "anatomy", label: "Ver o atlas integrado BodyParts3D (outra composição BodyParts3D)" };
  const headDestination = {
    nodeId: "head-neuroanatomy", label: "Ver a neuroanatomia da cabeça (outra composição BodyParts3D)",
  };
  const tissueDestination = {
    nodeId: "nervous-tissue", label: "Comparar com tecido nervoso (esquema do SNC, fora de escala)",
  };

  it("links the HRA body to anatomical atlas scenes and declares the reference", () => {
    expect(describeAnatomicalDestinations(graph, scenes, "human")?.filter(({nodeId}) => !internalOrgansScenes.some(scene => scene.nodeId === nodeId))).toEqual([
      { nodeId: "anatomy", label: "Explorar atlas integrado BodyParts3D (outro referencial)" },
      { nodeId: "skeletal-system", label: "Explorar atlas esquelético (outro modelo anatômico)" },
      { nodeId: "muscular-system", label: "Explorar atlas muscular (outro modelo anatômico)" },
      { nodeId: "musculoskeletal-system", label: "Explorar composição musculoesquelética (outro modelo anatômico)" },
      { nodeId: "central-nervous-system", label: "Ver o sistema nervoso central (mesmo referencial HRA)" },
      { nodeId: "peripheral-nervous-system", label: "Explorar sistema nervoso periférico (outro modelo anatômico)" },
      { nodeId: "head-neuroanatomy", label: "Explorar neuroanatomia da cabeça (outro modelo anatômico)" },
    ]);
  });

  it("links the two atlases as the same BodyParts3D model, through the declared association", () => {
    expect(describeAnatomicalDestinations(graph, scenes, "skeletal-system")).toEqual([
      { nodeId: "human", label: "Ir ao corpo humano (outro modelo anatômico)" },
      globalDestination,
      { nodeId: "muscular-system", label: "Ver o atlas muscular (mesmo modelo BodyParts3D)" },
      { nodeId: "musculoskeletal-system", label: "Ver a composição musculoesquelética (mesmo modelo BodyParts3D)" },
    ]);
    expect(describeAnatomicalDestinations(graph, scenes, "muscular-system")).toEqual([
      { nodeId: "human", label: "Ir ao corpo humano (outro modelo anatômico)" },
      globalDestination,
      { nodeId: "skeletal-system", label: "Ver o atlas esquelético (mesmo modelo BodyParts3D)" },
      { nodeId: "musculoskeletal-system", label: "Ver a composição musculoesquelética (mesmo modelo BodyParts3D)" },
    ]);
    expect(describeAnatomicalDestinations(graph, scenes, "musculoskeletal-system")).toEqual([
      { nodeId: "human", label: "Ir ao corpo humano (outro modelo anatômico)" },
      globalDestination,
      { nodeId: "skeletal-system", label: "Ver o atlas esquelético (mesmo modelo BodyParts3D)" },
      { nodeId: "muscular-system", label: "Ver o atlas muscular (mesmo modelo BodyParts3D)" },
      headDestination,
    ]);
  });

  it("never turns a change of anatomical model into a spatial approach", () => {
    expect(transitions.some(({ from, to }) => ATLAS_SCENES.includes(from) || ATLAS_SCENES.includes(to))).toBe(false);
  });

  it("connects the central and orbital contexts while declaring both references", () => {
    expect(describeAnatomicalDestinations(graph, scenes, "central-nervous-system")).toEqual([
      { nodeId: "human", label: "Ver o corpo humano (mesmo referencial HRA)" },
      { nodeId: "peripheral-nervous-system", label: "Explorar sistema nervoso periférico (outro modelo anatômico)" },
      { nodeId: "brain", label: "Explorar encéfalo (outro modelo anatômico)" },
      { nodeId: "spinal-cord", label: "Ver a medula espinal (mesmo referencial HRA)" },
    ]);
    expect(describeAnatomicalDestinations(graph, scenes, "brain")).toEqual([
      globalDestination,
      { nodeId: "central-nervous-system", label: "Explorar sistema nervoso central (outro modelo anatômico)" },
      headDestination,
      tissueDestination,
    ]);
    expect(describeAnatomicalDestinations(graph, scenes, "peripheral-nervous-system")).toEqual([
      { nodeId: "human", label: "Ir ao corpo humano (outro modelo anatômico)" },
      globalDestination,
      { nodeId: "central-nervous-system", label: "Explorar sistema nervoso central (outro modelo anatômico)" },
      headDestination,
      tissueDestination,
    ]);
  });

  it("labels a change of regional composition separately from a change of anatomical reference", () => {
    expect(describeAnatomicalDestinations(graph, scenes, "head-neuroanatomy")).toEqual([
      { nodeId: "human", label: "Ir ao corpo humano (outro modelo anatômico)" },
      globalDestination,
      { nodeId: "musculoskeletal-system", label: "Ver a composição musculoesquelética (outra composição BodyParts3D)" },
      { nodeId: "peripheral-nervous-system", label: "Ver o sistema nervoso periférico (outra composição BodyParts3D)" },
      { nodeId: "brain", label: "Ver o encéfalo (outra composição BodyParts3D)" },
    ]);
  });

  it("offers nothing in the other scenes", () => {
    for (const { nodeId } of scenes.scenes.filter(({ nodeId }) => nodeId !== "human" && nodeId !== "spinal-cord" && nodeId !== "anatomy" && !ATLAS_SCENES.includes(nodeId) && !internalOrgansScenes.some(scene => scene.nodeId === nodeId))) {
      expect(describeAnatomicalDestinations(graph, scenes, nodeId), nodeId).toEqual([]);
    }
  });
});

describe("describeScale", () => {
  it("formats values and ranges in Portuguese", () => {
    expect(describeScale({ dimension: "diameter", value: 2, unit: "nm" })).toBe("Diâmetro: 2 nm");
    expect(describeScale({ dimension: "length", min: 1.5, max: 3, unit: "cm" })).toBe("Comprimento: 1,5–3 cm");
  });
});

describe("describeNavigation", () => {
  it("lists the session path, marking the current position, and whether back is possible", () => {
    const { runtime } = createApplicationExperience();
    expect(describeNavigation(graph, runtime.navigation.getState())).toEqual({
      locationName: "Corpo humano",
      breadcrumbs: [{ index: 0, nodeId: "human", name: "Corpo humano", current: true }],
      canGoBack: false,
    });
    runtime.experience.enter("spinal-cord");
    expect(describeNavigation(graph, runtime.navigation.getState())).toEqual({
      locationName: "Medula espinal",
      breadcrumbs: [
        { index: 0, nodeId: "human", name: "Corpo humano", current: false },
        { index: 1, nodeId: "spinal-cord", name: "Medula espinal", current: true },
      ],
      canGoBack: true,
    });
  });
});

describe("describeLayers", () => {
  it("joins the layer state with the scene labels and capabilities", () => {
    const { runtime } = createApplicationExperience();
    runtime.layers.setTransparent("surface", true);
    runtime.layers.isolate("central-nervous-system");
    const { groups, ...view } = describeLayers(scenes.getScene("human"), runtime.layers.getState());
    expect(groups?.regions.flatMap(({layers}) => layers.map(({id}) => id)).sort()).toEqual(view.layers.map(({id}) => id).sort());
    expect(view).toEqual({
      layers: [
        { id: "surface", label: "Superfície", visible: true, transparent: true, isolated: false },
        {
          id: "central-nervous-system",
          label: "Sistema nervoso central (medula espinal)",
          visible: true,
          transparent: false,
          isolated: true,
        },
        { id: "skeletal-hra", label: "Pelve e joelhos HRA (amostra)", visible: false, transparent: false, isolated: false },
        { id: "intervertebral-disks-hra", label: "Discos intervertebrais HRA", visible: false, transparent: false, isolated: false },
        ...internalBodyLayers.map(({id, label}) => ({id, label, visible: false, transparent: false, isolated: false})),
      ],
      canIsolate: true,
      canMakeTransparent: true,
      isolatedLayerId: "central-nervous-system",
    });
  });

  it("offers no layer controls for a scene without layers or capabilities", () => {
    expect(describeLayers(scenes.getScene("spinal-cord"), { layers: [] })).toEqual({
      layers: [],
      canIsolate: false,
      canMakeTransparent: false,
      isolatedLayerId: undefined,
    });
  });
});

describe("describeCredits", () => {
  it("lists every asset of the catalog with its verified attribution", () => {
    const credits = describeCredits(assets);
    expect(credits.map((credit) => credit.title)).toEqual([
      "3D Reference Organ for Skin, Male v1.4",
      "3D Reference Organ for Spinal Cord, Male v1.1",
      "Tecido nervoso, esquema do BioScale: neurônios",
      "Tecido nervoso, esquema do BioScale: células da glia e mielina",
      "Tecido nervoso, esquema do BioScale: axônios",
      "Alvarez-Control-Cell-1 (NeuroMorpho.Org NMO_32021)",
      "Corpo celular neuronal, esquema do BioScale: membrana plasmática",
      "Corpo celular neuronal, esquema do BioScale: início dos dendritos e do axônio",
      "Corpo celular neuronal, esquema do BioScale: núcleo",
      "Corpo celular neuronal, esquema do BioScale: retículo endoplasmático rugoso",
      "Corpo celular neuronal, esquema do BioScale: complexo de Golgi",
      "Corpo celular neuronal, esquema do BioScale: mitocôndrias",
      "Núcleo em intérfase, esquema do BioScale: envelope nuclear e poros",
      "Núcleo em intérfase, esquema do BioScale: cromatina",
      "Núcleo em intérfase, esquema do BioScale: nucléolo",
      "Cromatina em intérfase, esquema do BioScale: territórios cromossômicos",
      "Cromossomo condensado, esquema do BioScale: cromátides-irmãs",
      "X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 A Resolution (PDB 1KX5, revisão 1.3): DNA",
      "X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 A Resolution (PDB 1KX5, revisão 1.3): histonas",
      "The B-DNA dodecamer at high resolution (PDB 355D, revisão 1.3): fita A",
      "The B-DNA dodecamer at high resolution (PDB 355D, revisão 1.3): fita B",
      "3D Reference Organ for Pelvis, Male v1.3",
      "3D Reference Organ for Knee, Male, Left v1.2",
      "3D Reference Organ for Knee, Male, Right v1.2",
      "3D reference organ for intervertebral discs, Male v1.0",
      "BodyParts3D 4.0 — Crânio",
      "BodyParts3D 4.0 — Coluna vertebral",
      "BodyParts3D 4.0 — Caixa torácica",
      "BodyParts3D 4.0 — Cintura escapular",
      "BodyParts3D 4.0 — Pelve óssea",
      "BodyParts3D 4.0 — Braços e antebraços",
      "BodyParts3D 4.0 — Mãos",
      "BodyParts3D 4.0 — Coxas e pernas",
      "BodyParts3D 4.0 — Pés",
      "BodyParts3D 4.0 — Músculos (Cabeça: olhos, língua, palato, faringe e laringe)",
      "BodyParts3D 4.0 — Músculos (Pescoço)",
      "BodyParts3D 4.0 — Músculos (Dorso: trapézio, romboides, levantador da escápula e serráteis posteriores)",
      "BodyParts3D 4.0 — Músculos (Dorso: esplênios, eretores da espinha e semiespinais)",
      "BodyParts3D 4.0 — Músculos (Dorso: pós-vertebrais profundos)",
      "BodyParts3D 4.0 — Músculos (Tórax e abdome)",
      "BodyParts3D 4.0 — Músculos (Parede torácica: intercostais e transverso do tórax)",
      "BodyParts3D 4.0 — Músculos (Ombro e braço)",
      "BodyParts3D 4.0 — Músculos (Antebraço: superficiais)",
      "BodyParts3D 4.0 — Músculos (Antebraço: profundos)",
      "BodyParts3D 4.0 — Músculos (Mão)",
      "BodyParts3D 4.0 — Músculos (Pelve e quadril)",
      "BodyParts3D 4.0 — Músculos (Coxa)",
      "BodyParts3D 4.0 — Músculos (Perna)",
      "BodyParts3D 4.0 — Músculos (Pé)",
      "Medula espinal HRA v1.1 — Região cervical",
      "Medula espinal HRA v1.1 — Região torácica",
      "Medula espinal HRA v1.1 — Região lombar",
      "Medula espinal HRA v1.1 — Região sacral",
      "BodyParts3D 4.0, neuroanatomia — Lobos do hemisfério esquerdo",
      "BodyParts3D 4.0, neuroanatomia — Lobos do hemisfério direito",
      "BodyParts3D 4.0, neuroanatomia — Cerebelo",
      "BodyParts3D 4.0, neuroanatomia — Tronco encefálico",
      "BodyParts3D 4.0, neuroanatomia — Estruturas internas",
      "BodyParts3D 4.0, neuroanatomia — Sistema ventricular",
      "BodyParts3D 4.0, neuroanatomia — Órbita esquerda",
      "BodyParts3D 4.0, neuroanatomia — Órbita direita",
      "BodyParts3D 4.0, neuroanatomia — Ramos ciliares curtos bilaterais",
      ...hraOrganAssets.map(([, label, sourceId]) => `${hraOrganSources[sourceId][0]} ${hraOrganSources[sourceId][1]} · ${label}`),
      ...dbclsOrganAssets.map(([, label]) => "BodyParts3D 4.0 · " + label),
    ]);
    const thirdParty = credits.filter((credit) => credit.origin === "third-party");
    expect(thirdParty.slice(0, 2).every((credit) => credit.creators === "Kristen Browne, Heidi Schlehlein")).toBe(true);
    // Modelos do HRA e reconstrução: CC BY 4.0; estruturas do arquivo PDB (Bloco 06B): CC0 1.0.
    expect(thirdParty.map((credit) => credit.license?.label)).toEqual([
      ...Array(3).fill("CC BY 4.0"), ...Array(4).fill("CC0 1.0"), ...Array(94).fill("CC BY 4.0"),
    ]);
    expect(credits.filter((credit) => credit.origin === "bioscale").every((credit) => credit.license === undefined)).toBe(true);
  });
});
