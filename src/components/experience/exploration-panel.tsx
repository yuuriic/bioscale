import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/action/button";
import type {
  CameraMoveView,
  CameraView,
  CreditView,
  LayerGroupView,
  LayersView,
  LayerView,
  NavigationView,
  StructureView,
} from "./exploration-views";
import styles from "./exploration-panel.module.css";

/** Comandos da interface; a aplicação os liga ao ExperienceRuntime. */
export interface ExplorationActions {
  readonly onBack: () => void;
  readonly onReturnTo: (index: number) => void;
  readonly onExplore: (nodeId: string) => void;
  readonly onConsult: (nodeId: string) => void;
  readonly onClearSelection: () => void;
  readonly onSetVisibility: (layerId: string, visible: boolean) => void;
  readonly onSetTransparent: (layerId: string, transparent: boolean) => void;
  readonly onIsolate: (layerId: string | undefined) => void;
  /** Operações coletivas de um grupo de layers (sistema ou região). */
  readonly onShowGroup: (groupId: string, includeOptional?: boolean) => void;
  readonly onHideGroup: (groupId: string) => void;
  readonly onSetGroupTransparent: (groupId: string, transparent: boolean) => void;
  readonly onResetGroup: (groupId: string) => void;
  readonly onIsolateGroup: (groupId: string | undefined) => void;
  readonly onResetLayers: () => void;
  readonly onResetCamera: () => void;
  /** Alternativa por botões aos gestos de girar, aproximar e mover. */
  readonly onMoveCamera?: (move: CameraMoveView) => void;
  readonly onFocusGroup?: (groupId: string) => void;
  readonly onFrameModel?: () => void;
  readonly onFrameSelection?: () => void;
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
  readonly structure: StructureView | undefined;
  readonly layers: LayersView;
  readonly hints: InteractionHints;
  readonly camera?: CameraView | undefined;
  /** De onde se vê o modelo agora; à parte, para que a câmera não renderize o painel. */
  readonly orientation?: ReactNode;
  readonly credits: readonly CreditView[];
  readonly actions: ExplorationActions;
  /** Preferências de aparência, fornecidas pela aplicação. */
  readonly appearance?: ReactNode;
}

/**
 * Interface mínima de exploração (não é o design definitivo): navegação,
 * estrutura exibida, layers, câmera e créditos. Componente de apresentação:
 * recebe modelos prontos e comandos; não conhece runtime, grafo nem rendering.
 */
export function ExplorationPanel({
  navigation,
  structure,
  layers,
  hints,
  camera,
  orientation,
  credits,
  actions,
  appearance,
}: ExplorationPanelProps) {
  const keptFocus = useKeptFocus();
  return (
    <aside className={styles.panel} aria-label="Exploração" {...keptFocus}>
      <NavigationSection navigation={navigation} actions={actions} />
      {structure ? <StructureSection structure={structure} actions={actions} /> : null}
      {layers.layers.length > 0 ? (
        <LayersSection
          layers={layers}
          selectedNodeId={structure?.selected ? structure.nodeId : undefined}
          actions={actions}
        />
      ) : null}
      <CameraSection
        hints={hints}
        camera={camera}
        orientation={orientation}
        canMakeTransparent={layers.canMakeTransparent}
        actions={actions}
      />
      {appearance ? (
        <section className={styles.section} aria-labelledby="exploration-appearance">
          <h2 id="exploration-appearance" className={styles.heading}>
            Aparência
          </h2>
          {appearance}
        </section>
      ) : null}
      <CreditsSection credits={credits} />
    </aside>
  );
}

/**
 * Um comando pode remover ou desabilitar o próprio controle ("Limpar seleção",
 * "Ocultar", "Voltar" na primeira cena), e o navegador larga o foco no início
 * da página. Ele passa ao comando vizinho, se o controle ainda existe, ou ao
 * título da estrutura exibida.
 */
function useKeptFocus() {
  const focused = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const last = focused.current;
    if (last === null || (last.isConnected && !last.matches(":disabled"))) {
      return;
    }
    const neighbour = last.isConnected ? last.parentElement?.querySelector<HTMLElement>("button:enabled") : undefined;
    (neighbour ?? document.getElementById("exploration-structure"))?.focus();
  });
  return {
    onFocus: ({ target }: FocusEvent<HTMLElement>) => {
      focused.current = target;
    },
    onBlur: ({ target }: FocusEvent<HTMLElement>) => {
      // O foco perdido por remoção ou desabilitação continua a ser deste painel.
      if (target.isConnected && !target.matches(":disabled")) {
        focused.current = null;
      }
    },
  };
}

