import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Reflexos de um estúdio: caixas de luz em volta, calculadas uma vez e sem
 * nenhuma imagem a baixar. Dão às superfícies úmidas e à pele o brilho largo
 * que luzes com uma direção só não dão. Não aparecem no fundo.
 *
 * O resultado fica na placa de vídeo: quando o contexto WebGL volta, é
 * calculado de novo.
 */
export function StudioEnvironment({ intensity }: { readonly intensity: number }) {
  const get = useThree((state) => state.get);
  useEffect(() => {
    const { gl, invalidate } = get();
    let dispose = () => {};
    const build = () => {
      dispose();
      const generator = new PMREMGenerator(gl);
      const room = new RoomEnvironment();
      const target = generator.fromScene(room, 0.04);
      room.dispose();
      generator.dispose();
      get().scene.environment = target.texture;
      invalidate();
      dispose = () => target.dispose();
    };
    build();
    gl.domElement.addEventListener("webglcontextrestored", build);
    return () => {
      gl.domElement.removeEventListener("webglcontextrestored", build);
      get().scene.environment = null;
      dispose();
      invalidate();
    };
  }, [get]);
  useEffect(() => {
    get().scene.environmentIntensity = intensity;
    get().invalidate();
  }, [get, intensity]);
  return null;
}
