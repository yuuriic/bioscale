import type { LayerGroup, VisualLayer } from "@/experience/scenes/scene-definition";
import type { LayerControllerState, LayerState } from "./layer-state";

export class UnknownLayerGroupError extends Error {
  readonly groupId: string;

  constructor(groupId: string) {
    super(`Layer group "${groupId}" does not exist in this layer configuration.`);
    this.name = "UnknownLayerGroupError";
    this.groupId = groupId;
  }
}

export class UnknownVisualLayerError extends Error {
  readonly layerId: string;

  constructor(layerId: string) {
    super(`Visual layer "${layerId}" does not exist in this layer configuration.`);
    this.name = "UnknownVisualLayerError";
    this.layerId = layerId;
  }
}

export class DuplicateVisualLayerError extends Error {
  readonly layerId: string;

  constructor(layerId: string) {
    super(`Visual layer "${layerId}" is declared more than once.`);
    this.name = "DuplicateVisualLayerError";
    this.layerId = layerId;
  }
}

/**
 * Estado lógico das VisualLayers de uma cena (ARCHITECTURE.md §13),
 * independente de framework. O rendering futuro interpretará este estado.
 *
 * Regras:
 * - começa com todas as layers visíveis, nenhuma transparente e nenhuma
 *   isolada, na ordem recebida; uma configuração vazia é válida;
 * - IDs repetidos na configuração lançam `DuplicateVisualLayerError`;
 * - operações com ID desconhecido lançam `UnknownVisualLayerError` sem
 *   alterar o estado;
 * - visibilidade, transparência e isolamento são independentes; isolar não
 *   altera visibilidade nem transparência;
 * - `setOpacity` é o controle contínuo das duas primeiras: 0 oculta e guarda o
 *   grau de antes, 1 é opaco, e entre eles a layer fica visível e transparente;
 * - operações sem efeito semântico preservam a referência do estado.
 *
 * Controla uma configuração por vez: a da construção ou a última recebida
 * por `applyLayers`. `reset` volta ao estado inicial da configuração atual.
 *
 * Grupos (Bloco 07B.3): a configuração pode trazer `LayerGroup`s (sistema ou
 * região). As operações de grupo alteram todas as layers do grupo numa única
 * mudança de estado (uma notificação no runtime):
 * - `showGroup`: torna visíveis as layers do grupo que são visíveis por
 *   padrão; as inicialmente ocultas (carregadas sob demanda) continuam como
 *   estão, exceto quando o grupo só tem layers inicialmente ocultas ou a
 *   chamada pede explicitamente todas as layers;
 * - `hideGroup`: oculta todas as layers do grupo;
 * - `setGroupTransparent`: aplica a transparência a todas as layers do grupo;
 * - `resetGroup`: restaura a visibilidade e a opacidade iniciais do grupo;
 * - `setGroupOpacity`: `setOpacity` em todas as layers do grupo;
 * - `isolateGroup`: isola o grupo (substitui o isolamento de uma layer);
 *   como no isolamento de uma layer, não altera visibilidade nem transparência.
 * Não valida SceneCapability: se a cena permite transparência ou isolamento
 * é política da coordenação da experiência.
 */
export class LayerController {
  #configuration: LayerConfiguration;
  #state: LayerControllerState;

  constructor(layers: readonly VisualLayer[], groups: readonly LayerGroup[] = []) {
    this.#configuration = createConfiguration(layers, groups);
    this.#state = this.#configuration.initial;
  }

  /** Snapshot imutável; permanece estável após mudanças posteriores. */
  getState(): LayerControllerState {
    return this.#state;
  }

  /**
   * Substitui a configuração por uma nova, em estado inicial: todas as
   * layers visíveis, nenhuma transparente, sem isolamento. Nenhum estado da
   * configuração anterior é preservado, mesmo para IDs iguais. Sempre produz
   * um novo estado, inclusive quando observavelmente igual ao atual.
   * IDs repetidos lançam `DuplicateVisualLayerError` sem alterar nada.
   */
  applyLayers(layers: readonly VisualLayer[], groups: readonly LayerGroup[] = []): void {
    const configuration = createConfiguration(layers, groups);
    this.#configuration = configuration;
    this.#state = configuration.initial;
  }

  setVisibility(layerId: string, visible: boolean): void {
    this.#updateLayer(layerId, "visible", visible);
  }

  setTransparent(layerId: string, transparent: boolean): void {
    this.#updateLayer(layerId, "transparent", transparent);
  }

