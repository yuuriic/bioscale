# Camadas: visibilidade, transparência e o que está dentro

O estado é do `LayerController` (`src/experience/layers/layer-controller.ts`). O rendering só decide o
que desenhar a partir dele (`src/rendering/layers/layer-visibility.ts`).

## Três intenções independentes

Cada camada guarda `visible`, `transparent` e, quando o usuário escolheu um grau, `opacity`. O isolamento
é uma quarta, da cena inteira. Nenhuma altera as outras: desfazer uma devolve o que havia antes.

| Ação | Efeito no estado |
| --- | --- |
| Ocultar, mostrar | só `visible` |
| Transparente | só `transparent` |
| Opacidade de 5% a 95% | visível, transparente, com o grau |
| Opacidade 0% | oculta, e guarda o grau de antes |
| Opacidade 100% | visível e opaca |
| Isolar | só o isolamento; não mostra o que está oculto |
| Mostrar todos | tudo visível; a camada que envolve as outras fica transparente |
| Ocultar todos | tudo oculto, menos a camada que envolve as outras |
| Restaurar visualização | o estado inicial da cena |

## A camada que envolve as outras

A cena do corpo abre com a pele opaca e as estruturas internas **disponíveis**: visíveis no estado, mas
escondidas pela pele. `VisualLayer.enclosedBy` declara isso, e vale uma regra só:

> Uma camada não é desenhada, nem carregada, enquanto a que a envolve aparece opaca.

Daí saem, sem casos especiais, os comportamentos pedidos:

| Pele | O que aparece |
| --- | --- |
| Opaca | só a pele |
| Transparente | a pele e as internas que estão visíveis |
| Oculta | as internas que estão visíveis |
| Fora do isolamento | o que foi isolado |

A primeira transparência revela as internas porque elas já estavam visíveis. Uma camada que o usuário
ocultou continua oculta em todas essas passagens, porque a regra não escreve no estado.

`validateSceneDefinitions` recusa uma envolvente inexistente, a própria camada ou um encadeamento
(`invalid_enclosing_layer`).

## O que começa ligado

Tudo, em todas as cenas, desde o Bloco 09.1. Uma camada de contexto pode começar transparente
(`VisualLayer.initiallyTransparent`): hoje, só o encéfalo na cena da hipófise e da pineal. Restaurar volta a isso.
`initiallyHidden` continua no contrato, sem uso.

## Desenho da camada transparente

- Não escreve profundidade, para não esconder o que está atrás.
- A pele é desenhada depois do que está dentro (`SHELL_RENDER_ORDER`) e antes do contorno da seleção.
- A opacidade dela varia com a inclinação da superfície (`SHELL_ALPHA`): de frente deixa ver; no contorno,
  fecha. É o que mantém a forma do corpo legível sem cobrir os órgãos.
- Um clique atravessa a camada transparente e seleciona o que está dentro.

## Limites

- As faces de uma mesma malha transparente não são ordenadas entre si. Com várias camadas transparentes
  sobrepostas, a ordem é a de desenho, não a de profundidade.
- Revelar o interior baixa cerca de 11 MB na primeira vez, e 5,9 MB são dos discos intervertebrais.
