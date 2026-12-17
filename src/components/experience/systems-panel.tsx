import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button, IconButton } from "@/components/ui/action/button";
import { SegmentedControl } from "@/components/ui/action/group";
import { Slider } from "@/components/ui/form/slider";
import { Icon } from "@/components/ui/icon/icon";
import { chevronDownIcon, chevronRightIcon, eyeIcon, eyeOffIcon, isolateIcon, transparencyIcon } from "@/components/ui/icon/icons";
import { CreditsSection } from "./credits-section";
import type { ExplorationActions } from "./exploration-panel";
import type {
  CreditView,
  ElsewhereView,
  EnclosingLayerView,
  LayerGroupView,
  LayersView,
  LayerView,
  SceneEntryView,
  ScenesView,
  StructureSearchEntry,
  UnavailableSystemView,
} from "./exploration-views";
import { StructureSearch } from "./structure-search";
import styles from "./systems-panel.module.css";

export type ExplorationTab = "systems" | "regions" | "scenes";

export interface SystemsPanelProps {
  readonly tab: ExplorationTab;
  readonly tabs: readonly { readonly value: ExplorationTab; readonly label: string }[];
  readonly onTab: (tab: ExplorationTab) => void;
  readonly layers: LayersView;
  readonly scenes: ScenesView;
  readonly selectedNodeId: string | undefined;
  readonly search: (query: string) => readonly StructureSearchEntry[];
  readonly credits: readonly CreditView[];
  readonly actions: ExplorationActions;
}

/**
 * Painel de exploração, à esquerda: Sistemas, Regiões e Cenas, três abas de um
 * mesmo controle. Sistemas e Regiões mostram o que o modelo da cena traz, com
 * visibilidade, isolamento e transparência; escolher uma região a põe em
 * foco e muda o contexto (câmera, sistemas e cenas). Cenas oferece primeiro as
 * cenas do que se explora agora e, abaixo, todas, em grupos. A busca vem
 * antes das abas; o controle da pele, antes das listas.
 */
export function SystemsPanel({ tab, tabs, onTab, layers, scenes, selectedNodeId, search, credits, actions }: SystemsPanelProps) {
  const { groups, enclosing } = layers;
  const hasLayers = layers.layers.length > 0;
  const regions = groups?.regions ?? [];
  const row = { layers, selectedNodeId, actions };
  const focused = groups?.regions.find(({ id }) => id === layers.focusedRegionId);
  const systems = (groups?.systems ?? []).filter(({ inRegion }) => focused === undefined || inRegion === true);
  // Sem grupos de sistema (cenas de um órgão, divididas só em regiões), a aba Sistemas lista as partes da cena.
  const byLayer = groups === undefined || groups.systems.length === 0;
  const isolated = isolatedName(layers);
  const panel = useRef<HTMLDivElement>(null);
  const focusPanelControl = () => {
    panel.current?.querySelector<HTMLElement>('input[type="search"]')?.focus();
  };
  return (
    <>
      <div className={styles.content} ref={panel}>
        <StructureSearch search={search} onFind={actions.onFind} />
        <div className={styles.tabs}>
          <SegmentedControl fill label="Explorar por" name="exploration-tab" value={tab} options={tabs} onChange={onTab} />
        </div>
        {tab === "scenes" ? <SceneList scenes={scenes} credits={credits} onOpen={actions.onExplore} /> : (
          <>
            {enclosing ? <EnclosingControls enclosing={enclosing} actions={actions} /> : null}
            {focused ? (
              <p className={styles.notice}>
                Em foco: {focused.label}.{" "}
                <Button variant="ghost" onClick={() => {
                  focusPanelControl();
                  actions.onFocusRegion(undefined);
                }}>Sair do foco</Button>
              </p>
            ) : null}
            {isolated ? (
              <p className={styles.notice}>
                Só {isolated} aparece.{" "}
                <Button variant="ghost" onClick={() => {
                  focusPanelControl();
                  actions.onIsolate(undefined);
                }}>Sair do isolamento</Button>
              </p>
            ) : null}
            {!hasLayers ? (
              <p className={styles.note}>Esta cena não tem camadas para mostrar ou ocultar.</p>
            ) : tab === "regions" && regions.length === 0 ? (
              <p className={styles.note}>Esta cena não divide o modelo em regiões. As partes dela estão na aba Sistemas.</p>
            ) : (
              <>
                {byLayer && tab === "systems" ? <h3 className={styles.listHeading}>Partes desta cena</h3> : null}
                <ul className={styles.rows}>
                  {tab === "regions"
                    ? regions.map((group) => <GroupRow key={group.id} group={group} focused={group.id === focused?.id} {...row} />)
                    : byLayer
                      ? layers.layers.map((layer) => <LayerRow key={layer.id} layer={layer} {...row} />)
                      : systems.map((group) => <GroupRow key={group.id} group={group} {...row} />)}
                  {groups === undefined || tab === "regions" || focused !== undefined ? null :
                    groups.unavailable?.map((system) => <ElsewhereRow key={system.id} system={system} onOpen={actions.onExplore} />)}
                </ul>
                <p role="status" className={styles.notice} data-empty={!layers.empty || undefined}>
                  {layers.empty ? "Nada está à vista. Mostre um sistema para continuar." : ""}
                </p>
              </>
            )}
          </>
        )}
      </div>
      {tab !== "scenes" && hasLayers ? (
        <div role="group" aria-label="Todas as camadas" className={styles.global}>
          <Button disabled={!layers.canShowAll} onClick={actions.onShowAll}>Mostrar todos</Button>
          <Button disabled={!layers.canHideAll} onClick={actions.onHideAll}>Ocultar todos</Button>
          <Button onClick={actions.onRestore}>Restaurar visualização</Button>
        </div>
      ) : null}
    </>
  );
}

