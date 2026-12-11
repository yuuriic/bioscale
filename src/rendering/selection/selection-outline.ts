import { Color, Mesh, NotEqualStencilFunc, ShaderMaterial, Vector2, type Object3D } from "three";
import { tagDecoration } from "./pick-tags";
import type { OutlineStyle } from "./selection-highlight";

/** Marca deixada no estêncil por tudo o que está selecionado: o contorno só aparece fora dela. */
export const SELECTION_STENCIL = 1;

/** Tamanho do Canvas em pixels CSS, comum a todos os contornos. */
const resolution = { value: new Vector2(1, 1) };

const vertexShader = /* glsl */ `
uniform vec2 resolution;
uniform float width;

void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalMatrix * normal;
  vec2 direction = vec2(projectionMatrix[0][0] * n.x, projectionMatrix[1][1] * n.y) * resolution;
  float size = length(direction);
  if (size > 0.0) {
    gl_Position.xy += direction / size * width * 2.0 / resolution * gl_Position.w;
  }
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 color;

void main() {
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;

/** Um material por estilo, para todos os modelos e todas as visitas: o produto só tem um. */
const materials = new Map<string, ShaderMaterial>();

function outlineMaterial({ color, width }: OutlineStyle): ShaderMaterial {
  const key = `${color}:${width}`;
  let material = materials.get(key);
  if (material === undefined) {
    material = new ShaderMaterial({
      name: "selection-outline",
      uniforms: { resolution, color: { value: new Color(color) }, width: { value: width } },
      vertexShader,
      fragmentShader,
      transparent: true, // depois dos opacos, quando o estêncil já está pronto
      depthWrite: false,
      toneMapped: false,
      stencilWrite: true,
      stencilWriteMask: 0,
      stencilRef: SELECTION_STENCIL,
      stencilFunc: NotEqualStencilFunc,
    });
    materials.set(key, material);
  }
  return material;
}

/**
 * Contorno da silhueta de uma malha: a própria geometria, com cada vértice
 * afastado na tela, no sentido da normal. A espessura é a mesma a qualquer
 * distância, e a profundidade não muda: o que está na frente da estrutura
 * continua cobrindo o contorno dela. É só apresentação: fica fora dos cliques
 * e dos limites do modelo.
 */
export function createOutline(mesh: Mesh, style: OutlineStyle): Object3D {
  const outline = new Mesh(mesh.geometry, outlineMaterial(style));
  outline.name = "selection-outline";
  outline.renderOrder = 1;
  outline.raycast = () => {};
  outline.onBeforeRender = (renderer) => renderer.getSize(resolution.value);
  tagDecoration(outline);
  return outline;
}
