import type { Vec3 } from "@/experience/scenes/scene-definition";

/** Luz que chega de uma direção, com raios paralelos. */
export interface DirectionalSource {
  /** De onde a luz vem, a partir do modelo. Só a direção importa. */
  readonly direction: Vec3;
  readonly intensity: number;
  /**
   * `camera`: x à direita, y acima e z na direção de quem olha; a luz acompanha
   * o ponto de vista. `scene`: nos eixos da cena; a luz fica parada.
   */
  readonly space: "camera" | "scene";
}

/** Preenchimento sem direção: uma cor vinda de cima e outra de baixo da cena. */
export interface HemisphereSource {
  readonly sky: string;
  readonly ground: string;
  readonly intensity: number;
}

/** Como a cena é iluminada, sem nenhum objeto do Three.js. */
export interface LightingProfile {
  /** Curva que leva a luz calculada às cores da tela. */
  readonly toneMapping: "neutral" | "aces";
  readonly fill: HemisphereSource;
  readonly lights: readonly DirectionalSource[];
  /** Intensidade dos reflexos de estúdio; ausente, não há nenhum, e nada é calculado para eles. */
  readonly environment?: number;
}

/**
 * Iluminação do BioScale (docs/rendering/LIGHTING.md): neutra, para que a cor
 * vista seja a do material, e presa à câmera, para que o volume se leia igual
 * de qualquer lado, inclusive das costas.
 *
 * - principal: alta, à esquerda de quem olha; faz o volume;
 * - preenchimento: quase de frente; abre as sombras e escurece as bordas, que
 *   assim se separam do fundo claro;
 * - hemisférica: fixa na cena; impede que algo fique preto.
 *
 * Um perfil só para todas as cenas: as medidas de organismos, células e
 * moléculas não justificaram outro.
 */
export const SCIENTIFIC_LIGHTING: LightingProfile = {
  toneMapping: "neutral",
  fill: { sky: "#ffffff", ground: "#808080", intensity: 0.32 },
  lights: [
    { direction: [-0.8, 0.9, 0.8], intensity: 1.95, space: "camera" },
    { direction: [0.3, -0.1, 1], intensity: 0.6, space: "camera" },
  ],
};
