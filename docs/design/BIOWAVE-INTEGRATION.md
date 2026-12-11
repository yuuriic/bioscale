# BioWave na experiência

> **Documento histórico.** As ondas saíram do produto no Bloco 09.1, a pedido do proprietário
> ([ADR 0033](../adr/0033-interface-consolidada.md)). Os arquivos citados abaixo não existem mais; o componente
> continua no catálogo.

Como as ondas passaram do catálogo para o produto, no Bloco 08C.1. O componente está em
[BIOWAVE.md](BIOWAVE.md), a decisão em [ADR 0024](../adr/0024-fundo-atras-do-canvas.md) e a luz dos
modelos em [LIGHTING.md](../rendering/LIGHTING.md).

## Composição

```text
<body>                        branco gelo
 └── ExperienceBackdrop       as ondas: Canvas 2D, fixo, sem eventos
 └── ExperienceRenderingBridge → ExperienceCanvas: Canvas WebGL, transparente
 └── página                   painel, cabeçalho, jornada
```

Fundo e Canvas 3D ficam no layout raiz, que não é remontado entre páginas, e **não se conhecem**. O
fundo lê o snapshot da experiência só para escolher o recorte. O rendering não importa o BioWave, e
um teste de fronteira cobra isso.

| Arquivo | Papel |
| --- | --- |
| `src/app/experience-backdrop.tsx` | o fundo do produto e o `WaveBackdrop`, usado também no laboratório |
| `src/app/experience-backdrop.module.css` | a máscara |
| `src/app/backdrop-masks/` | as imagens da máscara, de `node scripts/design/backdrop-masks.mjs` |
| `src/app/backdrop-focus.ts` | quanto o fundo recua em cada situação |
| `src/app/background-preference.tsx` | a preferência e o interruptor "Ondas no fundo" |

O algoritmo é o do 08B, sem cópia. O componente ganhou uma propriedade, `pointerArea="page"`: o
cursor é observado na página inteira, porque o Canvas, os painéis e a jornada ficam por cima.

## Intensidade

