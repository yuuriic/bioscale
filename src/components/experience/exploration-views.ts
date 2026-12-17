/**
 * Modelos de apresentação da interface de exploração: dados prontos para
 * exibir, sem regras de negócio, React, runtime nem rendering. A aplicação
 * os produz a partir do grafo, das cenas e do snapshot.
 */

export interface BreadcrumbView {
  /** Posição no percurso da sessão (o mesmo nó pode repetir-se). */
  readonly index: number;
  readonly nodeId: string;
  readonly name: string;
  readonly current: boolean;
}

export interface NavigationView {
  /** Em poucas palavras, quando não é um modelo anatômico: um esquema nunca parece uma reconstrução. */
  readonly representationKind?: string | undefined;
  readonly breadcrumbs: readonly BreadcrumbView[];
  readonly canGoBack: boolean;
}

/** Uma cena oferecida na aba Cenas. */
export interface SceneEntryView {
  readonly nodeId: string;
  readonly label: string;
  /** Aviso curto quando a cena é de outro modelo anatômico ou é um esquema. */
  readonly note?: string | undefined;
  readonly current: boolean;
}

/** Um grupo da aba Cenas: do corpo inteiro às moléculas, por sistema. */
export interface SceneGroupView {
  readonly id: string;
  readonly label: string;
  readonly scenes: readonly SceneEntryView[];
  /** Aberto ao mostrar a aba: o grupo do contexto ou da cena atual. */
  readonly open: boolean;
}

/** A barra de escalas e, quando há percurso, a cena a que Voltar leva. */
export interface ScalesView {
  readonly steps: readonly ScaleView[];
  readonly back?: string | undefined;
}

/** As cenas, em contexto: as do que se explora agora e, abaixo, todas, em grupos. */
export interface ScenesView {
  readonly context?: { readonly label: string; readonly scenes: readonly SceneEntryView[] } | undefined;
  readonly groups: readonly SceneGroupView[];
  readonly comparisons?: readonly { readonly href: string; readonly label: string }[] | undefined;
}

export interface LayerView {
  readonly id: string;
  readonly label: string;
  readonly visible: boolean;
  readonly transparent: boolean;
  /** Opacidade de quando está à vista, de 0 a 1. */
  readonly opacity: number;
  /** Visível, mas dentro de uma camada opaca: só aparece quando ela deixar ver. */
  readonly concealed: boolean;
  readonly isolated: boolean;
  readonly structures?: readonly { readonly nodeId: string; readonly name: string }[];
}

/** O quanto de um sistema a cena traz, sempre dito em texto. */
export interface SystemAvailability {
  readonly kind: "complete" | "partial";
  readonly note: string;
}

/** Uma cena em que o que falta aqui está representado. */
export interface ElsewhereView {
  readonly nodeId: string;
  readonly label: string;
}

/** Sistema do corpo que o modelo da cena não traz, e onde ele está. */
export interface UnavailableSystemView {
  readonly id: string;
  readonly label: string;
  readonly note: string;
  readonly elsewhere: readonly ElsewhereView[];
}

/** Estrutura encontrada na busca: nesta cena, em outra (`sceneId`) ou só com informação. */
export interface StructureSearchEntry {
  readonly nodeId: string;
  readonly name: string;
  readonly sceneId?: string | undefined;
  readonly kind: "here" | "scene" | "information";
}

/**
 * Camada que envolve as demais (a pele): opaca, esconde o que está dentro.
 * `opacity` vale também enquanto ela está oculta, para voltar ao que era.
 */
export interface EnclosingLayerView {
  readonly id: string;
  readonly label: string;
  readonly mode: "opaque" | "transparent" | "hidden";
  readonly opacity: number;
}

/**
 * Uma das escalas, do organismo à molécula, vista a partir do que se explora:
 * a estrutura selecionada ou, sem seleção, a cena. `current`: a escala da
 * cena; `context`: a da estrutura selecionada, quando é outra; `unavailable`:
 * sem cena ligada ao contexto pelo grafo.
 */
export interface ScaleView {
  readonly label: string;
  readonly state: "current" | "context" | "available" | "unavailable";
  /** O que está nesta escala agora: a cena (`current`) ou a estrutura selecionada (`context`). */
  readonly name?: string | undefined;
  /** Aonde ela leva; mais de um quando há escolha. */
  readonly destinations: readonly { readonly nodeId: string; readonly name: string }[];
}

