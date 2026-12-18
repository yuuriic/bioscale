import { useEffect, useRef, useState, type FocusEvent } from "react";
import { Button, IconButton } from "@/components/ui/action/button";
import { SegmentedControl } from "@/components/ui/action/group";
import { Icon } from "@/components/ui/icon/icon";
import { closeIcon, layersIcon } from "@/components/ui/icon/icons";
import { CameraBar } from "./camera-bar";
import type {
  CameraView,
  CreditView,
  LayersView,
  NavigationView,
  ScalesView,
  ScenesView,
  StructureSearchEntry,
  StructureView,
} from "./exploration-views";
import { ScaleNavigator } from "./scale-navigator";
import { SystemsPanel, type ExplorationTab } from "./systems-panel";
import styles from "./exploration-panel.module.css";

/** Comandos da interface; a aplicação os liga ao ExperienceRuntime. */
export interface ExplorationActions {
  readonly onBack: () => void;
  readonly onExplore: (nodeId: string) => void;
  /** Vai à cena de outra escala: volta pelo percurso, se ela estiver nele. */
  readonly onGoToScale: (nodeId: string) => void;
  readonly onConsult: (nodeId: string) => void;
  /** Mostra uma estrutura encontrada na busca, na cena em que ela está. */
  readonly onFind: (entry: StructureSearchEntry) => void;
  readonly onClearSelection: () => void;
  readonly onSetVisibility: (layerId: string, visible: boolean) => void;
  readonly onSetTransparent: (layerId: string, transparent: boolean) => void;
  /** Opacidade de 0 (oculta) a 1 (opaca). */
  readonly onSetOpacity: (layerId: string, opacity: number) => void;
  /** Mostra a camada transparente, no grau que ela tinha. */
  readonly onSeeThrough: (layerId: string) => void;
  readonly onIsolate: (layerId: string | undefined) => void;
  /** Operações coletivas de um grupo de layers (sistema ou região). */
  readonly onShowGroup: (groupId: string) => void;
  readonly onHideGroup: (groupId: string) => void;
  readonly onSetGroupOpacity: (groupId: string, opacity: number) => void;
  readonly onResetGroup: (groupId: string) => void;
  readonly onIsolateGroup: (groupId: string | undefined) => void;
  /** Põe uma região em foco, ou tira o foco: a câmera, os sistemas e as cenas a seguem. */
  readonly onFocusRegion: (groupId: string | undefined) => void;
  readonly onShowAll: () => void;
  readonly onHideAll: () => void;
  /** Volta ao que a cena mostrava ao abrir: camadas, seleção e câmera. */
  readonly onRestore: () => void;
  readonly onResetCamera: () => void;
  /** Enquadra a estrutura selecionada, a região em foco ou o modelo. */
  readonly onFrame?: () => void;
  readonly onShowView?: (viewId: string) => void;
}

export interface ExplorationPanelProps {
  readonly navigation: NavigationView;
  readonly scales: ScalesView;
  readonly structure: StructureView | undefined;
  readonly layers: LayersView;
  readonly scenes: ScenesView;
  readonly camera?: CameraView | undefined;
  readonly credits: readonly CreditView[];
  readonly search: (query: string) => readonly StructureSearchEntry[];
  readonly actions: ExplorationActions;
}

type SheetTab = "structure" | ExplorationTab;

const EXPLORATION_TABS: readonly { readonly value: ExplorationTab; readonly label: string }[] = [
  { value: "systems", label: "Sistemas" },
  { value: "regions", label: "Regiões" },
  { value: "scenes", label: "Cenas" },
];

/**
 * Interface de exploração em volta do modelo: Sistemas, Regiões e Cenas à
 * esquerda, a ficha da estrutura à direita, as escalas no alto e a câmera
 * embaixo. Nas telas médias, o painel da esquerda fica atrás de um botão; nas
 * estreitas, os dois dividem uma folha na base, com uma só fileira de abas.
 * Componente de apresentação: recebe modelos prontos e comandos; não conhece
 * runtime, grafo nem rendering.
 */
export function ExplorationPanel({
  navigation,
  scales,
  structure,
  layers,
  scenes,
  camera,
  credits,
  search,
  actions,
}: ExplorationPanelProps) {
  const keptFocus = useKeptFocus();
  const [tab, setTab] = useState<ExplorationTab>("systems");
  /** Só vale nas telas estreitas: a ficha ou o painel de exploração. */
  const [sheet, setSheet] = useState<"structure" | "explore">("structure");
  /** Só vale nas telas médias. */
  const [explorerOpen, setExplorerOpen] = useState(false);
  const sheetTab: SheetTab = sheet === "structure" ? "structure" : tab;
  return (
    <div className={styles.workspace} data-sheet={sheet} data-exploration-workspace="" {...keptFocus}>
      <section className={styles.tabs} aria-label="Escolha do painel">
        <SegmentedControl<SheetTab>
          fill
          label="Painel"
          name="exploration-sheet"
          value={sheetTab}
          options={[{ value: "structure", label: "Estrutura" }, ...EXPLORATION_TABS]}
          onChange={(value) => {
            if (value === "structure") {
              setSheet("structure");
            } else {
              setSheet("explore");
              setTab(value);
            }
          }}
        />
      </section>
      <div className={styles.scales}>
        <ScaleNavigator scales={scales.steps} back={scales.back} onGo={actions.onGoToScale} onBack={actions.onBack} />
      </div>
      <aside className={styles.systems} aria-label="Explorar" data-open={explorerOpen || undefined}>
        <div className={styles.systemsToggle}>
          <Button aria-expanded={explorerOpen} aria-controls="exploration-systems" icon={layersIcon} onClick={() => setExplorerOpen(!explorerOpen)}>
            Explorar
          </Button>
        </div>
        <div id="exploration-systems" className={styles.systemsBody}>
          <h2 className={styles.heading} tabIndex={-1}>
            <Icon icon={layersIcon} size="small" /> Explorar
          </h2>
          <SystemsPanel
            tab={tab}
            tabs={EXPLORATION_TABS}
            onTab={setTab}
            layers={layers}
            scenes={scenes}
            selectedNodeId={structure?.selected ? structure.nodeId : undefined}
            search={search}
            credits={credits}
            actions={{
              ...actions,
              onFind: (entry) => {
                actions.onFind(entry);
                // Na tela estreita, o resultado é a ficha, que está na outra aba.
                setSheet("structure");
              },
            }}
          />
        </div>
      </aside>
      <aside className={styles.panel} aria-label="Estrutura">
        {structure ? <StructureSection structure={structure} navigation={navigation} actions={actions} /> : null}
      </aside>
      {camera && <CameraBar camera={camera} actions={actions} />}
    </div>
  );
}

