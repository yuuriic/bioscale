import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { CameraState } from "@/experience/camera/camera-state";
import type { CameraPreset, Vec3 } from "@/experience/scenes/scene-definition";
import type { CameraMotion } from "./camera-motion";
import { explorationLimits, targetCorrection, type ExplorationLimits } from "./exploration-limits";

export interface ExplorationControlsProps {
  /** Alvo lógico atual (CameraController): os controles orbitam em torno dele. */
  readonly camera: CameraState;
  /** Enquadramento da cena, base dos limites; ausente quando não há cena. */
  readonly preset: CameraPreset | undefined;
  readonly rotate: boolean;
  readonly zoom: boolean;
  /** Recebe a pose ao fim de cada gesto; nunca é chamado por frame. */
  readonly onChange: (position: Vec3, target: Vec3) => void;
  /** Pose aplicada e interpolação em curso, do CameraAdapter. */
  readonly appliedRef: RefObject<CameraState>;
  readonly motionRef: RefObject<CameraMotion | null>;
}

function limitDistance(controls: OrbitControls, limits: ExplorationLimits | undefined): void {
  controls.minDistance = limits?.minDistance ?? 0;
  controls.maxDistance = limits?.maxDistance ?? Infinity;
}

/**
 * Controles de exploração 3D (ARCHITECTURE.md §17.5), com o OrbitControls do
 * Three.js: arrastar gira, rolar ou pinçar aproxima, arrastar com o botão
 * direito ou com dois dedos reposiciona.
 *
 * Propriedade do estado:
 * - durante o gesto, a pose é estado transitório do rendering e só pede
 *   frames (`invalidate`); o Engine não é escrito por frame;
 * - ao fim do gesto, a pose final é entregue à aplicação (`onChange`), que a
 *   grava no CameraController numa única operação. O `reset`, a troca de cena
 *   e os presets continuam com o Engine;
 * - um gesto durante uma interpolação a interrompe, e parte da pose e do alvo
 *   que estão na tela;
 * - quando o estado lógico muda (gesto consolidado, reset, nova cena), o
 *   CameraAdapter aplica a pose e estes controles adotam o novo alvo sem
 *   alterar a pose: os limites da cena valem para os gestos do usuário.
 *
 * O OrbitControls é criado, ligado e descartado num único efeito; os demais
 * efeitos, declarados depois, o configuram na mesma ordem: primeiro os
 * limites da cena, depois o alvo. Sem amortecimento, para que nada precise
 * ser atualizado a cada frame.
 */
export function ExplorationControls({
  camera,
  preset,
  rotate,
  zoom,
  onChange,
  appliedRef,
  motionRef,
}: ExplorationControlsProps) {
  const threeCamera = useThree((state) => state.camera);
  const element = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const controlsRef = useRef<OrbitControls | null>(null);
  const gesture = useRef<"idle" | "active" | "interrupted">("idle");
  const previousPreset = useRef(preset);
  const latest = useRef<Pick<ExplorationControlsProps, "onChange" | "preset">>({ onChange, preset });
  const limitsRef = useRef<ExplorationLimits>(undefined);

  useLayoutEffect(() => {
    latest.current = { onChange, preset };
  });

  useLayoutEffect(() => {
    // O construtor do OrbitControls chama update() mirando a origem.
    // Preserve a pose já aplicada pelo CameraAdapter antes do primeiro frame.
    const initialPosition = threeCamera.position.clone();
    const initialOrientation = threeCamera.quaternion.clone();
    const controls = new OrbitControls(threeCamera, element);
    threeCamera.position.copy(initialPosition);
    threeCamera.quaternion.copy(initialOrientation);
    const handleStart = () => {
      if (controls.enabled) {
        gesture.current = "active";
        if (motionRef.current !== null) {
          motionRef.current = null;
          const { preset } = latest.current;
          limitsRef.current = preset ? explorationLimits(preset, appliedRef.current) : undefined;
          limitDistance(controls, limitsRef.current);
          controls.target.set(...appliedRef.current.target);
        }
      }
    };
    const handleChange = () => {
      const limits = limitsRef.current;
      const correction = limits ? targetCorrection(controls.target, limits) : undefined;
      if (correction) {
        controls.target.add(correction);
        threeCamera.position.add(correction);
      }
      invalidate();
    };
    const handleEnd = () => {
      const wasActive = gesture.current === "active";
      gesture.current = "idle";
      controls.enabled = controls.enableRotate || controls.enableZoom;
      if (!wasActive) {
        return;
      }
      const { position } = threeCamera;
      const { target } = controls;
      latest.current.onChange([position.x, position.y, position.z], [target.x, target.y, target.z]);
    };
    controls.addEventListener("start", handleStart);
    controls.addEventListener("change", handleChange);
    controls.addEventListener("end", handleEnd);
    controlsRef.current = controls;
    return () => {
      controls.removeEventListener("start", handleStart);
      controls.removeEventListener("change", handleChange);
      controls.removeEventListener("end", handleEnd);
      controls.dispose();
      controlsRef.current = null;
      gesture.current = "idle";
    };
  }, [threeCamera, element, invalidate, appliedRef, motionRef]);

  // Limites e capacidades da cena, configurados antes de adotar a pose dela.
  useLayoutEffect(() => {
    const controls = controlsRef.current;
    if (controls === null) {
      return;
    }
    limitsRef.current = preset ? explorationLimits(preset, camera) : undefined;
    const sceneChanged = previousPreset.current !== preset;
    previousPreset.current = preset;
    if (gesture.current === "active" && (sceneChanged || (!rotate && !zoom))) {
      gesture.current = "interrupted";
    }
    // Um pointerup tardio termina internamente o gesto, sem gravar na cena nova.
    controls.enabled = (rotate || zoom) && gesture.current !== "interrupted";
    controls.enableRotate = rotate;
    controls.enableZoom = zoom;
    controls.enablePan = rotate;
    limitDistance(controls, limitsRef.current);
  }, [preset, camera, rotate, zoom, threeCamera, element]);

  // Adota o alvo lógico depois que o CameraAdapter (irmão anterior) aplicou a
  // pose. Só o alvo: `controls.update()` reposicionaria a câmera dentro dos
  // limites e da esfera do alvo, afastando-a do estado lógico sem consolidá-lo
  // (os limites restringem gestos, não o Engine). O OrbitControls recalcula a
  // órbita a partir da câmera e do alvo no próximo gesto.
  useLayoutEffect(() => {
    const controls = controlsRef.current;
    if (controls === null) {
      return;
    }
    controls.target.set(camera.target[0], camera.target[1], camera.target[2]);
  }, [camera, threeCamera, element]);

  return null;
}
