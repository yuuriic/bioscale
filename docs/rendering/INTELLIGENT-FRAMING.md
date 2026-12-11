# Enquadramento inteligente

Como a câmera põe o modelo, ou uma estrutura, no meio do que a interface deixa livre (Bloco 08C.6). Quem
o usa e quando está em [CAMERA.md](CAMERA.md).

## O problema

O modelo ficava no centro da janela. Em telas largas, o painel cobre 392 px à direita e o cabeçalho 108 px
em cima, e o centro da janela não é o centro do que se vê:

| Janela | Antes | Agora |
| --- | --- | --- |
| 1440×900 | ocupa de 31% a 78%, deslocado para o painel | 46% a 84%, no centro livre |
| 1024×768 | 14 das 32 cenas sob o painel | nenhuma |
| 768×1024 | 26% a 98% do modelo fora de vista | nada fora |
| 844×390 (deitado) | quase todas cortadas | nada fora |
| 390×844 | 34% a 78% | nada fora |

## Área útil

```
┌──────────────────────────────┬──────────┐
│          108 px              │          │
├──────────────────────────────┤  392 px  │
│                              │          │
│          área útil           │  painel  │
│                              │          │
└──────────────────────────────┴──────────┘
```

- Explore, acima de 640 px: 108 px em cima, 392 px à direita.
- Explore, até 640 px: o Canvas inteiro. O painel já fica abaixo dele.
- Guided: o Canvas inteiro.

**A imagem é deslocada, o modelo não.** `camera.setViewOffset` muda só a projeção: o alvo da câmera cai no
meio da área útil. Nenhuma posição anatômica muda, e o centro de rotação continua sendo o alvo. A área
útil nunca fica menor que um quarto do Canvas.

As ondas do fundo e a máscara delas seguem o mesmo deslocamento.

## A conta

`framePoints` recebe os cantos do que se quer ver, a direção da câmera, o campo de visão e a área útil.
Empurra cada um dos quatro lados da pirâmide de visão até encostar no ponto mais saliente, e a câmera fica
onde eles se cruzam. Daí saem:

- o alvo, no meio dos pontos, na largura, na altura e na profundidade;
- a distância, a menor em que tudo cabe nos dois sentidos.

Com isso a proporção da janela, a perspectiva e modelos altos, largos ou fundos são casos da mesma conta,
sem iteração. O campo de visão não muda, para que a perspectiva seja sempre a mesma.

| | Ocupação do lado mais justo |
| --- | --- |
| Cena ao abrir, modelo | 86% |
| Estrutura pequena | 50%, para que se veja o que está em volta |
| Estrutura grande | de 50% a 86%, conforme a fração do modelo que ela é |

## Os limites geométricos

| Para | De onde vêm | Por quê |
| --- | --- | --- |
| Abertura da cena | `SCENE_BOUNDS`, números no código | o enquadramento é conhecido antes de o modelo carregar: a câmera não salta |
| Modelo e seleção | as malhas visíveis, quando se pede | respeita camadas ocultas e isolamento |

`SCENE_BOUNDS` é uma caixa nos eixos da vista inicial de cada cena. Um teste lê cada GLB servido e confere,
vértice a vértice, que a caixa o contém e encosta nele. A caixa do mundo, mais simples, descentralizava as
cenas oblíquas em até 85 px.

A caixa de cada malha fica guardada na geometria; pedir de novo só reaplica matrizes. A sombra de contato e
o contorno da seleção não contam.

## Selecionar e enquadrar

Selecionar não move a câmera. "Enquadrar seleção" aparece quando há o que enquadrar:

| Situação | O que acontece |
| --- | --- |
| Estrutura à vista | enquadra, na direção atual |
| Conjunto | enquadra todas as partes |
| Coberta por outra, opaca | enquadra e avisa que está coberta |
| Em camada oculta | não move; diz que está oculta |
| Sem geometria | não move; diz que não há |
| Cena carregando | não move; diz que está carregando |

A cobertura é um teste de até doze raios, da nova posição. Basta um ponto à vista.

## Validação

Nos vértices desenhados, e não nas caixas:

| O que | Casos | Resultado |
| --- | --- | --- |
| Abertura | 32 cenas × 7 janelas | nenhuma fora da área útil; nenhum vértice cortado pelo plano próximo |
| Enquadrar seleção | 2.471 estruturas × 3 janelas | todas dentro da área útil; nenhuma cortada |
| A conta | 216 combinações de forma, direção e janela, nos testes | idem |

## Limites

- As caixas das malhas são alinhadas aos eixos: numa vista oblíqua sobra margem, e a estrutura fica menor
  do que poderia. Nunca fora.
- Estruturas minúsculas (o músculo vocal, o gânglio ciliar) ocupam de 2% a 6% da área: a distância mínima
  impede chegar mais perto, e mais perto só se veria a estrutura, sem contexto.
- O cabeçalho ocupa só parte da faixa de 108 px, e ela é reservada inteira.
- Os 392 px acompanham o CSS do painel, e um teste o confere; os 108 px do cabeçalho, não.
- Enquadrar mantém a direção atual: uma estrutura na face de trás continua atrás até que se gire.
