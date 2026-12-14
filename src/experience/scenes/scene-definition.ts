import type { ScaleUnit } from "@/biology/graph/scale";
import type { AssetReference } from "@/types/asset-reference";

/**
 * Capacidades de interação que uma cena pode oferecer, derivadas das
 * interações do MVP (ARCHITECTURE.md §30) e dos controles de camadas (§13).
 * Ações narrativas próprias de uma estrutura (ex.: revelar cromatina) não
 * são capacidades genéricas e não pertencem a esta lista.
 */
export const SCENE_CAPABILITIES = [
  "rotate",
  "zoom",
  "select",
  "isolate",
  "transparent",
  "explode",
] as const;

export type SceneCapability = (typeof SCENE_CAPABILITIES)[number];

/** Ponto ou direção no espaço da cena, na convenção de ExplodedView (§14). */
export type Vec3 = readonly [x: number, y: number, z: number];

/**
 * Configuração inicial abstrata de câmera, em unidades do espaço da cena.
 * Interpretada pelo CameraController; não é um objeto de
 * câmera de nenhuma biblioteca.
 */
export interface CameraPreset {
  readonly position: Vec3;
  readonly target: Vec3;
  /** Campo de visão vertical em graus, no intervalo (0, 180). */
  readonly fieldOfView?: number;
}

/** Camada visual oferecida pela cena (§13), sem vínculo com meshes. */
export interface VisualLayer {
  /** Identificador estável da camada, único dentro da cena. */
  readonly id: string;
  /** Rótulo de exibição, no idioma único atual (português). */
  readonly label: string;
  /** Camada que começa oculta e cujos assets são montados quando solicitados. */
  readonly initiallyHidden?: boolean;
  /** Camada de contexto, que começa transparente para não encobrir o assunto da cena. */
  readonly initiallyTransparent?: boolean;
  /**
   * Camada que envolve esta: enquanto ela estiver à vista e opaca, o conteúdo
   * desta não é montado nem desenhado, porque não seria visto. Começa visível,
   * e aparece assim que a envolvente fica transparente ou some.
   */
  readonly enclosedBy?: string;
}

/**
 * Agrupamento de apresentação e de operações coletivas sobre layers da cena
 * (Bloco 07B.3): um sistema (ex.: esquelético) ou uma região anatômica. Não é
 * identidade científica nem cria estado próprio: as operações coletivas
 * alteram as layers do grupo no LayerController, de uma vez. As regiões
 * particionam as camadas. Sistemas podem compartilhar camadas declaradas.
 */
export interface LayerGroup {
  readonly id: string;
  readonly label: string;
  readonly kind: "system" | "region";
  /** Layers da cena que compõem o grupo, na ordem de apresentação. */
  readonly layerIds: readonly string[];
  /** Subconjunto oferecido por Mostrar, quando carregar o grupo todo é custoso. */
  readonly defaultLayerIds?: readonly string[];
  /** Enquadramento regional opcional, aplicado por ação explícita do usuário. */
  readonly focus?: Pick<CameraPreset, "position" | "target">;
}

/**
 * Objeto nomeado dentro de um recurso que, nesta cena, representa um
 * BiologicalNode e pode ser selecionado (ARCHITECTURE.md §19). O nome é o do
 * nó no arquivo, como publicado pela fonte; não é identidade científica nem
 * identidade de asset. O objeto representa o nó junto com seus descendentes
 * no arquivo (ex.: os segmentos de uma medula). Objetos não declarados não
 * são selecionáveis.
 */
export interface SceneObject {
  readonly name: string;
  readonly nodeId: string;
}

/**
 * Entrada de um asset na composição visual da cena: a identidade opaca do
 * asset (`AssetReference`) e, opcionalmente, a VisualLayer da cena a que ele
 * pertence. Sem `layerId`, o asset é conteúdo base da cena, fora das layers
 * controláveis. Cada asset pertence a no máximo uma layer da cena.
 */
export interface SceneAsset extends AssetReference {
  /** Layer desta cena que contém o asset; deve existir em `layers`. */
  readonly layerId?: string;
  /** Objetos do recurso que representam BiologicalNodes nesta cena. */
  readonly objects?: readonly SceneObject[];
}

/**
 * Como um BiologicalNode participa da experiência (ARCHITECTURE.md §19).
 *
 * Dados declarativos e serializáveis: sem funções, objetos de renderização
 * ou parâmetros de animação. O BiologicalNode continua descrevendo apenas
 * o que a estrutura é.
 */
/**
 * O que as coordenadas da cena representam (ARCHITECTURE.md §16). A dimensão
 * científica de uma estrutura pertence ao BiologicalNode (`scale`); esta
 * declaração diz apenas se a geometria exibida está em escala e com que
 * unidade física corresponde a 1 Scene Unit.
 *
 * - `reference-model`: modelo anatômico de referência em escala (ex.: HRA);
 * - `reconstruction`: reconstrução de dados experimentais, em escala;
 * - `molecular-structure`: estrutura molecular experimental (ex.: uma entrada
 *   do Protein Data Bank), com posições atômicas em escala e uma geometria
 *   desenhada derivada delas (tubos, bastões, placas);
 * - `schematic`: representação educacional fora de escala, sem medidas.
 */
export type SceneRepresentation =
  | {
      readonly kind: "reference-model" | "reconstruction";
      /** 1 SU nesta cena corresponde a `value` `unit`. */
      readonly sceneUnit: { readonly value: number; readonly unit: ScaleUnit };
      /** De onde vêm os dados medidos (ex.: espécie e fonte), para exibição. */
      readonly origin: string;
    }
  | {
      readonly kind: "molecular-structure";
      /** 1 SU nesta cena corresponde a `value` `unit` (as coordenadas atômicas). */
      readonly sceneUnit: { readonly value: number; readonly unit: ScaleUnit };
      /** Qual estrutura, de que organismo ou sequência, método e identificador. */
      readonly origin: string;
      /**
       * O que a estrutura é e não é (ex.: um fragmento, sem a histona de ligação)
       * e como foi desenhada. Opcional; quando presente, não pode ser vazio.
       */
      readonly note?: string;
    }
  | {
      readonly kind: "schematic";
      /**
       * Esclarecimento exibido junto à indicação de esquema: em que o esquema se
       * baseia, o que ele não é (ex.: o interior de um espécime reconstruído) e
       * quais recursos são só de visualização (ex.: um corte ilustrativo).
       * Opcional; quando presente, não pode ser vazio.
       */
      readonly note?: string;
    };

export const SCENE_REPRESENTATION_KINDS = ["reference-model", "reconstruction", "molecular-structure", "schematic"] as const;

export interface SceneDefinition {
  /** BiologicalNode representado; no máximo uma cena por nó. */
  readonly nodeId: string;
  /**
   * Composição visual da cena: os assets que dela participam e a layer de
   * cada um. É a autoridade da composição, não uma lista de preload nem um
   * catálogo; resolver cada asset pertence à camada de assets.
   */
  readonly assets: readonly SceneAsset[];
  readonly camera: CameraPreset;
  /** Camadas oferecidas; vazio quando a cena não possui camadas. */
  readonly layers: readonly VisualLayer[];
  /** Grupos de layers por sistema e por região; ausente nas cenas sem agrupamento. */
  readonly layerGroups?: readonly LayerGroup[];
  /** Camadas de sistemas diferentes que atuam sobre a mesma geometria. */
  readonly sharedSystemLayerIds?: readonly string[];
  readonly capabilities: readonly SceneCapability[];
  /** Obrigatória: toda cena declara se está em escala ou é esquemática. */
  readonly representation: SceneRepresentation;
}