/**
 * Um comando pode remover ou desabilitar o próprio controle ("Limpar seleção",
 * "Ocultar", "Voltar" na primeira cena), e o navegador larga o foco no início
 * da página. Ele passa ao comando vizinho, se o controle ainda existe, ou ao
 * título do painel em que estava, ou ao da estrutura exibida. Um resultado de
 * busca escolhido leva o foco direto à ficha da estrutura (Bloco 10.2).
 */
function useKeptFocus() {
  const focused = useRef<{ readonly element: HTMLElement; readonly panel: HTMLElement | null; readonly found: boolean } | null>(null);
  useEffect(() => {
    const last = focused.current;
    if (last === null || (last.element.isConnected && !last.element.matches(":disabled"))) {
      return;
    }
    // Bloco 10.2: só um elemento visível recebe o foco. Na tela estreita (ou com zoom de 400%), o título do
    // painel e a ficha podem estar ocultos; focar um deles deixava o foco no corpo da página.
    const shown = (element: HTMLElement | null | undefined) => (element && element.getClientRects().length > 0 ? element : undefined);
    const neighbour = last.element.isConnected ? shown(last.element.parentElement?.querySelector<HTMLElement>("button:enabled")) : undefined;
    const inPanel = last.panel?.isConnected ? last.panel : undefined;
    const title = shown(inPanel?.querySelector<HTMLElement>("h2[tabindex]"));
    const first = shown(inPanel?.querySelector<HTMLElement>("input:enabled, button:enabled"));
    const structure = shown(document.getElementById("exploration-structure"));
    ((last.found ? structure : undefined) ?? neighbour ?? title ?? structure ?? first)?.focus();
  });
  return {
    onFocus: ({ target }: FocusEvent<HTMLElement>) => {
      // Guardado no foco: depois de escolhido, o resultado sai da lista e já não está dentro da busca.
      focused.current = { element: target, panel: target.closest("aside"), found: target.closest('[role="search"] li') !== null };
    },
    onBlur: ({ target }: FocusEvent<HTMLElement>) => {
      // O foco perdido por remoção ou desabilitação continua a ser deste painel.
      if (target.isConnected && !target.matches(":disabled")) {
        focused.current = null;
      }
    },
  };
}

/**
 * Ficha da estrutura: só o que a ciência diz dela. Nome, classificação,
 * descrição, função e, recolhido, o resto. A navegação está na barra de
 * escalas e na aba Cenas; os controles de visualização, no painel da
 * esquerda; fontes, créditos e licenças ficam para o ícone de informação.
 */
function StructureSection({
  structure,
  navigation: { representationKind },
  actions,
}: {
  readonly structure: StructureView;
  readonly navigation: NavigationView;
  readonly actions: ExplorationActions;
}) {
  return (
    <section className={styles.structure} aria-labelledby="exploration-structure">
      {/* Bloco 10.2: anuncia só o nome e a classificação. A ficha inteira como região viva era lida de novo a cada
          seleção (e a cada seta numa lista de estruturas); o texto completo continua logo abaixo, no painel. */}
      <p role="status" className={styles.announce}>{structure.selected ? `${structure.name}. ${structure.level}.` : ""}</p>
      <div className={styles.title}>
        <h2 id="exploration-structure" className={styles.name} tabIndex={-1}>
          {structure.name}
        </h2>
        {structure.selected ? <IconButton icon={closeIcon} label="Limpar seleção" onClick={actions.onClearSelection} /> : null}
      </div>
      <p className={styles.meta}>{structure.systems ? `${structure.level} · ${structure.systems}` : structure.level}</p>
      {representationKind ? <p className={styles.meta}>{representationKind}</p> : null}
      {structure.summary ? <p className={styles.text}>{structure.summary}</p> : null}
      {structure.function ? (
        <>
          <h3 className={styles.heading3}>Função</h3>
          <p className={styles.text}>{structure.function}</p>
        </>
      ) : null}
      {structure.highlight ? <p className={styles.meta}>{structure.highlight}</p> : null}
      {structure.exploration === "unavailable" && !structure.partlyShown ? (
        <p className={styles.meta}>Representação visual ainda não disponível para esta estrutura.</p>
      ) : null}

      {structure.characteristics.length > 0 || structure.scale ? (
        <details className={styles.details}>
          <summary>Mais informações</summary>
          {structure.scale ? <p className={styles.meta}>{structure.scale}</p> : null}
          {structure.characteristics.length > 0 ? (
            <ul className={styles.list}>
              {structure.characteristics.map((characteristic) => (
                <li key={characteristic}>{characteristic}</li>
              ))}
            </ul>
          ) : null}
        </details>
      ) : null}
    </section>
  );
}
