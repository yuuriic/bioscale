import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { describe, expect, it } from "vitest";
import { applyCameraState } from "./apply-camera-state";
import {
  MAX_DISTANCE_RATIO,
  MAX_TARGET_OFFSET_RATIO,
  MIN_DISTANCE_RATIO,
  explorationLimits,
  targetCorrection,
} from "./exploration-limits";

// Limites e estrutura dos controles de exploração. Os gestos do OrbitControls
// exigem um elemento DOM com eventos de ponteiro, indisponível no Vitest: o
// comportamento interativo é validado no navegador (docs/ARCHITECTURE.md §26).
// Sem elemento, o OrbitControls real não se conecta e só calcula a órbita.
const PRESET = { position: [0, 0, 3], target: [0, 0, 0] } as const;
/** Enquadramento próximo de outra cena (a da medula espinal, na aplicação). */
const CLOSE_PRESET = { position: [0.527, 0.517, 0.488], target: [-0.003, 0.517, -0.042] } as const;

describe("explorationLimits", () => {
  it("scales distances and the target range with the scene framing", () => {
    expect(explorationLimits(PRESET)).toEqual({
      minDistance: 3 * MIN_DISTANCE_RATIO,
      maxDistance: 3 * MAX_DISTANCE_RATIO,
      center: [0, 0, 0],
      maxTargetOffset: 3 * MAX_TARGET_OFFSET_RATIO,
    });
    const close = explorationLimits({ position: [0.5, 0.5, 0.5], target: [0, 0.5, 0] });
    expect(close.minDistance).toBeCloseTo(Math.SQRT1_2 * MIN_DISTANCE_RATIO);
    expect(close.minDistance).toBeGreaterThan(0);
  });
});

describe("explorationLimits around a pose set by a framing action", () => {
  it("includes a pose closer than the scene would allow, so that the next gesture does not jump", () => {
    const close = explorationLimits(PRESET, { position: [1.8, 0, 0.1], target: [1.8, 0, 0] });
    expect(close.minDistance).toBeCloseTo(0.1);
    expect(close.maxDistance).toBe(3 * MAX_DISTANCE_RATIO);
    expect(close.maxTargetOffset).toBeCloseTo(1.8);
    expect(targetCorrection(new Vector3(1.8, 0, 0), close)).toBeUndefined();
  });

  it("includes a pose farther than the scene would allow", () => {
    expect(explorationLimits(PRESET, { position: [0, 0, 12], target: [0, 0, 0] }).maxDistance).toBe(12);
  });

  it("keeps the scene limits for any pose inside them", () => {
    expect(explorationLimits(PRESET, { position: [1, 1, 1], target: [0.2, 0, 0] })).toEqual(explorationLimits(PRESET));
  });
});

describe("targetCorrection", () => {
  const limits = explorationLimits(PRESET);

  it("leaves a target inside the allowed range untouched", () => {
    expect(targetCorrection(new Vector3(0.5, 0.5, 0), limits)).toBeUndefined();
    expect(targetCorrection(new Vector3(0, limits.maxTargetOffset, 0), limits)).toBeUndefined();
  });

  it("brings a target dragged too far back to the boundary, along the same direction", () => {
    const target = new Vector3(0, 3, 0);
    const correction = targetCorrection(target, limits);
    expect(correction?.x).toBeCloseTo(0);
    expect(correction?.y).toBeCloseTo(limits.maxTargetOffset - 3);
    expect(correction?.z).toBeCloseTo(0);
    expect(target.clone().add(correction!).length()).toBeCloseTo(limits.maxTargetOffset);
  });
});

