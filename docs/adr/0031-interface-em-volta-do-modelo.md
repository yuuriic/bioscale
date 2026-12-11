# ADR 0031 — A interface em volta do modelo

**Estado** Aceita tecnicamente (Bloco 09). A aprovação estética é do proprietário.

## Contexto

Um painel único, à direita, reunia percurso, estrutura, camadas, câmera e créditos. Cada sistema repetia
cinco botões, e a câmera exigia rolar.

## Decisão

Quatro peças, cada uma com um assunto:

| Peça | Onde | Assunto |
| --- | --- | --- |
| `SystemsPanel` | esquerda | o que aparece |
| `ExplorationPanel` | direita | a estrutura |
| `ScaleNavigator` | alto | a escala |
| `CameraBar` | embaixo | de onde se olha |

Mais o `SelectionTag`, junto da estrutura selecionada.

**As ações raras vão para dentro da linha do sistema.** À vista ficam isolar e mostrar.

**Popovers nativos** (`popover="auto"`) para vistas, movimentos e escalas: Esc, clique fora e retorno do foco
são do navegador, sem dependência nova.

**As medidas estão em um lugar**, `explore-layout.css`; `use-view-insets.test.ts` confere que a câmera usa
as mesmas.

**O que se move com a câmera não repinta a página.** A bússola deixou de ser SVG: só `transform` e `opacity`
mudam, em camadas próprias.

## Consequências

- Nas telas médias, os sistemas ficam atrás de um botão; nas estreitas, os dois painéis são abas.
- O painel de sistemas, aberto em uma tela média, cobre parte do modelo.
- A bússola em SVG, do Bloco 08C.6, custava ao processo da GPU mais que o próprio modelo em movimento
  ([PERFORMANCE.md](../PERFORMANCE.md)).
