# Identidade visual

Bloco 08A. A identidade é **provisória**: está em uso no produto, e a escolha definitiva é do
proprietário. A direção artística está em [ART-DIRECTION.md](ART-DIRECTION.md); os valores exatos,
em [DESIGN-TOKENS.md](DESIGN-TOKENS.md).

## 1. Marca

O nome permanece **BioScale**. Três estudos, cada um com símbolo, nome, composições horizontal e
compacta, versão monocromática, fundo claro, fundo escuro e ícone da aba:

| Estudo | Conceito | Em 16 px | Situação |
| --- | --- | --- | --- |
| [1 · Escalas](studies/brand/study-1-scales.svg) | Círculos aninhados que se tocam em um ponto: o organismo contém o órgão, que contém a célula | os dois círculos de fora se juntam; precisa de versão simplificada | alternativa |
| [2 · Onda](studies/brand/study-2-wave.svg) | Um disco, a estrutura inteira, dividido por ondas em faixas cada vez mais finas: as escalas | legível, com versão de duas ondas | **selecionado** |
| [3 · Monograma](studies/brand/study-3-monogram.svg) | A letra B com dois vazios circulares de tamanhos diferentes | o mais legível dos três | alternativa |

**Por que a Onda.** É o único que une as duas ideias do produto, o todo dividido em escalas e a
onda, e a onda é a mesma do [BioWave](BIOWAVE-CONCEPT.md): marca e fundo se reconhecem. O estudo 1
diz "escala" com mais clareza, mas lembra alvos e olhos, formas muito usadas. O estudo 3 funciona
melhor em 16 px, mas não diz nada sobre biologia. Nenhum usa hélice, cruz ou cérebro.

O nome é composto em Geist Semibold e convertido em contorno, para não depender da fonte.

### Arquivos

| Arquivo | Uso |
| --- | --- |
| [logo-light.svg](studies/brand/logo-light.svg) | símbolo e nome em fundo claro |
| [logo-dark.svg](studies/brand/logo-dark.svg) | em fundo escuro |
| [logo-mono.svg](studies/brand/logo-mono.svg) | uma cor |
| [symbol.svg](studies/brand/symbol.svg) e [wordmark.svg](studies/brand/wordmark.svg) | separados |
| `src/app/icon.svg` e `src/app/favicon.ico` | ícone da aba; o SVG acompanha o tema do navegador, e o ICO tem 16, 32 e 48 px |

No código, `Brand` e `BrandSymbol` (`src/components/ui/brand`). O símbolo tem dois desenhos: o
principal, com três ondas, e um de duas, para até 32 px.

### Regras de uso

- Margem livre de um quarto da altura do símbolo.
- Símbolo a partir de 16 px; símbolo e nome a partir de 20 px de altura.
- Em Bio Teal, ou em uma cor só, a do texto.
- Sem girar, deformar, contornar, sombrear ou pôr sobre um modelo.

### O que falta

**Não pesquisamos se o nome ou o símbolo já têm dono.** Discos com ondas são uma forma comum, e
pode haver marcas parecidas. Antes de uso comercial ou registro, uma busca especializada (no Brasil,
no INPI, nas classes de software e educação) é necessária.

**Autoria e licença.** Os três estudos foram desenhados para o BioScale, por código, sem material
de terceiros além da letra do nome (Geist, OFL 1.1, que permite usar os contornos em logotipo).

## 2. Cores

O branco gelo predomina, o teal marca o que se pode fazer, e quase nada mais tem cor. Assim, a cor
que se vê é a do modelo.

### As cores pedidas e as adotadas

| Papel | Pedida | Adotada | Motivo |
| --- | --- | --- | --- |
| Fundo | `#F5F7FA` | igual | |
| Superfícies | `#FFFFFF` | igual | |
| Ondas | `#B8CDD4` | igual, a 80% | a 35%, as linhas tinham 1,16:1 e não se viam |
| Bio Teal | `#248E88` | igual, só na marca e em gráficos | 3,69:1 sobre o fundo: passa para símbolos, reprova para texto |
| Ação | — | `#176E69` | o Bio Teal escurecido: 5,3:1 no pior caso |
| Texto | `#20343D` | igual | 11,9:1 sobre o fundo |
| Texto secundário | `#657B84` | `#4F6670` | a cor pedida tem 4,15:1 e reprova no mínimo de 4,5 |

