# Preparação do Bloco 07F

A composição [Global](./GLOBAL-ANATOMY.md) abre com 4,97 MB de GLBs. Sua configuração máxima alcança 79,48 MB e 727 draw calls. Como o custo se concentra nas camadas opcionais, o próximo bloco pode medir variantes apenas dos maiores assets e comparar abertura, encaixe visual, pressão de memória e picking em cada dispositivo. A referência de 31,84 MB da composição musculoesquelética ajuda a identificar um fluxo de custo elevado.

| Prioridade para avaliar | Evidência e experimento | Critério de preservação |
| --- | --- | --- |
| Perfis de rede e abertura | Medir o perfil de 10 Mbit/s e redes móveis com cache frio e quente. Comparar regiões, superfície HRA e modelos musculares por bytes e latência até o primeiro quadro útil. | Validar todas as cenas consumidoras e a atribuição das variantes. |
| Meshopt e Draco | Comparar compressão e decodificação dos maiores GLBs com versões não comprimidas, incluindo custos de worker e memória transitória. | Respeitar landmarks, escala, IDs, coordenadas, materiais e reprodutibilidade. Medir a compatibilidade dos decodificadores. |
| Triângulos e divisão regional | Avaliar LOD ou partição em assets de custo demonstrado. Cobrir separadamente vasos, nervos, ductos e superfícies finas. | Auditar desvio geométrico, continuidade, sobreposição e perda de picking. Preservar uma opção de precisão original. |
| BVH e seleção | Medir cenários de oclusão, nervo fino e transparência. Comparar tempos por raycast e custo para construir e manter a estrutura auxiliar. | Preservar a identidade da interseção e as regras de camada. |
| Batching e instancing | Avaliar apenas grupos adequados por geometria e material. Medir transparência, ordenação, limites de clipping e notificações de seleção. | Manter seleção individual, destaque, restauração de material e mapas de ID. |
| Cache | Medir grupos variados e janelas equivalentes após aquecimento. Separar heap V8, buffers, geometrias e memória de processo. | Preservar o Canvas e impedir descarte de recursos ainda compartilhados. Usar snapshots quando houver evidência de retenção progressiva. |
| Acessibilidade e compatibilidade | Repetir a suíte de teclado nativo e ampliar testes a leitores de tela, dispositivos móveis físicos, Firefox e Safari disponíveis. | Preservar as 31 cenas anteriores, a composição global e as três jornadas, incluindo Deep Link e movimento reduzido. |

Nenhuma dessas técnicas foi integrada pelo Bloco 07E. Os resultados de renderização da RTX 3050 Laptop e a emulação de tela orientam experimentos futuros. Valores de `renderer.info.memory` contam recursos do renderer.
