import type { Pointer } from "./deformation";
import { drawLines, type LineStyle } from "./draw";
import { BIOWAVE_VARIANTS, createField, type BioWaveVariant } from "./field";
import { clampParameters, type BioWaveParameters } from "./parameters";
import { createSimulation, type Rect, type Simulation } from "./simulation";

/** Densidade máxima do Canvas: acima de 2, o ganho não se vê em linhas finas. */
const MAX_PIXEL_RATIO = 2;
/** Limite de pixels do Canvas (4K); em telas maiores, a densidade diminui. */
const MAX_PIXELS = 3840 * 2160;
/** Em telas sem cursor, linhas mais afastadas. */
const STATIC_SPACING = 1.25;
/** Constante de tempo da velocidade do cursor; abaixo do limite, ele está parado. */
const VELOCITY_DECAY = 0.08;
const STILL_SPEED = 2;

export interface BioWaveOptions {
  readonly variant: BioWaveVariant;
  /** Parâmetros que substituem os tokens `--biowave-*` do tema. */
  readonly parameters?: Partial<BioWaveParameters> | undefined;
  /** Cor que substitui `--biowave-line-color`. */
  readonly color?: string | undefined;
  /** `false` desenha as linhas sem reagir ao cursor. */
  readonly interactive: boolean;
}

export interface BioWaveActivity {
  /** Há um ciclo de animação em curso. */
  readonly running: boolean;
  /** A superfície reage ao cursor nesta tela e com estas preferências. */
  readonly interactive: boolean;
  /** Quadros desenhados desde a montagem, animados ou não. */
  readonly draws: number;
  /** Quadros animados e tempo de JavaScript gasto neles, em ms. */
  readonly frames: number;
  readonly frameTime: number;
  readonly longestFrame: number;
  readonly points: number;
  readonly activePoints: number;
}

export interface BioWaveHandle {
  readonly update: (options: BioWaveOptions) => void;
  readonly activity: () => BioWaveActivity;
  readonly destroy: () => void;
}

const TOKENS: Readonly<Record<keyof BioWaveParameters, string>> = {
  lineWidth: "--biowave-line-width",
  lineOpacity: "--biowave-line-opacity",
  spacing: "--biowave-spacing",
  undulation: "--biowave-undulation",
  amplitude: "--biowave-amplitude",
  radius: "--biowave-radius",
  intensity: "--biowave-intensity",
  drag: "--biowave-drag",
  stiffness: "--biowave-stiffness",
  damping: "--biowave-damping",
};

/**
 * Liga o BioWave a um elemento: mede, desenha, escuta o cursor e limpa tudo em
 * `destroy`. Fora do React, porque nenhum movimento do cursor deve provocar um
 * render.
 *
 * O Canvas é decorativo e não recebe eventos (`pointer-events: none`); o
 * cursor é observado em `source`, um ancestral que contém a interface. Os
 * ouvintes são passivos e nunca cancelam nada: seleção, câmera, rolagem e
 * controles não percebem a superfície.
 *
 * Desenha sob demanda. O ciclo de `requestAnimationFrame` só existe entre um
 * movimento do cursor e a estabilização; parado, não há quadros.
 */