function NavigationSection({
  navigation,
  actions,
}: {
  readonly navigation: NavigationView;
  readonly actions: ExplorationActions;
}) {
  const { directDestination, relatedDestinations = [] } = navigation;
  const destinationButtons = relatedDestinations.map(({ nodeId, label }) => (
    <Button key={nodeId} onClick={() => actions.onExplore(nodeId)}>
      {label}
    </Button>
  ));
  const manyDestinations = relatedDestinations.length > 6;
  return (
    <section className={styles.section} aria-labelledby="exploration-location">
      <h2 id="exploration-location" className={styles.heading}>
        Cena atual: {navigation.locationName}
      </h2>
      {navigation.representation ? <p className={styles.meta}>{navigation.representation}</p> : null}
      <nav aria-label="Percurso">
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
      <div className={styles.actions}>
        <Button disabled={!navigation.canGoBack} onClick={actions.onBack}>
          Voltar
        </Button>
        {directDestination ? (
          <Button onClick={() => actions.onExplore(directDestination.nodeId)}>
            Ver mais de perto: {directDestination.name}
          </Button>
        ) : null}
        {manyDestinations ? null : destinationButtons}
      </div>
      {manyDestinations ? (
        <details className={styles.details}>
          <summary>Explorar sistemas anatômicos</summary>
          <div className={styles.actions}>{destinationButtons}</div>
        </details>
      ) : null}
    </section>
  );
}