function isolatedName({ layers, groups, isolatedLayerId, isolatedGroupId }: LayersView): string | undefined {
  return layers.find(({ id }) => id === isolatedLayerId)?.label ??
    [...(groups?.systems ?? []), ...(groups?.regions ?? [])].find(({ id }) => id === isolatedGroupId)?.label;
}

/** As cenas: as do contexto primeiro; depois todas, num grupo que se abre por vez. */
function SceneList({ scenes: { context, groups, comparisons }, credits, onOpen }: {
  readonly scenes: ScenesView;
  readonly credits: readonly CreditView[];
  readonly onOpen: (nodeId: string) => void;
}) {
  return (
    <div className={styles.scenes}>
      {context && context.scenes.length > 0 ? (
        <section aria-label={context.label}>
          <h3 className={styles.sceneHeading}>{context.label}</h3>
          <SceneEntries scenes={context.scenes} onOpen={onOpen} />
        </section>
      ) : null}
      {comparisons?.length ? (
        <section aria-label="Comparações experimentais">
          <h3 className={styles.sceneHeading}>Comparações experimentais</h3>
          <ul className={styles.sceneEntries}>
            {comparisons.map(({ href, label }) => <li key={href}><Link className={styles.scene} href={href} prefetch={false}><span className={styles.sceneName}>{label}</span></Link></li>)}
          </ul>
        </section>
      ) : null}
      <section aria-label="Todas as cenas">
        <h3 className={styles.sceneHeading}>Todas as cenas</h3>
        {groups.map(({ id, label, scenes, open }) => (
          <details key={id} className={styles.sceneGroup} open={open || undefined}>
            <summary>{label}</summary>
            <SceneEntries scenes={scenes} onOpen={onOpen} />
          </details>
        ))}
      </section>
      <CreditsSection credits={credits} />
    </div>
  );
}

function SceneEntries({ scenes, onOpen }: { readonly scenes: readonly SceneEntryView[]; readonly onOpen: (nodeId: string) => void }) {
  return (
    <ul className={styles.sceneEntries}>
      {scenes.map(({ nodeId, label, note, current }) => (
        <li key={nodeId}>
          <button
            type="button"
            className={styles.scene}
            aria-current={current ? "page" : undefined}
            disabled={current}
            onClick={() => onOpen(nodeId)}
          >
            <span className={styles.sceneName}>{label}</span>
            {current ? <span className={styles.detail}>Cena atual</span> : note ? <span className={styles.detail}>{note}</span> : null}
          </button>
        </li>
      ))}
    </ul>
  );
}

const percent = (opacity: number) => Math.round(opacity * 100);
const asPercent = (value: number) => `${value}%`;

