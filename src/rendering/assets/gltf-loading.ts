import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import {
  GLTFLoader,
  type GLTF,
  type GLTFLoaderPlugin,
  type GLTFParser,
} from "three/examples/jsm/loaders/GLTFLoader.js";

/** Downloads em curso, por endereço. */
const downloads = new Map<string, AbortController>();
/** Quantos assets montados esperam por cada endereço. */
const waiting = new Map<string, number>();

/**
 * GLTFLoader dos assets, um só por sessão: o `useLoader` do R3F o cria e
 * guarda os resultados por endereço. Difere do original por poder cancelar o
 * download de um arquivo sem afetar os demais (ADR 0020).
 */
export class AssetLoader extends GLTFLoader {
  constructor() {
    super();
    configureGltfLoader(this);
  }

  override load(
    url: string,
    onLoad: (gltf: GLTF) => void,
    _onProgress?: (event: ProgressEvent) => void,
    onError?: (error: unknown) => void,
  ): void {
    const controller = new AbortController();
    downloads.set(url, controller);
    download(url, controller.signal)
      .finally(() => {
        if (downloads.get(url) === controller) {
          downloads.delete(url);
        }
      })
      .then((data) => this.parseAsync(data, ""))
      .then(onLoad)
      .catch(onError);
  }
}

/** Arquivos completos que têm prévia de carregamento (Bloco 09.2). */
const previewed = new Set<string>();

/**
 * Declara que `url` tem prévia: o download dele passa a ter prioridade baixa,
 * para que as prévias cheguem primeiro. Os demais downloads não mudam.
 */
export function deferBehindPreview(url: string): void {
  previewed.add(url);
}

async function download(url: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const response = await fetch(url, previewed.has(url) ? { signal, priority: "low" } : { signal });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return response.arrayBuffer();
}

/**
 * Registra que um asset montado espera por `url` e devolve como desistir. Sem
 * ninguém à espera, um download ainda em curso é cancelado, para não disputar
 * a rede com a cena seguinte; `onCancel` deve esquecê-lo no cache do loader.
 *
 * A decisão espera o fim do commit do React, em que a cena que sai desiste e
 * a que entra pode passar a esperar o mesmo arquivo.
 */
export function awaitDownload(url: string, onCancel: () => void): () => void {
  waiting.set(url, (waiting.get(url) ?? 0) + 1);
  return () => {
    const others = (waiting.get(url) ?? 1) - 1;
    if (others > 0) {
      waiting.set(url, others);
    } else {
      waiting.delete(url);
    }
    queueMicrotask(() => {
      const controller = downloads.get(url);
      if (controller !== undefined && !waiting.has(url)) {
        downloads.delete(url);
        onCancel();
        controller.abort();
      }
    });
  };
}

/**
 * Configuração do GLTFLoader (ADR 0018). Idempotente.
 *
 * - O decodificador Meshopt, distribuído com o Three.js, lê as variantes de
 *   entrega comprimidas. Os arquivos sem compressão não passam por ele.
 * - O parser é solto do resultado ao fim da leitura. O `useLoader` guarda o
 *   resultado durante toda a sessão e, com o parser, guardaria também uma
 *   cópia inteira do arquivo, que nada mais lê.
 */
export function configureGltfLoader(loader: GLTFLoader): void {
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.register(releaseParser);
}

function releaseParser(parser: GLTFParser): GLTFLoaderPlugin {
  return {
    name: "BIOSCALE_release_parser",
    afterRoot: (result) => {
      if (result.parser === parser) {
        Reflect.deleteProperty(result, "parser");
      }
      return null;
    },
  };
}