  setOpacity(layerId: string, opacity: number): void {
    this.#updateOpacity([layerId], opacity);
  }

  isolate(layerId: string): void {
    const layer = this.#state.layers[this.#indexOf(layerId)]!;
    if (this.#state.isolatedLayerId === layerId || (this.#configuration.groupsById.size > 0 && !layer.visible)) {
      return;
    }
    this.#state = Object.freeze({ layers: this.#state.layers, isolatedLayerId: layerId });
  }

  clearIsolation(): void {
    if (this.#state.isolatedLayerId === undefined && this.#state.isolatedGroup === undefined) {
      return;
    }
    this.#state = Object.freeze({ layers: this.#state.layers });
  }

  showGroup(groupId: string, includeOptional = false): void {
    const group = this.#group(groupId);
    const defaults = group.defaultLayerIds ??
      group.layerIds.filter((id) => this.#configuration.initial.layers[this.#indexOf(id)]!.visible);
    this.#updateLayers(!includeOptional && defaults.length > 0 ? defaults : group.layerIds, "visible", true);
  }

  hideGroup(groupId: string): void {
    const { layerIds } = this.#group(groupId);
    if (this.#state.layers.some(({ layerId, visible }) => visible && !layerIds.includes(layerId))) {
      this.#updateLayers(layerIds, "visible", false);
    }
  }

  setGroupTransparent(groupId: string, transparent: boolean): void {
    this.#updateLayers(this.#group(groupId).layerIds, "transparent", transparent);
  }

  setGroupOpacity(groupId: string, opacity: number): void {
    this.#updateOpacity(this.#group(groupId).layerIds, opacity);
  }

  /**
   * Mostra todas as layers, sem isolamento. Uma envolvente opaca esconderia o
   * que se pediu para ver: ela fica transparente.
   */
  showAll(): void {
    const enclosing = this.#enclosingIds();
    this.clearIsolation();
    this.#commitChanged(this.#state.layers.map((layer) =>
      withChanges(layer, { visible: true, transparent: layer.transparent || enclosing.has(layer.layerId) })));
  }

  /** Oculta todas as layers, menos as que envolvem outras, que seguem como estão. */
  hideAll(): void {
    const enclosing = this.#enclosingIds();
    this.clearIsolation();
    this.#commitChanged(this.#state.layers.map((layer) =>
      enclosing.has(layer.layerId) ? layer : withChanges(layer, { visible: false })));
  }

  resetGroup(groupId: string): void {
    const members = new Set(this.#group(groupId).layerIds);
    const { layers } = this.#state;
    const nextLayers = layers.map((layer, i) => {
      const initial = this.#configuration.initial.layers[i]!;
      return members.has(layer.layerId) && !sameLayer(layer, initial) ? initial : layer;
    });
    const keepsVisibleLayer = nextLayers.some(({ visible }) => visible) || !layers.some(({ visible }) => visible);
    if (keepsVisibleLayer && nextLayers.some((layer, i) => layer !== layers[i])) this.#commitLayers(nextLayers);
  }

  isolateGroup(groupId: string): void {
    const group = this.#group(groupId);
    if (this.#state.isolatedGroup?.id === groupId ||
        !group.layerIds.some((id) => this.#state.layers[this.#indexOf(id)]!.visible)) {
      return;
    }
    this.#state = Object.freeze({
      layers: this.#state.layers,
      isolatedGroup: Object.freeze({ id: group.id, layerIds: group.layerIds }),
    });
  }

  /**
   * Volta ao estado inicial da configuração: sem isolamento, opacas e visíveis,
   * exceto as layers declaradas como inicialmente transparentes ou ocultas.
   */
  reset(): void {
    const { layers, isolatedLayerId, isolatedGroup } = this.#state;
    const initial = this.#configuration.initial.layers;
    const isInitial =
      isolatedLayerId === undefined &&
      isolatedGroup === undefined &&
      layers.every((layer, index) => sameLayer(layer, initial[index]!));
    if (!isInitial) {
      this.#state = this.#configuration.initial;
    }
  }

  #updateLayer(layerId: string, key: "visible" | "transparent", value: boolean): void {
    this.#updateLayers([layerId], key, value);
  }

  /** Altera várias layers numa única mudança de estado; IDs desconhecidos falham antes de qualquer mudança. */
  #updateLayers(layerIds: readonly string[], key: "visible" | "transparent", value: boolean): void {
    const indices = new Set(layerIds.map((id) => this.#indexOf(id)));
    const { layers } = this.#state;
    if ([...indices].every((index) => layers[index]![key] === value)) {
      return;
    }
    this.#commitLayers(layers.map((layer, i) => (indices.has(i) ? withChanges(layer, { [key]: value }) : layer)));
  }

  #updateOpacity(layerIds: readonly string[], opacity: number): void {
    if (!(opacity >= 0 && opacity <= 1)) {
      throw new RangeError(`Layer opacity must be between 0 and 1, received ${opacity}.`);
    }
    const indices = new Set(layerIds.map((id) => this.#indexOf(id)));
    const changes = opacity === 0
      ? { visible: false }
      : opacity === 1
        ? { visible: true, transparent: false }
        : { visible: true, transparent: true, opacity };
    this.#commitChanged(this.#state.layers.map((layer, i) => (indices.has(i) ? withChanges(layer, changes) : layer)));
  }

  #enclosingIds(): ReadonlySet<string> {
    return new Set(this.#state.layers.flatMap(({ enclosedBy }) => (enclosedBy === undefined ? [] : [enclosedBy])));
  }

  #commitChanged(layers: LayerState[]): void {
    if (layers.some((layer, i) => layer !== this.#state.layers[i])) {
      this.#commitLayers(layers);
    }
  }

  #commitLayers(layers: LayerState[]): void {
    const { isolatedLayerId, isolatedGroup } = this.#state;
    const keepLayer = isolatedLayerId !== undefined && (this.#configuration.groupsById.size === 0 ||
      layers[this.#indexOf(isolatedLayerId)]!.visible);
    const keepGroup = isolatedGroup?.layerIds.some((id) => layers[this.#indexOf(id)]!.visible);
    this.#state = Object.freeze({
      layers: Object.freeze(layers),
      ...(keepLayer ? { isolatedLayerId } : {}),
      ...(keepGroup ? { isolatedGroup } : {}),
    });
  }

  #group(groupId: string): LayerGroup {
    const group = this.#configuration.groupsById.get(groupId);
    if (group === undefined) {
      throw new UnknownLayerGroupError(groupId);
    }
    return group;
  }

  #indexOf(layerId: string): number {
    const index = this.#configuration.indexById.get(layerId);
    if (index === undefined) {
      throw new UnknownVisualLayerError(layerId);
    }
    return index;
  }
}