function EnclosingControls({ enclosing: { id, label, mode, opacity }, actions }: {
  readonly enclosing: EnclosingLayerView;
  readonly actions: ExplorationActions;
}) {
  const name = label.toLocaleLowerCase("pt-BR");
  return (
    <section className={styles.enclosing} aria-label={label}>
      <div className={styles.enclosingHead}>
        <h3 className={styles.enclosingName}>{label}</h3>
        <SegmentedControl
          fill
          label={label}
          name="enclosing-layer"
          value={mode}
          options={[{ value: "opaque", label: "Opaca" }, { value: "transparent", label: "Transparente" }, { value: "hidden", label: "Oculta" }]}
          onChange={(value) => {
            if (value === "hidden") {
              actions.onSetVisibility(id, false);
            } else if (value === "opaque") {
              actions.onSetOpacity(id, 1);
            } else {
              actions.onSeeThrough(id);
            }
          }}
        />
      </div>
      <Slider
        label={`Opacidade da ${name}`}
        min={0}
        max={100}
        step={5}
        value={mode === "hidden" ? 0 : percent(opacity)}
        format={asPercent}
        onValue={(value) => actions.onSetOpacity(id, value / 100)}
      />
      {mode === "opaque" ? (
        <p className={styles.note}>O que está dentro aparece quando a {name} fica transparente ou oculta.</p>
      ) : null}
    </section>
  );
}

interface RowProps {
  readonly layers: LayersView;
  readonly selectedNodeId: string | undefined;
  readonly actions: ExplorationActions;
}

/**
 * Linha que se abre. Sem `onChoose`, o nome é o botão que a abre; com ele (as
 * regiões), o nome escolhe e uma seta à parte abre. As ações rápidas ficam ao lado.
 */
