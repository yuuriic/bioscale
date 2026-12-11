# BioWave: conceito

Bloco 08A. O que o BioWave é e como deve se comportar. Como foi feito está em
[BIOWAVE.md](BIOWAVE.md). O efeito real está no catálogo, em `/design-system/biowave`; as imagens
aqui mostram só o desenho.

## 1. A ideia

Um fundo de linhas finas que lembra um tecido, uma corrente ou um mapa de relevo, sem ser nenhum.
Em repouso, é uma textura parada. Quando o cursor passa, as linhas cedem ao redor dele, como a
superfície de um organismo sob um toque leve, e voltam.

Ele existe para dar profundidade ao branco gelo e identidade ao vazio, sem competir com o modelo. As
mesmas ondas estão no símbolo da marca.

## 2. Estudos

| Estudo | Desenho | Avaliação |
| --- | --- | --- |
| [1 · Corrente](studies/biowave/study-1-current.svg) | curvas de fluxo, levemente inclinadas, que se aproximam e se afastam | **selecionado**: orgânico sem ser figurativo; a densidade variável dá profundidade |
| [2 · Maré](studies/biowave/study-2-tide.svg) | ondas horizontais calmas, quase regulares | o mais discreto; perto de texto, as linhas parecem pauta de caderno |
| [3 · Fibra](studies/biowave/study-3-fiber.svg) | feixe diagonal | o mais marcante; a diagonal puxa o olhar e disputa com o modelo |

### O que foi avaliado

| Aspecto | Experimentado | Escolha |
| --- | --- | --- |
| Direção | 0°, 11° e 35° | 11°: foge da pauta sem puxar o olhar |
| Espaço entre linhas | 12, 15 e 18 px | 15 px, variando com a onda |
| Ondulação | 36, 44 e 52 px | 44 px |
| Espessura | 0,75, 0,9 e 1 px | 0,9 px |
| Opacidade | 35%, 55%, 80% e 100% | 80%: a 35%, sumia; a 100%, disputava com o texto |
| Continuidade | linhas inteiras, sem começo na tela | obrigatória: pontas soltas parecem defeito |
| Repetição | soma de três ondas sem divisor comum | o desenho não se repete na tela |

Três intensidades prontas: **sutil**, **equilibrado** (recomendado) e **expressivo**.

## 3. Especificação da interação

| Aspecto | Regra |
| --- | --- |
| Geometria de repouso | determinística: a mesma tela dá sempre as mesmas linhas. Linhas contínuas que nunca se tocam |
| Influência do cursor | um círculo de 130 px. **Fora dele, o deslocamento é exatamente zero** |
| Deformação | as linhas se afastam do cursor, com o máximo a pouco menos da metade do raio; no centro e na borda, nada se move, então não há degrau |
| Arraste | um movimento rápido puxa um pouco as linhas na sua direção; parado, isso desaparece |
| Intensidade | no máximo 17 px (20 px × 0,85); nunca mais que 26% do raio, para as linhas não se dobrarem |
| Retorno | cada ponto volta por uma mola amortecida, com uma ultrapassagem leve, em menos de um segundo |
| Amortecimento | 0,68: entre seco (1) e elástico (0,5) |
| Interrupção | o cursor pode mudar, sair ou parar a qualquer momento; cada ponto parte de onde está |
| Fim | abaixo de um limite invisível, o ponto vai ao repouso exato. **Nada fica deformado** |
| Bordas | as linhas passam dos limites da área; sair dela é soltar as linhas |
| Repouso | nenhum quadro é desenhado |
| Clique, arraste e seleção de texto | não deformam: o gesto é de outra coisa |
| Celular e toque | linhas paradas, 25% mais espaçadas: não há cursor, e o toque é para rolar e girar |
| Movimento reduzido | linhas paradas |
| Alto contraste e impressão | o efeito some |
| Aba oculta | para e volta ao repouso |
| Leitores de tela | não existe para eles |

O movimento não se propaga: um ponto só se move se o cursor o alcançar, e nunca empurra o vizinho.

## 4. Convivência com a interface

- **Atrás de tudo**, e sem receber eventos: cliques, rolagem e seleção passam por ele.
- **Texto sobre as linhas** precisa de fundo próprio ou de uma máscara que as desfaça. Mesmo sem
  isso, o texto principal tem 7,9:1 sobre uma linha opaca; o secundário não deve ficar sobre elas.
- **Um por tela.** Não se usa dentro de cartões nem de botões.

## 5. Convivência com o modelo 3D

O Canvas 3D é transparente, então as linhas podem ficar atrás dele. Mas cada troca de cena passa por
uma cobertura opaca, e modelos finos e camadas transparentes perdem contraste sobre as linhas. Por
isso a integração ficou para o 08C.1 ([como foi feita](BIOWAVE-INTEGRATION.md)), com estas regras:

- as linhas ficam atrás do modelo e se desfazem perto dele;
- não se movem enquanto a pessoa gira o modelo;
- não fazem o modelo ser desenhado de novo: são duas superfícies separadas;
- o contraste de estruturas finas e claras, como o neurônio, é conferido antes.

## 6. Limites

- Escolha feita por inspeção em uma tela; a preferência final é do proprietário.
- Não sabemos se alguém acharia o movimento incômodo. Por isso ele é pequeno, só reage, e respeita a
  preferência do sistema; um botão para desligá-lo no produto deve ser avaliado no 08G.
