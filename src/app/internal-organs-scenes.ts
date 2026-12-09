
import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import type { CameraPreset, LayerGroup, SceneAsset, SceneDefinition, VisualLayer } from "@/experience/scenes/scene-definition";
import {
  dbclsOrganAssets, dbclsOrganStructures, hraOrganAssets, hraOrganSources, hraOrganStructures,
} from "@/content/nodes/anatomy/internal-organs-data";
import { dbclsNeuralStructures } from "@/content/nodes/anatomy/neuroanatomy-data";

const directory = "/assets/models/anatomy/internal-organs/";
const license = { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };
// Contexto encefálico da hipófise e da pineal: recorte BodyParts3D já publicado na cena do encéfalo.
const DEEP_BRAIN = { assetId: "bp3d-neuro-deep", region: "deep", label: "Estruturas internas do encéfalo" } as const;

export const internalOrgansAssets: readonly AssetDescriptor[] = [
  ...hraOrganAssets.map(([assetId, label, sourceId, repairedNormals]): AssetDescriptor => {
    const [title, version, doi, creators] = hraOrganSources[sourceId];
    return {
      assetId, source: `${directory}${assetId}.v1.glb`, format: "glb",
      credit: {
        origin: "third-party",
        title: `${title} ${version} · ${label}`,
        creators,
        publisher: "Human Reference Atlas (HuBMAP), 3D Reference Object Library",
        source: { label: "Objeto digital HRA", url: `https://doi.org/${doi}` },
        license,
        modifications: ["Recorte em camadas e materiais de cores ilustrativas. Posições e conectividade das malhas preservadas.",
          ...(repairedNormals ? ["Correção de normais ausentes ou fora da tolerância."] : [])],
        notices: ["Dados do Visible Human Project: Courtesy of the U.S. National Library of Medicine."],
      },
    };
  }),
  ...dbclsOrganAssets.map(([assetId, label, file]): AssetDescriptor => ({
    assetId, source: directory + file, format: "glb",
    credit: {
      origin: "third-party",
      title: "BodyParts3D 4.0 · " + label,
      creators: ["Database Center for Life Science"],
      publisher: "Database Center for Life Science (DBCLS)",
      source: { label: "Distribuição oficial BodyParts3D 4.0", url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" },
      license,
      modifications: ["Conversão OBJ → GLB, eixos e unidades convertidos, normais recalculadas e cores ilustrativas."],
      notices: ["BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International."],
    },
  })),
];

const layerLabels = new Map<string, string>([
  ...hraOrganAssets.map(([id, label]): [string, string] => [id, label]),
  ...dbclsOrganAssets.map(([id, label]): [string, string] => [id, label]),
  [DEEP_BRAIN.assetId, DEEP_BRAIN.label],
]);

function composition(id: string): SceneAsset {
  const objects = id === DEEP_BRAIN.assetId
    ? dbclsNeuralStructures.filter(([, , , region]) => region === DEEP_BRAIN.region).map(([nodeId, , name]) => ({ name, nodeId }))
    : [
      ...hraOrganStructures.filter(([, , assetId]) => assetId === id).map(([nodeId]) => ({ name: "bioscale_" + nodeId, nodeId })),
      ...dbclsOrganStructures.filter(([, , , assetId]) => assetId === id).map(([nodeId, , name]) => ({ name, nodeId })),
    ];
  if (objects.length === 0) throw new Error("Unknown internal anatomy layer: " + id);
  return { assetId: id, layerId: id, objects };
}

function layer(id: string, initiallyHidden: boolean): VisualLayer {
  const label = layerLabels.get(id);
  if (label === undefined) throw new Error("Unknown internal anatomy layer: " + id);
  return { id, label, initiallyHidden };
}

type Region = readonly [id: string, name: string, ids: readonly string[]];

function regions(groups: readonly Region[]): readonly LayerGroup[] {
  return groups.map(([id, label, layerIds]) => ({ id, label, kind: "region", layerIds }));
}

const male = "HRA, Visible Human Male. ";
const female = "HRA, Visible Human Female, indivíduo de referência distinto do corpo masculino. ";
const independent = "BodyParts3D 4.0, referência independente do HRA. ";
const colors = " As cores são ilustrativas";

function scene(
  nodeId: string, origin: string, camera: CameraPreset, groups: readonly Region[],
  optional: readonly string[] = [],
): SceneDefinition {
  const ids = groups.flatMap(([, , layers]) => layers);
  return {
    nodeId, camera,
    capabilities: ["rotate", "zoom", "select", "transparent", "isolate"],
    assets: ids.map(composition),
    layers: ids.map((id) => layer(id, optional.includes(id))),
    layerGroups: regions(groups),
    representation: { kind: "reference-model", sceneUnit: { value: 1, unit: "m" }, origin: origin + colors },
  };
}

export const internalOrgansScenes: readonly SceneDefinition[] = [
  scene("cardiovascular-system", male +
    "Coração em recorte, com limites macroscópicos das câmaras, septo, válvulas e músculos papilares. Grandes vasos estão em uma cena independente.",
  { position: [0.16, 0.526, 0.322], target: [0.019, 0.476, 0.037], fieldOfView: 44 }, [
    ["cardiac-chambers", "Câmaras e septo", ["hra-heart-chambers"]],
    ["cardiac-internal", "Estruturas internas", ["hra-heart-valves", "hra-heart-papillary"]],
  ], ["hra-heart-valves", "hra-heart-papillary"]),
  scene("great-vessels", independent +
    "Aorta, cavas e vasos pulmonares. Coronárias, vasos renais e ramos regionais podem ser revelados nas camadas. As malhas descrevem os segmentos disponíveis e não formam uma rede completa. O azul das veias e o vermelho das artérias são uma convenção e não indicam oxigenação.",
  { position: [0.205, 1.215, 0.82], target: [0.006, 1.140, 0.105], fieldOfView: 45 }, [
    ["great-arteries", "Artérias", ["bp3d-arteries", "bp3d-coronary-arteries", "bp3d-regional-arteries"]],
    ["great-veins", "Veias", ["bp3d-veins", "bp3d-pulmonary-veins", "bp3d-regional-veins"]],
    ["renal-vascular", "Vasos renais", ["bp3d-renal-vessels"]],
  ], ["bp3d-coronary-arteries", "bp3d-regional-arteries", "bp3d-regional-veins", "bp3d-renal-vessels"]),
  scene("respiratory-system", male +
    "Cinco lobos pulmonares, cartilagens da laringe, traqueia e brônquios principais e lobares. Os lobos são recortes macroscópicos.",
  { position: [0.12, 0.588, 0.585], target: [0.005, 0.540, 0.002], fieldOfView: 48 }, [
    ["lungs", "Pulmões e lobos", ["hra-lung-left", "hra-lung-right"]],
    ["airways", "Vias aéreas centrais", ["hra-larynx", "hra-trachea", "hra-main-bronchi", "hra-lobar-bronchi"]],
  ], ["hra-lobar-bronchi"]),
  scene("digestive-system", male +
    "Fígado, pâncreas e intestino delgado. O recorte deixa lacunas no trato, e o cólon masculino do HRA permanece fora. O trato do esôfago ao reto está em uma cena independente.",
  { position: [0.095, 0.340, 0.610], target: [-0.004, 0.277, 0.019], fieldOfView: 48 }, [
    ["hepatic", "Fígado", ["hra-liver-surface", "hra-liver-lobes"]],
    ["pancreatic", "Pâncreas", ["hra-pancreas"]],
    ["intestinal", "Intestino delgado", ["hra-small-intestine"]],
  ], ["hra-liver-lobes"]),
  scene("gastrointestinal-tract", independent +
    "Esôfago, estômago, intestinos e vias biliares. O ducto pancreático aparece sem o pâncreas. As malhas não formam um tubo contínuo, e a fonte não identifica cólon sigmoide, canal anal nem ducto colédoco.",
  { position: [0.23, 1.165, 1.035], target: [-0.002, 1.093, 0.105], fieldOfView: 45 }, [
    ["upper-digestive", "Esôfago e estômago", ["bp3d-upper-digestive"]],
    ["intestines", "Intestinos", ["bp3d-small-intestine", "bp3d-large-intestine"]],
    ["biliary", "Vias biliares e pancreáticas", ["bp3d-biliary"]],
  ]),
  scene("salivary-glands", male +
    "Os três pares de glândulas salivares maiores. Ductos salivares, boca e faringe não fazem parte do recorte.",
  { position: [0.130, 0.775, 0.335], target: [0, 0.728, 0.044], fieldOfView: 42 }, [
    ["salivary-pairs", "Glândulas salivares", ["hra-salivary-glands"]],
  ]),
  scene("urinary-system", male +
    "Rins, ureteres e bexiga. Papilas, pirâmides e volumes do sistema coletor podem ser revelados nas camadas. A uretra e os vasos renais estão em atlas independentes.",
  { position: [0.091, 0.237, 0.523], target: [0.006, 0.183, -0.007], fieldOfView: 47 }, [
    ["renal-left", "Rim e sistema coletor esquerdos", ["hra-kidney-left", "hra-kidney-inner-left", "hra-collecting-left"]],
    ["renal-right", "Rim e sistema coletor direitos", ["hra-kidney-right", "hra-kidney-inner-right", "hra-collecting-right"]],
    ["lower-urinary", "Ureteres e bexiga", ["hra-ureter-left", "hra-ureter-right", "hra-bladder", "hra-bladder-inner"]],
  ], ["hra-kidney-inner-left", "hra-kidney-inner-right", "hra-collecting-left", "hra-collecting-right", "hra-bladder-inner"]),
  scene("endocrine-system", male +
    "Pâncreas macroscópico. A função endócrina cabe às ilhotas, tratadas no conteúdo. Hipófise, pineal, suprarrenais, testículos e ovários podem ser consultados em outras referências.",
  { position: [0.067, 0.388, 0.251], target: [0.021, 0.340, 0.009], fieldOfView: 46 }, [
    ["pancreatic", "Pâncreas", ["hra-pancreas"]],
  ]),
  scene("adrenal-glands", independent +
    "As duas glândulas suprarrenais estão em sua posição relativa no atlas. O recorte mostra apenas as superfícies externas.",
  { position: [0.062, 1.120, 0.407], target: [0.006, 1.077, 0.083], fieldOfView: 45 }, [
    ["adrenal-pair", "Suprarrenais", ["bp3d-adrenal"]],
  ]),
  scene("cranial-endocrine-glands", independent +
    "Hipófise e glândula pineal em sua posição relativa no atlas. As estruturas internas do encéfalo podem ser reveladas como contexto. As malhas mostram apenas superfícies.",
  { position: [0.115, 1.575, 0.165], target: [0, 1.535, 0.085], fieldOfView: 42 }, [
    ["cranial-endocrine", "Glândulas", ["bp3d-cranial-endocrine"]],
    ["cranial-context", "Contexto encefálico", [DEEP_BRAIN.assetId]],
  ], [DEEP_BRAIN.assetId]),
  scene("lymphatic-system", male +
    "Órgãos linfoides disponíveis: baço, timo e tonsilas palatinas. A rede de vasos, ductos e linfonodos não está desenhada.",
  { position: [0.095, 0.577, 0.737], target: [0.046, 0.525, -0.011], fieldOfView: 49 }, [
    ["palatine-lymphoid", "Cabeça", ["hra-tonsil-left", "hra-tonsil-right"]],
    ["mediastinal-lymphoid", "Tórax", ["hra-thymus"]],
    ["abdominal-lymphoid", "Abdome", ["hra-spleen"]],
  ]),
  scene("male-reproductive-system", male +
    "Recorte pélvico da próstata, vesículas seminais e ducto ejaculatório. Os demais órgãos estão em uma cena independente.",
  { position: [0.040, 0.052, 0.145], target: [-0.001, 0.021, -0.017], fieldOfView: 45 }, [
    ["prostatic", "Próstata", ["hra-prostate"]],
    ["seminal", "Vias seminais", ["hra-seminal-tract"]],
  ]),
  scene("male-genital-organs", independent +
    "Testículos, epidídimos, ductos deferentes, glândulas acessórias, uretra e pênis. O escroto e as bulbouretrais não fazem parte do modelo.",
  { position: [0.245, 0.865, 0.500], target: [0.006, 0.772, 0.122], fieldOfView: 42 }, [
    ["gonadal", "Testículos e vias espermáticas", ["bp3d-testes", "bp3d-male-ducts"]],
    ["accessory", "Glândulas acessórias", ["bp3d-male-accessory"]],
    ["external", "Pênis", ["bp3d-penile"]],
  ]),
  femaleContext(scene("female-reproductive-system", female +
    "Recorte pélvico de útero, tubas e ovários. Paredes uterinas e óstios cervicais são opcionais.",
  { position: [0.054, 0.122, 0.282], target: [-0.014, 0.045, -0.055], fieldOfView: 43 }, [
    ["uterine", "Útero e colo", ["hra-uterus", "hra-uterus-inner"]],
    ["adnexa-left", "Ovário e tuba esquerdos", ["hra-ovary-left", "hra-uterine-tube-left"]],
    ["adnexa-right", "Ovário e tuba direitos", ["hra-ovary-right", "hra-uterine-tube-right"]],
  ], ["hra-uterus-inner"])),
];

function femaleContext(base: SceneDefinition): SceneDefinition {
  const ovaries = ["hra-ovary-left", "hra-ovary-right"];
  return {
    ...base,
    sharedSystemLayerIds: ovaries,
    layerGroups: [
      { id: "female-reproductive", label: "Reprodutor feminino", kind: "system", layerIds: base.layers.map(({ id }) => id) },
      { id: "female-endocrine", label: "Endócrino · ovários", kind: "system", layerIds: ovaries },
      ...(base.layerGroups ?? []),
    ],
  };
}

const bodySystems = [
  ["internal-heart", "Cardiovascular", ["hra-heart-chambers", "hra-heart-valves"]],
  ["internal-airways", "Respiratório", ["hra-lung-left", "hra-lung-right", "hra-larynx", "hra-trachea", "hra-main-bronchi"]],
  ["internal-digestion", "Digestório", ["hra-salivary-glands", "hra-liver-surface", "hra-pancreas", "hra-small-intestine"]],
  ["internal-endocrine", "Endócrino · pâncreas", ["hra-pancreas"]],
  ["internal-urinary", "Urinário", ["hra-kidney-left", "hra-kidney-right", "hra-ureter-left", "hra-ureter-right", "hra-bladder"]],
  ["internal-lymphatic", "Órgãos linfoides", ["hra-tonsil-left", "hra-tonsil-right", "hra-thymus", "hra-spleen"]],
  ["internal-reproductive", "Reprodutor masculino", ["hra-prostate", "hra-seminal-tract"]],
] as const satisfies readonly Region[];
const bodyRegions = [
  ["internal-head", "Cabeça e pescoço", ["hra-salivary-glands", "hra-tonsil-left", "hra-tonsil-right", "hra-larynx"]],
  ["internal-thorax", "Tórax", ["hra-heart-chambers", "hra-heart-valves", "hra-lung-left", "hra-lung-right", "hra-trachea", "hra-main-bronchi", "hra-thymus"]],
  ["internal-abdomen", "Abdome", ["hra-liver-surface", "hra-pancreas", "hra-small-intestine", "hra-kidney-left", "hra-kidney-right", "hra-spleen"]],
  ["internal-pelvis", "Vias urinárias e pelve", ["hra-ureter-left", "hra-ureter-right", "hra-bladder", "hra-prostate", "hra-seminal-tract"]],
] as const satisfies readonly Region[];
const internalBodyIds = [...new Set(bodySystems.flatMap(([, , ids]) => ids))];
export const internalBodyLayers = internalBodyIds.map((id) => layer(id, true));
export const internalBodyComposition = internalBodyIds.map(composition);
const bodyRegionalFocus: Readonly<Record<(typeof bodyRegions)[number][0], NonNullable<LayerGroup["focus"]>>> = {
  "internal-head": { position: [0.15, 0.82, 0.61], target: [0, 0.72, 0.045] },
  "internal-thorax": { position: [0.13, 0.59, 0.78], target: [0, 0.51, 0.01] },
  "internal-abdomen": { position: [0.13, 0.37, 0.80], target: [0, 0.28, 0.01] },
  "internal-pelvis": { position: [0.13, 0.22, 0.75], target: [0, 0.13, 0] },
};
export const internalBodyGroups: readonly LayerGroup[] = [
  ...bodySystems.map(([id, label, layerIds]): LayerGroup => ({ id, label, kind: "system", layerIds })),
  ...bodyRegions.map(([id, label, layerIds]): LayerGroup => ({ id, label, layerIds, kind: "region", focus: bodyRegionalFocus[id] })),
];
