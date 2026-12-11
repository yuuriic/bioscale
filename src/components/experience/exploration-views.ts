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
  readonly locationName: string;
  /** Tipo de representação da cena (em escala ou esquemática); ausente sem cena. */
  readonly representation?: string | undefined;
  readonly breadcrumbs: readonly BreadcrumbView[];
  readonly canGoBack: boolean;
  readonly directDestination?: { readonly nodeId: string; readonly name: string } | undefined;
  /** Outros modelos anatômicos ligados por relação declarada (corpo, atlas esquelético, atlas muscular). */
  readonly relatedDestinations?: readonly { readonly nodeId: string; readonly label: string }[] | undefined;
}

export interface LayerView {
  readonly id: string;
  readonly label: string;
  readonly visible: boolean;
  readonly transparent: boolean;
  readonly isolated: boolean;
  readonly structures?: readonly { readonly nodeId: string; readonly name: string }[];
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
  readonly isolated: boolean;
  /** Mostrar tornaria visível alguma layer padrão do grupo. */
  readonly canShow: boolean;
  readonly canIncludeOptional: boolean;
  readonly canRestore: boolean;
  /** Há alguma layer do grupo visível. */
  readonly canHide: boolean;
  /** Isolar só faz sentido com alguma layer visível (ou para desfazer o isolamento). */
  readonly canIsolate: boolean;
  readonly canFocus?: boolean;
}

/**
 * Passo de câmera pedido por um botão, no sentido em que o modelo se move na
 * tela: positivo para a direita, para cima e para perto.
 */
export interface CameraMoveView {
  readonly turn?: readonly [horizontal: number, vertical: number];
  readonly zoom?: number;
  readonly shift?: readonly [horizontal: number, vertical: number];
}

/** Ações de enquadramento da cena e o resultado da última. */
export interface CameraView {
  readonly views: readonly { readonly id: string; readonly label: string }[];
  /** O que as vistas querem dizer nesta cena. */
  readonly note: string;
  /** Há uma vista anterior a que voltar. */
  readonly canReturn: boolean;
  readonly message: string | undefined;
}

export interface LayersView {
  readonly layers: readonly LayerView[];
  /** Grupos da cena; ausente nas cenas sem agrupamento. */
  readonly groups?: { readonly systems: readonly LayerGroupView[]; readonly regions: readonly LayerGroupView[] } | undefined;
  /** Capabilities da cena que habilitam os controles correspondentes. */
  readonly canIsolate: boolean;
  readonly canMakeTransparent: boolean;
  readonly isolatedLayerId: string | undefined;
  readonly isolatedGroupId?: string;
}

/**
 * Relação declarada no grafo, lida a partir da origem. `outgoing`: "esta
 * estrutura <frase> <outra>"; `incoming`: "<outra> <frase> esta estrutura".
 * Nenhuma relação inversa é inferida.
 */
export interface RelationView {
  readonly direction: "outgoing" | "incoming";
  readonly phrase: string;
  readonly nodeId: string;
  readonly name: string;
}

export interface SourceView {
  readonly citation: string;
  readonly url: string | undefined;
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
  readonly summary: string | undefined;
  readonly characteristics: readonly string[];
  readonly scale: string | undefined;
  readonly relations: readonly RelationView[];
  readonly sources: readonly SourceView[];
  readonly reviewStatus: string | undefined;
  readonly exploration: ExplorationAvailability;
  /** O que a cena destaca da estrutura selecionada, quando não é só ela mesma, à vista. */
  readonly highlight?: string | undefined;
  /** Sem geometria nem cena próprias, mas a cena atual mostra parte dela. */
  readonly partlyShown?: boolean | undefined;
  /** A cena mostra a estrutura selecionada, ou parte dela, e pode enquadrá-la. */
  readonly canFrame?: boolean | undefined;
  /** Resultado de enquadrá-la. */
  readonly framing?: string | undefined;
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