Todo par de texto e fundo é conferido por um teste, nos dois temas
([DESIGN-TOKENS.md](DESIGN-TOKENS.md)).

### Cores de interface e cores científicas

São dois sistemas que não se misturam:

- **Interface:** gelo, teal e as quatro cores de estado (azul, verde, âmbar, vermelho). Vivem em
  `tokens.css`.
- **Científicas:** as dos modelos 3D e suas legendas. Vivem nos GLBs e nas cenas, com a convenção em
  [ASSETS.md](../ASSETS.md). A identidade não as altera, e a interface não as reutiliza para outra coisa.

A cor nunca é o único sinal: estado tem ícone e palavra; seleção tem peso e atributo; link tem
sublinhado.

## 3. Espaço, forma e profundidade

- Espaços em múltiplos de 4 px.
- Três cantos: 4 px em marcas pequenas, 8 px em controles, 12 px em painéis.
- Duas sombras, só em superfícies que flutuam sobre o modelo. Cartões comuns usam borda.
- Sem gradientes, vidro, brilho ou emojis.

## 4. Tipografia

Comparação com textos do próprio produto:

| | Geist | Inter | Do sistema |
| --- | --- | --- | --- |
| Arquivo, só latino, pesos variáveis | **29,4 KB** | 48,3 KB | 0 |
| Largura do texto, em relação à Segoe UI | +4% | +9% | 0 |
| Igual em todos os computadores | sim | sim | não |
| `I`, `l` e `1` distintos | sim | só com ajuste | varia |
| Português | completo | completo | completo |
| Símbolos que faltam no recorte | α ₂ → ≈ | α ₂ → ≈ | nenhum |
| Licença | OFL 1.1 | OFL 1.1 | do sistema |

**Escolha: [Geist](https://github.com/vercel/geist-font)**, uma só família. É a mais leve, muda
pouco a largura do texto atual e tem desenho técnico sem ser frio. Hospedada no projeto
(`src/app/fonts`, com a licença), sem pedido a outros servidores. Os símbolos que faltam caem na
letra do sistema, que também aparece enquanto a Geist não chega, com medidas ajustadas pelo Next.js
para o texto não saltar.

| Uso | Tamanho | Peso |
| --- | --- | --- |
| Abertura | 42 | 600 |
| Títulos 1 a 4 | 26, 22, 19, 16 | 600 |
| Leitura | 16 | 400 |
| Texto | 15 | 400 |
| Interface | 14 | 400 e 500 |
| Apoio | 13 | 400 |
| Rótulos | 12 | 400 |

Em rem, para acompanhar o tamanho de letra da pessoa. Entrelinha de 1,2 em títulos, 1,45 na
interface e 1,6 na leitura. Até 40 rem (cerca de 75 caracteres) por linha de leitura. Nomes
científicos em itálico, marcados como latim.

## 5. Ícones

Ícones próprios, em `src/components/ui/icon`: traço de 1,5 px em uma grade de 24, pontas e
cantos redondos, desenhados em 16, 20 e 24 px, na cor do texto.

| | Próprios | [Lucide](https://lucide.dev/license) |
| --- | --- | --- |
| Licença | do projeto | ISC |
| Dependência | nenhuma | `lucide-react`, 37 MB instalados |
| No bundle | só os usados | só os usados |
| Vocabulário | o nosso: escala, isolar, camadas, jornada | genérico: teríamos de desenhar esses de qualquer modo |
| Manutenção | nossa | ativa |

Lucide é boa, e a comparação muda se passarmos de umas cem figuras.

- Um ícone ao lado de um texto é decorativo. Sozinho, exige nome acessível: `IconButton` não
  compila sem ele.
- A dica (`Tooltip`) repete o nome para quem usa mouse ou teclado; nunca traz informação que só
  exista nela.
- Estado é mudança de fundo ou de ícone, nunca só de cor.

## 6. Temas

O claro é o padrão. O escuro é opcional, pode seguir o sistema e, por ora, existe **só no catálogo**:
sobre um fundo escuro, os modelos, iluminados para o branco, podem ficar ilegíveis em parte das cenas.
O que o 08C precisa resolver está em [THEMING.md](THEMING.md).

## 7. Decisões em aberto

1. A marca: confirmar a Onda ou escolher outro estudo.
2. Busca de anterioridade do nome e do símbolo.
3. O tema escuro no produto, depois do 08C.
