# ADR 0009 — Jornada completa do corpo ao DNA e cabeçalhos por jornada

- **Status:** aceita
- **Data:** 2026-12-08
- **Relacionados:** [Arquitetura §12](../ARCHITECTURE.md#12-interaction-model), [§25](../ARCHITECTURE.md#25-deep-linking), [ADR 0006](./0006-controle-guided-explore.md), [ADR 0007](./0007-representacao-intracelular-esquematica.md), [ADR 0008](./0008-estruturas-moleculares-experimentais.md)

## Contexto

Depois dos Blocos 06A e 06B havia dez cenas, mas as jornadas guiadas
terminavam no neurônio e no núcleo. O cabeçalho do Explore oferecia a primeira
jornada a qualquer cena fora das jornadas, inclusive cromatina, cromossomo,
nucleossomo e DNA, que essa jornada não contém.

## Decisão

- **Terceira jornada, `do-corpo-ao-dna`.** Percorre as dez cenas com o contrato
  `GuidedExperience` existente. As etapas comuns às jornadas anteriores são
  constantes compartilhadas, com o mesmo texto e enquadramento. As etapas
  próprias dizem a mudança de representação (organismo do neurônio, esquemas,
  estruturas cristalográficas independentes) e o encerramento afirma que as
  representações não descrevem um mesmo indivíduo, célula ou molécula.
- **Cromossomo como desvio.** A etapa do cromossomo condensado fica entre a
  cromatina e o nucleossomo, declarada como desvio e não como aproximação.
  Nenhuma transição de escala foi criada: cromatina → cromossomo, cromossomo →
  nucleossomo e nucleossomo → DNA usam a cobertura padrão.
- **Cabeçalhos pelo registro.** `GuidedExperienceRegistry.getExperiencesWithScene`
  lista, na ordem do registro, as jornadas com alguma etapa na cena. O cabeçalho
  oferece essas jornadas (link direto para uma, `<details>` nativo para
  várias); sem nenhuma, lista as jornadas disponíveis com esse nome.
- **Escala no cartão.** O cartão da etapa mostra a `scale` do nó assunto quando
  existe; a escala continua vindo do grafo, nunca do esquema.

## Alternativas avaliadas

Escolher a jornada pelo contexto de origem do usuário exigiria guardar a
jornada de origem no Engine ou na URL, estado que hoje não existe e que um
acesso direto não teria. Uma página de índice de jornadas acrescentaria uma
rota e um layout novos antes do Bloco 07; a lista no próprio cabeçalho cobre o
caso sem jornada. Uma etapa de retorno à cromatina depois do cromossomo
repetiria o conteúdo da etapa anterior.

## Consequências

Todas as cenas aparecem em pelo menos uma jornada (teste). As jornadas
anteriores mantêm endereços, etapas e continuação. A ordem das jornadas no
cabeçalho é a do registro; não reflete por onde o usuário chegou.
