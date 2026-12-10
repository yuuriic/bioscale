# BioWave

O fundo de ondas que cede ao cursor. O porquê está em [BIOWAVE-CONCEPT.md](BIOWAVE-CONCEPT.md); aqui,
como foi feito. Está **só no catálogo**: `/design-system/biowave`.

## Usar

```tsx
<div style={{ position: "relative" }}>
  <BioWave />
  <main style={{ position: "relative" }}>…</main>
</div>
```

| Propriedade | Padrão | |
| --- | --- | --- |
| `variant` | `"current"` | Corrente; `"tide"` é Maré, `"fiber"` é Fibra |
| `preset` | os tokens do tema | `"subtle"`, `"balanced"` ou `"expressive"` |
| `parameters` | | ajusta valores soltos |
| `color` | `--biowave-line-color` | |
| `interactive` | `true` | `false` deixa as linhas paradas |
| `className` | | em geral, uma `mask-image` que desfaz as linhas sob um texto |

Ocupa o elemento pai, que precisa ser posicionado e é quem observa o cursor. Vem **antes** do
conteúdo, e o conteúdo é posicionado para ficar por cima.

## Parâmetros

| Parâmetro | Recomendado | Sutil | Expressivo | Limites |
| --- | --- | --- | --- | --- |
| `lineWidth`, px | 0,9 | 0,75 | 1 | 0,25 a 2 |
| `lineOpacity` | 0,8 | 0,55 | 1 | 0 a 1 |
| `spacing`, px entre linhas | 15 | 18 | 12 | 8 a 40 |
| `undulation`, px de ondulação em repouso | 44 | 36 | 52 | 0 a 60 |
| `amplitude`, px de deslocamento máximo | 20 | 14 | 28 | 0 a 30 |
| `radius`, px de alcance | 130 | 110 | 150 | 60 a 200 |
| `intensity`, fração da amplitude | 0,85 | 0,8 | 0,95 | 0 a 1 |
| `drag`, quanto acompanha o movimento | 0,3 | 0,2 | 0,4 | 0 a 0,6 |
| `stiffness`, rad/s da mola | 13 | 15 | 11 | 4 a 30 |
| `damping`, 1 não ultrapassa o repouso | 0,68 | 0,85 | 0,5 | 0,3 a 1 |

Valores fora dos limites são trazidos a eles. A amplitude também é limitada a 26% do raio: acima
disso, a deformação dobraria uma linha sobre a outra.

A opacidade pedida no início era de 15 a 35%. Com a cor das ondas sobre o branco gelo, isso dava
1,16:1, e as linhas não se viam. A 80%, dão 1,4:1: visíveis e ainda longe do texto, que tem 12:1.

## Como funciona

```
parameters.ts    valores, presets e limites
field.ts         as linhas em repouso
deformation.ts   para onde o cursor quer levar cada ponto
spring.ts        a mola que leva até lá
simulation.ts    quais pontos se movem, e o passo de cada quadro
draw.ts          o desenho no Canvas
controller.ts    eventos, ciclo de animação, tema, tamanho e limpeza
bio-wave.tsx     o componente
```

Os cinco primeiros são matemática pura, sem DOM: por isso se testam sem navegador.

### Linhas

Cada linha é uma reta mais a soma de três senoides de comprimentos sem divisor comum, o que evita
repetição na tela. Os comprimentos **entre** linhas garantem que a distância entre duas vizinhas
nunca chegue a zero: elas não se cruzam, por construção. Uma amostra a cada 12 px, ligadas por
curvas.

### Deformação

Com `s` a distância ao cursor dividida pelo raio:

- **lente**, para fora do cursor: `s (1 − s²)²`, normalizada. Vale zero no centro e na borda, e sua
  inclinação na borda também é zero, então não há degrau;
- **arraste**, na direção do movimento: `(1 − s²)²`, proporcional à velocidade, com teto;
- **a partir de `s = 1`, zero exato.** Não é um valor pequeno: a função nem é calculada.

### Mola

A mola amortecida é resolvida pela fórmula exata, e não por aproximação quadro a quadro. Em 60, 144
ou 30 Hz o movimento é o mesmo, e um quadro atrasado não o desestabiliza. Abaixo de 0,02 px e
0,6 px/s, o ponto é posto no repouso exato.

### Só o que se move

Uma lista guarda os pontos ativos: os que o cursor alcança e os que ainda voltam. O resto não é
visitado nem redesenhado. O desenho apaga e refaz só o retângulo dos pontos ativos e, ao voltar ao
repouso, a tela inteira uma vez, o que apaga qualquer diferença de suavização. Em um movimento
rápido, o trajeto entre dois quadros é percorrido em até oito partes, para não saltar.

## Ciclo de vida

| Momento | O que acontece |
| --- | --- |
| Montar | mede, desenha uma vez, escuta o cursor |
| Cursor se move | guarda a posição e começa o ciclo de quadros |
| Estabiliza | o ciclo **termina**. Parado, zero quadros |
| Cursor sai, é cancelado, ou a janela perde o foco | volta ao repouso |
| Toque, ou botão pressionado | ignora: o gesto é de rolar, girar ou selecionar |
| Aba oculta | cancela o quadro e volta ao repouso |
| Tamanho, densidade da tela ou tema mudam | refaz as linhas e desenha |
| Desmontar | cancela o quadro, remove todos os ouvintes, libera o Canvas |

