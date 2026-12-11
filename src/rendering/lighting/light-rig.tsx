import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { DirectionalSource, LightingProfile } from "./lighting-profile";

/**
 * Luzes do Canvas, montadas uma vez e mantidas entre as cenas.
 *
 * As luzes presas à câmera ficam num grupo que copia a orientação dela no
 * quadro que já vai ser desenhado, depois que o CameraAdapter e o
 * TransitionDriver (irmãos anteriores) aplicaram a pose. Nada aqui pede
 * quadros: com a cena parada, a luz também fica.
 */
export function LightRig({ fill, lights }: Pick<LightingProfile, "fill" | "lights">) {
  const followRef = useRef<Group>(null);
  useFrame(({ camera }) => {
    followRef.current?.quaternion.copy(camera.quaternion);
  });
  return (
    <>
      <hemisphereLight color={fill.sky} groundColor={fill.ground} intensity={fill.intensity} />
      <group ref={followRef}>{directionalLights(lights, "camera")}</group>
      {directionalLights(lights, "scene")}
    </>
  );
}

function directionalLights(lights: readonly DirectionalSource[], space: DirectionalSource["space"]) {
  return lights
    .filter((light) => light.space === space)
    .map(({ direction, intensity }, index) => (
      <directionalLight key={index} position={[...direction]} intensity={intensity} />
    ));
}
