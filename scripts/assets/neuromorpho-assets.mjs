// Manifesto das reconstruções neuronais do NeuroMorpho.Org usadas pelo
// BioScale (docs/ASSETS.md). Usado por `prepare-neuromorpho-neuron.mjs`.

export const NEUROMORPHO_ASSETS = {
  "rat-spinal-motoneuron": {
    output: "public/assets/models/cellular/neuron/rat-spinal-motoneuron-nmo32021.v1.glb",
    neuronId: 32021,
    neuronName: "Alvarez-Control-Cell-1",
    archive: "Alvarez",
    /** Arquivo padronizado (CNG) do NeuroMorpho.Org: coordenadas e raios em µm. */
    sourceUrl: "https://neuromorpho.org/dableFiles/alvarez/CNG%20version/Alvarez-Control-Cell-1.CNG.swc",
    sourceFile: "Alvarez-Control-Cell-1.CNG.swc",
    sourceSha256: "814521b19c14883d03c6598cef7b77e7670b8e64c638c372e7c05431bda28c4f",
    /** Pontos por tipo SWC esperados na fonte (1 soma, 2 axônio, 3 dendrito). */
    expectedPoints: { 1: 21, 2: 16067, 3: 68166 },
    /** Conversão de unidades: µm da fonte → mm no arquivo (1 SU = 1 mm na cena). */
    micrometersPerOutputUnit: 1000,
    /**
     * Simplificação geométrica documentada (docs/ASSETS.md): Douglas-Peucker por
     * seção não ramificada, com tolerância em µm; pontos de ramificação, pontas e
     * o primeiro ponto de cada seção são sempre mantidos. Raios preservados nos
     * pontos mantidos; raio mínimo de exibição em µm.
     */
    simplificationToleranceUm: 1.5,
    minimumDisplayRadiusUm: 0.35,
    radialSegments: 6,
    copyright:
      "Neuron NMO_32021 (Alvarez-Control-Cell-1), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). " +
      "Citations: (1) Rotterman TM, Nardelli P, Cope TC, Alvarez FJ. J Neurosci 2014;34(10):3475-92, " +
      "doi:10.1523/JNEUROSCI.4768-13.2014; (2) NeuroMorpho.Org (RRID:SCR_002145); (3) Tecuatl C, " +
      "Ljungquist B, Ascoli GA. FASEB Bioadv 2024;6(7):207-221, doi:10.1096/fba.2024-00048. " +
      "Modified by BioScale: SWC converted to a tube mesh, units converted from micrometers to " +
      "millimeters, unbranched sections simplified (1.5 um tolerance).",
    outputSha256: "7818400f6ad7ebaf1840cb2f3bccb99b5db9fff7857c4ab77d641a440060fce9",
  },
};
