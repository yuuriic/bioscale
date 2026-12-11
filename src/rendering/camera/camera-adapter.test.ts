import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it, vi } from "vitest";
import { CameraController } from "@/experience/camera/camera-controller";
import type { CameraState } from "@/experience/camera/camera-state";
import { applyCameraState } from "./apply-camera-state";

// A matemática de câmera do Three.js não depende de WebGL: o adapter é
// verificado numa PerspectiveCamera real. O componente React é verificado
// estruturalmente, pois montar o Canvas exige WebGL.
function freshCamera() {
  return new PerspectiveCamera(75, 16 / 9, 0.1, 1000);
}

function viewDirection(camera: PerspectiveCamera): Vector3 {
  camera.updateMatrixWorld();
  return camera.getWorldDirection(new Vector3());
}

const STATE: CameraState = Object.freeze({
  position: Object.freeze([0, 0, 3] as const),
  target: Object.freeze([0, 0, 0] as const),
  fieldOfView: 50,
});

describe("applyCameraState", () => {
  it("applies position, field of view and the projection of the logical camera", () => {
    const camera = freshCamera();
    applyCameraState(camera, STATE);

    expect(camera.position.toArray()).toEqual([0, 0, 3]);
    expect(camera.fov).toBe(50);
    const expected = new PerspectiveCamera(50, 16 / 9, 0.1, 1000);
    expect(camera.projectionMatrix.equals(expected.projectionMatrix)).toBe(true);
  });

  it("orients the camera toward the target, including a target away from the origin", () => {
    const camera = freshCamera();
    applyCameraState(camera, { position: [4, 5, 6], target: [1, 2, 3], fieldOfView: 40 });

    const toTarget = new Vector3(1, 2, 3).sub(new Vector3(4, 5, 6)).normalize();
    expect(viewDirection(camera).distanceTo(toTarget)).toBeLessThan(1e-6);
  });

  it("looks horizontally at the human scene's center from its front", () => {
    const camera = freshCamera();
    applyCameraState(camera, STATE);
    expect(viewDirection(camera).distanceTo(new Vector3(0, 0, -1))).toBeLessThan(1e-9);
  });

  it("recomputes the projection only when the field of view changes", () => {
    const camera = freshCamera();
    applyCameraState(camera, STATE);
    const update = vi.spyOn(camera, "updateProjectionMatrix");

    applyCameraState(camera, { ...STATE, position: [1, 1, 3] });
    expect(update).not.toHaveBeenCalled();

    applyCameraState(camera, { ...STATE, fieldOfView: 30 });
    expect(update).toHaveBeenCalledTimes(1);
    expect(camera.fov).toBe(30);
  });

  it("is idempotent: applying the same state again keeps the same pose", () => {
    const camera = freshCamera();
    applyCameraState(camera, STATE);
    const pose = camera.matrixWorld.clone();
    applyCameraState(camera, STATE);
    camera.updateMatrixWorld();
    expect(camera.matrixWorld.equals(pose)).toBe(true);
  });

  it("applies the state the CameraController produces, after reset and after changes", () => {
    const controller = new CameraController({ position: [0, 0, 3], target: [0, 0, 0] });
    const camera = freshCamera();

    applyCameraState(camera, controller.getState());
    expect(camera.fov).toBe(controller.getState().fieldOfView);

    controller.setTarget([0, 0.5, 0]);
    applyCameraState(camera, controller.getState());
    const toTarget = new Vector3(0, 0.5, -3).normalize();
    expect(viewDirection(camera).distanceTo(toTarget)).toBeLessThan(1e-6);

    controller.reset();
    applyCameraState(camera, controller.getState());
    expect(viewDirection(camera).distanceTo(new Vector3(0, 0, -1))).toBeLessThan(1e-9);
  });

  it("never writes back into the logical state", () => {
    const camera = freshCamera();
    applyCameraState(camera, STATE);
    camera.position.set(9, 9, 9);
    expect(STATE.position).toEqual([0, 0, 3]);
    expect(Object.isFrozen(STATE.position)).toBe(true);
  });
});

describe("CameraAdapter structure", () => {
  const source = readFileSync(
    fileURLToPath(new URL("./camera-adapter.tsx", import.meta.url)),
    "utf8",
  );

  it("applies the logical camera in a layout effect keyed by the state identity", () => {
    expect(source).toMatch(/const threeCamera = useThree\(\(state\) => state\.camera\);/);
    expect(source).toMatch(
      /useLayoutEffect\(\(\) => \{[\s\S]*applyCameraState\(threeCamera, camera\);\s*appliedRef\.current = camera;[\s\S]*invalidate\(\);\s*\}, \[threeCamera, camera, suspended, animate, appliedRef, motionRef, invalidate\]\);/,
    );
    expect(source).toMatch(/return null;/);
  });

  it("leaves the camera to a scene transition while suspended, and interpolates only when asked", () => {
    // Suspenso: nada é aplicado e uma interpolação em curso é descartada.
    expect(source).toMatch(/if \(suspended\) \{\s*motionRef\.current = null;\s*return;\s*\}/);
    // Animação só com `animate` e quando a pose muda de fato; senão, salta.
    expect(source).toMatch(/if \(animate && !sameCamera\(appliedRef\.current, camera\)\) \{/);
    expect(source).toMatch(/const \{ from, to \} = motion;/);
    expect(source).toMatch(/t >= 1 \? to : orbit \? orbitCamera\(from, to, t\) : interpolateCamera\(from, to, t\)/);
    // A narrativa mantém a duração dela; só o Explore Mode a ajusta ao tamanho do movimento.
    expect(source).toMatch(/orbit \? orbitDuration\(from, to\) : CAMERA_MOTION_MS/);
  });

  it("never writes the Experience Engine, damps or reads presets", () => {
    expect(source).not.toMatch(/\b(damp|setPosition|setTarget|setPositionAndTarget|applyPreset|subscribe)\b/);
    const imports = [...source.matchAll(/from\s*["']([^"']+)["']/g)].map((match) => match[1]);
    expect(imports.filter((specifier) => specifier?.startsWith("@/experience"))).toEqual([
      "@/experience/camera/camera-state",
    ]);
    expect(source).toMatch(/import type \{ CameraState \} from "@\/experience\/camera\/camera-state";/);
  });
});