/**
 * Grupo de layers (sistema ou região, Bloco 07B.3) com o estado agregado das
 * suas layers. `transparent` é "mixed" quando só parte delas está transparente.
 */
export interface LayerGroupView {
  readonly id: string;
  readonly label: string;
  readonly kind: "system" | "region";
  readonly layers: readonly LayerView[];
  readonly visibleCount: number;
  readonly total: number;
  readonly transparent: boolean | "mixed";
  /** A maior opacidade entre as layers visíveis do grupo. */
  readonly opacity: number;
  /** Cor que identifica o sistema. */
  readonly color?: string | undefined;
  readonly availability?: SystemAvailability | undefined;
  /** Onde está o que falta a este sistema nesta cena. */
  readonly elsewhere?: readonly ElsewhereView[] | undefined;
  /** Alguma camada do grupo à vista ainda está carregando. */
  readonly loading?: boolean | undefined;
  /** Só com uma região em foco: o grupo tem camadas nela. */
  readonly inRegion?: boolean | undefined;
  readonly isolated: boolean;
  /** Mostrar tornaria visível alguma layer padrão do grupo. */
  readonly canShow: boolean;
  readonly canRestore: boolean;
  /** Há alguma layer do grupo visível. */
  readonly canHide: boolean;
  /** Isolar só faz sentido com alguma layer visível (ou para desfazer o isolamento). */
  readonly canIsolate: boolean;
}

/**
 * As três vistas da barra da câmera, sempre com os mesmos nomes. Nos modelos
 * anatômicos, `detail` diz a vista anatômica; nos demais, as vistas partem da
 * vista inicial e não têm nome anatômico.
 */
export interface CameraView {
  readonly views: readonly { readonly id: string; readonly label: string; readonly detail?: string | undefined }[];
  readonly message: string | undefined;
}

export interface LayersView {
  readonly layers: readonly LayerView[];
  /** Grupos da cena; ausente nas cenas sem agrupamento. */
  readonly groups?: {
    readonly systems: readonly LayerGroupView[];
    readonly regions: readonly LayerGroupView[];
    /** Sistemas que o modelo da cena não traz. */
    readonly unavailable?: readonly UnavailableSystemView[];
  } | undefined;
  /** Capabilities da cena que habilitam os controles correspondentes. */
  readonly canIsolate: boolean;
  readonly canMakeTransparent: boolean;
  readonly isolatedLayerId: string | undefined;
  readonly enclosing?: EnclosingLayerView | undefined;
  /** A região em foco, que muda o contexto: sistemas e cenas dela. */
  readonly focusedRegionId?: string | undefined;
  readonly canShowAll: boolean;
  readonly canHideAll: boolean;
  /** Nenhuma camada está à vista. */
  readonly empty: boolean;
  readonly isolatedGroupId?: string;
}

/**
 * - `current`: a estrutura é a cena atual;
 * - `available`: há cena para explorar;
 * - `represented`: a estrutura aparece na cena atual, como objeto ou como o
 *   conjunto das suas partes, mas não tem cena própria;
 * - `unavailable`: há informação científica, mas não representação visual.
 */
export type ExplorationAvailability = "current" | "available" | "represented" | "unavailable";

export interface StructureView {
  readonly nodeId: string;
  readonly name: string;
  readonly selected: boolean;
  /** Nível de organização e domínio, ex.: "Órgão · Anatomia". */
  readonly level: string;
  /** Sistemas de que faz parte, segundo o grafo. */
  readonly systems?: string | undefined;
  readonly summary: string | undefined;
  readonly function?: string | undefined;
  readonly characteristics: readonly string[];
  readonly scale: string | undefined;
  /** Estado da revisão científica do conteúdo; a jornada o mostra, a ficha não. */
  readonly reviewStatus: string | undefined;
  readonly exploration: ExplorationAvailability;
  /** O que a cena destaca da estrutura selecionada, quando não é só ela mesma, à vista. */
  readonly highlight?: string | undefined;
  /** Sem geometria nem cena próprias, mas a cena atual mostra parte dela. */
  readonly partlyShown?: boolean | undefined;
}

export interface CreditView {
  readonly origin: "third-party" | "bioscale";
  readonly title: string;
  readonly creators: string;
  readonly publisher: string;
  readonly source: { readonly label: string; readonly url: string };
  readonly license: { readonly label: string; readonly url: string } | undefined;
  readonly modifications: readonly string[];
  readonly notices: readonly string[];
}