export function mountBioWave(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  source: HTMLElement,
  initial: BioWaveOptions,
): BioWaveHandle {
  const document = container.ownerDocument;
  const view = document.defaultView!;
  const context = canvas.getContext("2d");
  const reducedMotion = view.matchMedia("(prefers-reduced-motion: reduce)");
  const hover = view.matchMedia("(any-hover: hover)");

  let options = initial;
  let parameters = clampParameters(readParameters());
  let style = readStyle();
  let simulation: Simulation = createSimulation(createField(0, 0, BIOWAVE_VARIANTS[options.variant], parameters));
  let pixelRatio = 1;
  let listening = false;
  let density: MediaQueryList | undefined;

  let frame: number | undefined;
  let lastTime: number | undefined;
  // Só a posição do último evento: é lida uma vez por quadro.
  let clientX = 0;
  let clientY = 0;
  let inside = false;
  let pointer: Pointer | undefined;

  let draws = 0;
  let frames = 0;
  let frameTime = 0;
  let longestFrame = 0;

  function readParameters(): BioWaveParameters {
    const computed = view.getComputedStyle(container);
    const values = Object.fromEntries(
      Object.entries(TOKENS).map(([name, token]) => [name, Number.parseFloat(computed.getPropertyValue(token))]),
    ) as unknown as BioWaveParameters;
    const defined = Object.fromEntries(
      Object.entries(options.parameters ?? {}).filter(([, value]) => value !== undefined),
    );
    return { ...values, ...defined };
  }

  function readStyle(): LineStyle {
    const color = options.color ?? view.getComputedStyle(container).getPropertyValue("--biowave-line-color").trim();
    return { color, lineWidth: parameters.lineWidth, lineOpacity: parameters.lineOpacity };
  }

  function canInteract(): boolean {
    return options.interactive && hover.matches && !reducedMotion.matches;
  }

  /** Mede a área, refaz as linhas e desenha tudo. Interrompe qualquer deformação. */
  function rebuild(): void {
    stop();
    inside = false;
    pointer = undefined;
    parameters = clampParameters(readParameters());
    style = readStyle();
    const { width, height } = container.getBoundingClientRect();
    watchDensity();
    pixelRatio = Math.min(view.devicePixelRatio, MAX_PIXEL_RATIO, Math.sqrt(MAX_PIXELS / Math.max(1, width * height)));
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    const spacing = parameters.spacing * (hover.matches ? 1 : STATIC_SPACING);
    simulation = createSimulation(
      createField(width, height, BIOWAVE_VARIANTS[options.variant], { spacing, undulation: parameters.undulation }),
    );
    draw();
    listen();
  }

  function draw(area?: Rect): void {
    if (context === null) {
      return;
    }
    drawLines(context, simulation, style, pixelRatio, area);
    draws++;
  }

  function start(): void {
    if (frame === undefined && document.visibilityState !== "hidden") {
      lastTime = undefined;
      frame = view.requestAnimationFrame(tick);
    }
  }

  function stop(): void {
    if (frame !== undefined) {
      view.cancelAnimationFrame(frame);
      frame = undefined;
    }
  }

  function tick(time: number): void {
    const began = view.performance.now();
    frame = undefined;
    // No primeiro quadro não há intervalo anterior: usa-se o de uma tela comum.
    const seconds = lastTime === undefined ? 1 / 60 : Math.max(0, time - lastTime) / 1000;
    lastTime = time;
    followPointer(seconds);
    const { moving, dirty } = simulation.step(seconds, pointer, parameters);
    if (dirty !== undefined) {
      draw(dirty);
    }
    const pointerMoving = pointer !== undefined && (pointer.velocityX !== 0 || pointer.velocityY !== 0);
    if (moving || pointerMoving) {
      frame = view.requestAnimationFrame(tick);
    } else if (simulation.activeCount() === 0) {
      // De volta ao repouso: o desenho completo apaga qualquer diferença de suavização dos parciais.
      draw();
    }
    const elapsed = view.performance.now() - began;
    frames++;
    frameTime += elapsed;
    longestFrame = Math.max(longestFrame, elapsed);
  }

  /** Posição do cursor na superfície e sua velocidade, que decai quando ele para. */
  function followPointer(seconds: number): void {
    if (!inside) {
      pointer = undefined;
      return;
    }
    const { left, top } = container.getBoundingClientRect();
    const x = clientX - left;
    const y = clientY - top;
    const keep = Math.exp(-seconds / VELOCITY_DECAY);
    let velocityX = 0;
    let velocityY = 0;
    if (pointer !== undefined && seconds > 0) {
      velocityX = pointer.velocityX * keep + ((x - pointer.x) / seconds) * (1 - keep);
      velocityY = pointer.velocityY * keep + ((y - pointer.y) / seconds) * (1 - keep);
      if (Math.hypot(velocityX, velocityY) < STILL_SPEED) {
        velocityX = 0;
        velocityY = 0;
      }
    }
    pointer = { x, y, velocityX, velocityY };
  }

  function onPointerMove(event: PointerEvent): void {
    // Toque rola, pinça e gira o modelo; um botão pressionado arrasta a câmera ou seleciona texto.
    if (event.pointerType === "touch" || event.buttons !== 0) {
      onPointerGone();
      return;
    }
    clientX = event.clientX;
    clientY = event.clientY;
    inside = true;
    start();
  }

  /** O cursor saiu, foi cancelado ou a janela perdeu o foco: as linhas voltam ao repouso. */
  function onPointerGone(): void {
    if (inside) {
      inside = false;
      start();
    }
  }

  function onVisibility(): void {
    if (document.visibilityState === "hidden") {
      stop();
      inside = false;
      pointer = undefined;
      if (simulation.reset()) {
        draw();
      }
    }
  }

  function listen(): void {
    const should = canInteract();
    if (should === listening) {
      return;
    }
    listening = should;
    const passive = { passive: true } as const;
    if (should) {
      source.addEventListener("pointermove", onPointerMove, passive);
      source.addEventListener("pointerleave", onPointerGone, passive);
      source.addEventListener("pointercancel", onPointerGone, passive);
      view.addEventListener("blur", onPointerGone, passive);
    } else {
      source.removeEventListener("pointermove", onPointerMove);
      source.removeEventListener("pointerleave", onPointerGone);
      source.removeEventListener("pointercancel", onPointerGone);
      view.removeEventListener("blur", onPointerGone);
    }
  }

  /** Uma janela pode passar a um monitor de outra densidade sem mudar de tamanho. */
  function watchDensity(): void {
    density?.removeEventListener("change", rebuild);
    density = view.matchMedia(`(resolution: ${view.devicePixelRatio}dppx)`);
    density.addEventListener("change", rebuild);
  }

  function onResize(): void {
    const { width, height } = container.getBoundingClientRect();
    if (width !== simulation.field.width || height !== simulation.field.height) {
      rebuild();
    }
  }

  const resize = new view.ResizeObserver(onResize);
  resize.observe(container);
  // O tema muda por atributo em algum ancestral; as cores e os tokens são relidos.
  const theme = new view.MutationObserver(rebuild);
  for (let element: Element | null = container; element !== null; element = element.parentElement) {
    if (element.hasAttribute("data-theme") || element === document.documentElement) {
      theme.observe(element, { attributes: true, attributeFilter: ["data-theme"] });
    }
  }
  reducedMotion.addEventListener("change", rebuild);
  hover.addEventListener("change", rebuild);
  document.addEventListener("visibilitychange", onVisibility);
  rebuild();

  return {
    update(next) {
      options = next;
      rebuild();
    },
    activity: () => ({
      running: frame !== undefined,
      interactive: listening,
      draws,
      frames,
      frameTime,
      longestFrame,
      points: simulation.field.restX.length,
      activePoints: simulation.activeCount(),
    }),
    destroy() {
      stop();
      resize.disconnect();
      theme.disconnect();
      density?.removeEventListener("change", rebuild);
      reducedMotion.removeEventListener("change", rebuild);
      hover.removeEventListener("change", rebuild);
      document.removeEventListener("visibilitychange", onVisibility);
      options = { ...options, interactive: false };
      listen();
      // Libera a memória do Canvas sem esperar o coletor de lixo.
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
