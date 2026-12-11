# ADR 0022 — BioWave em Canvas 2D, com redesenho por área

**Estado** Aceita (Bloco 08B). Desde o [ADR 0033](0033-interface-consolidada.md), o BioWave só existe no
catálogo de desenvolvimento.

## Contexto

O BioWave é um fundo de linhas que cedem ao cursor e voltam. São cerca de 13 mil pontos numa tela de
1440×900. O produto já tem um Canvas WebGL que não desenha em repouso, e o efeito não pode acabar com
isso, nem passar pelo React a cada movimento, nem interceptar eventos da câmera e da seleção.

## Decisão

**Canvas 2D, desenhando só o retângulo que mudou.** A geometria e a física são funções puras; o
controlador, fora do React, cuida de eventos e quadros.

**O cursor é observado no elemento pai.** O Canvas tem `pointer-events: none`, e os ouvintes são
passivos: o efeito vê o movimento sem interferir.

**Deformação de alcance limitado.** Uma função polinomial que vale zero exato a partir do raio. Só os
pontos alcançados, ou ainda voltando, são calculados.

**Mola resolvida pela fórmula exata**, e não por integração: o movimento não depende da taxa de
quadros.

**Nada em repouso.** O ciclo de quadros começa com o cursor e termina quando o último ponto volta.

## Medidas

Mesma geometria, mesma física e mesmo percurso; 300 movimentos, mediana de três rodadas; RTX 3050
Laptop, 144 Hz, Chrome 158. JavaScript por quadro, mediana / p95:

| | 1440×900 | 1920×1080 | 1440×900, 2× | 1440×900, CPU 4× mais lenta |
| --- | ---: | ---: | ---: | ---: |
| **Canvas, por área** | **0,3 / 0,4 ms** | **0,3 / 0,5** | **0,3 / 0,4** | **1,8 / 4,1** |
| Canvas, tudo | 0,6 / 0,8 | 0,9 / 1,2 | 0,7 / 0,9 | 3,9 / 6,7 |
| SVG, linhas afetadas | 4,4 / 5,2 | 5,5 / 6,9 | 4,2 / 5,1 | 26,7 / 40,5 |
| SVG, tudo | 7,5 / 8,4 | 10,9 / 12,6 | 7,1 / 8,4 | 48,4 / 66,4 |

Com a CPU limitada, o SVG passa de um quadro de 60 Hz; o Canvas, não. O SVG monta mais rápido (12 a
16 ms contra 70 a 94 ms, quase tudo a criação do primeiro Canvas 2D da página), e acrescenta de 115 a
133 nós ao documento, contra 26.

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| SVG | de 15 a 25 vezes mais JavaScript por quadro |
| WebGL | um segundo contexto, que o projeto não admite |
| Desenhar as linhas no Canvas 3D | faria o modelo redesenhar a cada movimento do cursor |
| Filtro ou máscara CSS | não deforma linhas individuais |
| `OffscreenCanvas` em um worker | complexidade para poupar 0,3 ms |

## Consequências

- O custo em interação é pequeno, e o de repouso, zero.
- As linhas não são texto nem elementos: somem em alto contraste e na impressão, de propósito.
- O desenho parcial difere do completo em frações de tom na borda do recorte; por isso, ao voltar ao
  repouso, a superfície é desenhada inteira uma vez.
- Ficou só no catálogo até o Bloco 08C.1 ([ADR 0024](0024-fundo-atras-do-canvas.md)).
