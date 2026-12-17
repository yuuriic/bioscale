import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import type { GuidedExperience } from "@/experience/guided/guided-experience";
import type { LayerGroup, SceneAsset, SceneDefinition, VisualLayer } from "@/experience/scenes/scene-definition";
import type { SceneTransition } from "@/experience/transitions/scene-transition";
import type { LightingProfile } from "@/rendering/lighting/lighting-profile";
import { globalAnatomyScene } from "./global-anatomy-scene";

/**
 * Candidato de corpo, em avaliação: a pele, os ossos e os órgãos do
 * BodyParts3D 4.0, um indivíduo só e um referencial só, no lugar do corpo HRA
 * (docs/anatomy/BODY-CANDIDATES.md).
 *
 * Só existe com `NEXT_PUBLIC_BIOSCALE_BODY=bp3d` e com os modelos em
 * `candidates/`, que não são versionados: trocar a superfície humana do
 * produto depende da aprovação estética do proprietário. Sem a variável, cada
 * função daqui devolve o que recebeu.
 */
export const BODY_CANDIDATE: boolean = process.env.NEXT_PUBLIC_BIOSCALE_BODY === "bp3d";

const BODY = "human";
const SKIN = "surface";
const CORD = "spinal-cord";
const directory = "/assets/models/anatomy/candidates/";

type Organ = readonly [assetId: string, layerId: string, label: string, objects: readonly (readonly [name: string, nodeId: string])[]];

const ORGANS: readonly Organ[] = [
  ["bp3d-joints", "candidate-joints", "Discos, cartilagens costais, hioide e dentes", [["intervertebral-disks", "intervertebral-disks"]]],
  ["bp3d-heart", "candidate-heart", "Coração", [["heart", "heart"], ["heart-valves", "heart"]]],
  ["bp3d-airways", "candidate-airways", "Laringe, traqueia e árvore brônquica", [["trachea", "trachea"], ["larynx", "larynx"]]],
  ["bp3d-liver", "candidate-liver", "Fígado", [["liver", "liver"]]],
  ["bp3d-pancreas", "candidate-pancreas", "Pâncreas", [["pancreas", "pancreas"]]],
  ["bp3d-urinary", "candidate-urinary", "Rins, ureteres e bexiga",
    ["left-kidney", "right-kidney", "left-ureter", "right-ureter", "urinary-bladder"].map((id) => [id, id] as const)],
  ["bp3d-lymphoid", "candidate-lymphoid", "Baço e timo", [["spleen", "spleen"], ["thymus", "thymus"]]],
  ["bp3d-salivary", "candidate-salivary", "Glândulas submandibulares e sublinguais",
    ["left-submandibular-gland", "right-submandibular-gland", "left-sublingual-gland", "right-sublingual-gland"].map((id) => [id, id] as const)],
];

