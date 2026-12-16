import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { Button, IconButton } from "@/components/ui/action/button";
import { SegmentedControl } from "@/components/ui/action/group";
import { Icon } from "@/components/ui/icon/icon";
import { arrowLeftIcon, closeIcon, layersIcon } from "@/components/ui/icon/icons";
import { CameraBar } from "./camera-bar";
import type {
  CameraMoveView,
  CameraView,
  CreditView,
  LayersView,
  NavigationView,
  ScaleView,
  StructureSearchEntry,
  StructureView,
} from "./exploration-views";
import { ScaleNavigator } from "./scale-navigator";
import { SystemsPanel } from "./systems-panel";
import styles from "./exploration-panel.module.css";

/** Comandos da interface; a aplicação os liga ao ExperienceRuntime. */
export interface ExplorationActions {
  readonly onBack: () => void;
  readonly onReturnTo: (index: number) => void;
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
  readonly onShowAll: () => void;
  readonly onHideAll: () => void;
  /** Volta ao que a cena mostrava ao abrir: camadas, seleção e câmera. */
  readonly onRestore: () => void;
  readonly onResetCamera: () => void;
  /** Alternativa por botões aos gestos de girar, aproximar e mover. */
  readonly onMoveCamera?: (move: CameraMoveView) => void;
  /** Enquadra a estrutura selecionada, a região isolada ou o modelo. */
  readonly onFrame?: () => void;
  readonly onShowView?: (viewId: string) => void;
  readonly onPreviousView?: () => void;
}

export interface InteractionHints {
  readonly select: boolean;
  readonly rotate: boolean;
  readonly zoom: boolean;
}

export interface ExplorationPanelProps {
  readonly navigation: NavigationView;
  readonly scales: readonly ScaleView[];
  readonly structure: StructureView | undefined;
  readonly layers: LayersView;
  readonly hints: InteractionHints;
  readonly camera?: CameraView | undefined;
  /** De onde se vê o modelo agora; à parte, para que a câmera não renderize o painel. */
  readonly orientation?: ReactNode;
  readonly comparison?: ReactNode;
  readonly credits: readonly CreditView[];
  readonly search: (query: string) => readonly StructureSearchEntry[];
  readonly actions: ExplorationActions;
}

/**
 * Interface de exploração em volta do modelo: sistemas à esquerda, estrutura
 * à direita, escalas no alto e câmera embaixo. Nas telas médias, os sistemas
 * ficam atrás de um botão; nas estreitas, os dois painéis dividem uma folha
 * na base. Componente de apresentação: recebe modelos prontos e comandos; não
 * conhece runtime, grafo nem rendering.
 */
export function ExplorationPanel({
  navigation,
  scales,
  structure,
  layers,
  hints,
  camera,
  orientation,
  credits,
  comparison,
  search,
  actions,
}: ExplorationPanelProps) {
  const keptFocus = useKeptFocus();
  /** Só vale nas telas estreitas. */
  const [tab, setTab] = useState<"structure" | "systems">("structure");
  /** Só vale nas telas médias. */
  const [systemsOpen, setSystemsOpen] = useState(false);
  const { relatedDestinations = [] } = navigation;
  const systemsTitle = layers.groups === undefined && layers.layers.length > 0 ? "Camadas" : "Sistemas";
  return (
    <div className={styles.workspace} data-tab={tab} {...keptFocus}>
      <section className={styles.tabs} aria-label="Escolha do painel">
        <SegmentedControl
          label="Painel"
          name="exploration-tab"
          value={tab}
          options={[{ value: "structure", label: "Estrutura" }, { value: "systems", label: systemsTitle }]}
          onChange={setTab}
        />
      </section>
      <div className={styles.scales}>
        <ScaleNavigator scales={scales} onGo={actions.onGoToScale} />
      </div>
      <aside className={styles.systems} aria-label={systemsTitle} data-open={systemsOpen || undefined}>
        <div className={styles.systemsToggle}>
          <Button aria-expanded={systemsOpen} aria-controls="exploration-systems" icon={layersIcon} onClick={() => setSystemsOpen(!systemsOpen)}>
            {systemsTitle}
          </Button>
        </div>
        <div id="exploration-systems" className={styles.systemsBody}>
          <h2 className={styles.heading} tabIndex={-1}>
            <Icon icon={layersIcon} size="small" /> {systemsTitle}
          </h2>
          <SystemsPanel
            layers={layers}
            destinations={relatedDestinations}
            selectedNodeId={structure?.selected ? structure.nodeId : undefined}
            search={search}
            actions={{
              ...actions,
              onFind: (entry) => {
                actions.onFind(entry);
                // Na tela estreita, o resultado é a ficha, que está na outra aba.
                setTab("structure");
              },
            }}
          />
        </div>
      </aside>
      <aside className={styles.panel} aria-label="Estrutura">
        {comparison && <div className={styles.comparison}>{comparison}</div>}
        {navigation.canGoBack ? <PathSection navigation={navigation} actions={actions} /> : null}
        {structure ? (
          <StructureSection structure={structure} navigation={navigation} credits={credits} actions={actions} />
        ) : null}
      </aside>
      {(hints.rotate || hints.zoom) && <CameraBar
        hints={hints}
        camera={camera}
        orientation={orientation}
        actions={actions}
      />}
    </div>
  );
}

