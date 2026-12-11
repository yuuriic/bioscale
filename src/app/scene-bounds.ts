import type { Vec3 } from "@/experience/scenes/scene-definition";

export interface SceneBounds {
  readonly min: Vec3;
  readonly max: Vec3;
}

/**
 * Caixa do que cada cena mostra ao abrir (as camadas que começam visíveis),
 * nas unidades dela e nos eixos da vista inicial: direita, cima e na direção
 * da câmera. Com ela, o enquadramento já nasce certo, sem esperar pelos
 * modelos nem saltar a cada um que chega. O teste a confere com os arquivos
 * servidos.
 */
export const SCENE_BOUNDS: Readonly<Record<string, SceneBounds>> = {
  human: { min: [-0.5245, -0.9131, -0.1679], max: [0.5187, 0.9112, 0.1578] },
  "spinal-cord": { min: [-0.004, 0.2844, -0.0638], max: [0.0556, 0.7497, -0.0011] },
  "nervous-tissue": { min: [-0.6966, -0.9029, -0.641], max: [0.6737, 1.1775, 0.7221] },
  neuron: { min: [-0.5126, -0.8281, -0.9897], max: [0.476, 0.7277, 0.9013] },
  "neuronal-cell-body": { min: [-1.5869, -2.2038, -1.0263], max: [1.8552, 2.0134, 0.5611] },
  nucleus: { min: [-0.9914, -0.9357, -0.9611], max: [1.0154, 0.9237, 0.5503] },
  chromatin: { min: [-0.7093, -1.0702, -0.7142], max: [0.7182, 0.9151, 0.6937] },
  chromosome: { min: [-0.4395, -1.7775, -0.4448], max: [0.441, 0.9826, 0.3474] },
  nucleosome: { min: [-5.3611, -5.7622, -4.2593], max: [6.6134, 8.7338, 4.2125] },
  dna: { min: [-1.2254, -1.9814, -1.3247], max: [1.1699, 2.2707, 1.0921] },
  "skeletal-system": { min: [-0.324, -0.0705, -0.0181], max: [0.324, 1.6363, 0.2361] },
  "muscular-system": { min: [-0.3059, -0.0729, -0.0246], max: [0.3059, 1.5063, 0.2265] },
  "musculoskeletal-system": { min: [-0.324, -0.0729, -0.0246], max: [0.324, 1.6363, 0.2361] },
  "central-nervous-system": { min: [-0.004, 0.2844, -0.0638], max: [0.0556, 0.7497, -0.0011] },
  brain: { min: [-0.1288, 1.4065, 0.3613], max: [0.031, 1.5685, 0.5309] },
  "peripheral-nervous-system": { min: [-0.0801, 0.8801, 1.1756], max: [0.0048, 0.9699, 1.2767] },
  "head-neuroanatomy": { min: [-0.1147, 1.3857, 0.4596], max: [0.0383, 1.5346, 0.6415] },
  "cardiovascular-system": { min: [-0.0605, 0.404, 0.0568], max: [0.0526, 0.5194, 0.1761] },
  "great-vessels": { min: [-0.0761, 0.9298, 0.1693], max: [0.0587, 1.3005, 0.2874] },
  "respiratory-system": { min: [-0.1269, 0.3893, -0.068], max: [0.1307, 0.6957, 0.1477] },
  "digestive-system": { min: [-0.1333, 0.094, -0.0595], max: [0.1151, 0.4525, 0.1485] },
  "gastrointestinal-tract": { min: [-0.152, 0.7525, 0.0713], max: [0.0883, 1.3794, 0.282] },
  "salivary-glands": { min: [-0.0795, 0.6653, 0.0927], max: [0.046, 0.7662, 0.1873] },
  "urinary-system": { min: [-0.0942, 0.0104, -0.0294], max: [0.1123, 0.3593, 0.0567] },
  "endocrine-system": { min: [-0.0398, 0.2933, 0.0467], max: [0.081, 0.3693, 0.1148] },
  "adrenal-glands": { min: [-0.0749, 1.0246, 0.2019], max: [0.0627, 1.0892, 0.2306] },
  "cranial-endocrine-glands": { min: [-0.0927, 1.4473, 0.4539], max: [-0.0482, 1.4782, 0.4829] },
  "lymphatic-system": { min: [-0.0302, 0.3108, -0.0492], max: [0.1367, 0.735, 0.1012] },
  "male-reproductive-system": { min: [-0.0172, -0.0064, -0.0361], max: [0.0323, 0.0542, 0.0019] },
  "male-genital-organs": { min: [-0.1451, 0.6471, 0.1926], max: [0.0223, 0.8303, 0.344] },
  "female-reproductive-system": { min: [-0.0662, 0.0224, -0.0806], max: [0.0587, 0.0966, -0.0102] },
  anatomy: { min: [-0.2796, -0.0253, -0.0181], max: [0.2792, 1.6363, 0.1909] },
};