A dos tokens, que é o preset equilibrado: linhas de 0,9 px a cada 15 px, opacidade de 80%. O preset
sutil some atrás do modelo, e o expressivo compete com ele. As quatro opções podem ser comparadas no
[laboratório](#laboratório).

## Máscara

As ondas enfraquecem numa elipse em volta do modelo. É uma máscara CSS fixa, que a câmera não move.

| Perfil | Opacidade no centro | Quando |
| --- | ---: | --- |
| `standard` | 16% | todas as cenas, por padrão |
| `quiet` | 6% | cinco cenas de estruturas finas, ou qualquer camada transparente à vista |

As cinco cenas são tecido nervoso, neurônio, cromatina, sistema nervoso periférico e cabeça: lá os
filamentos têm a espessura das ondas, ou se dispõem em linhas paralelas. A lista é
`FINE_STRUCTURE_SCENES`.

Foram comparados, no corpo, no neurônio e no corpo transparente:

| Centro | Resultado |
| --- | --- |
| sem máscara | as linhas riscam o corpo transparente e se confundem com os neuritos |
| 30% | ainda se confundem no neurônio |
| **16%** | o fundo continua contínuo; nada se confunde em modelos opacos |
| **6%** | quase nada atrás de vidro e de filamentos |
| 0% | um círculo vazio, que parece um defeito |

Na abertura da jornada, em telas largas, o texto fica direto sobre o fundo, e outra máscara enfraquece
as ondas embaixo dele. No celular, a elipse acompanha a posição do modelo.

**As máscaras são imagens de 1 KB, e não degradês.** A placa de vídeo prepara cada efeito na primeira
vez que o desenha. Com degradês na máscara e no cabeçalho, a primeira visita demorava 0,18 s a mais
para aparecer; com imagens, 0,04 s. Um véu da cor do fundo sobre as ondas também foi testado: feito de
sombra, tingia o fundo em faixas de um nível de cor; de degradê, custava quase o mesmo que a máscara.

A opacidade dos modelos, as cores e as regras de clique **não mudaram**.

## Cursor e gestos

Os ouvintes são passivos, e o Canvas das ondas tem `pointer-events: none`.

| Gesto | Modelo | Ondas |
| --- | --- | --- |
| Passar o cursor | nada | cedem, só até 300 px |
| Clicar | seleciona | nada |
| Arrastar, com qualquer botão | gira ou desloca | soltam-se e voltam ao repouso |
| Roda, pinça, toque | aproxima, gira | nada |
| Teclado | move a câmera e as listas | nada |

Num passeio de 60 movimentos sobre o corpo: cerca de 290 quadros de ondas, **zero quadros 3D, zero
atualizações do React**. Ao sair, a imagem volta idêntica, bit a bit.

## Troca de cena

Antes, uma camada da cor do fundo cobria o Canvas. Ela esconderia as ondas a cada troca. Agora é o
próprio Canvas que esmaece (`opacity` no elemento que o contém), e o fundo fica parado.

A máquina de estados não mudou: mesmas fases, mesmos tempos, mesma espera pelos modelos. Medido quadro
a quadro, antes e agora, em seis situações (descida, subida, modelo novo, cena pesada e troca
interrompida duas vezes):

| | Antes | Agora |
| --- | ---: | ---: |
| Duração, da primeira à última fração coberta | 840 a 1.465 ms | 840 a 1.465 ms |
| Cobertura quando a cena é trocada | 100% | 100% |
| Quadros com o modelo incompleto à vista | 0 | 0 |
| Quadros com duas cenas | 0 | 0 |
| Remontagens do Canvas, contextos novos | 0 | 0 |

Com movimento reduzido, as duas versões cortam de uma cena para a outra.

## Carregamento e falhas

| Situação | O que se vê |
| --- | --- |
| Carregando | as ondas e a mensagem "Carregando modelo 3D…". Sem porcentagem |
| Falha de um arquivo | as ondas, o aviso e "Tentar novamente" |
| Contexto WebGL perdido | as ondas continuam; o modelo volta igual |
| Sem WebGL | as ondas, o aviso e o painel completo |

As ondas não indicam progresso. Quem diz se o modelo está pronto é a mensagem, que é lida em voz alta.

## Toque e movimento reduzido

Em telas só de toque, as ondas são um desenho parado. Um aparelho com toque **e** mouse responde ao
mouse. Com `prefers-reduced-motion` também ficam paradas, e mudar a preferência com a página aberta
vale na hora.

## Desligar

**Aparência → Ondas no fundo**, no painel de exploração e na abertura das jornadas. É um interruptor
nativo, guardado neste navegador (`bioscale-background`). Desligado, o Canvas das ondas é desmontado:
sobram zero ouvintes e zero quadros. Nada além da aparência depende dele.

## Ciclo de vida

O fundo persiste entre páginas e cenas: trocar de cena não remonta nem redesenha as ondas. O ciclo de
quadros para em repouso, com a aba oculta e ao desmontar. A altura é `100lvh`: a barra do navegador do
celular, ao encolher, não refaz o desenho.

## Desempenho

1440×900, 144 Hz, RTX 3050 Laptop, Chrome 158, produção. JavaScript por quadro, mediana / p95:

| | Ondas | Canvas 3D | Os dois |
| --- | ---: | ---: | ---: |
| Corpo: cursor passeando | 0,4 / 0,6 ms | 0 quadros | 0,4 / 0,6 |
| Corpo: girando o modelo | 0,2 / 0,3 | 0,3 / 0,8 | 0,3 / 0,9 |
| Atlas completo: cursor passeando | 0,5 / 0,6 | 0 quadros | 0,5 / 0,6 |
| Atlas completo: girando o modelo | 0,2 / 0,3 | 2,7 / 3,6 | 2,4 / 3,6 |
| Atlas completo: os dois forçados, sem parar | 0,4 / 0,6 | 2,5 / 3,0 | 3,0 / 3,6 |
| O mesmo, processador 4× mais lento | 2,3 / 5,2 | 24,8 / 36,7 | 28,2 / 42,4 |

Nos dois casos de uso real (cursor, ou gesto), **os custos não se somam**: o cursor não pede quadros
3D, e o gesto solta as ondas, que param em menos de um segundo. Girar o atlas completo custa o mesmo
com e sem ondas (3,6 e 3,7 ms, p95; 3,5 antes do bloco).

Com o processador 4× mais lento, ondas e atlas forçados juntos derrubam o ritmo tanto quanto o atlas
sozinho: intervalo de 34,8 ms nos dois casos. No corpo, que é leve, a diferença aparece: 13,8 ms com
ondas e 7,0 sem. É um caso forçado, com o modelo girando sozinho sob o cursor; no uso real o gesto
solta as ondas.

| | Sem ondas | Com ondas |
| --- | ---: | ---: |
| Memória do JavaScript, corpo | 10,4 MB | 10,5 MB |
| Ouvintes de eventos | 555 | 563 |
| Contextos WebGL | 1 | 1 |

### O limite de 3 ms

[PREPARACAO-08C.md](PREPARACAO-08C.md) propunha "CPU por quadro dos dois somados até 3 ms no atlas
completo". A proposta não dizia o que medir, e há três leituras:

| Leitura | Medida | Cabe em 3 ms? |
| --- | ---: | --- |
| Uso real, mediana | 2,4 ms | sim |
| Uso real, p95 | 3,6 ms | **não**; nem o 3D sozinho, antes das ondas (3,5) |
| Os dois forçados juntos, mediana | 3,0 ms | no limite |

É JavaScript na thread principal dentro do quadro (`requestAnimationFrame`). Não inclui composição,
placa de vídeo nem o resto do navegador, e não é taxa de quadros. Também não se compara com o "CPU por
quadro" de [PERFORMANCE.md](../PERFORMANCE.md), que cronometra só `gl.render`.

O limite que vale continua sendo o de lá: **6,9 ms**, um quadro a 144 Hz. Os dois somados usam metade.

## Laboratório

`/design-system/environment`, só em desenvolvimento ou numa build com `BIOSCALE_CATALOG=1`. Mostra o
Canvas e o fundo do produto, e compara ondas (desligadas, sutil, equilibrado, expressivo), máscara,
movimento e luz. O estado vem no endereço:

```text
/design-system/environment?scene=neuron&waves=expressive&mask=off
```

Parâmetros: `scene`, `waves` (`off`, `subtle`, `balanced`, `expressive`), `mask=off`, `still=on`,
`light` (`scientific`, `original`, `soft`, `depth`), `shadow=off`.

No catálogo, o layout não monta o Canvas do produto: o do laboratório é o único da página.

## Limites

- Celular e tablet só emulados. Firefox e Safari não foram testados.
- A máscara é fixa. Um modelo aproximado até preencher a tela sai da elipse, e as ondas aparecem mais
  fortes nas bordas dele. Segui-lo exigiria ler a câmera a cada quadro.
- Ao girar o modelo, as ondas levam até um segundo para assentar, e nesse tempo os dois desenham.
