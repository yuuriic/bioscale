import { useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import type { SceneObject } from "@/experience/scenes/scene-definition";
import { ContactShadow } from "@/rendering/lighting/contact-shadow";
import {
  CLICK_TOLERANCE_PX,
  isOccludedOnRay,
  resolvePick,
} from "@/rendering/selection/resolve-pick";
import type { AssetSelection } from "@/rendering/selection/selection-highlight";
import { AssetBoundary, PreviewBoundary } from "./asset-boundary";
import {
  createAssetInstance,
  disposeAssetInstance,
  setAssetHighlight,
  setAssetInteractive,
  setAssetOpacity,
} from "./asset-instance";
import type { AssetLoadEvent, AssetLoading } from "./asset-load-state";
import { AssetLoader, awaitDownload, deferBehindPreview } from "./gltf-loading";
import { retainPreviewGeometry } from "./preview-geometry";

const NO_OBJECTS: readonly SceneObject[] = [];

export interface AssetModelProps {
  readonly descriptor: AssetDescriptor;
  /** Objetos do arquivo que a cena declara como BiologicalNodes selecionáveis. */
  readonly objects: readonly SceneObject[] | undefined;
  /** Opacidade da layer do asset, de 0 a 1; conteúdo base é sempre opaco. */
  readonly opacity: number;
  readonly loading: AssetLoading;
  readonly selection: AssetSelection;
}

/**
 * Representação carregada de um AssetDescriptor (ARCHITECTURE.md §21). O único
 * formato é GLB, carregado pelo GLTFLoader do Three.js; o cache é o do
 * `useLoader` do R3F, por URL, e guarda também as falhas. A transformação
 * nativa do arquivo é preservada.
 *
 * Ciclo de vida:
 * - enquanto carrega, nada é desenhado e o carregamento é informado ao Canvas;
 * - uma falha (rede, recurso inexistente, GLB inválido, objeto declarado
 *   ausente) é contida pelo `AssetBoundary`: só este asset deixa de ser
 *   desenhado;
 * - uma nova tentativa remonta o boundary só do asset que falhou;
 * - sair de cena durante o download o cancela, se nenhum outro asset montado
 *   esperar pelo mesmo arquivo.
 */
export function AssetModel({ descriptor, objects, opacity, loading, selection }: AssetModelProps) {
  const model = (source: string, preview = false) => (
    <GlbModel
      source={source}
      preview={preview}
      objects={objects ?? NO_OBJECTS}
      opacity={opacity}
      selection={selection}
      alternateHighlight={descriptor.alternateHighlight === true}
      contactShadows={descriptor.contactShadows}
      surfaceFinish={descriptor.surfaceFinish}
    />
  );
  if (descriptor.preview !== undefined) {
    deferBehindPreview(descriptor.source);
  }
  const pending = <AssetPending descriptor={descriptor} report={loading.report} />;
  // Com prévia: ela aparece enquanto o arquivo completo chega; se ela mesma
  // ainda carrega ou falhou, nada é desenhado. O carregamento segue informado
  // até o arquivo completo chegar, e uma falha dele remove também a prévia.
  const fallback =
    descriptor.preview === undefined ? (
      pending
    ) : (
      <>
        {pending}
        <PreviewBoundary>
          <Suspense fallback={null}>
            {model(descriptor.preview, true)}
            <PreviewMounted assetId={descriptor.assetId} report={loading.report} />
          </Suspense>
        </PreviewBoundary>
      </>
    );
  return (
    <AssetBoundary key={loading.attempts.get(descriptor.assetId) ?? 0} descriptor={descriptor} report={loading.report}>
      <Suspense fallback={fallback}>{model(descriptor.source)}</Suspense>
    </AssetBoundary>
  );
}

/**
 * Remove o recurso do cache do loader, inclusive uma falha guardada, para que
 * a próxima montagem o carregue de novo. A prévia, se houver, também.
 */
export function clearLoadedAsset(descriptor: AssetDescriptor): void {
  useLoader.clear(AssetLoader, descriptor.source);
  if (descriptor.preview !== undefined) {
    useLoader.clear(AssetLoader, descriptor.preview);
  }
}

function PreviewMounted({ assetId, report }: Pick<AssetDescriptor, "assetId"> & Pick<AssetLoading, "report">) {
  useLayoutEffect(() => {
    report({ type: "previews", assetId, active: true });
    return () => report({ type: "previews", assetId, active: false });
  }, [assetId, report]);
  return null;
}

/**
 * Fallback do Suspense: não desenha nada, informa o carregamento em curso e,
 * se sair de cena antes do fim, desiste do download.
 */
function AssetPending({
  descriptor,
  report,
}: {
  readonly descriptor: AssetDescriptor;
  readonly report: (event: AssetLoadEvent) => void;
}) {
  const { assetId } = descriptor;
  useEffect(() => {
    report({ type: "loading", assetId, active: true });
    return () => report({ type: "loading", assetId, active: false });
  }, [assetId, report]);
  useEffect(() => awaitDownload(descriptor.source, () => clearLoadedAsset(descriptor)), [descriptor]);
  useEffect(() => {
    const { preview } = descriptor;
    return preview === undefined ? undefined : awaitDownload(preview, () => useLoader.clear(AssetLoader, preview));
  }, [descriptor]);
  return null;
}

/**
 * Monta uma instância própria do GLB carregado (asset-instance.ts): o
 * resultado em cache nunca é alterado, e os materiais clonados desta
 * montagem são descartados quando ela sai de cena. Transparência e destaque
 * são aplicados por efeito de layout, que também pede um novo frame (o Canvas
 * renderiza sob demanda).
 *
 * Só montagens com objetos declarados e seleção habilitada participam dos
 * eventos de clique; as demais servem de oclusores no picking.
 */
function GlbModel({
  source,
  preview,
  objects,
  opacity,
  selection: { nodeIds, onPick, profile: highlight },
  alternateHighlight,
  contactShadows,
  surfaceFinish,
}: {
  readonly source: string;
  readonly preview: boolean;
  readonly objects: readonly SceneObject[];
  readonly opacity: number;
  readonly selection: AssetSelection;
  readonly alternateHighlight: boolean;
  readonly contactShadows: AssetDescriptor["contactShadows"];
  readonly surfaceFinish: AssetDescriptor["surfaceFinish"];
}) {
  const gltf = useLoader(AssetLoader, source);
  const invalidate = useThree((state) => state.invalidate);
  const scene = useThree((state) => state.scene);
  const profile = alternateHighlight ? (highlight.alternate ?? highlight) : highlight;
  const instance = useMemo(() => createAssetInstance(gltf.scene, objects, surfaceFinish, profile), [gltf, objects, surfaceFinish, profile]);
  const interactive = objects.length > 0 && onPick !== undefined;

  useEffect(() => () => disposeAssetInstance(instance), [instance]);
  useLayoutEffect(() => preview ? retainPreviewGeometry(gltf.scene) : undefined, [preview, gltf]);
  useLayoutEffect(() => {
    setAssetOpacity(instance, opacity);
    invalidate();
  }, [instance, opacity, invalidate]);
  useLayoutEffect(() => {
    setAssetHighlight(instance, nodeIds);
    invalidate();
  }, [instance, nodeIds, invalidate]);
  useLayoutEffect(() => {
    setAssetInteractive(instance, interactive);
  }, [instance, interactive]);

  const handleClick =
    interactive && onPick !== undefined
      ? (event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          if (event.delta > CLICK_TOLERANCE_PX) {
            return; // arraste da câmera, não clique
          }
          onPick(resolvePick(event.intersections, (distance) => isOccludedOnRay(event.ray, scene, distance)));
        }
      : undefined;

  return (
    <>
      <primitive object={instance.root} onClick={handleClick} />
      {contactShadows?.map((shadow, index) => (
        <ContactShadow key={index} {...shadow} strength={opacity} />
      ))}
    </>
  );
}
