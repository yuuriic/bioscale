import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { CameraState } from "@/experience/camera/camera-state";
import type { CameraPreset, Vec3 } from "@/experience/scenes/scene-definition";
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
 * - quando o estado lógico muda (gesto consolidado, reset, nova cena), o
 *   CameraAdapter aplica a pose e estes controles adotam o novo alvo sem
 *   alterar a pose: os limites da cena valem para os gestos do usuário.
 *
 * O OrbitControls é criado, ligado e descartado num único efeito; os demais
 * efeitos, declarados depois, o configuram na mesma ordem: primeiro os
 * limites da cena, depois o alvo. Sem amortecimento, para que nada precise
 * ser atualizado a cada frame.
 */
export function ExplorationControls({ camera, preset, rotate, zoom, onChange }: ExplorationControlsProps) {
  const threeCamera = useThree((state) => state.camera);
  const element = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const controlsRef = useRef<OrbitControls | null>(null);
  const latest = useRef<{ onChange: ExplorationControlsProps["onChange"]; limits: ExplorationLimits | undefined }>({
    onChange,
    limits: undefined,
  });

  useLayoutEffect(() => {
    latest.current = { onChange, limits: preset ? explorationLimits(preset) : undefined };
  });

  useLayoutEffect(() => {
    const controls = new OrbitControls(threeCamera, element);
    const handleChange = () => {
      const { limits } = latest.current;
      const correction = limits ? targetCorrection(controls.target, limits) : undefined;
      if (correction) {
        controls.target.add(correction);
        threeCamera.position.add(correction);
      }
      invalidate();
    };
    const handleEnd = () => {
      const { position } = threeCamera;
      const { target } = controls;
      latest.current.onChange([position.x, position.y, position.z], [target.x, target.y, target.z]);
    };
    controls.addEventListener("change", handleChange);
    controls.addEventListener("end", handleEnd);
    controlsRef.current = controls;
    return () => {
      controls.removeEventListener("change", handleChange);
      controls.removeEventListener("end", handleEnd);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [threeCamera, element, invalidate]);

  // Limites e capacidades da cena, configurados antes de adotar a pose dela.
  useLayoutEffect(() => {
    const controls = controlsRef.current;
    if (controls === null) {
      return;
    }
    const limits = preset ? explorationLimits(preset) : undefined;
    controls.enableRotate = rotate;
    controls.enableZoom = zoom;
    controls.enablePan = rotate;
    controls.minDistance = limits?.minDistance ?? 0;
    controls.maxDistance = limits?.maxDistance ?? Infinity;
  }, [preset, rotate, zoom, threeCamera, element]);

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
