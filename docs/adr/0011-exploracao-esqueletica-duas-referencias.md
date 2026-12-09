# ADR 0011 — Exploração esquelética com duas referências anatômicas

- **Status:** aceita
- **Data:** 2026-12-09
- **Relacionados:** [ADR 0001](./0001-referencial-espacial-hra.md), [ADR 0002](./0002-picking-anatomico.md), [ADR 0010](./0010-fundacao-expansao-anatomica.md), [Fundação anatômica](../anatomy/FOUNDATION.md) e [ASSETS](../ASSETS.md)

## Contexto

O HRA v2.5 masculino oferece, do esqueleto, só a pelve, os joelhos e os discos intervertebrais, no mesmo referencial da pele e da medula. Um esqueleto amplo exige outra fonte: o BodyParts3D 4.0 (DBCLS, CC BY 4.0) cobre crânio, coluna, tórax, cinturas, membros, mãos e pés, mas foi construído a partir de outro indivíduo, em outro referencial e com outra pose. Não há landmarks nem procedimento validado que registrem um modelo no outro (ADR 0010, critério 2).

Os discos do HRA têm 19,6 MB e 542 mil vértices. Antes deste bloco, toda layer de uma cena montava e baixava seus assets na entrada da cena, mesmo oculta.

## Decisão

1. **Corpo humano: amostras HRA em layers inicialmente ocultas.** A cena `human` ganha duas layers declaradas com `VisualLayer.initiallyHidden`: "Pelve e joelhos HRA (amostra)" e "Discos intervertebrais HRA". O `LayerController` as inicia ocultas e o `reset` volta a esse estado. `LayerGroups` só monta os assets de uma layer inicialmente oculta enquanto ela está visível; o cache do `useLoader` por URL mantém o GLB depois de ocultá-la. A primeira visita ao corpo continua transferindo só a pele e a medula. As jornadas declaram essas layers ocultas nos passos que mostram o corpo.
2. **Atlas em cena própria.** A cena `skeletal-system` usa os 198 ossos do BodyParts3D, um GLB por região (nove layers), uma malha por osso e o termo FMA de cada osso no grafo. Nenhum composto é desenhado junto com seus elementos; o esterno é a única estrutura montada a partir de três elementos.
3. **Sem sobreposição nem transição espacial.** Não existe `SceneTransition` entre o corpo e o atlas. A interface oferece um atalho derivado da relação declarada `human has_part skeletal-system` (`describeAnatomicalDestination`), com os rótulos "Explorar atlas esquelético (outro modelo anatômico)" e "Ir ao corpo humano (outro modelo anatômico)". O texto de representação de cada cena informa a fonte, o indivíduo e o que falta.
4. **Identificadores FMA.** `ExternalIdentifierScheme` aceita `FMA` (`FMA:<inteiro>`), usado pelos índices DBCLS e por parte dos crosswalks HRA. A fonte de cada termo é o conjunto que o atribui (índice BodyParts3D ou crosswalk HRA), registrada no manifesto e nos testes.
5. **Isolamento coerente.** "Isolar" fica desabilitado numa layer oculta que não está isolada, porque isolá-la só esconderia as outras (§17.4).

## Alternativas avaliadas

- **Atlas BodyParts3D sobre o corpo HRA.** Recusada: semelhança visual não é registro, e a composição apresentaria dois indivíduos como um.
- **Carregar as layers HRA na entrada da cena.** Recusada: mais 11,3 MB transferidos (comprimidos) em toda visita ao corpo, inclusive no início das três jornadas.
- **Simplificar os discos.** Medida com o `gltfpack` 1.3: de 542 mil para 99 mil vértices (266 mil na variante precisa), com desvio máximo de 2,43 mm e RMS de 0,08 mm nas duas. Adiada: o carregamento sob demanda já tira o custo do caminho comum, e o arquivo oficial preserva a geometria publicada.
- **Um GLB por osso ou um único GLB do atlas.** Um por osso multiplicaria requisições (198); um único arquivo impediria o isolamento regional por layer. A região é a unidade de manipulação.
- **Transição espacial corpo → atlas.** Recusada: aproximar a câmera de um modelo e mostrar outro sugeriria continuidade espacial inexistente.

## Consequências

O corpo humano mostra as amostras HRA sem custo até serem pedidas; com tudo visível, 128 draw calls e 780 mil triângulos. O atlas desenha 198 draw calls, 511 mil triângulos e 198 materiais clonados (destaque por osso), medidos na RTX 3050 física. Os 20 ciclos corpo → atlas → medula não mostraram crescimento de memória nem novos contextos. Faltam o cóccix, o hioide e os ossículos da audição no atlas, além de músculos, ligamentos e cápsulas. A revisão científica especializada continua pendente, e o BodyParts3D avisa que seus dados podem conter erros. Batching, BVH e LOD seguem fora de escopo até um perfil apontar o gargalo.