/**
 * Um comando pode remover ou desabilitar o próprio controle ("Limpar seleção",
 * "Ocultar", "Voltar" na primeira cena), e o navegador larga o foco no início
 * da página. Ele passa ao comando vizinho, se o controle ainda existe, ou ao
 * título do painel em que estava, ou ao da estrutura exibida.
 */
function useKeptFocus() {
  const focused = useRef<{ readonly element: HTMLElement; readonly panel: HTMLElement | null } | null>(null);
  useEffect(() => {
    const last = focused.current;
    if (last === null || (last.element.isConnected && !last.element.matches(":disabled"))) {
      return;
    }
    const neighbour = last.element.isConnected ? last.element.parentElement?.querySelector<HTMLElement>("button:enabled") : undefined;
    const title = last.panel?.isConnected ? last.panel.querySelector<HTMLElement>("h2[tabindex]") : undefined;
    (neighbour ?? title ?? document.getElementById("exploration-structure"))?.focus();
  });
  return {
    onFocus: ({ target }: FocusEvent<HTMLElement>) => {
      focused.current = { element: target, panel: target.closest("aside") };
    },
    onBlur: ({ target }: FocusEvent<HTMLElement>) => {
      // O foco perdido por remoção ou desabilitação continua a ser deste painel.
      if (target.isConnected && !target.matches(":disabled")) {
        focused.current = null;
      }
    },
  };
}

