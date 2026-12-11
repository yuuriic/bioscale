# Profundidade visual

O que ajuda a ler o volume dos modelos, o que foi medido e o que foi rejeitado no Bloco 08C.2. A luz
está em [LIGHTING.md](LIGHTING.md); a decisão sobre sombras, em
[ADR 0026](../adr/0026-sombra-de-contato-sem-mapa.md).

## Sombra de contato

O corpo humano é o único modelo que fica de pé. Três discos sob ele, com a borda esfumada:

| | Centro (x; z) | Semieixos | Opacidade |
| --- | --- | --- | ---: |
| Em volta | −0,01; −0,035 | 0,46 × 0,27 | 20% |
| Pé direito do modelo | −0,225; −0,035 | 0,15 × 0,21 | 42% |
| Pé esquerdo do modelo | 0,206; −0,035 | 0,15 × 0,21 | 42% |

A primeira versão tinha só o disco largo. De perto, a mancha ficava entre os pés, e eles pareciam
flutuar ao lado dela.

É apresentação, e o código trata assim:

- declarada no catálogo de recursos (`contactShadows`), não na cena nem no grafo;
- não recebe cliques, não entra na oclusão da seleção, não muda limites;
- cinza da família do fundo; some vista de baixo;
- enfraquece a 30% com a pele transparente, e desaparece quando ela é ocultada;
- um disco só na placa para as três manchas. Declarado no JSX do React Three Fiber, deixava nove buffers
  para trás a cada saída da cena: ele solta os atributos antes de descartar a geometria;
- um teste confere que fica sob os pés da malha e os envolve.

Nenhum outro modelo a tem. Órgãos, células e moléculas não se apoiam em nada, e uma sombra sugeriria
gravidade e chão.

## Técnicas rejeitadas

Atlas completo (727 malhas, 3,4 milhões de triângulos), 1440×900, RTX 3050 Laptop. Duas rodadas:

| | CPU por quadro | Placa por quadro | Desenhos | Texturas | Para começar |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Adotada** | 2,3 a 3,0 ms | 2,6 a 4,3 ms | 727 | — | — |
| Mapa de sombra, 2048 | 4,7 a 5,7 | 5,1 a 5,7 | 1.454 | +2 | — |
| Mapa de ambiente | 3,1 a 3,4 | 3,4 a 4,2 | 727 | +1 | 0,7 s |
| Oclusão ambiental | 6,0 a 6,1 | 6,6 | 1.459 | +9 | — |

O limite é 6,9 ms de CPU por quadro. A placa varia até 60% entre rodadas iguais: só diferenças grandes
valem.

### Mapa de sombra

Uma luz, 2048×2048 (16 MB), com os desvios usuais contra acne.

| Aspecto | O que se viu |
| --- | --- |
| Benefício | alguma separação entre ossos próximos (borda de 43% para 49%) |
| Imagem | manchas duras na axila e no púbis; 13,5% do núcleo e 12% do encéfalo quase pretos |
| Serrilhado e acne | controlados com os desvios; sem eles, listras |
| Descolamento (*peter panning*) | não percebido |
| Em rotação | a luz acompanha a câmera, então as sombras **deslizam** sobre o modelo |
| Custo | redesenha a cena: CPU e desenhos dobram |

### Mapa de ambiente

Gerado em código e filtrado pelo PMREM. Materiais foscos quase não refletem, e o efeito foi o de uma
luz ambiente mais forte: borda do corpo de 75% para 61%, do neurônio de 17% para 9%. A primeira geração
trava a página por 0,7 s, e a textura se perde com o contexto WebGL.

### Oclusão ambiental

`GTAOPass`, do Three.js. É a técnica que mais ajudaria o atlas, e a mais cara.

- Granulado nas bordas de estruturas finas.
- No neurônio, 24% da área estoura em branco: o passo foi feito para fundo opaco, e o nosso é
  transparente. Pode ser contornável; não foi investigado além disso, porque o custo já a rejeita.
- Escurece o encontro de peças vizinhas, o que num atlas pode sugerir contato que a fonte não declara.
- Recalcula a tela inteira a cada quadro.

## O que se lê melhor

| | Antes | Agora |
| --- | --- | --- |
| Corpo, de frente | rosto e tronco planos | testa, costelas, coxas e mãos modeladas |
| Corpo, de costas | silhueta preta | escápulas, coluna, glúteos e panturrilhas |
| Corpo, de baixo e de lado | metade no escuro | volume contínuo |
| Pés | flutuando | apoiados |
| Encéfalo | giros pouco marcados | sulcos e giros nítidos |
| Núcleo, nucleossomo | esfera chapada | casca e interior separados |
| Neurônio | claro sobre claro | pouca diferença |

## Contorno

[PREPARACAO-08C.md](../design/PREPARACAO-08C.md) pedia "3:1 no contorno" para que nenhuma estrutura suma
contra o fundo. Foi medido nas 32 cenas, sem ondas: para cada ponto da borda do modelo, o contraste entre
ele e o branco gelo.

| | Antes | Agora |
| --- | ---: | ---: |
| Borda com 3:1 ou mais, média das 32 cenas | 78% | **73%** |
| Contraste mediano da borda, média das 32 | 4,9:1 | 4,9:1 |
| Cenas em que a fração subiu / desceu | | 4 / 24 |
| Cenas com contraste mediano abaixo de 3:1 | 3 | **5** |

**A borda piorou um pouco.** A luz nova é mais clara e vem de um lado: clareia a borda de cima, à esquerda,
e escurece a de baixo, à direita. O contraste médio não muda; a fração acima de 3:1, sim. As maiores
quedas são do pâncreas (88% para 60%), das glândulas do crânio (98% para 79%) e das suprarrenais (79%
para 61%). As cinco cenas abaixo de 3:1 são medula, tecido nervoso, núcleo, esqueleto e atlas: ossos e
mielina claros. Em todas, a inspeção não encontrou estrutura que se perca no fundo. A troca foi aceita
porque a mesma luz devolve a cor, o volume e as costas; escurecer a cena toda recuperaria a fração e
perderia o resto.

**Isto não é conformidade com a WCAG.** O critério 1.4.11 vale para componentes de interface e para as
partes de um gráfico *necessárias para entendê-lo*. A superfície de um objeto tridimensional varia de luz
por natureza, e a borda de uma forma clara e arredondada pode ter menos de 3:1 e ser perfeitamente
visível. A medida serve para comparar versões. Além disso:

- descarta os pontos suavizados da borda, e por isso dá frações maiores que as de
  [LIGHTING.md](LIGHTING.md#comparação), que os incluem;
- inclui a borda externa do conjunto, e não a de cada estrutura;
- não mede separação entre estruturas vizinhas;
- as ondas foram desligadas para medir.

O que fica fraco é o que é **claro**: neurônio, mielina, membranas. A cor é do material, e mudá-la é do
08C.3.

## Tons de cinza

Sem cor, o volume e a silhueta continuam a se ler nas 32 cenas, antes e agora. O que se perde é a distinção entre estruturas
vizinhas de mesma luminosidade, como os lobos do encéfalo e as partes do nucleossomo: ali só a cor as
separa, e o nome no painel é o segundo meio.

## Limites

- A pele continua sem textura. De perto, parece argila bem iluminada.
- A emenda atrás dos joelhos, que é da malha, agora se vê.
- No atlas completo, peças próximas ainda se confundem: falta oclusão.
- Nenhuma avaliação por pessoas, além da inspeção das capturas.
