import { BufferAttribute, BufferGeometry } from "three";
import type { ContactShadow as ContactShadowDescription } from "@/assets/registry/asset-catalog";
import { contactShadowGeometry } from "./contact-shadow-geometry";

/**
 * Um disco só, para todas as manchas e todas as visitas. Declarado no JSX, o
 * React Three Fiber soltaria os atributos antes de descartar a geometria, e os
 * buffers ficariam na placa a cada saída da cena.
 */
const disc = new BufferGeometry();
{
  const { positions, colors, index } = contactShadowGeometry();
  disc.setAttribute("position", new BufferAttribute(positions, 3));
  disc.setAttribute("color", new BufferAttribute(colors, 4));
  disc.setIndex(new BufferAttribute(index, 1));
}

/** Um cinza da família do fundo. */
const COLOR = "#16323c";

/** Fora do clique e da oclusão da seleção. */
const notPickable = () => null;

export interface ContactShadowProps extends ContactShadowDescription {
  /** Atenuação de 0 a 1, para acompanhar um modelo transparente. */
  readonly strength: number;
}

/**
 * Mancha suave sob um modelo que fica de pé, para que ele pareça apoiado. É só
 * apresentação: não recebe cliques, não oculta nada, some vista de baixo e não
 * faz parte da anatomia.
 */
export function ContactShadow({ center, radii, opacity, strength }: ContactShadowProps) {
  return (
    <mesh
      name="contact-shadow"
      geometry={disc}
      position={[...center]}
      scale={[radii[0], 1, radii[1]]}
      raycast={notPickable}
      renderOrder={-1}
    >
      <meshBasicMaterial color={COLOR} vertexColors transparent opacity={opacity * strength} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
