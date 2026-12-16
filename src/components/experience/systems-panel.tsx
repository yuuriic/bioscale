import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button, IconButton } from "@/components/ui/action/button";
import { SegmentedControl } from "@/components/ui/action/group";
import { Slider } from "@/components/ui/form/slider";
import { Icon } from "@/components/ui/icon/icon";
import { chevronDownIcon, chevronRightIcon, eyeIcon, eyeOffIcon, isolateIcon, transparencyIcon } from "@/components/ui/icon/icons";
import type { ExplorationActions } from "./exploration-panel";
import type { EnclosingLayerView, LayerGroupView, LayersView, LayerView, NavigationView, StructureSearchEntry, UnavailableSystemView } from "./exploration-views";
import { StructureSearch } from "./structure-search";
import styles from "./systems-panel.module.css";

export interface SystemsPanelProps {
  readonly layers: LayersView;
  readonly destinations: NonNullable<NavigationView["relatedDestinations"]>;
  readonly selectedNodeId: string | undefined;
  readonly search: (query: string) => readonly StructureSearchEntry[];
  readonly actions: ExplorationActions;
}

/**
 * Painel de sistemas: o que o modelo mostra, uma linha por sistema (ou
 * região), com visibilidade e isolamento à mão e o resto dentro da linha. A
 * busca vem primeiro; a camada que envolve as outras, a pele, tem controle
 * próprio.
 */
export function SystemsPanel({ layers, destinations, selectedNodeId, search, actions }: SystemsPanelProps) {
  const { groups, enclosing } = layers;
  const [requested, setGrouping] = useState<"systems" | "regions" | "scenes">("systems");
  const hasSystems = groups === undefined ? layers.layers.length > 0 : groups.systems.length > 0;
  const options = [
    ...(hasSystems ? [{ value: "systems" as const, label: groups ? "Sistemas" : "Camadas" }] : []),
    ...(groups?.regions.length ? [{ value: "regions" as const, label: "Regiões" }] : []),
    ...(destinations.length ? [{ value: "scenes" as const, label: "Cenas" }] : []),
  ];
  const grouping = options.some(({ value }) => value === requested) ? requested : options[0]?.value;
  const shown = grouping === "regions" ? groups?.regions : groups?.systems;
  const isolated = isolatedName(layers);
  const panel = useRef<HTMLDivElement>(null);
  const row = { layers, selectedNodeId, actions };
  return (
    <>
      <div className={styles.content} ref={panel}>
        <StructureSearch search={search} onFind={actions.onFind} />
        {enclosing ? <EnclosingControls enclosing={enclosing} actions={actions} /> : null}
        {options.length > 1 && grouping ? (
          <SegmentedControl
            fill
            label="Agrupar por"
            name="layer-grouping"
            value={grouping}
            options={options}
            onChange={setGrouping}
          />
        ) : null}
        {isolated ? (
          <p className={styles.notice}>
            Só {isolated} aparece.{" "}
            <Button variant="ghost" onClick={() => {
              panel.current?.querySelector<HTMLElement>('input[type="radio"]:checked, input[type="search"]')?.focus();
              actions.onIsolate(undefined);
            }}>Sair do isolamento</Button>
          </p>
        ) : null}
        {grouping !== "scenes" && layers.layers.length > 0 ? (
          <>
            <ul className={styles.rows}>
              {groups === undefined
                ? layers.layers.map((layer) => <LayerRow key={layer.id} layer={layer} {...row} />)
                : shown?.map((group) => <GroupRow key={group.id} group={group} {...row} />)}
              {groups === undefined || grouping === "regions" ? null :
                groups.unavailable?.map((system) => <UnavailableRow key={system.id} system={system} destinations={destinations} actions={actions} />)}
            </ul>
            <p role="status" className={styles.notice} data-empty={!layers.empty || undefined}>
              {layers.empty ? "Nada está à vista. Mostre um sistema para continuar." : ""}
            </p>
          </>
        ) : null}
        {destinations.length > 0 ? (
          <section hidden={grouping !== "scenes"} className={styles.more} aria-label="Outras cenas">
            <ul className={styles.destinations}>
              {destinations.map(({ nodeId, label }) => (
                <li key={nodeId}>
                  <button type="button" className={styles.link} onClick={() => actions.onExplore(nodeId)}>{label}</button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      {layers.layers.length > 0 ? (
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

/** Linha que se abre: o nome é o botão que a abre, e as ações rápidas ficam ao lado. */
function Row({ name, detail, color, muted, quick, children }: {
  readonly name: string;
  readonly detail?: string | undefined;
  readonly color?: string | undefined;
  readonly muted: boolean;
  readonly quick: ReactNode;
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
  return (
    <li className={styles.row} data-muted={muted || undefined}>
      <div className={styles.head}>
        {children === undefined ? <span className={styles.title}>{title}</span> : (
          <button type="button" className={styles.title} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            <Icon icon={open ? chevronDownIcon : chevronRightIcon} size="small" />
            {title}
          </button>
        )}
        {quick}
      </div>
      {children === undefined ? null : <div id={id} className={styles.body} hidden={!open}>{open ? children : null}</div>}
    </li>
  );
}

function GroupRow({ group, layers, selectedNodeId, actions }: RowProps & { readonly group: LayerGroupView }) {
  const { id, label, availability, visibleCount, total } = group;
  const [first] = group.layers;
  return (
    <Row
      name={label}
      detail={availability?.kind === "partial" ? "Parcial" : undefined}
      color={group.color}
      muted={visibleCount === 0}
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

function UnavailableRow({ system: { id, label, note }, destinations, actions }: Pick<SystemsPanelProps, "actions" | "destinations"> & { readonly system: UnavailableSystemView }) {
  const destination = destinations.find(({ nodeId }) => nodeId === id + "-system");
  return (
    <Row name={label} detail={destination ? "Em outra cena" : "Indisponível neste modelo"} muted quick={null}>
      <p className={styles.note}>{note}</p>
      {destination && <button className={styles.link} type="button" onClick={() => actions.onExplore(destination.nodeId)}>{destination.label}</button>}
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
