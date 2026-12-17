import type { AssetReference } from "@/types/asset-reference";

/**
 * Formatos de recurso que um loader futuro sabe interpretar. Começa apenas
 * com GLB, o formato preferencial dos modelos (ARCHITECTURE.md §20).
 */
export const ASSET_FORMATS = ["glb"] as const;

export type AssetFormat = (typeof ASSET_FORMATS)[number];

/** Link verificável: DOI ou URL de uma fonte ou licença. */
export interface CreditLink {
  readonly label: string;
  readonly url: string;
}

/**
 * Atribuição exigida pela licença do recurso, com dados verificados na fonte
 * (docs/ASSETS.md). É metadado de licenciamento, não conteúdo científico, e
 * não depende dos metadados internos do arquivo.
 */
/**
 * Origem do recurso: `third-party` (publicado por terceiros, com licença
 * verificada) ou `bioscale` (gerado pelo próprio BioScale; a licença das
 * obras do projeto ainda não foi definida pelo proprietário).
 */
export const ASSET_ORIGINS = ["third-party", "bioscale"] as const;
export type AssetOrigin = (typeof ASSET_ORIGINS)[number];

export interface AssetCredit {
  readonly origin: AssetOrigin;
  /** Título do recurso na fonte, com a versão. */
  readonly title: string;
  readonly creators: readonly string[];
  /** Projeto ou organização que publica o recurso. */
  readonly publisher: string;
  readonly source: CreditLink;
  /** Obrigatória para recursos de terceiros. */
  readonly license?: CreditLink;
  /** Modificações feitas pelo BioScale; vazio quando o arquivo é o original. */
  readonly modifications: readonly string[];
  /** Créditos adicionais exigidos pela fonte ou por terceiros. */
  readonly notices: readonly string[];
}

/**
 * Mancha de sombra sob um modelo que fica de pé, nas unidades do próprio
 * arquivo. É apresentação: não descreve a estrutura nem um chão da cena.
 */
export interface ContactShadow {
  /** Centro da mancha, no plano em que o modelo se apoia. */
  readonly center: readonly [x: number, y: number, z: number];
  /** Semieixos da elipse, em x e em z. */
  readonly radii: readonly [x: number, z: number];
  /** Opacidade no centro, de 0 a 1. */
  readonly opacity: number;
}

/**
 * Descrição estática de um recurso visual: sua identidade lógica, onde está,
 * como interpretá-lo e a quem creditá-lo. Não é o recurso carregado nem
 * contém detalhes de Three.js/R3F. O `assetId` é uma identidade visual
 * lógica, independente de BiologicalNode, de layers e do nome do arquivo.
 */
/** Parâmetros de apresentação para materiais dielétricos do recurso. */
export interface AssetSurfaceFinish {
  readonly roughness: number;
  /** Variações declaradas pelo nome do material de origem, não pelo nome anatômico do objeto. */
  readonly byMaterial?: Readonly<Record<string, number>>;
  /** Envolve o resto do modelo: translúcido, deixa ver o que está dentro e mantém o contorno. */
  readonly shell?: true;
  /** Pele vista de perto: espalha a luz e tem relevo miúdo. */
  readonly skin?: true;
}

export interface AssetDescriptor extends AssetReference {
  /** Localização do recurso, como a aplicação o servirá. */
  readonly source: string;
  readonly format: AssetFormat;
  readonly credit: AssetCredit;
  /** Sombra de contato; as manchas se somam. */
  readonly contactShadows?: readonly ContactShadow[];
  readonly surfaceFinish?: AssetSurfaceFinish;
  /** As cores do recurso se confundem com a do destaque da seleção: usar a alternativa. */
  readonly alternateHighlight?: true;
  /**
   * Prévia simplificada, mostrada só enquanto `source` carrega e trocada por
   * ele assim que chega. Nunca substitui um `source` que falhou.
   */
  readonly preview?: string;
}

export type AssetCatalogIssue =
  | { readonly code: "duplicate_asset_id"; readonly assetId: string }
  | { readonly code: "unknown_asset_format"; readonly assetId: string; readonly format: string }
  | { readonly code: "invalid_credit"; readonly assetId: string; readonly field: string }
  | { readonly code: "invalid_surface_finish"; readonly assetId: string };

export class AssetCatalogValidationError extends Error {
  readonly issues: readonly AssetCatalogIssue[];

  constructor(issues: readonly AssetCatalogIssue[]) {
    super(`Asset catalog is invalid: ${issues.length} issue(s) found.`);
    this.name = "AssetCatalogValidationError";
    this.issues = issues;
  }
}

/**
 * Catálogo somente leitura de recursos visuais (ARCHITECTURE.md §21):
 * `assetId → AssetDescriptor`. Não carrega, não guarda recursos em memória e
 * não é estado de runtime; carregar é responsabilidade do rendering.
 */
