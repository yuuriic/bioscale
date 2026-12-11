import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { CameraPreset, Vec3 } from "@/experience/scenes/scene-definition";
import { applyCameraState, applyProjection } from "./apply-camera-state";
import { boxCorners, framePoints, projectedBounds, viewBoxCorners, viewShift, type ViewArea } from "./framing";

// O enquadramento é conferido na projeção de uma PerspectiveCamera real,
// configurada como a do Canvas.
const NONE = { top: 0, right: 0, bottom: 0, left: 0 };
const PANEL = { top: 108, right: 392, bottom: 0, left: 0 };
const AREAS: Record<string, ViewArea> = {
  "1440 × 900 com painel": { width: 1440, height: 900, insets: PANEL },
  "1920 × 1080 com painel": { width: 1920, height: 1080, insets: PANEL },
  "768 × 1024 com painel": { width: 768, height: 1024, insets: PANEL },
  "844 × 390 com painel": { width: 844, height: 390, insets: PANEL },
  "390 × 380 sem painel": { width: 390, height: 380, insets: NONE },
  "360 × 800 sem painel": { width: 360, height: 800, insets: NONE },
};
const MODELS: Record<string, readonly Vec3[]> = {
  alto: boxCorners([-0.2, -0.9, -0.15], [0.2, 0.9, 0.15]),
  largo: boxCorners([-1, -0.1, -0.1], [1, 0.1, 0.1]),
  profundo: boxCorners([-0.1, -0.1, -2], [0.1, 0.1, 2]),
  plano: boxCorners([-1, -1, 0], [1, 1, 0]),
  cubo: boxCorners([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]),
  assimétrico: boxCorners([3, 5, -2], [3.4, 9, -1]),
  minúsculo: boxCorners([0.0101, 0.02, 0.03], [0.0104, 0.0203, 0.0302]),
  molecular: boxCorners([-90, -40, -60], [80, 45, 70]),
  ponto: [[1, 2, 3]],
};
const VIEWS: Record<string, Required<CameraPreset>> = {
  frente: { position: [0, 0, 3], target: [0, 0, 0], fieldOfView: 50 },
  lado: { position: [4, 0.2, 0], target: [0, 0, 0], fieldOfView: 24 },
  oblíqua: { position: [1, 1.5, -2], target: [0.2, 0.1, 0], fieldOfView: 45 },
  alto: { position: [0.01, 3, 0.05], target: [0, 0, 0], fieldOfView: 50 },
};
const LIMITS = { fill: 0.86, minDistance: 1e-4, maxDistance: Infinity };
/** Todas as combinações de modelo, vista e janela. */
function everyCase(check: (points: readonly Vec3[], view: Required<CameraPreset>, area: ViewArea, name: string) => void) {
  for (const [a, area] of Object.entries(AREAS)) {
    for (const [m, points] of Object.entries(MODELS)) {
      for (const [v, view] of Object.entries(VIEWS)) {
        check(points, view, area, `${m}, ${v}, ${a}`);
      }
    }
  }
}

/** Onde um ponto aparece no Canvas, pela câmera do Three.js. */
function onCanvas(point: Vec3, view: Required<CameraPreset>, area: ViewArea): { x: number; y: number } {
  const camera = new PerspectiveCamera(75, area.width / area.height, 0.1, 1000);
  applyCameraState(camera, view);
  applyProjection(camera, view, area);
  camera.updateMatrixWorld();
  const { x, y } = new Vector3(...point).project(camera);
  return { x: ((x + 1) / 2) * area.width, y: ((1 - y) / 2) * area.height };
}

function bounds(points: readonly Vec3[], view: Required<CameraPreset>, area: ViewArea) {
  const pixels = points.map((point) => onCanvas(point, view, area));
  const xs = pixels.map(({ x }) => x);
  const ys = pixels.map(({ y }) => y);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}

function usable({ width, height, insets }: ViewArea) {
  return { left: insets.left, right: width - insets.right, top: insets.top, bottom: height - insets.bottom };
}

