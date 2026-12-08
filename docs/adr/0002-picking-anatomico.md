# ADR 0002 — Picking anatômico por objetos declarados na cena

- **Status:** aceita
- **Data:** 2026-12-08 (Bloco 02)
- **Relacionados:** ARCHITECTURE.md §11.3, §17.7, §19

## Contexto

O usuário seleciona estruturas clicando ou tocando no modelo 3D. É preciso
traduzir um objeto do arquivo em um BiologicalNode sem que nomes de malha se
tornem fonte de conhecimento científico, respeitar layers ocultas e
transparentes, e não pagar o raycast contra a superfície do corpo (829 mil
triângulos, 24,6 ms por raio medidos em Node) em cada evento de ponteiro.

## Decisão

- A cena declara os objetos selecionáveis: `SceneAsset.objects: { name, nodeId }[]`.
  O registro valida nome e nó; o rendering exige que o nome exista no
  arquivo. O mapeamento é conferido contra o crosswalk oficial do HRA pelo
  termo UBERON do nó.
- Só montagens com objetos declarados, em cenas com `select`, participam dos
  eventos do R3F. As demais são oclusoras.
- Política (`resolvePick`): ignora ocultos; atravessa layers transparentes; o
  primeiro objeto visível e opaco decide; antes de selecionar, um único
  raycast contra as oclusoras opacas (`isOccludedOnRay`) impede selecionar
  através da superfície opaca.
- Gesto com mais de 5 px entre pressionar e soltar é da câmera, não clique.
  Clique fora de objetos interativos limpa a seleção.
- Destaque por emissive nos materiais clonados da montagem, por nó; sem
  pós-processamento nem dependência nova.

## Consequências

- A superfície não é selecionável (não há nó de pele; ligá-la a `human`
  confundiria superfície e organismo).
- Selecionar estruturas internas exige tornar a superfície transparente; a
  interface orienta isso.
- Segmentos do arquivo que não são nós do grafo selecionam o ancestral
  declarado (a medula).
- A medula ocupa ~6 px na câmera do corpo inteiro: é preciso aproximar, ou
  consultar pela interface.

## Alternativas consideradas

- **Selecionar pelo nome da malha diretamente:** rejeitada (nome como fonte
  científica, §11.3).
- **Tornar todos os assets interativos:** rejeitada pelo custo do raycast
  contra a superfície em cada evento.
- **Contorno por pós-processamento (outline):** rejeitada nesta fase
  (dependência e custo de frame sem necessidade demonstrada).