Nenhum movimento do cursor passa pelo React. Os ouvintes são passivos, e o Canvas tem
`pointer-events: none`: cliques, rolagem, seleção e câmera não percebem o efeito. É um Canvas 2D, sem
contexto WebGL, e nunca pede um quadro ao Canvas 3D.

Limites de custo: densidade até 2×, área até 4K, até 60 mil pontos.

## Por que Canvas 2D

Comparado com SVG, com a mesma geometria, a mesma física e o mesmo percurso do cursor
([ADR 0022](../adr/0022-biowave-canvas-2d.md)):

| JavaScript por quadro, mediana / p95 | Canvas, só a área (adotado) | Canvas inteiro | SVG, linhas afetadas | SVG inteiro |
| --- | ---: | ---: | ---: | ---: |
| 1440×900 | **0,3 / 0,4 ms** | 0,6 / 0,8 | 4,4 / 5,2 | 7,5 / 8,4 |
| 1920×1080 | **0,3 / 0,5 ms** | 0,9 / 1,2 | 5,5 / 6,9 | 10,9 / 12,6 |
| 1440×900, CPU 4× mais lenta | **1,8 / 4,1 ms** | 3,9 / 6,7 | 26,7 / 40,5 | 48,4 / 66,4 |

## Medidas

RTX 3050 Laptop, i5-12500H, 144 Hz, Chrome 158, 1440×900, produção.

| | |
| --- | --- |
| CPU por quadro em interação | 0,23 a 0,29 ms. Meta: menos de 2 ms |
| Quadros em repouso | 0 |
| Estabilização, com o cursor fora | menos de 1 s |
| Primeira montagem | 70 a 94 ms, quase tudo a criação do primeiro Canvas 2D da página |
| Pontos em 1440×900 | 12.905, em 89 linhas |

### Ensaios prolongados

Com eventos reais do navegador, salvo onde indicado. Em todos, a imagem final é **idêntica** à
inicial, pixel a pixel, e nenhum quadro fica pendente.

| Ensaio | Resultado |
| --- | --- |
| 1.000 movimentos, lentos, rápidos, diagonais e bruscos | 1.770 quadros, 0 pixels diferentes |
| 100 entradas e saídas | 0 pixels |
| 50 redimensionamentos | 0 pixels |
| 20 trocas de tema | 0 pixels |
| 50 montagens e desmontagens | mesmos ouvintes (397) e nós (336); heap de 4,5 para 5,2 MB |
| Aba oculta, no navegador e simulada | 0 quadros |
| Janela sem foco (simulado) | 0 pixels |
| Movimento reduzido | 0 quadros |
| Seleção de texto, rolagem e clique | sem interferência |

Cinquenta montagens não mostram crescimento de nós nem de ouvintes. Não provam que ele não exista em
uso muito mais longo.

## Integração futura

| Lugar | Situação | O que falta |
| --- | --- | --- |
| Catálogo | **ativo** | |
| Página inicial | pendente | a página, no 08F. É o melhor primeiro lugar: muito vazio, pouco texto sobre as linhas |
| Explore e viewport 3D | pendente | 08C e 08D, abaixo |
| Jornadas | pendente | 08E. O texto rola sobre o modelo: as linhas só cabem nas margens |
| Painéis | **não usar** | texto denso; o painel é branco e opaco |
| Carregamento e erro | pendente | 08D. Bons lugares: a tela está vazia |
| 404 | possível já | adiado para entrar junto com o resto |

### Composição com o Canvas 3D

O que se verificou no código:

| Aspecto | Hoje | Consequência |
| --- | --- | --- |
| Transparência | o Canvas 3D é transparente; a cor de trás é a do `<body>` | as linhas podem ficar atrás, sem mexer no renderer |
| Ordem | Canvas, texto e painel, nessa ordem no documento | o BioWave entra antes do Canvas |
| Eventos | o Canvas 3D ocupa a tela e recebe o cursor | o BioWave observa um ancestral comum aos dois, e vê o movimento sem interferir |
| Troca de cena | uma cobertura opaca aparece e some por cima do Canvas | esconderia as linhas a cada troca: ou a cobertura passa a ser só do modelo, ou as linhas ficam acima dela |
| Transparência dos modelos | camadas a 30% misturam com o fundo | as linhas apareceriam **através** dos órgãos |
| Contraste | neurônio e mielina são finos e claros | competem com as linhas: desfazê-las perto do modelo |
| Custo | o Canvas 3D só desenha quando algo muda | os dois não se provocam; o custo somado precisa ser medido no atlas |
| Arraste | girar o modelo é um arraste | o BioWave já ignora botões pressionados |

**Não foi ativado no produto** porque a troca de cena, a transparência e o contraste pedem decisões sobre o pipeline 3D, que é do 08C.

## Limites

- Medido em um computador. Celular só emulado, e lá as linhas são estáticas.
- O efeito combinado com o 3D não foi medido: ainda não existe.
- Firefox e Safari não foram testados. O código usa só Canvas 2D, `ResizeObserver` e `matchMedia`.
