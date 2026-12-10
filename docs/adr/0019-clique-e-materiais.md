# ADR 0019 — Clique por blocos de triângulos e materiais compartilhados

**Estado** Aceita (Bloco 07F).

## Contexto

Com todas as camadas abertas, o atlas tem 727 malhas e 3,4 milhões de triângulos. Nele, o clique levava até 271 ms, por três motivos: o R3F repetia o raycast ao pressionar, soltar e clicar; o raycast percorria camadas ocultas e transparentes, que nunca são selecionadas; e cada malha testava todos os seus triângulos. O desenho trocava de material a cada estrutura: cada uma tinha uma cópia própria, 727 no total.

## Decisão

**Um raycast por clique.** Pressionar só guarda a posição do ponteiro (`canvas/pointer-events.ts`). Camadas ocultas e transparentes ficam fora do raycast, pela mesma regra que já as excluía da seleção. Um clique depois de arrastar não faz raycast.

**Raycast por blocos.** `selection/block-raycast.ts` guarda a caixa de cada 64 triângulos consecutivos e entrega ao Three.js só os blocos que o raio cruza. As interseções são as mesmas, na mesma ordem. As caixas são calculadas no primeiro clique que alcança a malha e ocupam 24 bytes por bloco.

**Uma cópia de material por material do arquivo.** Destacar uma estrutura troca o material dos objetos dela por uma versão destacada, em vez de alterar a cópia que só ela usava.

## Medidas

RTX 3050 Laptop, 144 Hz, Chrome 158, 1440 × 900.

| | Antes | Depois |
| --- | ---: | ---: |
| Clique no atlas completo, p95 | 142,1 ms | 11,5 ms |
| Clique no tórax do atlas completo, p95 | 174,8 ms | 14,5 ms |
| Os mesmos, com CPU 4 vezes mais lenta | 811 e 1.031 ms | 107 e 113 ms |
| Materiais no atlas completo | 727 | 95 |
| CPU por quadro no atlas completo, mediana / p95 | 2,2 / 4,3 ms | 2,3 / 3,2 ms |
| CPU por quadro no esqueleto com músculos, mediana / p95 | 2,1 / 3,0 ms | 1,3 / 2,0 ms |

A seleção é a mesma nos 952 pontos comparados, e as 21.558 interseções calculadas nos 115 assets são idênticas às do Three.js.

## Alternativas

| Alternativa | Medida | Motivo |
| --- | --- | --- |
| `three-mesh-bvh` | 47 MB e 2 s de construção no atlas completo | o ganho além dos blocos não se percebe, e seria uma dependência nova |
| `firstHitOnly` | não adotado | muda a regra que atravessa camadas transparentes |
| Batching (`BatchedMesh`) | de 702 para 50 draw calls na pose medida, mas quadro total de 5,2 para 5,8 ms, 77 MB e 186 ms de montagem a mais | destaque, transparência e clique por malha teriam de ser refeitos para um resultado pior |
| Instancing | 1.114 das 1.144 geometrias são únicas | as repetidas são os segmentos da medula, em duas cenas que nunca estão juntas |

## Consequências

- O clique deixa de ser um limite em todas as cenas medidas. Com CPU 4 vezes mais lenta, o primeiro numa região densa ainda leva até 0,25 s, pelo cálculo das caixas.
- O clique depende da ordem dos triângulos no arquivo: blocos coerentes no espaço são pequenos. A ordem que o Meshopt grava ajuda, e um arquivo desordenado só perde desempenho, nunca precisão.
- Um efeito visual por estrutura que não seja o destaque exige outra versão de material.
