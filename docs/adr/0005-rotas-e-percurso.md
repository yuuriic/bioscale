# ADR 0005 — Rotas estáticas e percurso da sessão

- **Status:** aceita
- **Data:** 2026-12-08
- **Relacionados:** [Arquitetura §25](../ARCHITECTURE.md#25-deep-linking), [ADR 0006](./0006-controle-guided-explore.md)

## Contexto

Estruturas exploráveis precisam de endereços compartilháveis. O percurso
depende das interações na sessão e pode conter retornos a um mesmo nó.
O layout raiz já mantém o runtime e o Canvas.

## Decisão

O App Router gera `/explore/[nodeId]` para os nós com cena registrada e
`/guided/[experienceId]` para as jornadas registradas. A raiz inicia no
corpo em Explore. IDs desconhecidos e nós sem cena retornam 404.

O Provider usa a rota para criar a sessão inicial. `ExploreRoute`
reconcilia mudanças no cliente por `navigateTo`, que encaminha ao
ExperienceController um retorno ao breadcrumb mais recente do destino
ou uma entrada. A navegação interna atualiza o endereço com `router.push`.
Voltar e avançar com o navegador seguem o mesmo caminho de reconciliação.
O Canvas e o runtime persistem durante navegação interna.

O endereço identifica destino e modo. O Engine guarda os breadcrumbs,
a seleção, as layers e a pose lógica. Um deep link de Explore inicializa
sua cena com percurso vazio. Em Guided, o fragmento identifica a etapa no
cliente. Rolagem usa `replaceState` e os links explícitos usam âncoras nativas.

## Alternativas avaliadas

Um histórico único derivado da URL perderia o significado de retornos para
uma posição explícita do percurso. Serializar pose e seleção acrescentaria
estado transitório à URL. A rota estática cobre compartilhamento e recarga
com o contrato atual do Engine.
