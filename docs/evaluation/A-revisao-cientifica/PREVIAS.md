# Prévias de carregamento · avaliação técnica e científica (Bloco 10.1)

17/12/2026 · versão avaliada: `claude/block-10-validation` sobre `a1383db`. A permanência das prévias continua
**decisão do proprietário** ([Pacote D](../D-decisoes-proprietario.md)). Esta avaliação não as aprova.

## O que é uma prévia

Uma cópia simplificada (cerca de 8% dos triângulos) de um arquivo grande. Aparece enquanto o arquivo completo
carrega e some quando ele chega. Não é modelo científico novo: mesma fonte, mesmos nomes, mesmo referencial, mesma
licença; o crédito declara a simplificação. A geometria final é sempre o arquivo completo.

## Método

`npx vitest run --config scripts/science/vitest.audit.config.mts preview-geometry` (reproduzível, semente fixa).

O CSV, o JSON e as 40 capturas publicados registram a rodada anterior à retirada. O script lê o manifesto presente no checkout e reescreve as saídas. Para reproduzir a rodada de 54 em uma worktree de ensaio sobre `4071b9b`, restaure nela o manifesto e os quatro GLBs retirados a partir de `574b84e`. Para analisar as 50 atuais, preserve os resultados em uma cópia de trabalho separada.

Para cada malha nomeada de cada uma das 54 prévias do manifesto, no referencial do mundo:

| Medida | O que mostra |
| --- | --- |
| Perda (completo → prévia) | 1.500 pontos sorteados na superfície completa e a distância de cada um até a prévia. Pontas, ramos e relevos que somem aparecem aqui |
| Deslocamento (prévia → completo) | O mesmo no sentido inverso: o quanto a prévia sai da superfície real |
| Razão de área | Área da prévia ÷ área do original. Estruturas finas apagadas derrubam a razão |
| Partes conexas | Número de pedaços separados (vértices de mesma posição soldados). Mostra fibras partidas, anéis fechados e fragmentos podados |

As distâncias são divididas pela diagonal da caixa da malha original (1% = um centésimo do tamanho da estrutura).
**Nenhum limiar aqui decide adequação anatômica**: não existe limiar universal de erro anatômico aceitável, e o
ranking serve só para escolher o que mostrar a quem avalia. Capturas lado a lado (original à esquerda, prévia à
direita, vista frontal ortográfica, sem GPU) em [`previas/`](previas/). Dados completos em
[`previas-geometria.csv`](previas-geometria.csv) e resumo em [`previas-geometria.json`](previas-geometria.json).

## Resultado

**As 47 prévias que continuam ativas** (832 malhas: 622 do atlas BodyParts3D, 208 do HRA, 2 do cromossomo):

| Medida | Mediana | 90% das malhas até | Pior caso |
| --- | ---: | ---: | ---: |
| Perda, percentil 95 por malha | 0,60% | 1,22% | 1,90% (músculo profundo do dorso) |
| Deslocamento, percentil 95 por malha | 0,58% | 1,19% | 1,87% |
| Razão de área | 0,987 | — | 0,81 |

- Nenhuma malha some (0 de 832).
- Contorno, posição e lado preservados: a prévia fica dentro de 2% da superfície em 95% dos pontos de todas as malhas.
- 258 malhas perdem pedaços pequenos e soltos (a simplificação poda fragmentos isolados). A área perdida fica
  abaixo de 19% em todas, e na mediana abaixo de 2%. Exemplo: lumbricais da mão, 35 pedaços → 4.
- Dois casos para conferir: no **reto anterior da cabeça direito** (`FMA_46313`, BodyParts3D) um dos 6 pedaços
  do original fica longe do resto (53% da diagonal) e não aparece na prévia. Esse fragmento distante pode ser
  um artefato do próprio original; a revisão de especialista decide. A **falange distal do 5º dedo do pé direito**
  (`FMA_32658`) perde uma ponta de 8% da diagonal.
- Os músculos perdem relevos finos, como inserções e tendões (capturas 05, 12, 22, 23). A forma e a orientação
  continuam reconhecíveis.

**Três prévias históricas fora do catálogo ativo** (neurônio de rato e nucleossomo 1KX5) têm as maiores perdas:
até 3,3% e área de 17% nas bases do DNA. Não aparecem na experiência atual (ver [FINAL-INTEGRATION](../../reports/FINAL-INTEGRATION-01-09.md)).

## Correção feita: quatro esquemas celulares sem prévia

Nestes esquemas a forma é o conteúdo científico. A simplificação desfazia exatamente o que eles ensinam:

| Asset | O que a prévia mostrava | Medida | Captura |
| --- | --- | --- | --- |
| `nucleus-chromatin` | Fibra contínua de cromatina partida em fitas soltas | 26 → 171 partes, área 42% | 08 |
| `interphase-chromatin` | Fibras dos territórios cromossômicos partidas e achatadas | 5 → 11 partes, área até 64% | 18, 19, 24, 26, 29 |
| `nucleus-envelope` | Anéis dos poros nucleares fechados em blocos, sem a abertura | 581 → 334 partes, área até 49% | 03 |
| `neuronal-soma-rough-er` | A maior parte dos ribossomos do retículo rugoso apagada | área 19% | 39 |

Classificação: **erro de representação comprovado** na prévia, que ensinaria uma forma falsa por alguns segundos
(cromatina fragmentada, poro sem canal, retículo sem ribossomos). A correção é retirar só a prévia desses quatro:

- O gerador (`scripts/assets/prepare-preview-variants.mjs`) passou a ter a lista `EXCLUDED`, com o motivo de cada exclusão.
- O manifesto registra a lista em `excluded`.
- Os quatro arquivos `.preview.v1.glb` saíram do repositório: 257 → 253 GLBs; 54 → 50 prévias, sendo 47 ativas.

O arquivo completo continua igual.

**Custo estimado, não medido:** a entrega comprimida de cada um tem de 0,22 a 0,52 MB. A 10 Mbit/s, a primeira
imagem desses esquemas chega até cerca de 0,4 s mais tarde. As cenas de célula, núcleo e cromatina continuam
abrindo com os arquivos completos. A decisão é reversível: basta tirar o asset de `EXCLUDED`.

## Riscos de interpretação que continuam

- A troca prévia → completo pode ser lida como a estrutura "ganhando detalhe", e não como um carregamento. A
  interface mostra "Carregando modelo 3D…" enquanto o arquivo completo não chega, com ou sem prévia. Se estudantes percebem isso fica para o
  [Pacote C](../C-avaliacao-educacional/).
- Em rede lenta, uma captura de tela feita durante o carregamento mostra a prévia. Quem documenta deve esperar o
  fim do carregamento.

## Para o especialista

1. Nas capturas 05, 12, 13, 22, 23 e 27, a prévia de músculos e ossos é aceitável como imagem provisória de
   carregamento? Algum detalhe perdido muda a identificação da estrutura?
2. O fragmento distante do reto anterior da cabeça (`FMA_46313`) é parte do músculo ou artefato do original?
3. A exclusão dos quatro esquemas celulares é suficiente, ou outra estrutura deveria seguir a mesma regra?
