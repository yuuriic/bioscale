# ADR 0023 — Temas por atributo, com o escuro fora do produto

**Estado** Aceita (Bloco 08B).

## Contexto

A identidade é clara, com um tema escuro opcional. A cena 3D foi iluminada para fundo claro, e luz e
materiais só podem mudar no 08C. As páginas são geradas estaticamente: o servidor não conhece a
preferência de quem abre.

## Decisão

**Um tema é o atributo `data-theme`** em qualquer elemento; ele troca os tokens semânticos dali para
dentro. Sem o atributo, vale o claro.

**A preferência** (`light`, `dark` ou `system`; `light` por padrão) fica no `localStorage`. O React a
lê com `useSyncExternalStore`, cujo valor de servidor é o padrão, então não há diferença de hidratação.
Um script mínimo no próprio HTML aplica o atributo antes da primeira pintura.

**O produto permanece claro.** Só o catálogo usa `ThemeScope`.

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| `prefers-color-scheme` só em CSS | não deixa escolher, e ligaria o escuro no produto para metade das pessoas, com modelos que ninguém conferiu sobre fundo escuro |
| Cookie lido no servidor | tornaria dinâmicas páginas que hoje são estáticas |
| Contexto React | redesenharia a interface inteira por uma troca de cor |
| Escuro já no produto, com painéis escuros e Canvas claro | duas aparências na mesma tela |

## Consequências

- Ligar o escuro no produto será pôr `ThemeScope` no layout raiz, depois que o 08C ajustar a cena
  ([THEMING.md](../design/THEMING.md#o-que-o-08c-precisa-entregar)).
- Uma pessoa com o sistema no escuro vê o produto claro.