function PathSection({ navigation, actions }: { readonly navigation: NavigationView; readonly actions: ExplorationActions }) {
  return (
    <nav aria-label="Percurso" className={styles.path}>
      <IconButton icon={arrowLeftIcon} label="Voltar" onClick={actions.onBack} />
      <ol className={styles.breadcrumbs}>
        {navigation.breadcrumbs.map((crumb) => (
          <li key={crumb.index}>
            {crumb.current ? (
              <span aria-current="page">{crumb.name}</span>
            ) : (
              <button type="button" className={styles.link} onClick={() => actions.onReturnTo(crumb.index)}>
                {crumb.name}
              </button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Ficha da estrutura: o essencial à vista, e o resto em seções que se abrem. */
function StructureSection({
  structure,
  navigation: { directDestination, representation, representationKind },
  credits,
  actions,
}: {
  readonly structure: StructureView;
  readonly navigation: NavigationView;
  readonly credits: readonly CreditView[];
  readonly actions: ExplorationActions;
}) {
  const { concealedBy, layer, scales = [] } = structure;
  return (
    <section className={styles.structure} aria-labelledby="exploration-structure" aria-live="polite">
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

      <div className={styles.actions}>
        {structure.exploration === "available" ? (
          <Button variant="primary" onClick={() => actions.onExplore(structure.nodeId)}>
            Explorar {structure.name}
          </Button>
        ) : null}
        {concealedBy ? (
          <Button onClick={() => actions.onSeeThrough(concealedBy.layerId)}>
            Ver através da camada {concealedBy.label}
          </Button>
        ) : null}
        {layer ? (
          <Button aria-pressed={layer.isolated} onClick={() => actions.onIsolate(layer.isolated ? undefined : layer.id)}>
            Isolar
          </Button>
        ) : null}
        {directDestination && !structure.selected ? (
          <Button variant="primary" onClick={() => actions.onExplore(directDestination.nodeId)}>
            Ver mais de perto: {directDestination.name}
          </Button>
        ) : null}
      </div>
      {structure.highlight ? <p className={styles.meta}>{structure.highlight}</p> : null}
      {structure.exploration === "unavailable" && !structure.partlyShown ? (
        <p className={styles.meta}>Representação visual ainda não disponível para esta estrutura.</p>
      ) : null}

      {structure.relations.length > 0 ? (
        <details className={styles.details}>
          <summary>Relações</summary>
          <ul className={styles.list}>
            {structure.relations.map((relation) => {
              const other = relation.informational ? <span>{relation.name}</span> : (
                <button type="button" className={styles.link} onClick={() => actions.onConsult(relation.nodeId)}>
                  {relation.name}
                </button>
              );
              return (
                <li key={`${relation.direction}:${relation.phrase}:${relation.nodeId}`}>
                  {relation.direction === "outgoing" ? (
                    <>
                      Esta estrutura {relation.phrase} {other}
                    </>
                  ) : (
                    <>
                      {other} {relation.phrase} esta estrutura
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}

      {scales.length > 0 ? (
        <details className={styles.details}>
          <summary>Outras escalas</summary>
          <dl className={styles.scaleList}>
            {scales.map(({ label, destinations }) => (
              <div key={label}>
                <dt>{label}</dt>
                {destinations.map(({ nodeId, name }) => (
                  <dd key={nodeId}>
                    <button type="button" className={styles.link} onClick={() => actions.onGoToScale(nodeId)}>{name}</button>
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </details>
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

      <details className={styles.details}>
        <summary>Fontes, modelo e licença</summary>
        {structure.sources.length > 0 ? (
          <ul className={styles.list}>
            {structure.sources.map((source) => (
              <li key={source.citation}>
                {source.url ? (
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.citation}
                  </a>
                ) : (
                  source.citation
                )}
              </li>
            ))}
          </ul>
        ) : null}
        {structure.reviewStatus ? <p className={styles.meta}>Revisão científica: {structure.reviewStatus}.</p> : null}
        {representation ? <p className={styles.meta}>{representation}</p> : null}
        <CreditsSection credits={credits} />
      </details>
    </section>
  );
}

export function CreditsSection({ credits }: { readonly credits: readonly CreditView[] }) {
  return (
    <details className={styles.details}>
      <summary>Créditos dos modelos 3D</summary>
      <ul className={styles.list}>
        {credits.map((credit) => (
          <li key={credit.title} className={styles.credit}>
            <strong>{credit.title}</strong>
            <br />
            {credit.creators}. {credit.publisher}.{" "}
            <a href={credit.source.url} target="_blank" rel="noreferrer">
              {credit.source.label}
            </a>
            .{" "}
            {credit.license ? (
              <>
                Licença:{" "}
                <a href={credit.license.url} target="_blank" rel="noreferrer license">
                  {credit.license.label}
                </a>
                .
              </>
            ) : (
              "Obra original do BioScale; licença ainda não definida pelo proprietário."
            )}
            <br />
            {credit.origin === "bioscale"
              ? `Gerado pelo BioScale. ${credit.modifications.join(" ")}`.trim()
              : credit.modifications.length > 0
                ? `Modificações do BioScale: ${credit.modifications.join(" ")}`
                : "Arquivo original, sem modificações do BioScale."}
            {credit.notices.map((notice) => (
              <span key={notice}>
                <br />
                {notice}
              </span>
            ))}
          </li>
        ))}
      </ul>
    </details>
  );
}
