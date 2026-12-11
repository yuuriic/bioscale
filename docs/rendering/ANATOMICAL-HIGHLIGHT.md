# Destaque anatômico

Como a estrutura selecionada aparece no modelo, o que foi comparado e o que ficou de fora (Bloco
08C.5). A decisão está em [ADR 0028](../adr/0028-destaque-por-cor-e-contorno.md); o que é destacado em
cada seleção, em [SELECTION-VISUALIZATION.md](SELECTION-VISUALIZATION.md).

## O destaque

Duas marcas, para que a seleção não dependa só da cor:

| Marca | Como | Valor |
| --- | --- | --- |
| Cor | a cor-base do material vai 85% até o teal do BioScale | `#248e88` |
| Forma | contorno fino em volta da silhueta, só fora dela | `#0b3b38`, 0,75 px |

Luz, rugosidade, transparência e geometria são as do modelo. Limpar a seleção devolve exatamente o
material de antes: ele não é alterado, e sim trocado por uma cópia.

As cores do modelo são ilustrativas e identificam estruturas; a cor do destaque só existe enquanto a
seleção existe, e não tem significado biológico.

### Contraste adaptativo

Em duas cenas, uma estrutura já tem quase o teal: o retículo do corpo celular e o envelope do núcleo.
Nelas o destaque é azul (`#2f6bff`, contorno `#14306e`). Quem declara é o recurso
(`alternateHighlight`, aplicado em `highlight-contrast.ts`), e a escolha é fixa: a cor não muda com a
luz, a vista nem a vizinhança. O teste mede a distância em OKLab entre o destaque e todas as cores de
cada cena, e exige 0,08; a diferença que se nota lado a lado é 0,02.

| Menor distância até outra cor da cena (ΔE OKLab) | Com o teal | Adotado |
| --- | ---: | ---: |
| Corpo celular do neurônio | 0,021 | **0,130** (azul) |
| Núcleo | 0,078 | **0,122** (azul) |
| Atlas completo | 0,089 | **0,089** |
| Neuroanatomia da cabeça | 0,107 | **0,107** |

No destaque original, a menor distância entre todas as cenas era 0,038.

No atlas, o vizinho mais próximo é o gânglio ciliar. Com a cor e o contorno, ainda se distinguem.

## O contorno

É a própria malha, desenhada de novo com cada vértice afastado na tela, no sentido da normal
(*inverted hull*), e recortada pelo estêncil: o que está selecionado marca o estêncil, e o contorno só
aparece fora da marca.

- A espessura é em pixels: a mesma a qualquer distância.
- A profundidade não muda: o que está na frente da estrutura cobre o contorno dela.
- Um só material e um só programa, para todos os modelos. Nenhuma geometria nova, nenhum passe de tela.
- Não recebe cliques e não conta nos limites do modelo.
- Numa seleção de conjunto, o contorno envolve o conjunto: duas partes que se tocam não têm linha entre
  si.

## Estratégias comparadas

O laboratório `/design-system/highlight` mostra as cinco sobre as mesmas seleções.

| Estratégia | Resultado | Decisão |
| --- | --- | --- |
| Original: luz azul própria (`emissive`) | quase some em osso claro e em vaso azul; apaga o relevo | substituída |
| Só a cor | boa em volumes; em estruturas finas e para quem não distingue as cores, fica só a cor | rejeitada |
| Só o contorno | preserva a cor, mas some quando a estrutura é fina ou está cercada de outras | rejeitada |
| **Cor e contorno** | lida em claras, escuras, finas e em conjunto | **adotada** |
| Contorno por passe de tela (`OutlinePass`) | funciona, e custa o dobro de desenhos | rejeitada pelo custo |
| Arestas (`EdgesGeometry`) | desenha vincos internos, não a silhueta; 46 a 50 ms a cada seleção | rejeitada |
| Brilho (*bloom*) | vaza sobre o fundo claro e sugere luz ou atividade | rejeitada sem protótipo |

### Custo das alternativas

Atlas completo (727 malhas), quatro malhas selecionadas (12.816 vértices), 1440×900, RTX 3050 Laptop,
medido fora do produto com a mesma versão do three.js. Três rodadas:

| | Desenhos | Programas a mais | Alvos a mais | Primeiro quadro | CPU (mediana) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sem contorno | 727 | — | — | — | 1,4 a 2,4 ms |
| **Contorno na malha** | **731** | **1** | **0** | 12 a 28 ms | 1,5 a 2,2 ms |
| `OutlinePass` | 1.462 | 8 | 9 | 167 a 194 ms | 5,2 a 5,4 ms |

"Primeiro quadro" inclui compilar os programas.

## Oclusão e transparência

- **Opaco na frente:** a profundidade vale. Uma estrutura interna não aparece através da pele; a
  interface diz que a camada a cobre quando se pede para enquadrá-la.
- **Transparente na frente:** a estrutura destacada aparece através da pele transparente, com o contorno
  inteiro.
- **Estrutura transparente:** continua transparente; a cor e o contorno a marcam.
- **Isolamento:** o destaque não mostra o que a camada oculta.

Não há raio-X por padrão: mostrar através do que é opaco mudaria o que o usuário entende da posição da
estrutura.

## Hover

**Não há.** O produto só testa o modelo no clique (ADR 0019). No atlas completo, um teste leva de 10 a
17 ms no percentil 95, e cada movimento do mouse pediria um quadro novo: o modelo em repouso deixaria
de custar zero. O cursor e a lista de estruturas, navegável por teclado, dizem o que pode ser
selecionado. Também não existe em tela de toque.

## Transição

**Imediata.** Uma transição de cor manteria quadros sendo desenhados, atrasaria a resposta e, com
movimento reduzido, não existiria. A resposta ao clique aparece no quadro seguinte.

## Limites

- Uma estrutura de um pixel de largura tem mais contorno do que cor: o que se vê é o contorno escuro.
- O contorno segue as normais da malha. Onde a malha tem normais duras (esquemas celulares), pode haver
  pequenas falhas nos cantos.
- O contorno de uma estrutura sob a pele transparente não é atenuado por ela.
- Contraste com o modelo não é certificação WCAG: o critério de 3:1 vale para componentes de interface,
  e os do BioScale o cumprem sem o modelo (lista, painel e nome da estrutura).
- A aparência não foi avaliada por especialista em anatomia nem com usuários de baixa visão.
