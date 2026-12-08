import type { AssetReference } from "@/types/asset-reference";

/**
 * Formatos de recurso que um loader futuro sabe interpretar. Começa apenas
 * com GLB, o formato preferencial dos modelos (ARCHITECTURE.md §20).
 */
export const ASSET_FORMATS = ["glb"] as const;

export type AssetFormat = (typeof ASSET_FORMATS)[number];

/**
 * Descrição estática de um recurso visual: sua identidade lógica, onde está
 * e como interpretá-lo. Não é o recurso carregado nem contém detalhes de
 * Three.js/R3F. O `assetId` é uma identidade visual lógica, independente de
 * BiologicalNode, de layers e do nome do arquivo.
 */
export interface AssetDescriptor extends AssetReference {
  /** Localização do recurso, como a aplicação o servirá. */
  readonly source: string;
  readonly format: AssetFormat;
}

export type AssetCatalogIssue =
  | { readonly code: "duplicate_asset_id"; readonly assetId: string }
  | { readonly code: "unknown_asset_format"; readonly assetId: string; readonly format: string };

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
 * alcançam o catálogo. IDs repetidos ou formatos desconhecidos lançam
 * `AssetCatalogValidationError`.
 */
export function createAssetCatalog(input: readonly AssetDescriptor[]): AssetCatalog {
  const assets = Object.freeze(
    input.map(({ assetId, source, format }) => Object.freeze({ assetId, source, format })),
  );

  const issues: AssetCatalogIssue[] = [];
  const seen = new Set<string>();
  const reported = new Set<string>();
  for (const { assetId, format } of assets) {
    if (seen.has(assetId) && !reported.has(assetId)) {
      issues.push({ code: "duplicate_asset_id", assetId });
      reported.add(assetId);
    }
    seen.add(assetId);
    if (!KNOWN_FORMATS.has(format)) {
      issues.push({ code: "unknown_asset_format", assetId, format });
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
