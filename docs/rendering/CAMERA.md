# Câmera

Quem decide a vista, como ela muda e o que a limita (Blocos 02 e 08C.6). A conta do enquadramento está em
[INTELLIGENT-FRAMING.md](INTELLIGENT-FRAMING.md); a decisão, em
[ADR 0029](../adr/0029-enquadramento-pela-area-util.md).

## Quem faz o quê

| Peça | Onde | Faz |
| --- | --- | --- |
| `CameraController` | `src/experience/camera` | a pose lógica: posição, alvo e campo de visão. Não mudou neste bloco |
| `CameraDirector` | `src/app/camera-director.ts` | decide o enquadramento: cena, estrutura, vista, histórico |
| `SceneSurvey` | `src/rendering/selection` | mede o que está desenhado, quando o diretor pergunta |
| `CameraProjection` | `src/rendering/camera` | plano próximo e deslocamento da imagem para a área útil |
| `CameraAdapter` | `src/rendering/camera` | leva a câmera do Canvas até a pose lógica, com ou sem movimento |
| `ExplorationControls` | `src/rendering/camera` | gestos: girar, aproximar, mover |

O diretor é da aplicação porque é o único lugar que conhece as duas pontas: a interface que cobre o
Canvas e a cena que está nele. Ele só usa operações que o runtime já expunha. O Engine não sabe que ele
existe, e o rendering não conhece navegação nem grafo.

## O que move a câmera

| Ação | Câmera |
| --- | --- |
| Entrar numa cena | enquadramento de abertura, sem movimento |
| Redimensionar a janela | reenquadra, **se** o usuário ainda não mexeu |
| Selecionar, ocultar, isolar, deixar transparente | **não se move** |
| Enquadrar modelo, enquadrar seleção, vistas, regiões, voltar, restaurar | movimento curto |
| Girar, aproximar, mover | segue o gesto |
| Etapa da narrativa (Guided) | a da narrativa; o diretor não age |

## Vistas

Anterior, posterior, laterais, superior e inferior: giram em torno do alvo atual, à mesma distância.

Nos modelos anatômicos, o referencial é o do corpo em todos os arquivos: **X aponta para a esquerda do
corpo, Y para cima, Z para a frente**. Na vista anterior, o lado esquerdo do corpo fica à direita de quem
olha; o painel diz isso.

Células, esquemas e moléculas não têm frente nem lado esquerdo. Lá, as vistas são "De frente", "De um
lado" e "De cima", a partir da vista inicial, e o painel diz isso também.

Superior e inferior param a 0,05 rad do polo, onde a câmera perderia a vertical.

### Orientação

Uma bússola no canto do Canvas, só nos modelos anatômicos: S, I, A, P, E e D. É DOM, atualizada no mesmo
quadro da câmera; não recebe cliques e não pede quadros. Para quem não a vê, o painel descreve a vista em
palavras.

## Movimento

| | Duração | Como |
| --- | --- | --- |
| Explore | 320 a 800 ms, conforme o quanto muda | gira em torno do eixo vertical, pelo lado mais curto |
| Guided | 900 ms | como antes |
| Troca de cena | a da transição | como antes |
| Movimento reduzido | — | imediato |

Em Explore, só ações explícitas são animadas. Girar em torno do eixo vertical impede que o modelo vire de
cabeça para baixo no meio do caminho, e a distância ao alvo interpola sem atravessá-lo.

**Interrupção.** Um gesto durante o movimento começa da pose que está na tela, e não da de destino. Uma
ação nova parte de onde a anterior estava. Trocar de cena descarta o movimento. Vale sempre a última
intenção.

## Histórico

"Voltar à vista de antes" guarda até dez vistas da cena atual. Só ações explícitas entram: cada passo de
um gesto criaria dezenas de entradas. Uma ação que não muda a vista não gasta uma entrada. Trocar de cena
o esvazia. É história da câmera, não da navegação: a do navegador não muda.

## Limites

| | Limite |
| --- | --- |
| Distância, com gestos | 0,15 a 3 vezes a do preset |
| Alvo, com gestos | até 0,5 vez essa distância do alvo do preset |
| Ao enquadrar uma estrutura | a partir de 0,03 vez |
| Plano próximo | 1% da distância do preset, até 0,1 |

Quando um enquadramento vai além dos limites dos gestos, eles se alargam até a pose atual: o gesto
seguinte não começa com um salto.

**Plano próximo.** Era 0,1 em todas as cenas, o padrão do React Three Fiber. Em cenas de poucos
centímetros (glândulas, sistema reprodutor masculino), isso cortava o modelo de perto. O plano distante
(1.000) não mudou: com a razão entre os dois em até 10⁶ nas cenas menores, a profundidade de 24 bits
ainda separa a superfície das estruturas, e a inspeção das 32 cenas não encontrou cintilação.

## Guided Mode

Igual a antes: pose, seleção e camadas são da narrativa, sem diretor, bússola nem deslocamento. Sair para
Explore na mesma cena conserva a pose.