export interface AssetCatalog {
  readonly assets: readonly AssetDescriptor[];
  getAsset(assetId: string): AssetDescriptor | undefined;
}

const KNOWN_FORMATS: ReadonlySet<string> = new Set(ASSET_FORMATS);

/**
 * Compõe o catálogo a partir de descrições explícitas. As descrições são
 * copiadas e congeladas: mudanças posteriores nos objetos do chamador não
 * alcançam o catálogo. IDs repetidos, formatos desconhecidos ou créditos
 * incompletos lançam `AssetCatalogValidationError`.
 */
export function createAssetCatalog(input: readonly AssetDescriptor[]): AssetCatalog {
  const assets = Object.freeze(
    input.map(({ assetId, source, format, credit, contactShadows, surfaceFinish, alternateHighlight, preview }) =>
      Object.freeze({
        assetId,
        source,
        format,
        credit: freezeCredit(credit),
        ...(contactShadows === undefined ? {} : { contactShadows: Object.freeze(contactShadows.map(freezeContactShadow)) }),
        ...(surfaceFinish === undefined ? {} : { surfaceFinish: Object.freeze({
          roughness: surfaceFinish.roughness,
          ...(surfaceFinish.byMaterial === undefined ? {} : { byMaterial: Object.freeze({ ...surfaceFinish.byMaterial }) }),
          ...(surfaceFinish.shell === true ? { shell: true } : {}),
          ...(surfaceFinish.skin === true ? { skin: true } : {}),
        }) }),
        ...(alternateHighlight === true ? { alternateHighlight } : {}),
        ...(preview === undefined ? {} : { preview }),
      }),
    ),
  );

  const issues: AssetCatalogIssue[] = [];
  const seen = new Set<string>();
  const reported = new Set<string>();
  for (const { assetId, format, credit, surfaceFinish } of assets) {
    if (seen.has(assetId) && !reported.has(assetId)) {
      issues.push({ code: "duplicate_asset_id", assetId });
      reported.add(assetId);
    }
    seen.add(assetId);
    if (!KNOWN_FORMATS.has(format)) {
      issues.push({ code: "unknown_asset_format", assetId, format });
    }
    for (const field of creditIssues(credit)) {
      issues.push({ code: "invalid_credit", assetId, field });
    }
    if (surfaceFinish !== undefined && [surfaceFinish.roughness, ...Object.values(surfaceFinish.byMaterial ?? {})]
      .some((value) => !Number.isFinite(value) || value < 0 || value > 1)) {
      issues.push({ code: "invalid_surface_finish", assetId });
    }
  }
  if (issues.length > 0) {
    throw new AssetCatalogValidationError(issues);
  }

  const assetsById = new Map(assets.map((asset) => [asset.assetId, asset]));

  return Object.freeze({
    assets,
    getAsset: (assetId: string) => assetsById.get(assetId),
  });
}

const isBlank = (value: string) => value.trim() === "";

/** Campos do crédito ausentes ou sem link https verificável. */
function creditIssues(credit: AssetCredit): string[] {
  const issues: string[] = [];
  if (isBlank(credit.title)) issues.push("title");
  if (credit.creators.length === 0 || credit.creators.some(isBlank)) issues.push("creators");
  if (isBlank(credit.publisher)) issues.push("publisher");
  if (!(ASSET_ORIGINS as readonly string[]).includes(credit.origin)) issues.push("origin");
  const invalidLink = (link: CreditLink) => isBlank(link.label) || !link.url.startsWith("https://");
  if (invalidLink(credit.source)) issues.push("source");
  if (credit.license === undefined ? credit.origin !== "bioscale" : invalidLink(credit.license)) {
    issues.push("license");
  }
  if (credit.modifications.some(isBlank)) issues.push("modifications");
  if (credit.notices.some(isBlank)) issues.push("notices");
  return issues;
}

function freezeContactShadow({ center, radii, opacity }: ContactShadow): ContactShadow {
  return Object.freeze({
    center: Object.freeze([center[0], center[1], center[2]] as const),
    radii: Object.freeze([radii[0], radii[1]] as const),
    opacity,
  });
}

function freezeCredit(credit: AssetCredit): AssetCredit {
  return Object.freeze({
    origin: credit.origin,
    title: credit.title,
    creators: Object.freeze([...credit.creators]),
    publisher: credit.publisher,
    source: Object.freeze({ label: credit.source.label, url: credit.source.url }),
    ...(credit.license === undefined
      ? {}
      : { license: Object.freeze({ label: credit.license.label, url: credit.license.url }) }),
    modifications: Object.freeze([...credit.modifications]),
    notices: Object.freeze([...credit.notices]),
  });
}
