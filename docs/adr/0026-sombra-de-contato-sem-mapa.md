# ADR 0026 — Sombra de contato desenhada, sem mapa de sombra

**Estado** Aceita (Bloco 08C.2).

## Contexto

O corpo humano parecia flutuar. As técnicas usuais para assentar e dar profundidade (mapa de sombra,
mapa de ambiente e oclusão ambiental) redesenham a cena ou mudam a cor, e o atlas completo tem 727
malhas.

## Decisão

**Discos com a borda esfumada nos vértices**, sob o modelo que fica de pé: um sob cada pé e um largo em
volta. Sem textura, sem shader próprio, sem redesenhar a cena.

**A sombra é declarada no catálogo de recursos** (`contactShadows`), como apresentação. Só a superfície
humana a tem: nenhum outro modelo se apoia em nada.

**Nenhum mapa de sombra, de ambiente ou oclusão.**

## Medidas

Atlas completo, 1440×900, RTX 3050 Laptop, mediana de 180 quadros:

| | CPU por quadro | Placa por quadro | Desenhos | Para começar |
| --- | ---: | ---: | ---: | ---: |
| **Adotada** | 2,3 a 3,0 ms | 2,6 a 4,3 ms | 727 | — |
| Mapa de sombra 2048 | 4,7 a 5,7 | 5,1 a 5,7 | 1.454 | — |
| Mapa de ambiente | 3,1 a 3,4 | 3,4 a 4,2 | 727 | **0,7 s**, na primeira vez |
| Oclusão (GTAO) | 6,0 a 6,1 | 6,6 | 1.459 | — |

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| Mapa de sombra | dobra o desenho; manchas duras na axila e no púbis; 13,5% do núcleo quase preto |
| Mapa de ambiente | 0,7 s de página travada; clareia as bordas; tem de ser refeito quando o contexto se perde |
| Oclusão ambiental | dobra o desenho; granulado; estoura o neurônio sobre o fundo transparente |
| Textura de sombra | um arquivo a mais para o mesmo resultado |
| Chão | sugere um ambiente que a cena não tem |

## Consequências

- Três desenhos a mais numa única cena.
- A sombra some vista de baixo, enfraquece com a pele transparente e não recebe cliques.
- Um modelo novo que fique de pé precisa declarar a sua; um teste confere a posição contra a malha.
- A falta de oclusão entre peças próximas, no atlas, continua.