const descriptor = (assetId: string, title: string): AssetDescriptor => ({
  assetId,
  source: `${directory}${assetId}.meshopt.v1.glb`,
  format: "glb",
  credit: {
    origin: "third-party",
    title: `BodyParts3D 4.0 · ${title}`,
    creators: ["Kousaku Okubo", "Database Center for Life Science"],
    publisher: "Database Center for Life Science (DBCLS)",
    source: { label: "Distribuição oficial BodyParts3D 4.0", url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" },
    license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    modifications: ["Conversão OBJ → GLB, eixos e unidades convertidos, cores ilustrativas e sombreamento de oclusão calculado sobre a própria malha."],
    notices: ["BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International."],
  },
});

const CANDIDATE_ASSETS: readonly AssetDescriptor[] = [
  {
    ...descriptor("bp3d-skin", "Pele, cabelo e sobrancelhas"),
    surfaceFinish: { roughness: 0.62, shell: true, skin: true },
    contactShadows: [
      { center: [0, -0.079, 0.08], radii: [0.42, 0.28], opacity: 0.2 },
      { center: [-0.1, -0.079, 0.1], radii: [0.12, 0.2], opacity: 0.42 },
      { center: [0.1, -0.079, 0.1], radii: [0.12, 0.2], opacity: 0.42 },
    ],
  },
  descriptor("bp3d-eyes", "Olhos"),
  ...ORGANS.map(([assetId, , label]) => descriptor(assetId, label)),
];

function layers(): readonly VisualLayer[] {
  return [
    { id: SKIN, label: "Pele" },
    ...ORGANS.map(([, id, label]) => ({ id, label, enclosedBy: SKIN })),
    ...globalAnatomyScene.layers.map(({ id, label }) => ({ id, label, enclosedBy: SKIN })),
  ];
}

function groups(): readonly LayerGroup[] {
  const atlas = globalAnatomyScene.layerGroups ?? [];
  /** Um sistema do atlas integrado, com o que o candidato lhe acrescenta. */
  const system = (id: string, label: string, added: readonly string[] = [], atlasId = `global-${id}`): LayerGroup => ({
    id: `candidate-${id}`, label, kind: "system",
    layerIds: [...added, ...(atlas.find((group) => group.id === atlasId)?.layerIds ?? [])],
  });
  return [
    { id: "body-surface-system", label: "Tegumentar", kind: "system", layerIds: [SKIN] },
    system("skeletal", "Esquelético", ["candidate-joints"]),
    system("muscular", "Muscular"),
    system("cns", "Nervoso central"),
    system("pns", "Nervoso periférico"),
    system("cardiovascular", "Cardiovascular", ["candidate-heart"], "global-vascular"),
    system("respiratory", "Respiratório", ["candidate-airways"]),
    system("digestive", "Digestório", ["candidate-salivary", "candidate-liver", "candidate-pancreas"]),
    system("endocrine", "Endócrino", ["candidate-pancreas"]),
    system("urinary", "Urinário", ["candidate-urinary"]),
    system("lymphatic", "Linfático", ["candidate-lymphoid"]),
    system("reproductive", "Reprodutor masculino"),
    ...atlas.filter(({ kind }) => kind === "region").map(({ id, label, kind, layerIds, focus }): LayerGroup => ({ id, label, kind, layerIds, ...(focus === undefined ? {} : { focus }) })),
  ];
}

function body(current: SceneDefinition): SceneDefinition {
  const organs = ORGANS.map(([assetId, layerId, , objects]): SceneAsset => ({
    assetId, layerId, objects: objects.map(([name, nodeId]) => ({ name, nodeId })),
  }));
  return {
    ...current,
    assets: [
      { assetId: "bp3d-skin", layerId: SKIN },
      { assetId: "bp3d-eyes", layerId: SKIN },
      ...organs,
      ...globalAnatomyScene.assets,
    ],
    layers: layers(),
    layerGroups: groups(),
    // As veias pulmonares só entram no sistema cardiovascular; o resto do atlas é compartilhado como lá.
    sharedSystemLayerIds: ["bp3d-renal-vessels", "bp3d-male-ducts", "bp3d-testes", "candidate-pancreas"],
    camera: { position: [0, 0.787, 3.1], target: [0, 0.787, 0.1] },
    representation: {
      kind: "reference-model",
      sceneUnit: { value: 1, unit: "m" },
      origin: "candidato em avaliação: BodyParts3D 4.0 (DBCLS), um homem adulto, com pele, ossos e órgãos no mesmo referencial. Faltam, entre outros, pulmões, medula espinal e rede linfática. Cores ilustrativas",
    },
  };
}

export function withBodyCandidateScenes(scenes: readonly SceneDefinition[], enabled = BODY_CANDIDATE): readonly SceneDefinition[] {
  return enabled ? scenes.map((scene) => (scene.nodeId === BODY ? body(scene) : scene)) : scenes;
}

export function withBodyCandidateAssets(assets: readonly AssetDescriptor[], enabled = BODY_CANDIDATE): readonly AssetDescriptor[] {
  return enabled ? [...assets, ...CANDIDATE_ASSETS] : assets;
}

/** Sem medula neste corpo, não há de onde aproximar a câmera. */
export function withBodyCandidateTransitions(transitions: readonly SceneTransition[], enabled = BODY_CANDIDATE): readonly SceneTransition[] {
  return enabled ? transitions.filter(({ from }) => from !== BODY) : transitions;
}

/**
 * As etapas no corpo abrem com a pele. A ausência da medula é explícita na
 * própria etapa, e a cena seguinte avisa que vem de outro modelo.
 */
export function withBodyCandidateJourneys(journeys: readonly GuidedExperience[], enabled = BODY_CANDIDATE): readonly GuidedExperience[] {
  if (!enabled) return journeys;
  return journeys.map((journey) => ({
    ...journey,
    steps: journey.steps.map((step) => step.sceneNodeId === CORD ? {
        ...step,
        lead: `O corpo da etapa anterior não tem medula. Esta vem de outro modelo anatômico, o HRA. ${step.lead}`,
      } : step.sceneNodeId === BODY && step.subjectNodeId === CORD ? {
        id: step.id,
        title: "A medula neste corpo de referência",
        lead: "O candidato BodyParts3D não tem uma malha da medula espinal. Na próxima etapa, a medula abre em um modelo anatômico separado, do HRA.",
        sceneNodeId: BODY,
        layers: layers().filter(({ id }) => id !== SKIN).map(({ id }) => ({ layerId: id, visible: false })),
      } : step.sceneNodeId !== BODY ? step : {
        ...step,
        layers: layers().filter(({ id }) => id !== SKIN).map(({ id }) => ({ layerId: id, visible: false })),
      }),
  }));
}

/** Caixa da pele, nos eixos da vista inicial (scene-bounds.ts). */
export const CANDIDATE_BOUNDS = { min: [-0.3341, -0.0781, -0.0452], max: [0.3328, 1.6516, 0.2468] } as const;

/** Luz do candidato: menos preenchimento, um contraluz e reflexos de estúdio. Faz volume sem escurecer. */
export const CANDIDATE_LIGHTING: LightingProfile = {
  toneMapping: "neutral",
  fill: { sky: "#ffffff", ground: "#8a8a8a", intensity: 0.12 },
  lights: [
    { direction: [-0.8, 0.95, 0.75], intensity: 2.0, space: "camera" },
    { direction: [0.5, -0.1, 1], intensity: 0.35, space: "camera" },
    { direction: [0.75, 0.5, -0.8], intensity: 0.9, space: "camera" },
  ],
  environment: 0.35,
};
