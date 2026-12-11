# Superfície humana HRA

**Decisão 08C.4** `RETAIN_CURRENT`. A superfície masculina permanece no referencial do HRA com o acabamento de pele do 08C.3. A evolução da apresentação fica restrita ao material. A aprovação estética definitiva é do proprietário e a revisão anatômica especializada continua pendente.

A origem é **3D Reference Object for Skin, Male, v1.4**, Human Reference Atlas e NLM Visible Human Project, CC BY 4.0. O asset em uso é `human-body-surface.v3.glb`, com variante Meshopt para entrega. O v2 disponível no laboratório deriva da mesma fonte e do mesmo referencial. O antigo v1 tem restrições e fica fora do catálogo. [Registro do objeto HRA](https://doi.org/10.48539/HBM953.DCMN.563) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

| Medida | HRA v2 | HRA v3 |
| --- | ---: | ---: |
| Vértices | 414.594 | 186.568 |
| Triângulos | 829.184 | 373.132 |
| Bytes GLB | 19.902.280 | 8.957.028 |
| Definições de material | 1 | 1 |
| Coordenadas UV e texturas | 0 | 0 |
| Contorno aberto, arestas não manifold e posições duplicadas | 0 | 0 |

A variante v3 tem 2.432.544 bytes e a superfície usa uma primitiva geométrica. Extensão da v3 em X/Y/Z de aproximadamente 1.043,153 × 1.824,249 × 325,628 mm. SHA-256 da v3 `d628928534b625f3e7a71cea973edb8c47a6d66f9ba56fd0aec3527f048fa16b`. Consulte o manifesto de entrega para rastreabilidade das variantes e o protocolo para repetir a auditoria. [Manifesto](../assets/meshopt-variants.v1.json) · [Protocolo](./HUMAN-SURFACE-REGISTRATION.md)

A v2 e a v3 mostram face e nariz reconhecíveis, olhos sem geometria ocular separada, boca rígida, mãos espalmadas e contornos rígidos nas extremidades. Há vincos nas costas e atrás dos joelhos. A inspeção de topologia encontrou malhas fechadas e nenhum par de posições coincidentes para a tentativa de soldagem exata. Corrigir marcas na forma exigiria editar a geometria ou normais e medir a diferença de superfície. Uma suavização ampla comprometeria a comparabilidade da referência.

O laboratório `/design-system/human-surface` permite inspecionar frente, perfil, costas, face, mãos e pés. Permite comparar v2 e v3 e revelar as estruturas internas em coordenadas do HRA. A variante histórica tem custo adicional apenas quando selecionada no laboratório.
