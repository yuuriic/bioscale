import { useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import type { SceneObject } from "@/experience/scenes/scene-definition";
import { TRANSPARENT_LAYER_OPACITY } from "@/rendering/layers/layer-transparency";
import { ContactShadow } from "@/rendering/lighting/contact-shadow";
import {
  CLICK_TOLERANCE_PX,
  isOccludedOnRay,
  resolvePick,
} from "@/rendering/selection/resolve-pick";
import type { AssetSelection } from "@/rendering/selection/selection-highlight";
import { AssetBoundary } from "./asset-boundary";
import {
  createAssetInstance,
  disposeAssetInstance,
  setAssetHighlight,
  setAssetInteractive,
  setAssetTransparency,
} from "./asset-instance";
import type { AssetLoadEvent, AssetLoading } from "./asset-load-state";
import { AssetLoader, awaitDownload } from "./gltf-loading";

const NO_OBJECTS: readonly SceneObject[] = [];

export interface AssetModelProps {
  readonly descriptor: AssetDescriptor;
  /** Objetos do arquivo que a cena declara como BiologicalNodes selecionáveis. */
  readonly objects: readonly SceneObject[] | undefined;
  /** Transparência lógica da layer do asset; conteúdo base nunca é transparente. */
  readonly transparent: boolean;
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
 * - uma nova tentativa (`loading.attempt`) remonta o boundary;
 * - sair de cena durante o download o cancela, se nenhum outro asset montado
 *   esperar pelo mesmo arquivo.
 */
export function AssetModel({ descriptor, objects, transparent, loading, selection }: AssetModelProps) {
  return (
    <AssetBoundary key={loading.attempt} descriptor={descriptor} report={loading.report}>
      <Suspense fallback={<AssetPending descriptor={descriptor} report={loading.report} />}>
        <GlbModel
          source={descriptor.source}
          objects={objects ?? NO_OBJECTS}
          transparent={transparent}
          selection={selection}
          alternateHighlight={descriptor.alternateHighlight === true}
          contactShadows={descriptor.contactShadows}
          surfaceFinish={descriptor.surfaceFinish}
        />
      </Suspense>
    </AssetBoundary>
  );
}

/**
 * Remove o recurso do cache do loader, inclusive uma falha guardada, para que
 * a próxima montagem o carregue de novo.
 */
export function clearLoadedAsset(descriptor: AssetDescriptor): void {
  useLoader.clear(AssetLoader, descriptor.source);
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
  objects,
  transparent,
  selection: { nodeIds, onPick, profile: highlight },
  alternateHighlight,
  contactShadows,
  surfaceFinish,
}: {
  readonly source: string;
  readonly objects: readonly SceneObject[];
  readonly transparent: boolean;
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
  useLayoutEffect(() => {
    setAssetTransparency(instance, transparent);
    setAssetHighlight(instance, nodeIds);
    setAssetInteractive(instance, interactive);
    invalidate();
  }, [instance, transparent, nodeIds, interactive, invalidate]);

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
        <ContactShadow key={index} {...shadow} strength={transparent ? TRANSPARENT_LAYER_OPACITY : 1} />
      ))}
    </>
  );
}