const sameLayer = (a: LayerState, b: LayerState) => a.visible === b.visible && a.transparent === b.transparent && a.opacity === b.opacity;

/** A mesma referência quando nada muda. Opaca, a layer não guarda grau de opacidade. */
function withChanges(layer: LayerState, changes: Partial<Pick<LayerState, "visible" | "transparent" | "opacity">>): LayerState {
  const { opacity, ...next } = { ...layer, ...changes };
  const kept = next.transparent ? opacity : undefined;
  return next.visible === layer.visible && next.transparent === layer.transparent && kept === layer.opacity
    ? layer
    : Object.freeze({ ...next, ...(kept === undefined ? {} : { opacity: kept }) });
}

interface LayerConfiguration {
  readonly indexById: ReadonlyMap<string, number>;
  readonly groupsById: ReadonlyMap<string, LayerGroup>;
  readonly initial: LayerControllerState;
}

/** Valida e copia uma configuração, sem efeitos: falha antes de qualquer troca. */
function createConfiguration(layers: readonly VisualLayer[], groups: readonly LayerGroup[]): LayerConfiguration {
  const indexById = new Map<string, number>();
  layers.forEach(({ id }, index) => {
    if (indexById.has(id)) {
      throw new DuplicateVisualLayerError(id);
    }
    indexById.set(id, index);
  });
  const initial: LayerControllerState = Object.freeze({
    layers: Object.freeze(
      layers.map(({ id, initiallyHidden, initiallyTransparent, enclosedBy }) =>
        Object.freeze({
          layerId: id,
          visible: initiallyHidden !== true,
          transparent: initiallyTransparent === true,
          ...(enclosedBy === undefined ? {} : { enclosedBy }),
        }),
      ),
    ),
  });
  const groupsById = new Map<string, LayerGroup>();
  for (const group of groups) {
    for (const layerId of group.layerIds) {
      if (!indexById.has(layerId)) {
        throw new UnknownVisualLayerError(layerId);
      }
    }
    groupsById.set(group.id, Object.freeze({
      ...group,
      layerIds: Object.freeze([...group.layerIds]),
      ...(group.defaultLayerIds === undefined ? {} : { defaultLayerIds: Object.freeze([...group.defaultLayerIds]) }),
    }));
  }
  return { indexById, groupsById, initial };
}