function StructureSection({
  structure,
  actions,
}: {
  readonly structure: StructureView;
  readonly actions: ExplorationActions;
}) {
  return (
    <section className={styles.section} aria-labelledby="exploration-structure" aria-live="polite">
      <p className={styles.eyebrow}>{structure.selected ? "Estrutura selecionada" : "Você está explorando"}</p>
      <h2 id="exploration-structure" className={styles.heading} tabIndex={-1}>
        {structure.name}
      </h2>
      <p className={styles.meta}>{structure.level}</p>
      {structure.highlight ? <p className={styles.note}>{structure.highlight}</p> : null}
      {structure.summary ? <p>{structure.summary}</p> : null}
      {structure.characteristics.length > 0 ? (
        <ul className={styles.list}>
          {structure.characteristics.map((characteristic) => (
            <li key={characteristic}>{characteristic}</li>
          ))}
        </ul>
      ) : null}
      {structure.scale ? <p className={styles.meta}>{structure.scale}</p> : null}

      <div className={styles.actions}>
        {structure.exploration === "available" ? (
          <Button variant="primary" onClick={() => actions.onExplore(structure.nodeId)}>
            Explorar {structure.name}
          </Button>
        ) : null}
        {structure.exploration === "represented" ? (
          <p className={styles.note}>Esta estrutura aparece nesta cena, mas ainda não tem cena própria para explorar.</p>
        ) : null}
        {structure.exploration === "unavailable" ? (
          <p className={styles.note}>
            {structure.partlyShown
              ? "Esta estrutura ainda não tem cena própria para explorar."
              : "Representação visual ainda não disponível para esta estrutura."}
          </p>
        ) : null}
        {structure.canFrame && actions.onFrameSelection ? (
          <Button onClick={actions.onFrameSelection}>
            Enquadrar seleção
          </Button>
        ) : null}
        {structure.selected ? (
          <Button onClick={actions.onClearSelection}>
            Limpar seleção
          </Button>
        ) : null}
      </div>
      {structure.framing ? <p className={styles.note}>{structure.framing}</p> : null}

      {structure.relations.length > 0 ? (
        <>
          <h3 className={styles.subheading}>Relações declaradas</h3>
          <ul className={styles.list}>
            {structure.relations.map((relation) => {
              const other = (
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
        </>
      ) : null}

      {structure.sources.length > 0 ? (
        <details className={styles.details}>
          <summary>Fontes</summary>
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
          {structure.reviewStatus ? <p className={styles.meta}>Revisão científica: {structure.reviewStatus}.</p> : null}
        </details>
      ) : null}
    </section>
  );
}

function LayersSection({
  layers,
  selectedNodeId,
  actions,
}: {
  readonly layers: LayersView;
  readonly selectedNodeId: string | undefined;
  readonly actions: ExplorationActions;
}) {
  const { groups } = layers;
  return (
    <details className={styles.section} open>
      <summary className={styles.heading}>
        <h2>Camadas</h2>
      </summary>
      {groups === undefined ? (
        <ul className={styles.layers}>
          {layers.layers.map((layer) => (
            <LayerRow key={layer.id} layer={layer} layers={layers} selectedNodeId={selectedNodeId} actions={actions} />
          ))}
        </ul>
      ) : (
        <>
          {groups.systems.length > 0 ? <h3 className={styles.subheading}>Sistemas</h3> : null}
          {layers.isolatedGroupId !== undefined || layers.isolatedLayerId !== undefined ? (
            <p className={styles.meta}>O isolamento mostra apenas a região, o sistema ou a camada escolhida.</p>
          ) : null}
          <ul className={styles.groups}>
            {groups.systems.map((group) => (
              <li key={group.id}>
                <GroupControls group={group} layers={layers} actions={actions} />
              </li>
            ))}
          </ul>
          {groups.regions.length > 0 ? <h3 className={styles.subheading}>Regiões</h3> : null}
          <ul className={styles.groups}>
            {groups.regions.map((group) => (
              <li key={group.id}>
                <GroupControls group={group} layers={layers} actions={actions} />
                <details className={styles.details}>
                  <summary>Camadas de {group.label.toLocaleLowerCase("pt-BR")} ({group.total})</summary>
                  <ul className={styles.layers}>
                    {group.layers.map((layer) => (
                      <LayerRow
                        key={layer.id}
                        layer={layer}
                        layers={layers}
                        selectedNodeId={selectedNodeId}
                        actions={actions}
                      />
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </>
      )}
      <Button onClick={actions.onResetLayers}>
        Restaurar camadas
      </Button>
    </details>
  );
}

function LayerRow({
  layer,
  layers,
  selectedNodeId,
  actions,
}: {
  readonly layer: LayerView;
  readonly layers: LayersView;
  readonly selectedNodeId: string | undefined;
  readonly actions: ExplorationActions;
}) {
  return (
    <li>
      <span className={styles.layerName}>{layer.label}</span>
      <label>
        <input
          type="checkbox"
          checked={layer.visible}
          aria-label={`Visível: ${layer.label}`}
          onChange={(event) => actions.onSetVisibility(layer.id, event.target.checked)}
        />{" "}
        Visível
      </label>
      {layers.canMakeTransparent ? (
        <label>
          <input
            type="checkbox"
            checked={layer.transparent}
            aria-label={`Transparente: ${layer.label}`}
            onChange={(event) => actions.onSetTransparent(layer.id, event.target.checked)}
          />{" "}
          Transparente
        </label>
      ) : null}
      {layers.canIsolate ? (
        <Button
          // Isolar uma layer oculta não a mostra (ARCHITECTURE.md §17.4): só esconderia as demais.
          disabled={!layer.visible && !layer.isolated}
          aria-pressed={layer.isolated}
          aria-label={layer.isolated ? `Mostrar todas (sair do isolamento de ${layer.label})` : `Isolar ${layer.label}`}
          onClick={() => actions.onIsolate(layer.isolated ? undefined : layer.id)}
        >
          {layer.isolated ? "Mostrar todas" : "Isolar"}
        </Button>
      ) : null}
      {layer.structures && layer.structures.length > 0 ? (
        <LayerStructureList
          label={layer.label}
          structures={layer.structures}
          selectedNodeId={selectedNodeId}
          onConsult={actions.onConsult}
        />
      ) : null}
    </li>
  );
}

/**
 * Lista de estruturas de uma layer. Exibe a estrutura selecionada quando ela
 * está na lista: com a lista fechada, as setas do teclado partem da opção
 * exibida, e um valor fixo devolveria cada seta ao início.
 */
function LayerStructureList({ label, structures, selectedNodeId, onConsult }: {
  readonly label: string;
  readonly structures: NonNullable<LayerView["structures"]>;
  readonly selectedNodeId: string | undefined;
  readonly onConsult: ExplorationActions["onConsult"];
}) {
  const [open, setOpen] = useState(false);
  const select = useRef<HTMLSelectElement>(null);
  const shown = structures.find(({ nodeId }) => nodeId === selectedNodeId);
  // Selecionar troca o conteúdo acima da lista e desloca o painel; o controle em foco continua à vista.
  useEffect(() => {
    if (select.current !== null && select.current === document.activeElement) {
      select.current.scrollIntoView({ block: "nearest" });
    }
  }, [selectedNodeId]);
  return (
    <details className={styles.details} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Selecionar estrutura ({structures.length})</summary>
      {open ? (
        <select ref={select} className={styles.structureSelect} aria-label={`Selecionar estrutura em ${label}`} value={shown?.nodeId ?? ""}
          onChange={(event) => {
            const { value } = event.currentTarget;
            if (value !== "") onConsult(value);
          }}>
          <option value="" disabled>Escolha uma estrutura</option>
          {structures.map(({ nodeId, name }) => <option key={nodeId} value={nodeId}>{name}</option>)}
        </select>
      ) : null}
    </details>
  );
}

/**
 * Controles coletivos de um grupo (Bloco 07B.3). Cada botão diz no nome
 * acessível a que grupo se aplica; o estado agregado aparece em texto
 * ("3 de 5 camadas visíveis") e em `aria-pressed` ("mixed" quando parcial).
 */
function GroupControls({
  group,
  layers,
  actions,
}: {
  readonly group: LayerGroupView;
  readonly layers: LayersView;
  readonly actions: ExplorationActions;
}) {
  const labelId = `layer-group-${group.id}`;
  return (
    <div role="group" aria-labelledby={labelId} className={styles.group}>
      <span id={labelId} className={styles.layerName}>
        {group.label}
      </span>
      <span className={styles.meta}>
        {group.visibleCount} de {group.total} {group.total === 1 ? "camada visível" : "camadas visíveis"}
      </span>
      <div className={styles.actions}>
        <Button
          disabled={!group.canShow}
          aria-label={`Mostrar camadas padrão de ${group.label}`}
          onClick={() => actions.onShowGroup(group.id)}
        >
          Mostrar
        </Button>
        {group.canIncludeOptional ? (
          <Button aria-label={`Mostrar todas as camadas de ${group.label}`}
            onClick={() => actions.onShowGroup(group.id, true)}>
            Mostrar todas as camadas
          </Button>
        ) : null}
        <Button
          disabled={!group.canHide}
          aria-label={`Ocultar ${group.label}`}
          onClick={() => actions.onHideGroup(group.id)}
        >
          Ocultar
        </Button>
        {layers.canMakeTransparent ? (
          <Button
            aria-pressed={group.transparent}
            aria-label={`Transparente: ${group.label}`}
            onClick={() => actions.onSetGroupTransparent(group.id, group.transparent !== true)}
          >
            Transparente
          </Button>
        ) : null}
        {layers.canIsolate ? (
          <Button
            disabled={!group.canIsolate}
            aria-pressed={group.isolated}
            aria-label={group.isolated ? `Mostrar todas (sair do isolamento de ${group.label})` : `Isolar ${group.label}`}
            onClick={() => actions.onIsolateGroup(group.isolated ? undefined : group.id)}
          >
            {group.isolated ? "Mostrar todas" : "Isolar"}
          </Button>
        ) : null}
        <Button aria-label={`Restaurar ${group.label}`}
          disabled={!group.canRestore} onClick={() => actions.onResetGroup(group.id)}>
          Restaurar
        </Button>
        {group.canFocus !== undefined && actions.onFocusGroup ? (
          <Button aria-label={`Enquadrar ${group.label}`}
            disabled={!group.canFocus} onClick={() => actions.onFocusGroup?.(group.id)}>
            Enquadrar
          </Button>
        ) : null}
      </div>
    </div>
  );
}

const directions = (verb: string, move: (x: number, y: number) => CameraMoveView) => [
  { text: "Esquerda", name: `${verb} para a esquerda`, move: move(-1, 0) },
  { text: "Direita", name: `${verb} para a direita`, move: move(1, 0) },
  { text: "Cima", name: `${verb} para cima`, move: move(0, 1) },
  { text: "Baixo", name: `${verb} para baixo`, move: move(0, -1) },
];

/** Os mesmos movimentos dos gestos, um passo por vez (WCAG 2.1.1, 2.5.1 e 2.5.7). */
const CAMERA_MOVES: readonly {
  readonly label: string;
  readonly needs: "rotate" | "zoom";
  readonly steps: readonly { readonly text: string; readonly name: string; readonly move: CameraMoveView }[];
}[] = [
  { label: "Girar", needs: "rotate", steps: directions("Girar", (x, y) => ({ turn: [x, y] })) },
  {
    label: "Zoom",
    needs: "zoom",
    steps: [
      { text: "Aproximar", name: "Aproximar", move: { zoom: 1 } },
      { text: "Afastar", name: "Afastar", move: { zoom: -1 } },
    ],
  },
  { label: "Mover", needs: "rotate", steps: directions("Mover", (x, y) => ({ shift: [x, y] })) },
];

function CameraSection({
  hints,
  camera,
  orientation,
  canMakeTransparent,
  actions,
}: {
  readonly hints: InteractionHints;
  readonly camera: CameraView | undefined;
  readonly orientation: ReactNode;
  /** Só cenas com layers que podem ficar transparentes têm estruturas internas a revelar. */
  readonly canMakeTransparent: boolean;
  readonly actions: ExplorationActions;
}) {
  const instructions = [
    hints.rotate ? "arraste para girar" : undefined,
    hints.zoom ? "role ou pince para aproximar" : undefined,
    hints.rotate ? "arraste com o botão direito ou com dois dedos para reposicionar" : undefined,
    hints.select ? "clique ou toque numa estrutura para selecioná-la" : undefined,
  ].filter((text): text is string => text !== undefined);
  const moves = CAMERA_MOVES.filter(({ needs }) => hints[needs]);
  return (
    <section className={styles.section} aria-labelledby="exploration-camera">
      <h2 id="exploration-camera" className={styles.heading}>
        Visualização
      </h2>
      {instructions.length > 0 ? <p className={styles.meta}>{capitalize(instructions.join("; "))}.</p> : null}
      {hints.select && canMakeTransparent ? (
        <p className={styles.meta}>Torne uma camada transparente para selecionar as estruturas que ficam atrás dela.</p>
      ) : null}
      {orientation ? <p className={styles.meta}>{orientation}</p> : null}
      <div className={styles.actions}>
        {actions.onFrameModel ? <Button onClick={actions.onFrameModel}>Enquadrar modelo</Button> : null}
        <Button onClick={actions.onResetCamera}>
          Restaurar visualização
        </Button>
        {camera && actions.onPreviousView ? (
          <Button disabled={!camera.canReturn} onClick={actions.onPreviousView}>
            Voltar à vista de antes
          </Button>
        ) : null}
      </div>
      <p role="status" className={styles.meta}>{camera?.message}</p>
      {camera && actions.onShowView ? (
        <div role="group" aria-labelledby="exploration-views">
          <h3 id="exploration-views" className={styles.subheading}>Vistas</h3>
          <p className={styles.meta}>{camera.note}</p>
          <div className={styles.actions}>
            {camera.views.map(({ id, label }) => (
              <Button key={id} onClick={() => actions.onShowView?.(id)}>
                {label}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
      {actions.onMoveCamera && moves.length > 0 ? (
        <details className={styles.details}>
          <summary>Girar, aproximar e mover com botões</summary>
          {moves.map(({ label, steps }) => (
            <div key={label} role="group" aria-label={label} className={styles.actions}>
              <span className={styles.moveName} aria-hidden="true">{label}</span>
              {steps.map(({ text, name, move }) => (
                <Button key={name} aria-label={name}
                  onClick={() => actions.onMoveCamera?.(move)}>
                  {text}
                </Button>
              ))}
            </div>
          ))}
        </details>
      ) : null}
    </section>
  );
}

export function CreditsSection({ credits }: { readonly credits: readonly CreditView[] }) {
  return (
    <details className={styles.section}>
      <summary className={styles.heading}>
        <h2>Créditos dos modelos 3D</h2>
      </summary>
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

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
