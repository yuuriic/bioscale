import { events as createPointerEvents, type EventManager, type RootStore } from "@react-three/fiber";
import { CLICK_TOLERANCE_PX } from "@/rendering/selection/resolve-pick";

/**
 * Eventos do Canvas que nenhum objeto da cena escuta. Os controles de câmera
 * têm os seus próprios ouvintes no elemento e não dependem destes.
 */
export const UNUSED_EVENTS = ["onWheel", "onPointerUp", "onDoubleClick", "onContextMenu"] as const;

/**
 * Eventos do R3F, com um raycast por clique e nenhum fora dele (§17.7).
 *
 * Por padrão, o R3F intersecta todos os objetos interativos a cada
 * pressionar, soltar, clique e passo da rolagem, com ou sem ouvintes. Só o
 * clique usa o resultado aqui, e no atlas completo cada raycast passa de
 * 70 ms. Então:
 * - os eventos sem ouvintes não são registrados;
 * - pressionar só guarda a posição. A lista de objetos sob o ponteiro, que o
 *   R3F usaria para exigir o mesmo alvo ao soltar, fica com todos: a
 *   distância do gesto já garante que o clique aconteceu onde começou;
 * - o clique que encerra um arraste da câmera, que seria descartado adiante,
 *   não chega ao raycast.
 */
export function pointerEvents(store: RootStore): EventManager<HTMLElement> {
  const manager = createPointerEvents(store);
  const original = manager.handlers;
  if (original === undefined) {
    return manager;
  }
  const handlers: typeof original = {
    ...original,
    onPointerDown: (event) => {
      const { internal } = store.getState();
      const { offsetX, offsetY } = event as PointerEvent;
      internal.initialClick = [offsetX, offsetY];
      internal.initialHits = [...internal.interaction];
    },
    onClick: (event) => {
      const [x, y] = store.getState().internal.initialClick;
      const { offsetX, offsetY } = event as MouseEvent;
      // A mesma conta do R3F para `event.delta`.
      if (Math.round(Math.hypot(offsetX - x, offsetY - y)) <= CLICK_TOLERANCE_PX) {
        original.onClick(event);
      }
    },
  };
  for (const name of UNUSED_EVENTS) {
    Reflect.deleteProperty(handlers, name);
  }
  return { ...manager, handlers };
}
