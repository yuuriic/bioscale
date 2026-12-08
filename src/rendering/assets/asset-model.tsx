import { useLoader } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { AssetDescriptor } from "@/assets/registry/asset-catalog";
import { AssetBoundary } from "./asset-boundary";
import { createAssetInstance, disposeAssetInstance, setAssetTransparency } from "./asset-instance";
import type { AssetLoadEvent, AssetLoading } from "./asset-load-state";

export interface AssetModelProps {
  readonly descriptor: AssetDescriptor;
  /** Transparência lógica da layer do asset; conteúdo base nunca é transparente. */
  readonly transparent: boolean;
  readonly loading: AssetLoading;
}

/**
 * Representação carregada de um AssetDescriptor (ARCHITECTURE.md §21). O único
 * formato é GLB, carregado pelo GLTFLoader do Three.js; o cache é o do
 * `useLoader` do R3F, por URL, e guarda também as falhas. A transformação
 * nativa do arquivo é preservada.
 *
 * Ciclo de vida:
 * - enquanto carrega, nada é desenhado e o carregamento é informado ao Canvas;
 * - uma falha (rede, recurso inexistente, GLB inválido) é contida pelo
 *   `AssetBoundary`: só este asset deixa de ser desenhado;
 * - uma nova tentativa (`loading.attempt`) remonta o boundary.
 */
export function AssetModel({ descriptor, transparent, loading }: AssetModelProps) {
  return (
    <AssetBoundary key={loading.attempt} descriptor={descriptor} report={loading.report}>
      <Suspense fallback={<AssetPending assetId={descriptor.assetId} report={loading.report} />}>
        <GlbModel source={descriptor.source} transparent={transparent} />
      </Suspense>
    </AssetBoundary>
  );
}

/**
 * Remove o recurso do cache do loader, inclusive uma falha guardada, para que
 * a próxima montagem o carregue de novo.
 */
export function clearLoadedAsset(descriptor: AssetDescriptor): void {
  useLoader.clear(GLTFLoader, descriptor.source);
}

/** Fallback do Suspense: não desenha nada e informa o carregamento em curso. */
function AssetPending({
  assetId,
  report,
}: {
  readonly assetId: string;
  readonly report: (event: AssetLoadEvent) => void;
}) {
  useEffect(() => {
    report({ type: "loading", assetId, active: true });
    return () => report({ type: "loading", assetId, active: false });
  }, [assetId, report]);
  return null;
}

/**
 * Monta uma instância própria do GLB carregado (asset-instance.ts): o
 * resultado em cache nunca é alterado, e os materiais clonados desta
 * montagem são descartados quando ela sai de cena.
 */
function GlbModel({ source, transparent }: { readonly source: string; readonly transparent: boolean }) {
  const gltf = useLoader(GLTFLoader, source);
  const instance = useMemo(() => createAssetInstance(gltf.scene), [gltf]);
  useEffect(() => () => disposeAssetInstance(instance), [instance]);
  useLayoutEffect(() => {
    setAssetTransparency(instance, transparent);
  }, [instance, transparent]);
  return <primitive object={instance.root} />;
}
