# ADR 0004 — Encéfalo não integrado até haver licença verificável

- **Status:** aceita (bloqueio aguardando decisão do proprietário)
- **Data:** 2026-12-08 (Bloco 02)
- **Relacionados:** docs/ASSETS.md, "Encéfalo"; ARCHITECTURE.md §29

## Contexto

A jornada do MVP é Corpo humano → Sistema nervoso central → Encéfalo. O HRA
publica "3D Reference Organ for Brain, Male" no mesmo referencial dos demais
assets, mas o modelo deriva do Allen Human Reference Atlas. A v1.2 declarava
os Termos de Uso do Allen Institute e negava a CC BY 4.0; a v1.3 e a v1.4
declaram CC BY 4.0 com a frase "an update in licensing occurred", sem citar
documento ou autorização do Allen Institute. Os termos do Allen Institute
restringem uso comercial e obras derivadas.

## Decisão

- Não baixar o GLB do encéfalo para o repositório, não incluí-lo no catálogo
  e não criar cenas `brain` nem `central-nervous-system`.
- Manter os nós `central-nervous-system` e `brain` no grafo, com conteúdo e
  termos UBERON, exibidos na interface só como informação ("Representação
  visual ainda não disponível para esta estrutura.").
- Entregar a medula espinal (licença confirmada) como representação visual
  do sistema nervoso central nesta fase.

## Consequências

- A jornada visual vai de Corpo humano a Medula espinal; o encéfalo é
  consultável, não explorável.
- Uma cena do SNC sem o encéfalo representaria mal o sistema e não foi
  criada.
- Desbloqueio: confirmação escrita do HRA (HuBMAP) ou do Allen Institute
  (terms@alleninstitute.org) de que a malha v1.3+ pode ser usada sob CC BY
  4.0, inclusive comercialmente; ou outra fonte com licença verificável. O
  pipeline já aceita o encéfalo do HRA sem código novo.

## Alternativas consideradas

- **Usar a v1.4 confiando na licença declarada:** rejeitada; declaração sem
  base documentada é incerteza, e a regra do projeto proíbe publicar asset com
  licenciamento incerto.
- **Encéfalo de outra fonte nesta fase:** nenhuma outra fonte do encéfalo
  foi baixada nem verificada neste bloco. Uma fonte fora do HRA também não
  compartilharia o referencial publicado, e o alinhamento exigiria
  posicionamentos que hoje não existem. A pesquisa fica para decisão do
  proprietário.

## Atualização do Bloco 03

A jornada prioriza a medula, o tecido nervoso e o neurônio. O encéfalo
continua no grafo e aguardará confirmação dos direitos. O registro NIH 3D
não resolveu a origem da permissão. BodyParts3D 4.0 é candidata a uma cena
independente, sujeita à avaliação da malha e à decisão do proprietário.
A minuta de consulta está em [ASSETS.md](../ASSETS.md#candidatas-e-consulta-ao-proprietário).


## Reavaliação no Bloco 07C.1

As fichas HRA atualizadas e o espelho NIH mantêm a proveniência Allen. O bloqueio permanece. O encéfalo que o BioScale entrega no [ADR 0014](0014-exploracao-neuroanatomica.md) provém do conjunto oficial BodyParts3D 4.0 em um referencial independente.