describe("ExplorationControls structure", () => {
  const source = readFileSync(
    fileURLToPath(new URL("./exploration-controls.tsx", import.meta.url)),
    "utf8",
  );
  const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

  it("uses the OrbitControls shipped with three, created and disposed in a single effect", () => {
    expect(source).toMatch(
      /import \{ OrbitControls \} from "three\/examples\/jsm\/controls\/OrbitControls\.js";/,
    );
    expect(code).toMatch(/const controls = new OrbitControls\(threeCamera, element\);/);
    expect(code).toMatch(/controls\.dispose\(\);/);
    expect(code.match(/new OrbitControls\(/g)).toHaveLength(1);
  });

  it("commits the pose only at the end of a gesture and requests frames while it moves", () => {
    expect(code).toMatch(/controls\.addEventListener\("end", handleEnd\);/);
    expect(code).toMatch(/controls\.addEventListener\("change", handleChange\);/);
    expect(code).toMatch(/const handleChange = \(\) => \{[\s\S]*invalidate\(\);[\s\S]*\};/);
    expect(code.match(/onChange\(/g)).toHaveLength(1);
    expect(code).toMatch(/const handleEnd = \(\) => \{[\s\S]*latest\.current\.onChange\(/);
  });

  it("rejects the end of a gesture interrupted by a scene or mode change", () => {
    expect(code).toContain('controls.addEventListener("start", handleStart);');
    expect(code).toContain("const sceneChanged = previousPreset.current !== preset;");
    expect(code).toMatch(/if \(gesture\.current === "active" && \(sceneChanged \|\| \(!rotate && !zoom\)\)\) \{\s*gesture\.current = "interrupted";/);
    expect(code).toMatch(/if \(!wasActive\) \{\s*return;\s*\}[\s\S]*?latest\.current\.onChange\(/);
  });

  it("keeps the applied position and orientation when the controls are constructed", () => {
    expect(code).toMatch(/initialPosition = threeCamera\.position\.clone\(\);[\s\S]*?initialOrientation = threeCamera\.quaternion\.clone\(\);[\s\S]*?new OrbitControls/);
    expect(code).toMatch(/new OrbitControls\(threeCamera, element\);\s*threeCamera\.position\.copy\(initialPosition\);\s*threeCamera\.quaternion\.copy\(initialOrientation\);/);
  });

  it("interrupts a camera motion when a gesture starts, from the pose on screen", () => {
    expect(code).toMatch(
      /if \(motionRef\.current !== null\) \{\s*motionRef\.current = null;[\s\S]*?explorationLimits\(preset, appliedRef\.current\)[\s\S]*?controls\.target\.set\(\.\.\.appliedRef\.current\.target\);/,
    );
  });

  it("never runs per frame, damps or auto-rotates, and never writes presets or the Engine directly", () => {
    expect(code).not.toMatch(/\b(useFrame|enableDamping|autoRotate|applyPreset|reset\(|setPositionAndTarget)\b/);
  });

  it("applies the scene limits, then adopts the logical target without moving the camera", () => {
    expect(code).toMatch(
      /function limitDistance\([^)]*\): void \{\s*controls\.minDistance = limits\?\.minDistance \?\? 0;\s*controls\.maxDistance = limits\?\.maxDistance \?\? Infinity;\s*\}/,
    );
    expect(code).toMatch(/controls\.enableRotate = rotate;/);
    expect(code).toMatch(/controls\.enableZoom = zoom;/);
    const limitsAt = code.lastIndexOf("limitDistance(controls, limitsRef.current);");
    const adoptAt = code.indexOf("controls.target.set(camera.target[0], camera.target[1], camera.target[2]);");
    expect(limitsAt).toBeGreaterThan(0);
    expect(adoptAt).toBeGreaterThan(limitsAt);
    expect(code).toMatch(/limitsRef\.current = preset \? explorationLimits\(preset, camera\) : undefined;/);
    // Nenhuma atualização fora dos gestos: ela reposicionaria a câmera lógica.
    expect(code).not.toMatch(/controls\.update\(/);
  });
});

describe("adopting the logical pose of a new scene", () => {
  /** Câmera e controles na pose e com os limites de `from`; a câmera recebe então a pose de `to`. */
  function sceneChange(from: typeof PRESET | typeof CLOSE_PRESET, to: typeof PRESET | typeof CLOSE_PRESET) {
    const camera = new PerspectiveCamera(50, 1.6, 0.1, 100);
    applyCameraState(camera, { ...from, fieldOfView: 50 });
    const controls = new OrbitControls(camera);
    const limits = explorationLimits(from);
    controls.minDistance = limits.minDistance;
    controls.maxDistance = limits.maxDistance;
    applyCameraState(camera, { ...to, fieldOfView: 50 }); // CameraAdapter
    controls.target.set(to.target[0], to.target[1], to.target[2]); // adoção, como em ExplorationControls
    return { camera, controls };
  }

  it("keeps the pose applied by the CameraAdapter, even outside the previous scene's limits", () => {
    const { camera } = sceneChange(CLOSE_PRESET, PRESET);
    expect(camera.position.toArray()).toEqual([0, 0, 3]);
  });

  it("would move the camera off the logical pose if the controls updated with stale limits", () => {
    // Regressão observada no navegador (voltar da medula para o corpo): a
    // câmera renderizada ficava a 3 × 0,7495 SU, e o picking errava o alvo.
    const { camera, controls } = sceneChange(CLOSE_PRESET, PRESET);
    controls.update();
    expect(camera.position.z).toBeCloseTo(explorationLimits(CLOSE_PRESET).maxDistance, 6);
    expect(camera.position.z).toBeLessThan(3);
  });

  it("orbits from the adopted pose on the next gesture, within the new scene's limits", () => {
    const { camera, controls } = sceneChange(CLOSE_PRESET, PRESET);
    const limits = explorationLimits(PRESET);
    controls.minDistance = limits.minDistance;
    controls.maxDistance = limits.maxDistance;
    controls.update(); // o que um gesto sem deslocamento faria
    expect(camera.position.distanceTo(controls.target)).toBeCloseTo(3, 9);
  });
});