describe("framePoints", () => {
  it("keeps the model inside the usable area, with its margin", () => {
    everyCase((points, view, area, name) => {
      const drawn = bounds(points, { ...view, ...framePoints(points, view, area, LIMITS)! }, area);
      const free = usable(area);
      const margin = { x: ((free.right - free.left) * (1 - LIMITS.fill)) / 2, y: ((free.bottom - free.top) * (1 - LIMITS.fill)) / 2 };
      expect(drawn.left, name).toBeGreaterThan(free.left + margin.x - 0.5);
      expect(drawn.right, name).toBeLessThan(free.right - margin.x + 0.5);
      expect(drawn.top, name).toBeGreaterThan(free.top + margin.y - 0.5);
      expect(drawn.bottom, name).toBeLessThan(free.bottom - margin.y + 0.5);
    });
  });

  it("fills the usable area up to the margin, on the side that reaches it first", () => {
    everyCase((points, view, area, name) => {
      if (points.length > 1) {
        const drawn = bounds(points, { ...view, ...framePoints(points, view, area, LIMITS)! }, area);
        const free = usable(area);
        const across = (drawn.right - drawn.left) / (free.right - free.left);
        const down = (drawn.bottom - drawn.top) / (free.bottom - free.top);
        expect(Math.max(across, down), name).toBeCloseTo(LIMITS.fill, 3);
      }
    });
  });

  it("keeps the direction of view", () => {
    const direction = (pose: Pick<CameraPreset, "position" | "target">) =>
      new Vector3(...pose.position).sub(new Vector3(...pose.target)).normalize();
    everyCase((points, view, area, name) => {
      const pose = framePoints(points, view, area, LIMITS)!;
      expect(direction(pose).distanceTo(direction(view)), name).toBeLessThan(1e-6);
    });
  });

  it("centres a symmetric model in the usable area, not in the window", () => {
    const area = AREAS["1440 × 900 com painel"]!;
    const view = VIEWS.frente!;
    const drawn = bounds(MODELS.cubo!, { ...view, ...framePoints(MODELS.cubo!, view, area, LIMITS)! }, area);
    expect((drawn.left + drawn.right) / 2).toBeCloseTo((1440 - 392) / 2);
    expect((drawn.top + drawn.bottom) / 2).toBeCloseTo((108 + 900) / 2);
  });

  it("puts the target, which the user turns around, in the middle of the model", () => {
    const { target } = framePoints(MODELS.assimétrico!, VIEWS.frente!, AREAS["1440 × 900 com painel"]!, LIMITS)!;
    expect(target[0]).toBeGreaterThan(3);
    expect(target[0]).toBeLessThan(3.4);
    expect(target[1]).toBeGreaterThan(5);
    expect(target[1]).toBeLessThan(9);
    expect(target[2]).toBeCloseTo(-1.5);
  });

  it("respects the distance limits of the scene, and frames nothing without points", () => {
    const area = AREAS["1440 × 900 com painel"]!;
    const distance = (limits: typeof LIMITS) => {
      const { position, target } = framePoints(MODELS.cubo!, VIEWS.frente!, area, limits)!;
      return new Vector3(...position).distanceTo(new Vector3(...target));
    };
    expect(distance({ ...LIMITS, minDistance: 50 })).toBeCloseTo(50);
    expect(distance({ ...LIMITS, maxDistance: 1 })).toBeCloseTo(1);
    expect(framePoints([], VIEWS.frente!, area, LIMITS)).toBeUndefined();
  });

  it("stays finite when the interface covers the whole canvas", () => {
    const covered = { width: 400, height: 300, insets: { top: 400, right: 600, bottom: 0, left: 0 } };
    const pose = framePoints(MODELS.cubo!, VIEWS.frente!, covered, LIMITS)!;
    expect([...pose.position, ...pose.target].every(Number.isFinite)).toBe(true);
  });
});

describe("projectedBounds", () => {
  it("matches the projection of the camera", () => {
    everyCase((points, view, area, name) => {
      const framed = { ...view, ...framePoints(points, view, area, LIMITS)! };
      const computed = projectedBounds(points, framed, area);
      const drawn = bounds(points, framed, area);
      for (const side of ["left", "right", "top", "bottom"] as const) {
        expect(computed[side], `${name}: ${side}`).toBeCloseTo(drawn[side], 1);
      }
    });
  });
});

describe("applyProjection", () => {
  it("takes the target of the camera to the centre of the usable area, without moving the camera", () => {
    const area = AREAS["1440 × 900 com painel"]!;
    expect(viewShift(area.insets)).toEqual({ x: 196, y: -54 });
    const { x, y } = onCanvas([0.2, 0.1, 0], VIEWS.oblíqua!, area);
    expect(x).toBeCloseTo((1440 - 392) / 2);
    expect(y).toBeCloseTo((108 + 900) / 2);
  });

  it("is the plain projection when the interface covers nothing", () => {
    const plain = new PerspectiveCamera(50, 2, 0.1, 1000);
    const shifted = new PerspectiveCamera(50, 2, 0.1, 1000);
    applyProjection(shifted, VIEWS.frente, { width: 800, height: 400, insets: NONE });
    shifted.near = plain.near;
    shifted.updateProjectionMatrix();
    expect(shifted.projectionMatrix.toArray()).toEqual(plain.projectionMatrix.toArray());
  });

  it("keeps the near plane of the renderer, except in the scenes it would cut", () => {
    const near = (preset: CameraPreset | undefined) => {
      const camera = new PerspectiveCamera();
      applyProjection(camera, preset, AREAS["1440 × 900 com painel"]!);
      return camera.near;
    };
    expect(near(undefined)).toBe(0.1);
    expect(near({ position: [0, 0, 90], target: [0, 0, 0] })).toBe(0.1);
    expect(near({ position: [0, 0, 0.15], target: [0, 0, 0] })).toBeCloseTo(0.0015);
  });
});

describe("viewBoxCorners", () => {
  it("gives the world corners of a box measured in the axes of a view", () => {
    expect(viewBoxCorners({ position: [0, 0, 5], target: [0, 0, 0] }, [-1, -2, -3], [1, 2, 3])).toEqual(
      boxCorners([-1, -2, -3], [1, 2, 3]),
    );
    // Vista do lado esquerdo do corpo: a direita da imagem é o fundo da cena (Z-).
    const [corner] = viewBoxCorners({ position: [5, 0, 0], target: [0, 0, 0] }, [1, 2, 3], [1, 2, 3]);
    expect(new Vector3(...corner!).distanceTo(new Vector3(3, 2, -1))).toBeLessThan(1e-9);
  });
});
