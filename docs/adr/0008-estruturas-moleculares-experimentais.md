# ADR 0008 — Estruturas moleculares experimentais: nucleossomo e DNA

- **Status:** aceita
- **Data:** 2026-12-08
- **Relacionados:** [Arquitetura §15](../ARCHITECTURE.md#15-transições-entre-escalas), [§16](../ARCHITECTURE.md#16-scale-engine), [§21](../ARCHITECTURE.md#21-asset-metadata), [ASSETS](../ASSETS.md#estruturas-moleculares-experimentais-arquivo-pdb), [ADR 0007](./0007-representacao-intracelular-esquematica.md)

## Contexto

A jornada chegava à cromatina e ao cromossomo condensado, ambos esquemas
fora de escala, sem nucleossomos nem DNA. Abaixo dessa escala existem
estruturas determinadas experimentalmente, com coordenadas atômicas
públicas no arquivo do Protein Data Bank (wwPDB), cujos dados são CC0 1.0.
Representá-las exige distinguir o que foi medido (posições dos átomos) do que
é desenhado (tubos, bastões, placas), e não confundir uma partícula
cristalizada com a cromatina da célula.

## Decisão

- **Estruturas experimentais, não esquemas.** As cenas `nucleosome` e `dna`
  usam as entradas 1KX5 (partícula central do nucleossomo, 1,94 Å, 147 pb) e
  355D (dodecâmero de DNA B, 1,4 Å), escolhidas por completude, resolução e
  validação entre as candidatas (`docs/ASSETS.md`). Não há representação
  procedural no lugar delas.
- **Nova natureza de representação.** `SceneRepresentation` ganhou
  `kind: "molecular-structure"`, com `sceneUnit` (1 SU = 1 nm), `origin`
  (entrada, método, organismo ou sequência) e `note?` (o que a estrutura é e
  não é, e como foi desenhada). O painel diz "Estrutura molecular
  experimental, com as posições dos átomos em escala real" e que tubos,
  bastões e placas são formas desenhadas a partir delas. `ScaleUnit` não
  ganhou ångström: o pipeline converte Å → nm (÷ 10, exato).
- **Pipeline próprio e reproduzível.** `scripts/assets/prepare-molecular-structure.mjs`
  lê o mmCIF com um parser mínimo (`scripts/assets/mmcif.mjs`), sem Mol*,
  NGL nem outra dependência: confere o SHA-256 do arquivo versionado do
  wwPDB, as contagens de cadeias e átomos, cada ligação desenhada (1,2–1,9 Å)
  e a complementaridade dos pares, aplica uma transformação rígida
  registrada e grava GLBs determinísticos cujos hashes ficam no manifesto
  `scripts/assets/molecular-assets.mjs`. Os arquivos de origem não são
  versionados.
- **Geometria derivada mínima.** Histonas como tubos pelos carbonos alfa,
  mais grossos nas hélices α anotadas; DNA do nucleossomo como tubos pelos C4′
  com as bases; o dodecâmero com bastões das ligações covalentes conferidas,
  esferas nos fósforos e placas dos anéis. Ligações de hidrogênio não são
  desenhadas. Água, íons e ligantes são omitidos e declarados.
- **Grafo sem inflar.** Dois tipos moleculares novos: `molecular_complex`
  (nucleossomo, GO:0000786) e `molecular_structure` (esqueleto
  açúcar-fosfato, bases nitrogenadas). As quatro histonas centrais são nós
  `protein`; o octâmero é uma layer, não um nó; H1 não aparece (ausente na
  estrutura). Relações: `chromatin composed_of nucleosome`, `nucleosome
  composed_of dna` e `has_part` das histonas, `dna has_part` esqueleto e bases.
- **Identificação sem depender só da cor.** Seleção por objeto (DNA e cada
  histona; esqueleto e bases), layers por fita com a orientação 5′/3′ no
  rótulo, e forma das bases (dois anéis nas purinas, um nas pirimidinas)
  descrita na nota da cena.
- **Uma só descida declarada.** Cromatina → nucleossomo é uma
  `SceneTransition` (foco num vértice da fibra no centro da vista da
  cromatina), com nota de que a partícula não foi extraída do esquema.
  Nucleossomo → DNA e cromossomo → DNA passam pelas relações do grafo, com a
  cobertura padrão: o dodecâmero não é parte do nucleossomo nem do
  cromossomo mostrados.

## Alternativas avaliadas

Um visualizador molecular (Mol*, NGL) daria representações ricas, mas traria
uma dependência pesada e um segundo pipeline de renderização ao Canvas
persistente. Superfícies moleculares ou esferas de van der Waals por átomo
multiplicariam a geometria sem ganho didático nesta escala. Uma hélice
procedural ideal seria mais simples, mas trocaria dados medidos por um
modelo. A estrutura humana 3AFA perde as caudas das histonas; 1BNA é a
determinação original do mesmo dodecâmero, com menor resolução e sem fatores
de estrutura depositados.

## Consequências

O grafo passa a 29 nós; a aplicação, a 10 cenas e 21 assets. Os quatro GLBs
somam 3,7 MB e são verificados em teste contra propriedades do modelo real
(superhélice com quase duas voltas, núcleo de histonas por dentro, fita A com
5′ no alto, fitas antiparalelas, pares complementares na mesma altura,
hélice direita). O par I:53–J:−53 de 1KX5, fora da geometria de
Watson–Crick, é uma exceção declarada e exigida pelo pipeline. A revisão
científica especializada continua pendente.
