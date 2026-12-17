import type { SceneDefinition, Vec3 } from "@/experience/scenes/scene-definition";
import type { CompassDescription } from "@/rendering/canvas/compass";

/**
 * Vistas e orientação de uma cena. Nos modelos anatômicos de referência, o
 * referencial é o do corpo: X aponta para a esquerda dele, Y para cima e Z
 * para a frente, em todos os arquivos (docs/rendering/CAMERA.md). Células,
 * esquemas e moléculas não têm frente nem lado esquerdo: as vistas deles só
 * dizem de onde se olha, a partir da vista inicial.
 */
export type ViewId = "front" | "back" | "left" | "right" | "top" | "bottom";

export interface SceneView {
  readonly id: ViewId;
  readonly label: string;
  /** Sentido do alvo para a câmera. */
  readonly direction: Vec3;
}

const ANATOMICAL_VIEWS: readonly SceneView[] = [
  { id: "front", label: "Anterior", direction: [0, 0, 1] },
  { id: "back", label: "Posterior", direction: [0, 0, -1] },
  { id: "left", label: "Lateral esquerda", direction: [1, 0, 0] },
  { id: "right", label: "Lateral direita", direction: [-1, 0, 0] },
  { id: "top", label: "Superior", direction: [0, 1, 0] },
  { id: "bottom", label: "Inferior", direction: [0, -1, 0] },
];

/** As três vistas da barra da câmera (Bloco 09.2), sempre com os nomes simples. */
export const CAMERA_BAR_VIEWS: readonly ViewId[] = ["front", "back", "left"];

export const GEOMETRIC_LABELS: Record<ViewId, string> = {
  front: "De frente",
  back: "De trás",
  left: "De um lado",
  right: "Do outro lado",
  top: "De cima",
  bottom: "De baixo",
};

export const ANATOMICAL_NOTE =
  "Esquerda e direita são as do corpo mostrado: na vista anterior, o lado esquerdo dele fica à sua direita.";
export const GEOMETRIC_NOTE = "As direções partem da vista inicial: esta estrutura não tem frente nem lados anatômicos.";

export function isAnatomical(scene: SceneDefinition): boolean {
  return scene.representation.kind === "reference-model";
}

export function viewsOf(scene: SceneDefinition): readonly SceneView[] {
  if (isAnatomical(scene)) {
    return ANATOMICAL_VIEWS;
  }
  const { position, target } = scene.camera;
  const azimuth = Math.atan2(position[0] - target[0], position[2] - target[2]);
  const [sin, cos] = [Math.sin(azimuth), Math.cos(azimuth)];
  return ANATOMICAL_VIEWS.map(({ id, direction: [x, y, z] }) => ({
    id,
    label: GEOMETRIC_LABELS[id],
    direction: [x * cos + z * sin, y, z * cos - x * sin],
  }));
}

/** Ângulo mínimo até os polos, onde a câmera perderia a vertical. */
const POLE = 0.05;

/** Posição que olha o mesmo alvo, à mesma distância, a partir de `direction`. */
export function viewPosition(position: Vec3, target: Vec3, [x, y, z]: Vec3): Vec3 {
  const distance = Math.hypot(position[0] - target[0], position[1] - target[1], position[2] - target[2]);
  const pole = Math.abs(y) === 1;
  const [dx, dy, dz] = pole ? [0, y * Math.cos(POLE), Math.sin(POLE)] : [x, y, z];
  return [target[0] + dx * distance, target[1] + dy * distance, target[2] + dz * distance];
}

const COMPASS: CompassDescription = {
  label: "Orientação do modelo: S, superior; I, inferior; A, anterior; P, posterior; E, esquerda; D, direita do corpo.",
  directions: [
    { letter: "E", direction: [1, 0, 0] },
    { letter: "D", direction: [-1, 0, 0] },
    { letter: "S", direction: [0, 1, 0] },
    { letter: "I", direction: [0, -1, 0] },
    { letter: "A", direction: [0, 0, 1] },
    { letter: "P", direction: [0, 0, -1] },
  ],
};

export function compassOf(scene: SceneDefinition | undefined): CompassDescription | undefined {
  return scene !== undefined && isAnatomical(scene) ? COMPASS : undefined;
}

/** Seno de 22,5°: um oitavo de volta para cada nome. */
const NAMED = Math.sin(Math.PI / 8);
const names = new Intl.ListFormat("pt-BR", { type: "conjunction" });

/** De onde se vê o corpo, em palavras: "Vista anterior e lateral esquerda". */
export function describeView(position: Vec3, target: Vec3): string {
  const [x, y, z] = position.map((value, i) => value - target[i]!) as [number, number, number];
  const distance = Math.hypot(x, y, z);
  const parts = [
    z > NAMED * distance ? "anterior" : z < -NAMED * distance ? "posterior" : undefined,
    x > NAMED * distance ? "lateral esquerda" : x < -NAMED * distance ? "lateral direita" : undefined,
    y > NAMED * distance ? "superior" : y < -NAMED * distance ? "inferior" : undefined,
  ].filter((part) => part !== undefined);
  return `Vista ${names.format(parts)}`;
}
