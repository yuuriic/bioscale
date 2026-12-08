# ADR 0007 — Representação intracelular esquemática e passagem da reconstrução

- **Status:** aceita
- **Data:** 2026-12-08
- **Relacionados:** [Arquitetura §15](../ARCHITECTURE.md#15-transições-entre-escalas), [§16](../ARCHITECTURE.md#16-scale-engine), [§19](../ARCHITECTURE.md#19-scene-definition), [ASSETS](../ASSETS.md#corpo-celular-e-núcleo-esquemas-intracelulares-do-bioscale), [ADR 0006](./0006-controle-guided-explore.md)

## Contexto

A jornada precisava descer do neurônio ao corpo celular e ao núcleo. A cena
do neurônio é a reconstrução NMO_32021 do NeuroMorpho.Org: o SWC descreve a
morfologia, mas não organelas, posição do núcleo, mitocôndrias, cromatina nem
dimensões intracelulares do espécime. As fontes externas avaliadas (Allen
Cell Explorer, EMPIAR, EMDB, NIH 3D, Cell Image Library, Human Protein Atlas)
não reuniam identidade neuronal, geometria 3D adequada a um esquema didático,
proveniência e licença compatíveis (`docs/ASSETS.md`).

## Decisão

- **Modelo procedural original.** As cenas `neuronal-cell-body` e `nucleus`
  usam esquemas gerados de forma determinística por
  `scripts/assets/generate-subcellular-schematic.mjs`, fundamentados em
  OpenStax Biology 2e, nas definições da Gene Ontology e no Neuroscience
  Online (UTHealth). Quantidades, tamanhos, posições e cores são ilustrativos;
  nenhuma organela é atribuída à reconstrução.
- **Mudança de representação declarada.** `SceneRepresentation` esquemática
  ganhou `note?`, exibido com "Representação esquemática do BioScale, fora de
  escala": diz em que o esquema se baseia, que não é o interior do espécime
  reconstruído e quais recursos são só de visualização. A jornada repete a
  mudança na etapa em que ela ocorre.
- **Visualização interna por corte plano.** Membrana e envelope são cascas
  com espessura abertas por um plano frontal, com a face do corte em material
  claro. Não há clipping em runtime, operações booleanas nem materiais
  `doubleSided`. A transparência e o isolamento existentes completam a
  exploração; a política de picking e de oclusão não mudou.
- **Um asset por layer, no referencial da própria cena.** O contrato
  `SceneAsset` não tem transformações, então o núcleo do corpo celular e o da
  cena do núcleo são arquivos distintos, gerados com o mesmo perfil de forma.
  Os prolongamentos truncados ficam num arquivo próprio da layer `surface`
  para que o enquadramento seja calibrado pelo corpo celular.
- **Transições por pontos verificáveis.** Neurônio → corpo celular aproxima
  do centroide dos vértices do soma publicado; corpo celular → núcleo, do
  centro do núcleo do esquema. A animação sugere continuidade perceptiva, sem
  afirmar continuidade geométrica entre reconstrução e esquema.
- **Descida direta derivada das transições.** O painel do Explore oferece
  "Ver mais de perto: …" para a primeira transição declarada que parte da cena
  atual, no lugar do caso especial corpo → medula. Estruturas desenhadas na
  cena sem cena própria aparecem como `represented`: informativas, sem ação de
  exploração.
- **Jornadas ligadas, não fundidas.** `GuidedExperience` ganhou
  `continuation?` (outra jornada registrada) e `closing?` (texto narrativo).
  `/guided/do-corpo-ao-neuronio` mantém etapas e endereço e termina oferecendo
  `/guided/do-neuronio-ao-nucleo`, que começa na mesma cena do neurônio.

## Alternativas avaliadas

Segmentar dados de microscopia eletrônica (EMPIAR) daria um espécime real, mas
de outro neurônio, com custo de preparação e volume incompatíveis com um
esquema didático. Reaproveitar o núcleo da cena do corpo celular dentro da
cena do núcleo exigiria transformações em `SceneAsset`, uma extensão sem outra
necessidade. Recortar a membrana em runtime introduziria um sistema genérico de
clipping que o corte fixo dispensa. Um catálogo de jornadas foi adiado: a
ligação entre duas trajetórias basta.

## Consequências

O grafo ganhou oito nós subcelulares com termos GO verificados e nenhuma
dimensão física nova. A geometria é reproduzível byte a byte e verificada em
teste contra as regras do gerador (corte, posição das organelas, ausência de
cromossomos individualizados). Cromatina, cromossomos e DNA continuam sem cena;
o núcleo prepara essa descida sem antecipá-la. A revisão científica
especializada continua pendente.
