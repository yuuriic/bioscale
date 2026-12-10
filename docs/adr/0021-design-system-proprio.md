# ADR 0021 — Design System próprio, em CSS e HTML nativo

**Estado** Aceita (Bloco 08B).

## Contexto

A interface não tinha identidade nem valores comuns: cores, medidas e botões estavam repetidos em quatro
arquivos CSS. Os blocos 08C a 08H vão redesenhar todas as telas e precisam de uma base que não
ponha em risco o que já funciona: 178 listas por teclado, um Canvas único e zero quadros em repouso.

## Decisão

**Tokens são propriedades CSS**, em três camadas: primitivos, semânticos e de componente. Um tema
troca só os semânticos.

**Componentes usam elementos nativos e CSS Modules**, sem biblioteca. `<details>` para recolher,
`<select>` para escolher, rádios para alternar.

**Duas camadas em `src/components`.** `ui` é genérica e não importa nada do produto. `science`
apresenta o que o grafo declara e conhece só os contratos dele. O ESLint recusa o resto.

**O catálogo é uma rota que não existe em produção.** Os arquivos `*.catalog.tsx` só são páginas em
desenvolvimento, ou numa build com `BIOSCALE_CATALOG=1`.

**Letra e ícones hospedados no projeto:** Geist (OFL 1.1), só latino, e ícones próprios.

## Medidas

| | Resultado |
| --- | --- |
| JavaScript, comprimido | +0,2 KB na página inicial, +0,9 KB na jornada |
| CSS, comprimido | +2,6 a +3,1 KB |
| Fonte | 29,4 KB |
| Dependências novas | nenhuma |

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| Radix, Headless UI ou React Aria | resolvem menus e caixas de combinação complexas, que não temos; trocar `<select>` por elas repetiria a regressão do 07D |
| Tailwind | reescreveria os estilos existentes e espalharia valores pela marcação |
| MUI, shadcn/ui | trazem outra identidade, que teria de ser desfeita |
| Storybook | dezenas de pacotes e uma segunda configuração de build para mostrar o que uma página mostra |
| Tokens em TypeScript ou JSON gerado | uma etapa de build a mais; CSS já resolve temas sem JavaScript |
| Lucide | boa, mas não tem os nossos conceitos e traz uma dependência de 37 MB instalados |
| Inter | 64% mais pesada e mais larga que a Geist |

## Consequências

- Manter componentes acessíveis é responsabilidade do projeto. Por isso são poucos e nativos.
- Um componente complexo (busca com sugestões, no 08F) pode justificar uma biblioteca pontual.
- Firefox, Safari e leitores de tela não foram testados.
