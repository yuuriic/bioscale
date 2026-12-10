# Design tokens

Os valores do Design System, em `src/components/ui/styles/tokens.css`. São propriedades CSS: não há
etapa de geração nem cópia em TypeScript.

## Três camadas

| Camada | Exemplo | Quem usa |
| --- | --- | --- |
| **Primitivos** | `--palette-teal-600`, `--space-4` | cores, só o próprio `tokens.css`; medidas, todos |
| **Semânticos** | `--color-action`, `--color-text-secondary` | todos |
| **De componente** | `--biowave-spacing` | só o componente |

Um tema troca os semânticos, e mais nada. Por isso uma cor primitiva nunca aparece num componente:
não mudaria com o tema.

## Nomes

`--categoria-papel-variação`, em inglês: `--color-action-hover`, `--space-4`, `--font-size-title-2`.
O nome diz para que serve, e não como é: `--color-action`, não `--color-teal`.

## Cores semânticas

| Token | Papel | Claro | Escuro |
| --- | --- | --- | --- |
| `--color-background` | fundo da página | `#F5F7FA` | `#0F1B21` |
| `--color-surface` | painéis e cartões | `#FFFFFF` | `#16252C` |
| `--color-surface-raised` | o que flutua | `#FFFFFF` | `#1D2F37` |
| `--color-surface-sunken` | trilhos, áreas recuadas | `#ECF1F4` | `#0B151A` |
| `--color-text` | texto | `#20343D` | `#E6EEF1` |
| `--color-text-secondary` | apoio | `#4F6670` | `#A3B7BF` |
| `--color-text-disabled` | desabilitado | `#8A9CA4` | `#66797F` |
| `--color-text-on-action` | texto em botão principal | `#FFFFFF` | `#0F1B21` |
| `--color-border` | divisões, decorativa | `#DCE5EA` | `#2A3E47` |
| `--color-border-strong` | contorno de controles | `#6F8791` | `#6C8590` |
| `--color-brand` | marca e gráficos, nunca texto | `#248E88` | `#5CBFB7` |
| `--color-action`, `-hover`, `-pressed` | ação principal | `#176E69` `#125A56` `#0D4642` | `#5CBFB7` `#8FD6CF` `#CDE7E4` |
| `--color-action-subtle` | fundo de ação discreta | `#E7F3F2` | `#123A3A` |
| `--color-link` | links | `#176E69` | `#5CBFB7` |
| `--color-selection`, `-text` | item escolhido | `#CDE7E4` `#0D4642` | `#123A3A` `#8FD6CF` |
| `--color-focus` | contorno de foco | `#176E69` | `#8FD6CF` |
| `--color-info`, `-success`, `-warning`, `-danger` | estados | `#2B659B` `#2C7048` `#85570A` `#AE342D` | `#8FBDE6` `#83C79C` `#E0B45C` `#F0948C` |
| `--color-*-subtle` | fundo de cada estado | tom claro | tom escuro |

### Contraste

Conferido por `design-tokens.test.ts` a cada execução dos testes. O valor é o **pior** entre os
fundos em que a cor aparece:

| Uso | Mínimo | Claro | Escuro |
| --- | --- | --- | --- |
| Texto, inclusive sobre uma linha do BioWave | 4,5 | 7,9 | 6,6 |
| Texto secundário | 4,5 | 5,3 | 6,7 |
| Link e ação discreta | 4,5 | 5,3 | 5,7 |
| Texto do botão principal | 4,5 | 6,1 | 8,0 |
| Texto selecionado | 4,5 | 8,2 | 7,5 |
| Informação, sucesso, atenção, erro | 4,5 | 5,3 | 6,3 |
| Contorno de controle | 3 | 3,5 | 4,0 |
| Foco | 3 | 4,7 | 7,5 |
| Símbolo da marca | 3 | 3,7 | 7,2 |

`--color-border` e as linhas do BioWave ficam abaixo de 3:1 de propósito: são decoração. O que
depende da borda para ser visto usa `--color-border-strong`. Texto desabilitado é isento pela WCAG,
e mesmo assim nunca é a única fonte de uma informação.

## Medidas

| Grupo | Tokens |
| --- | --- |
| Espaço | `--space-1` a `--space-24`: o número vezes 4 px |
| Controles | `--size-target` 24, `--size-control` 32, `--size-control-large` 44 px |
| Larguras | `--size-panel` 360 px, `--size-reading` 640 px |
| Cantos | `--radius-small` 4, `-control` 8, `-panel` 12, `-full` |
| Sombras | `--shadow-raised`, `--shadow-panel` |
| Opacidade | `--opacity-disabled` 0,5; `--opacity-overlay` 95% |
| Camadas | `--layer-status` 1, `--layer-tooltip` 10 |

## Tipografia

`--font-family`; tamanhos `--font-size-caption` 12, `-small` 13, `-interface` 14, `-body` 15,
`-reading` 16, `-title-4` 16, `-title-3` 19, `-title-2` 22, `-title-1` 26, `-display` 42;
`--font-weight-regular`, `-medium`, `-semibold`; `--line-height-tight`, `-interface`, `-reading`;
`--letter-spacing-tight`, `-eyebrow`.

## Movimento

`--duration-instant` 80 ms, `-fast` 140, `-medium` 220, `-slow` 360; `--ease-standard`, `-enter`,
`-exit`. Com movimento reduzido, **todas as durações viram zero** no próprio token: um componente que
as use não precisa tratar o caso.

## BioWave

`--biowave-line-color`, que muda com o tema, e dez parâmetros com os valores do preset recomendado:
`-line-width`, `-line-opacity`, `-spacing`, `-undulation`, `-amplitude`, `-radius`, `-intensity`,
`-drag`, `-stiffness`, `-damping`. São números sem unidade, lidos pelo código
([BIOWAVE.md](BIOWAVE.md#parâmetros)). Um teste garante que os dois lados coincidem.

## Acrescentar um token

1. Procure um papel que já sirva. Dois tokens com o mesmo papel são pior que nenhum.
2. Cor: crie o papel nos **dois** temas (o teste cobra) e, se for de texto, controle ou ícone,
   acrescente o par a `CONTRAST_PAIRS`, em `src/app/design-system/token-sheet.ts`.
3. Use a tabela do catálogo para conferir.
