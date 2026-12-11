# Design System

Bloco 08B. A fundação visual do BioScale: valores, temas, componentes e o BioWave.

| Documento | Responde |
| --- | --- |
| [VISUAL-IDENTITY.md](VISUAL-IDENTITY.md) | Que cara o BioScale tem, e por quê |
| [ART-DIRECTION.md](ART-DIRECTION.md) | Como ele se comporta |
| [DESIGN-TOKENS.md](DESIGN-TOKENS.md) | Que valores existem |
| [COMPONENTS.md](COMPONENTS.md) | Que componentes existem e quando usar cada um |
| [THEMING.md](THEMING.md) | Como funcionam os temas |
| [BIOWAVE.md](BIOWAVE.md) | Como funciona o fundo interativo |

## Ver

```powershell
npm run dev
```

Depois, `http://localhost:3000/design-system` (componentes) e
`http://localhost:3000/design-system/biowave` (laboratório do BioWave).

O catálogo existe **só em desenvolvimento**. Na build de produção a rota não é gerada: os arquivos
terminam em `.catalog.tsx`, extensão que o Next.js só reconhece fora de produção
(`next.config.ts`). Para vê-lo numa build de produção, gere-a com `BIOSCALE_CATALOG=1`. Nenhuma
página aponta para ele, e nada dele entra nas outras rotas: um teste confere.

## Arquitetura

```
src/components/ui        interface genérica: não sabe o que é biologia
  styles/                tokens.css e base.css
  theme/                 preferência e aplicação do tema
  icon/  brand/          ícones e marca
  action/  form/         botões, campos
  info/  layout/         mensagens, estados, organização
  biowave/               fundo interativo
src/components/science   informação científica: conhece os contratos do grafo
src/components/experience a interface de exploração do produto
src/app                  rotas, composição e o catálogo (design-system/)
```

| Camada | Pode importar | Não pode importar |
| --- | --- | --- |
| `ui` | React e ela mesma | Three.js, `app`, `rendering`, `experience`, `biology`, `content`, `assets` e os outros componentes |
| `science` | `ui` e os tipos de `biology` | Three.js, `app`, `rendering`, `experience`, `content`, `assets` |
| `experience` | `ui`, `science` e o que já podia | Three.js, `app`, `rendering` |
| `rendering` | `ui`, para as mensagens no DOM | `app` |

O ESLint recusa um import proibido. O Design System não tem estado global: a única coisa que guarda
é a preferência de tema, no navegador.

**Sem dependências novas.** CSS Modules e propriedades CSS, que o projeto já usava
([ADR 0021](../adr/0021-design-system-proprio.md)). Sem Storybook: pesaria dezenas de pacotes para
mostrar trinta componentes que uma página mostra.

## Contribuir

Para acrescentar um componente:

1. Precisa existir? Se uma tag com uma classe resolve, não. Um componente se justifica por
   comportamento, acessibilidade ou três usos iguais.
2. Comece pelo elemento nativo. `<button>`, `<details>`, `<dialog>`, `<select>` e `<input>` já
   funcionam com teclado e leitores de tela.
3. Só tokens semânticos: `var(--color-text)`, nunca `#20343d` nem `var(--palette-ice-800)`. Um teste
   recusa cor fora de `tokens.css`.
4. Todos os estados: repouso, apontado, foco, pressionado, desabilitado e, se couber, carregando e
   erro.
5. Nome em inglês, texto em português, sem `className` na interface pública: a variação é uma
   propriedade com nome.
6. Mostre no catálogo e teste o comportamento, não a marcação.

Para acrescentar um token, ver [DESIGN-TOKENS.md](DESIGN-TOKENS.md#acrescentar-um-token).

### Restrições

- Os 178 seletores de estruturas são `<select>` nativos e assim continuam: trocá-los por um
  componente próprio foi o que quebrou o teclado no 07D.
- Nenhum componente muda o texto científico que recebe, nem deduz escala, revisão ou relação.
- Cartões, etiquetas e cor são exceção. Na dúvida, texto e espaço.
- Movimento só em resposta a alguém ([ART-DIRECTION.md](ART-DIRECTION.md) §3).

## Responsividade

| Faixa | Largura | O que muda |
| --- | --- | --- |
| Celular | até 640 px | o painel fica embaixo, em até 42% da altura |
| Intermediária | 641 a 1280 px | o painel fica ao lado; na jornada, o texto fica sobre o modelo. Até 1024 px, falta espaço: é a faixa a redesenhar no 08D |
| Ampla | a partir de 1281 px | a jornada tem duas colunas |

As quebras são as que o produto já tinha. Componentes não têm quebras próprias: ocupam a largura que
recebem e quebram linha. O menor alvo é de 24 px (WCAG 2.5.8), os controles têm 32 px, e a variante
grande, 44 px. Tudo em rem, então acompanha o tamanho de letra escolhido pela pessoa.

## Custo

Produção, comprimido, no Bloco 08B, em relação à versão anterior:

| | Antes | Agora | Orçamento |
| --- | --- | --- | --- |
| JavaScript da página inicial | 531,1 KB | 531,4 KB (+0,2 KB) | +100 KB |
| JavaScript da jornada | 536,0 KB | 536,9 KB (+0,9 KB) | +100 KB |
| CSS | 1,6 a 2,1 KB | 4,7 KB (+2,6 a +3,1 KB) | +30 KB |
| Fonte | 0 | 29,4 KB | 100 KB |

No 08C, o BioWave, a luz nova e o interruptor somaram 6,1 KB de JavaScript, 1,1 KB de CSS e 1,1 KB de imagem.

## O que migrou para o produto

Cores, letra, espaços, cantos, foco e botões de todas as telas passaram a usar o Design System.
**Disposição, textos, nomes acessíveis e comportamento são os mesmos**: o redesenho é dos blocos
08D a 08F. O `color-scheme` agora é declarado, o que corrige a barra de rolagem preta em sistemas no
modo escuro.

## Limites

- O tema escuro existe só no catálogo ([THEMING.md](THEMING.md)).
- O BioWave está no produto desde o 08C.1 ([BIOWAVE-INTEGRATION.md](BIOWAVE-INTEGRATION.md)); os demais componentes
  novos seguem só no catálogo.
- Testado no Chrome e no Edge; Firefox, Safari e leitores de tela não
  ([ACCESSIBILITY.md](../ACCESSIBILITY.md)).