function Row({ name, detail, color, muted, quick, onChoose, chosen, children }: {
  readonly name: string;
  readonly detail?: string | undefined;
  readonly color?: string | undefined;
  readonly muted: boolean;
  readonly quick: ReactNode;
  readonly onChoose?: (() => void) | undefined;
  readonly chosen?: boolean | undefined;
  readonly children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const title = (
    <>
      {color === undefined ? null : <span className={styles.dot} style={{ background: color }} aria-hidden="true" />}
      <span className={styles.name}>
        {name}
        {detail === undefined ? null : <span className={styles.detail}>{detail}</span>}
      </span>
    </>
  );
  const expand = children === undefined ? null : onChoose === undefined ? (
    <button type="button" className={styles.title} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      <Icon icon={open ? chevronDownIcon : chevronRightIcon} size="small" />
      {title}
    </button>
  ) : (
    <>
      <IconButton
        icon={open ? chevronDownIcon : chevronRightIcon}
        label={`${open ? "Fechar" : "Abrir"} ${name}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      />
      <button type="button" className={styles.title} aria-pressed={chosen === true} onClick={onChoose}>{title}</button>
    </>
  );
  return (
    <li className={styles.row} data-muted={muted || undefined} data-chosen={chosen || undefined}>
      <div className={styles.head}>
        {expand ?? <span className={styles.title}>{title}</span>}
        {quick}
      </div>
      {children === undefined ? null : <div id={id} className={styles.body} hidden={!open}>{open ? children : null}</div>}
    </li>
  );
}

function GroupRow({ group, layers, selectedNodeId, actions, focused }: RowProps & {
  readonly group: LayerGroupView;
  readonly focused?: boolean | undefined;
}) {
  const { id, label, availability, visibleCount, total, elsewhere = [] } = group;
  const [first] = group.layers;
  const region = group.kind === "region";
  return (
    <Row
      name={label}
      detail={group.loading ? "Carregando…" : availability?.kind === "partial" ? "Parcial" : undefined}
      color={group.color}
      muted={visibleCount === 0}
      onChoose={region ? () => actions.onFocusRegion(focused ? undefined : id) : undefined}
      chosen={region ? focused === true : undefined}
      quick={
        <>
          {layers.canIsolate ? (
            <IconButton
              icon={isolateIcon}
              label={`Isolar ${label}`}
              aria-pressed={group.isolated}
              disabled={!group.canIsolate}
              onClick={() => actions.onIsolateGroup(group.isolated ? undefined : id)}
            />
          ) : null}
          <IconButton
            icon={visibleCount > 0 ? eyeIcon : eyeOffIcon}
            label={`${group.canShow ? "Mostrar" : "Ocultar"} ${label}`}
            disabled={!group.canShow && !group.canHide}
            onClick={() => (group.canShow ? actions.onShowGroup(id) : actions.onHideGroup(id))}
          />
        </>
      }
    >
      {availability ? <p className={styles.note}>{availability.note}</p> : null}
      <Elsewhere elsewhere={elsewhere} onOpen={actions.onExplore} />
      {layers.canMakeTransparent ? (
        <Slider
          label="Opacidade"
          aria-label={`Opacidade de ${label}`}
          min={0}
          max={100}
          step={5}
          value={visibleCount === 0 ? 0 : percent(group.opacity)}
          format={asPercent}
          onValue={(value) => {
            if (value > 0 || group.canHide) {
              actions.onSetGroupOpacity(id, value / 100);
            }
          }}
        />
      ) : null}
      <div role="group" aria-label={label} className={styles.actions}>
        <Button aria-label={`Restaurar ${label}`} disabled={!group.canRestore} onClick={() => actions.onResetGroup(id)}>Restaurar</Button>
      </div>
      {total === 1 && first !== undefined ? (
        <LayerStructures layer={first} selectedNodeId={selectedNodeId} actions={actions} />
      ) : (
        <ul className={styles.rows}>
          {group.layers.map((layer) => (
            <LayerRow key={layer.id} layer={layer} layers={layers} selectedNodeId={selectedNodeId} actions={actions} />
          ))}
        </ul>
      )}
    </Row>
  );
}

/** Onde ver o que falta aqui: cenas de outro modelo, que não se sobrepõem a este. */
function Elsewhere({ elsewhere, onOpen }: { readonly elsewhere: readonly ElsewhereView[]; readonly onOpen: (nodeId: string) => void }) {
  return elsewhere.length === 0 ? null : (
    <div role="group" aria-label="Em outras cenas" className={styles.elsewhere}>
      {elsewhere.map(({ nodeId, label }) => (
        <Button key={nodeId} variant="ghost" onClick={() => onOpen(nodeId)}>Abrir {label}</Button>
      ))}
    </div>
  );
}

/** Um sistema que o modelo desta cena não traz, mas que outra cena mostra: não é indisponível. */
function ElsewhereRow({ system: { label, note, elsewhere }, onOpen }: {
  readonly system: UnavailableSystemView;
  readonly onOpen: (nodeId: string) => void;
}) {
  return (
    <Row name={label} detail="Em outra cena" muted quick={null}>
      <p className={styles.note}>{note}</p>
      <Elsewhere elsewhere={elsewhere} onOpen={onOpen} />
    </Row>
  );
}

function LayerRow({ layer, layers, selectedNodeId, actions }: RowProps & { readonly layer: LayerView }) {
  const { id, label } = layer;
  return (
    <Row
      name={label}
      muted={!layer.visible}
      quick={
        <>
          {layers.canMakeTransparent ? (
            <IconButton
              icon={transparencyIcon}
              label={`Transparente: ${label}`}
              aria-pressed={layer.transparent}
              onClick={() => actions.onSetTransparent(id, !layer.transparent)}
            />
          ) : null}
          {layers.canIsolate ? (
            <IconButton
              icon={isolateIcon}
              label={`Isolar ${label}`}
              aria-pressed={layer.isolated}
              // Isolar uma layer oculta não a mostra (ARCHITECTURE.md §17.4): só esconderia as demais.
              disabled={!layer.visible && !layer.isolated}
              onClick={() => actions.onIsolate(layer.isolated ? undefined : id)}
            />
          ) : null}
          <IconButton
            icon={layer.visible ? eyeIcon : eyeOffIcon}
            label={`${layer.visible ? "Ocultar" : "Mostrar"} ${label}`}
            onClick={() => actions.onSetVisibility(id, !layer.visible)}
          />
        </>
      }
    >
      {layer.structures && layer.structures.length > 0
        ? <LayerStructures layer={layer} selectedNodeId={selectedNodeId} actions={actions} />
        : undefined}
    </Row>
  );
}

/**
 * Lista de estruturas de uma layer. Exibe a estrutura selecionada quando ela
 * está na lista: com a lista fechada, as setas do teclado partem da opção
 * exibida, e um valor fixo devolveria cada seta ao início.
 */
function LayerStructures({ layer: { label, structures = [] }, selectedNodeId, actions }: {
  readonly layer: LayerView;
  readonly selectedNodeId: string | undefined;
  readonly actions: ExplorationActions;
}) {
  const select = useRef<HTMLSelectElement>(null);
  const shown = structures.find(({ nodeId }) => nodeId === selectedNodeId);
  // Selecionar troca o conteúdo da interface; o controle em foco continua à vista.
  useEffect(() => {
    if (select.current !== null && select.current === document.activeElement) {
      select.current.scrollIntoView({ block: "nearest" });
    }
  }, [selectedNodeId]);
  return structures.length === 0 ? null : (
    <select ref={select} className={styles.select} aria-label={`Selecionar estrutura em ${label}`} value={shown?.nodeId ?? ""}
      onChange={(event) => {
        const { value } = event.currentTarget;
        if (value !== "") {
          actions.onConsult(value);
        }
      }}>
      <option value="" disabled>Selecionar estrutura</option>
      {structures.map(({ nodeId, name }) => <option key={nodeId} value={nodeId}>{name}</option>)}
    </select>
  );
}
