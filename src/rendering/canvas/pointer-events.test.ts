import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { events as createPointerEvents, type EventManager, type RootStore } from "@react-three/fiber";
import { Object3D, PerspectiveCamera, Raycaster, Vector2, type Intersection } from "three";
import { describe, expect, it, vi } from "vitest";
import { CLICK_TOLERANCE_PX } from "@/rendering/selection/resolve-pick";
import { pointerEvents, UNUSED_EVENTS } from "./pointer-events";

const SRC = fileURLToPath(new URL("../../", import.meta.url));

/** Um objeto interativo e o estado do R3F que os eventos leem, com o raycast contado. */
function fixture(createEvents: (store: RootStore) => EventManager<HTMLElement>, hit = true) {
  const object = new Object3D() as Object3D & { __r3f: unknown };
  const onClick = vi.fn();
  const onPointerMissed = vi.fn();
  const raycaster = new Raycaster();
  const raycast = vi.spyOn(raycaster, "intersectObject")
    .mockImplementation(() => (hit ? [{ object, distance: 1 } as unknown as Intersection] : []));
  const state = {
    internal: { initialClick: [0, 0], initialHits: [] as Object3D[], interaction: [object], lastEvent: {}, capturedMap: new Map(), hovered: new Map() },
    camera: new PerspectiveCamera(),
    pointer: new Vector2(),
    size: { width: 100, height: 100 },
    raycaster,
    onPointerMissed,
    events: { enabled: true, priority: 1 } as Partial<EventManager<HTMLElement>>,
  };
  const store = { getState: () => state } as unknown as RootStore;
  object.__r3f = { root: store, eventCount: 1, handlers: { onClick } };
  const manager = createEvents(store);
  state.events = { ...manager, enabled: true, priority: 1 };
  const send = (name: string, x = 10, y = 10) =>
    (manager.handlers as unknown as Record<string, ((event: unknown) => void) | undefined>)[name]?.({ offsetX: x, offsetY: y });
  return { send, raycast, onClick, onPointerMissed, handlers: Object.keys(manager.handlers ?? {}) };
}

describe("pointerEvents", () => {
  it("raycasts once per click, where the R3F default does it for every event of the gesture", () => {
    const gesture = ["onPointerDown", "onPointerUp", "onClick"];
    const standard = fixture(createPointerEvents);
    gesture.forEach((name) => standard.send(name));
    expect(standard.raycast).toHaveBeenCalledTimes(3);
    expect(standard.onClick).toHaveBeenCalledTimes(1);

    const { send, raycast, onClick } = fixture(pointerEvents);
    gesture.forEach((name) => send(name));
    expect(raycast).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]?.[0]).toMatchObject({ delta: 0, distance: 1 });
  });

  it("does not raycast while zooming nor at the end of a camera drag", () => {
    const { send, raycast, onClick, onPointerMissed } = fixture(pointerEvents);
    for (let i = 0; i < 10; i += 1) send("onWheel");
    send("onPointerDown", 10, 10);
    send("onPointerUp", 80, 60);
    send("onClick", 80, 60);
    expect(raycast).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(onPointerMissed).not.toHaveBeenCalled();
  });

  it("keeps the click tolerance and reports a click on nothing", () => {
    const { send, onClick } = fixture(pointerEvents);
    send("onPointerDown", 10, 10);
    send("onClick", 10 + CLICK_TOLERANCE_PX, 10);
    expect(onClick).toHaveBeenCalledTimes(1);
    send("onClick", 11 + CLICK_TOLERANCE_PX, 10);
    expect(onClick).toHaveBeenCalledTimes(1);

    const empty = fixture(pointerEvents, false);
    empty.send("onPointerDown");
    empty.send("onClick");
    expect(empty.onPointerMissed).toHaveBeenCalledTimes(1);
  });

  it("drops no event that a scene object uses", () => {
    const { handlers } = fixture(pointerEvents);
    expect(handlers).toEqual(fixture(createPointerEvents).handlers.filter((name) => !(UNUSED_EVENTS as readonly string[]).includes(name)));
    const files = readdirSync(`${SRC}rendering`, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(readFileSync(`${SRC}rendering/${file}`, "utf8"), file)
        .not.toMatch(new RegExp(`\b(${UNUSED_EVENTS.join("|")}|onPointerDown|onPointerMove|onPointerOver|onPointerEnter)=`));
    }
  });
});
