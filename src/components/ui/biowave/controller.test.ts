import { describe, expect, it } from "vitest";
import { mountBioWave, type BioWaveHandle, type BioWaveOptions } from "./controller";
import { drawLines, type WaveContext } from "./draw";
import { BIOWAVE_VARIANTS, createField } from "./field";
import { BIOWAVE_PRESETS } from "./parameters";
import { createSimulation } from "./simulation";

// O navegador real é ensaiado fora do Vitest (docs/design/BIOWAVE.md); aqui, o
// ciclo de vida do controlador contra um navegador mínimo, com relógio próprio.

/** EventTarget que conta ouvintes: o que fica depois de desmontar é vazamento. */
class CountingTarget extends EventTarget {
  listeners = 0;
  override addEventListener(...parameters: Parameters<EventTarget["addEventListener"]>): void {
    this.listeners++;
    super.addEventListener(...parameters);
  }
  override removeEventListener(...parameters: Parameters<EventTarget["removeEventListener"]>): void {
    this.listeners--;
    super.removeEventListener(...parameters);
  }
}

interface Call {
  readonly name: string;
  readonly values: readonly number[];
}

/** Contexto 2D que anota o que se desenha. */
function recordingContext(): { readonly context: WaveContext & { strokeStyle: string }; readonly calls: Call[] } {
  const calls: Call[] = [];
  const record =
    (name: string) =>
    (...values: number[]): void => {
      calls.push({ name, values });
    };
  const context = Object.fromEntries(
    ["beginPath", "clearRect", "clip", "moveTo", "quadraticCurveTo", "rect", "restore", "save", "setTransform", "stroke"].map(
      (name) => [name, record(name)],
    ),
  ) as unknown as WaveContext & { strokeStyle: string };
  return { context: Object.assign(context, { strokeStyle: "", lineWidth: 0, globalAlpha: 1 }), calls };
}

const TOKENS: Readonly<Record<string, string>> = {
  "--biowave-line-width": "0.9",
  "--biowave-line-opacity": "0.8",
  "--biowave-spacing": "15",
  "--biowave-undulation": "44",
  "--biowave-amplitude": "20",
  "--biowave-radius": "130",
  "--biowave-intensity": "0.85",
  "--biowave-drag": "0.3",
  "--biowave-stiffness": "13",
  "--biowave-damping": "0.68",
};

function browser() {
  const media = new Map<string, CountingTarget & { matches: boolean }>();
  const frames = new Map<number, (time: number) => void>();
  const size = { width: 800, height: 500 };
  const colors: Record<string, string> = { light: "#b8cdd4", dark: "#3b5763" };
  const observers = { resize: 0, mutation: 0 };
  let resized = () => {};
  let themed = () => {};
  let nextFrame = 1;
  let clock = 0;
  let theme = "light";

  const matchMedia = (query: string) => {
    let list = media.get(query);
    if (list === undefined) {
      list = Object.assign(new CountingTarget(), { matches: query.includes("any-hover") });
      media.set(query, list);
    }
    return list;
  };

  class FakeResizeObserver {
    constructor(callback: () => void) {
      resized = callback;
    }
    observe() {
      observers.resize++;
    }
    disconnect() {
      observers.resize--;
    }
  }
  class FakeMutationObserver {
    private readonly targets = new Set<unknown>();
    constructor(callback: () => void) {
      themed = callback;
    }
    observe(target: unknown) {
      this.targets.add(target);
      observers.mutation++;
    }
    disconnect() {
      observers.mutation -= this.targets.size;
      this.targets.clear();
    }
  }

  const view = Object.assign(new CountingTarget(), {
    matchMedia,
    devicePixelRatio: 1,
    performance: { now: () => clock },
    requestAnimationFrame: (callback: (time: number) => void) => {
      frames.set(nextFrame, callback);
      return nextFrame++;
    },
    cancelAnimationFrame: (id: number) => void frames.delete(id),
    getComputedStyle: () => ({
      getPropertyValue: (name: string) => (name === "--biowave-line-color" ? colors[theme]! : (TOKENS[name] ?? "")),
    }),
    ResizeObserver: FakeResizeObserver,
    MutationObserver: FakeMutationObserver,
  });
  const html = { hasAttribute: () => true, parentElement: null };
  const document = Object.assign(new CountingTarget(), { defaultView: view, visibilityState: "visible", documentElement: html });
  const container = {
    ownerDocument: document,
    parentElement: html,
    hasAttribute: () => false,
    getBoundingClientRect: () => ({ left: 0, top: 0, ...size }),
  };
  const { context, calls } = recordingContext();
  const canvas = { width: 300, height: 150, getContext: () => context };
  const source = new CountingTarget();

  const mount = (options: Partial<BioWaveOptions> = {}): BioWaveHandle =>
    mountBioWave(
      container as unknown as HTMLElement,
      canvas as unknown as HTMLCanvasElement,
      source as unknown as HTMLElement,
      { variant: "current", interactive: true, ...options },
    );

  return {
    mount,
    calls,
    canvas,
    context,
    view,
    listeners: () =>
      source.listeners + document.listeners + view.listeners + [...media.values()].reduce((sum, list) => sum + list.listeners, 0),
    observers,
    pendingFrames: () => frames.size,
    /** Executa quadros de 60 Hz; devolve quantos houve até não restar nenhum. */
    run(limit = 2000): number {
      let count = 0;
      while (frames.size > 0 && count < limit) {
        clock += 1000 / 60;
        const pending = [...frames.values()];
        frames.clear();
        pending.forEach((callback) => callback(clock));
        count++;
      }
      return count;
    },
    move(x: number, y: number, init: { pointerType?: string; buttons?: number } = {}) {
      source.dispatchEvent(Object.assign(new Event("pointermove"), { clientX: x, clientY: y, pointerType: "mouse", buttons: 0, ...init }));
    },
    leave: (type = "pointerleave") => source.dispatchEvent(new Event(type)),
    blur: () => view.dispatchEvent(new Event("blur")),
    hide(hidden: boolean) {
      document.visibilityState = hidden ? "hidden" : "visible";
      document.dispatchEvent(new Event("visibilitychange"));
    },
    setMedia(fragment: string, matches: boolean) {
      for (const [query, list] of media) {
        if (query.includes(fragment)) {
          list.matches = matches;
          list.dispatchEvent(new Event("change"));
        }
      }
    },
    preset: (query: string, matches: boolean) => void (matchMedia(query).matches = matches),
    resize(width: number, height: number) {
      Object.assign(size, { width, height });
      resized();
    },
    setTheme(name: "light" | "dark") {
      theme = name;
      themed();
    },
  };
}

describe("BioWave controller", () => {
  it("draws once and stays still until the cursor moves", () => {
    const page = browser();
    const wave = page.mount();
    expect(wave.activity()).toMatchObject({ running: false, interactive: true, draws: 1, frames: 0 });
    expect(page.pendingFrames()).toBe(0);
    expect(page.context.strokeStyle).toBe("#b8cdd4");
    expect(page.canvas).toMatchObject({ width: 800, height: 500 });
  });

  it("animates only between a movement and stillness", () => {
    const page = browser();
    const wave = page.mount();
    page.move(400, 250);
    expect(wave.activity().running).toBe(true);
    expect(page.run()).toBeLessThan(300);
    expect(wave.activity().running).toBe(false);
    expect(wave.activity().activePoints).toBeGreaterThan(0);

    page.leave();
    expect(page.run()).toBeLessThan(300);
    expect(wave.activity()).toMatchObject({ running: false, activePoints: 0 });
    expect(page.pendingFrames()).toBe(0);
  });

  it("schedules a single frame however many events arrive", () => {
    const page = browser();
    page.mount();
    for (let x = 0; x < 500; x++) {
      page.move(x, 250);
    }
    expect(page.pendingFrames()).toBe(1);
  });

  it("returns to rest when the pointer is cancelled or the window loses focus", () => {
    for (const interrupt of [(page: ReturnType<typeof browser>) => page.leave("pointercancel"), (page: ReturnType<typeof browser>) => page.blur()]) {
      const page = browser();
      const wave = page.mount();
      page.move(400, 250);
      page.run();
      interrupt(page);
      page.run();
      expect(wave.activity()).toMatchObject({ running: false, activePoints: 0 });
    }
  });

  it("ignores touch and dragging, which belong to the 3D camera", () => {
    const page = browser();
    const wave = page.mount();
    page.move(400, 250, { pointerType: "touch" });
    page.move(400, 250, { buttons: 1 });
    expect(wave.activity().running).toBe(false);
  });

  it("is static with reduced motion, without a cursor, or when asked to", () => {
    const reduced = browser();
    reduced.preset("(prefers-reduced-motion: reduce)", true);
    const touch = browser();
    touch.preset("(any-hover: hover)", false);
    const still = browser();
    for (const [page, wave] of [
      [reduced, reduced.mount()],
      [touch, touch.mount()],
      [still, still.mount({ interactive: false })],
    ] as const) {
      page.move(400, 250);
      expect(wave.activity()).toMatchObject({ interactive: false, running: false, draws: 1 });
    }
  });

  it("stops at once when reduced motion is turned on, and resumes when it is turned off", () => {
    const page = browser();
    const wave = page.mount();
    page.move(400, 250);
    page.run(5);
    page.setMedia("reduced-motion", true);
    expect(wave.activity()).toMatchObject({ running: false, interactive: false, activePoints: 0 });
    expect(page.pendingFrames()).toBe(0);
    page.setMedia("reduced-motion", false);
    expect(wave.activity().interactive).toBe(true);
  });

  it("suspends in a hidden page, at rest", () => {
    const page = browser();
    const wave = page.mount();
    page.move(400, 250);
    page.run(5);
    page.hide(true);
    expect(wave.activity()).toMatchObject({ running: false, activePoints: 0 });
    page.move(300, 250);
    expect(page.pendingFrames()).toBe(0);
    page.hide(false);
    page.move(300, 250);
    expect(page.pendingFrames()).toBe(1);
  });

  it("follows the size of its container, through 50 resizes, and ignores a notification without change", () => {
    const page = browser();
    const wave = page.mount();
    const { draws } = wave.activity();
    page.resize(800, 500);
    expect(wave.activity().draws).toBe(draws);
    for (let step = 1; step <= 50; step++) {
      page.move(400, 250);
      page.resize(800 - step * 4, 500 + step);
      expect(wave.activity()).toMatchObject({ running: false, activePoints: 0 });
    }
    expect(page.canvas).toMatchObject({ width: 600, height: 550 });
    expect(wave.activity().draws).toBe(draws + 50);
    expect(page.pendingFrames()).toBe(0);
  });

  it("redraws with the colors of the theme, through 20 changes", () => {
    const page = browser();
    page.mount();
    for (let change = 0; change < 20; change++) {
      page.setTheme(change % 2 === 0 ? "dark" : "light");
      expect(page.context.strokeStyle).toBe(change % 2 === 0 ? "#3b5763" : "#b8cdd4");
    }
  });

  it("applies new options without a new mount", () => {
    const page = browser();
    const wave = page.mount();
    const listeners = page.listeners();
    wave.update({ variant: "tide", interactive: true, color: "#123456", parameters: BIOWAVE_PRESETS.expressive });
    expect(page.context).toMatchObject({ strokeStyle: "#123456", lineWidth: BIOWAVE_PRESETS.expressive.lineWidth });
    expect(page.listeners()).toBe(listeners);
    wave.update({ variant: "tide", interactive: false });
    expect(wave.activity().interactive).toBe(false);
  });

  it("limits the memory of the canvas on dense and huge screens", () => {
    const dense = browser();
    dense.view.devicePixelRatio = 3;
    dense.mount();
    expect(dense.canvas.width).toBe(1600);
    const huge = browser();
    huge.view.devicePixelRatio = 2;
    huge.resize(7680, 4320);
    huge.mount();
    expect(huge.canvas.width * huge.canvas.height).toBeLessThanOrEqual(3840 * 2160 * 1.001);
  });

  it("leaves nothing behind, over 50 mounts and unmounts", () => {
    const page = browser();
    for (let cycle = 0; cycle < 50; cycle++) {
      const wave = page.mount();
      page.move(400, 250);
      page.run(3);
      wave.destroy();
      expect(page.pendingFrames()).toBe(0);
    }
    expect(page.listeners()).toBe(0);
    expect(page.observers).toEqual({ resize: 0, mutation: 0 });
    expect(page.canvas).toMatchObject({ width: 0, height: 0 });
  });
});

describe("BioWave drawing", () => {
  const field = createField(800, 500, BIOWAVE_VARIANTS.current, BIOWAVE_PRESETS.balanced);
  const style = { color: "#b8cdd4", lineWidth: 1, lineOpacity: 0.8 };
  const draw = (area?: Parameters<typeof drawLines>[4], pixelRatio = 1) => {
    const { context, calls } = recordingContext();
    drawLines(context, createSimulation(field), style, pixelRatio, area);
    return calls;
  };
  const count = (calls: readonly Call[], name: string) => calls.filter((call) => call.name === name).length;

  it("draws every line as one continuous curve, with a single stroke", () => {
    const calls = draw();
    expect(count(calls, "moveTo")).toBe(field.lines);
    expect(count(calls, "stroke")).toBe(1);
    // Todas as linhas, de um lado a outro da área.
    expect(count(calls, "quadraticCurveTo") / field.lines).toBeGreaterThan(field.width / field.step);
  });

  it("redraws only what passes through the changed area, clipped to whole device pixels", () => {
    const area = { left: 300.3, top: 200.6, right: 400.2, bottom: 260.1 };
    const calls = draw(area, 1.5);
    expect(count(calls, "quadraticCurveTo")).toBeLessThan(count(draw(), "quadraticCurveTo") / 4);
    const [left, top, width, height] = calls.find(({ name }) => name === "rect")!.values as [number, number, number, number];
    for (const edge of [left, top, left + width, top + height]) {
      expect((edge * 1.5) % 1).toBeCloseTo(0);
    }
    expect(left).toBeLessThanOrEqual(area.left);
    expect(left + width).toBeGreaterThanOrEqual(area.right);
    expect(count(calls, "clip")).toBe(1);
  });

  it("draws nothing for an area outside the surface", () => {
    expect(draw({ left: -90, top: -90, right: -10, bottom: -10 })).toEqual([]);
  });

  it("restores the context after each drawing", () => {
    const calls = draw();
    expect(count(calls, "save")).toBe(count(calls, "restore"));
  });
});
