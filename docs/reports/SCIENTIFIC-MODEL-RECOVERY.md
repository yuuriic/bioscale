# Recuperação científica dos modelos do BioScale

**14 de dezembro de 2026 · Engenharia APPROVED_WITH_LIMITATIONS · Uso didático da jornada humana BLOCKED**

A revisão local usa o PDB 6KE9 para o nucleossomo telomérico humano e para o DNA do mesmo depósito. O motoneurônio humano tem uma etapa textual com indisponibilidade explícita. Abre-se o traçado de rato em uma comparação separada. As aprovações científica especializada, didática e estética continuam pendentes.

[Abrir o nucleossomo](http://127.0.0.1:3181/scientific/nucleossomo) · [Abrir o DNA](http://127.0.0.1:3181/scientific/dna) · [Ver a etapa humana bloqueada](http://127.0.0.1:3181/scientific/motoneuronio) · [Abrir a comparação](http://127.0.0.1:3181/scientific/comparativo-rato)

## Baseline e escopo

A worktree `feat/scientific-model-recovery` partiu de `69bf22579ff6c90719f5e756b8d0c84e8c280218`, checkpoint documental assinado do trabalho de recuperação. O código correspondente é `3d691ff2a29313f3a5af82009f3df9e44f2e29f1`. Na baseline, o caminho histórico carregava o NMO_32021 de rato, o 1KX5 com histonas de rã e o dodecâmero sintético 355D. O navegador também apresentava essas cenas numa sequência de escala que podia sugerir continuidade biológica entre amostras. [Auditoria da baseline](BLOCKS-06-08-RECOVERY.md#r07--auditoria-científica-e-bloqueios-de-integração)

O checkout em `C:/Dev/Projeto - BioScale` está em `feat/interface-consolidation`. Na retomada, a consolidação do Claude já tinha os checkpoints assinados `887d94a` e `81ef1c933670b6ec7f1ed5a75af540d52223ce39`, sem alterações pendentes. Os 144 caminhos comparados desde `7ca4fcf` não se sobrepõem aos arquivos desta entrega. A auditoria de sobreposição incluiu layout, ponte e testes de renderização, catálogo, configuração de experiência, navegação e assets anatômicos. A implementação roda em um app Next independente sob `preview/scientific`, sobre o mesmo lockfile. Isso mantém a regra de montagem única do Canvas na aplicação principal e deixa o Atlas e os componentes do Bloco 09 disponíveis para o trabalho paralelo.

A prévia executa apenas as etapas sob recuperação. O produto histórico em `/guided` e `/explore` continua com as representações anteriores. A validação do adaptador não libera essas rotas para ensino. A integração no fluxo completo depende do Bloco 09. Não houve merge, rebase, cherry-pick, publicação, edição do checkout paralelo ou avanço ao Bloco 10.

## SM01–SM10

| Etapa | Entrega | Parecer |
| --- | --- | --- |
| SM01 | Baseline assinada, inventário e isolamento do Bloco 09 | APPROVED |
| SM02 | Depósitos PDB, artigo e métodos, fontes celulares humanas e arquivos morfológicos | APPROVED_WITH_LIMITATIONS |
| SM03 | 6KE9 qualificado para duas vistas. Motoneurônio humano sem candidato elegível | APPROVED_WITH_LIMITATIONS |
| SM04 | mmCIF v1.2 autenticado por hash, quatro GLBs reproduzíveis e manifesto | APPROVED |
| SM05 | Revisão local acessível por URL, revisão de procedência, seleção, navegação reversível e comparação explícita | APPROVED |
| SM06 | Origem, cadeia, sequência observada, resolução, escala, limites e licença verificados documentalmente | APPROVED_WITH_LIMITATIONS |
| SM07 | Verificações de código, navegador, dimensão e desempenho descritas nos portões | APPROVED_WITH_LIMITATIONS |
| SM08 | Correções de arquitetura, estados e transferência descritas no relatório | APPROVED_WITH_LIMITATIONS |
| SM09 | Classificação de representações, auditoria de escala e contrato para a integração | APPROVED_WITH_LIMITATIONS |
| SM10 | Checkpoint SSH e relatório consolidado | APPROVED |

## Estratégia e candidatos neuronais

O critério de entrada foi a reconstrução de um motoneurônio espinal humano individual, a partir de observação experimental de tecido nativo. A fonte deve permitir verificar o segmento, a identidade da célula, a topologia, a escala, as estruturas ausentes e os direitos sobre os dados. Foram pesquisados termos em inglês para motoneurônio espinal e ventral humano, SWC, Golgi, dendritos, microscopia volumétrica e reconstrução. A busca cruzou NeuroMorpho.Org, Allen Cell Types, Spinal Cord Atlas, Pennsieve, PubMed/PMC, Nature e referências dos trabalhos. Isso delimita a conclusão aos dados efetivamente verificados.

| Fonte ou candidato | O que está disponível | Decisão |
| --- | --- | --- |
| NeuroMorpho.Org, arquivo Ortega | A indexação de WT22_2 a WT26_2 indica células humanas derivadas de iPSC, traçados 2D e ausência de diâmetro, soma e axônio. Falhas de acesso ao espelho e à API impediram verificar os arquivos originais. O índice serviu apenas para triagem. | BLOCKED para qualificação direta. Sem evidência de geometria 3D nativa. [Arquivo](https://cngpro.gmu.edu/NeuroMorpho_ArchiveLinkout.jsp?ARCHIVE=Ortega&DATE=2019-04-08) |
| Glaudot et al., corno anterior sacral S2 | Microscopia de folha de luz e segmentação de grupos de motoneurônios em amostras humanas. A publicação não disponibiliza volume de rastreamento individual para conversão e redistribuição. | REJECTED para a etapa celular. [Artigo e disponibilidade](https://pmc.ncbi.nlm.nih.gov/articles/PMC13740047/#Sec17) |
| Yadav et al., medula lombar humana adulta | RNA nuclear, transcriptômica espacial, validação por anticorpos e medidas de soma. | REJECTED como geometria de uma célula individual. Referência de contexto. [Dados e artigo](https://pmc.ncbi.nlm.nih.gov/articles/PMC10044516/) |
| Gross et al., corno ventral lombossacral | Histologia seriada e mapas regionais de humanos e macacos. | REJECTED para reconstruir soma, dendritos e axônio de um único espécime humano. [Artigo](https://doi.org/10.1371/journal.pone.0177243) |
| Del Brocco et al., Pennsieve 481 | Imagens ex vivo de medula lombossacral humana em 9,4 T, MRI/CT/DTI com aquisição de 125 µm por eixo. O volume não identifica a arborização de uma célula individual. | REJECTED para extração de traçado. [Registro CC BY 4.0](https://discover.pennsieve.io/datasets/481) · [DOI](https://doi.org/10.26275/z4o7-q22u) |
| Gautier, Blum et al. e Gabriel et al. | Matrizes transcriptômicas e anotações celulares humanas da medula. | REJECTED como fonte de malha morfológica. [Spinal Cord Atlas](https://www.spinalcordatlas.org/more_info.html) · [Pennsieve 491](https://discover.pennsieve.io/datasets/491) |
| Allen Cell Types e assembloides córtico-motores humanos | Há morfologias corticais humanas no Allen. Os assembloides estudam células derivadas em laboratório e conexões in vitro. | REJECTED para representar um motoneurônio nativo da medula humana. [Allen](https://celltypes.brain-map.org/) · [Assembloides](https://pmc.ncbi.nlm.nih.gov/articles/PMC8711252/) |
| NeuroMorpho.Org NMO_32021 | Traçado SWC experimental de motoneurônio alfa lombar (L4–L5) de rato Wistar adulto, com axônio parcial. Conversão anterior de µm para mm com tolerância de simplificação de 1,5 µm. | APPROVED_WITH_LIMITATIONS para comparação explícita. REJECTED como substituto humano. [Registro](https://neuromorpho.org/neuron_info.jsp?neuron_name=Alvarez-Control-Cell-1) · [Rotterman et al.](https://doi.org/10.1523/JNEUROSCI.4768-13.2014) · [Termos CC BY 4.0](https://www.neuromorpho.org/useterm.jsp) |

**Motoneurônio humano · BLOCKED.** A busca não demonstrou a disponibilidade simultânea de aquisição humana individual, escala, arborização identificada e permissão de reutilização. Imagens de grupo, matrizes e projeções não permitem deduzir trajetórias ou raios. Para esses candidatos, dimensão celular tridimensional, licença de uma reconstrução independente e custo em GPU permanecem indeterminados. Nenhum foi redistribuído. A ausência de um candidato qualificado nas fontes examinadas não prova que tal conjunto inexista.

A comparação reaproveita o GLB validado na recuperação, sem redistribuir um novo SWC. O [manifesto NMO](../../scripts/assets/neuromorpho-assets.mjs) identifica o arquivo original e seus hashes. Há 21 pontos de soma, 16.067 de axônio e 68.166 de dendritos antes da simplificação, com raio mínimo gráfico de 0,35 µm. A caixa da malha mede 1,884 × 1,452 × 0,989 mm. Essa caixa inclui o trecho de axônio e as espessuras gráficas. A ficha preserva os autores do estudo, NeuroMorpho.Org (RRID:SCR_002145), [Tecuatl, Ljungquist e Ascoli](https://doi.org/10.1096/fba.2024-00048), as alterações e a licença CC BY 4.0. A atribuição se apoia no manifesto e na auditoria de origem do Bloco 06. A página de termos não respondeu de forma consistente nesta retomada.

## Candidatos moleculares

Foram cruzados os registros PDB, os arquivos mmCIF originais e os artigos disponíveis. A licença dos dados públicos PDB é CC0 1.0, com atribuição incentivada pelo wwPDB. A qualificação avalia a proveniência de cada polímero, o que o método resolveu e se a vista de DNA pode compartilhar um referencial experimental com o nucleossomo. [Política wwPDB](https://www.wwpdb.org/about/usage-policies)

| Depósito | Material experimental | Decisão |
| --- | --- | --- |
| 6KE9 (v1.2) | Difração de raios X a 2,22 Å. Octâmero de histonas recombinantes de *Homo sapiens* e duplex telomérico de 145 pb reconstituído em laboratório. Artigo publicado em 2020. | APPROVED_WITH_LIMITATIONS para as duas vistas. Mesma estrutura nas duas etapas. [PDB](https://www.rcsb.org/structure/6KE9) · [Soman et al.](https://doi.org/10.1093/nar/gkaa289) |
| 5AV6 | Raios X a 2,20 Å. H3.1, H4, H2A tipo 1-B/E e H2B tipo 1-J de origem humana. Expressão bacteriana, com síntese livre de célula para H4. DNA sintético de 147 pb anotado como humano. O mmCIF indica 20 ocorrências de resíduo de etiqueta de expressão. Publicação de Wakamori et al. | REJECTED para esta sequência de etapas. Alternativa de histonas humanas. A comparação de sequências I/J não encontrou o bloco telomérico do 6KE9. [PDB](https://www.rcsb.org/structure/5AV6) · [Artigo](https://doi.org/10.1038/srep17204) |
| 43IB e 43IF | Crio-EM de partícula única a 2,84 e 2,87 Å. H3.1 e H3.3, respectivamente, com H4, H2A tipo 2-A e H2B tipo 1-C/E/F/G/I humanas, produzidas em sistema de trigo. Coordenadas depositadas com 136 e 135 posições nucleotídicas por fita, respectivamente. O campo de sequência polimérica tem 558 posições por fita, e a citação primária está indicada como futura nos registros consultados. | REJECTED para esta sequência de etapas. Nas duas entradas o DNA é sintético e a parte observada não contém o bloco completo de 23 repetições. [EMD-81900](https://www.ebi.ac.uk/emdb/EMD-81900) · [EMD-81903](https://www.ebi.ac.uk/emdb/EMD-81903). [43IB](https://www.rcsb.org/structure/43IB) · [43IF](https://www.rcsb.org/structure/43IF) |
| 6L9H e 6LE9 | Outras orientações do mesmo experimento telomérico. | REJECTED como substituições adicionais. Reserva para comparação de orientação. 6KE9 é o modelo de orientação única utilizado no artigo para a análise a 2,22 Å. [6L9H](https://www.rcsb.org/structure/6L9H) · [6LE9](https://www.rcsb.org/structure/6LE9) |
| 1KX5 | Difração a 1,94 Å, histonas de *Xenopus laevis* e DNA derivado de sequência α-satélite humana. | REJECTED como octâmero humano. Dados mantidos no histórico. [PDB](https://www.rcsb.org/structure/1KX5) |
| 355D | Difração a 1,40 Å, dodecâmero sintético de DNA B sem correspondência demonstrada com o contexto da jornada. | REJECTED como vista de DNA humano da etapa ou continuação do nucleossomo. [PDB](https://www.rcsb.org/structure/355D) |

O [inventário por polímero](evidence/scientific-model-recovery/candidate-audit.json) identifica as quatro entradas analisadas em mmCIF, hashes SHA-256 dos arquivos e sequências, acessos UniProt, espécies, sistemas de expressão, contagens e correspondência da sequência com as coordenadas. A extensão de todos os registros ATOM nos eixos originais x, y, z, dividida por 10 para obter nm, foi 10,3765 × 6,5325 × 10,6186 para 5AV6, 6,408 × 10,5473 × 10,7205 para 43IB, 6,5007 × 10,7005 × 10,971 para 43IF e 10,3656 × 6,438 × 10,747 para 6KE9. A orientação dos eixos varia por depósito. A leitura dos quatro arquivos foi viável localmente. Só se geraram malhas para o selecionado. As duas orientações alternativas citadas no artigo não foram submetidas a nova conversão ou medição de malha.

## Qualificação do 6KE9

- As cadeias A/E, B/F, C/G e D/H correspondem a H3.1 (P68431), H4 (P62805), H2A tipo 1-B/E (P04908) e H2B tipo 1-K (O60814). O mmCIF indica táxon 9606 e expressão em `Escherichia coli`. O depósito não declara mutações nessas entidades. As construções proteicas depositadas são parciais. Das 766 posições declaradas no conjunto das oito cadeias, 13 posições terminais estão listadas sem coordenadas (A135, C14–15, F16–24 e H122). Foram usados somente os 753 resíduos observados. Rwork de 0,2040 e Rfree de 0,2300 descrevem o ajuste cristalográfico. [Depósito e entidades](https://www.rcsb.org/structure/6KE9)
- O conversor compara cada monômero observado com `entity_poly_seq` e exige a sequência completa 5′–ATC(TTAGGG)₂₃TGAT–3′ em I e 5′–ATCA(CCCTAA)₂₃GAT–3′ em J. São 145 posições em cada fita, com 23 repetições teloméricas humanas em 138 posições por fita e mais 7 posições do desenho experimental. Os 145 pares são complementares. O critério geométrico N1–N3 de 3,5 Å é satisfeito em 105 pares. Os outros 40 estão registrados no manifesto como desvios desse critério de distância. A medição isolada não permite concluir que 40 pares estejam rompidos, e a vista omite todas as ligações de hidrogênio. [Métodos de Soman et al.](https://academic.oup.com/nar/article/48/10/5383/5831174)
- A vista DNA conserva a forma curvada observada na partícula. O modelo representa uma repetição canônica humana de contexto telomérico. Ele tem identidade experimental 6KE9, sem atribuição a cromossomo, doador ou espécime neuronal. O comprimento do fragmento em pares de bases, a espessura desenhada e a resolução cristalográfica são grandezas distintas.

## Aquisição, transformações e reprodutibilidade

O [mmCIF v1.2, wwPDB](https://files-versioned.wwpdb.org/pdb_versioned/data/entries/ke/pdb_00006ke9/pdb_00006ke9_xyz_v1-2.cif.gz) tem revisão de 22 de novembro de 2023. O SHA-256 do gzip é `0935c983d404d2d0247426c32fba3140d9bdb75e0a8c8d28675484d0a0961e6d`. O SHA-256 do mmCIF expandido é `14405e431b16416a6e390aea0d0da94dc79e10e2e64c658930bae7367db1ce9d`. O hash expandido coincidiu com o arquivo servido pelo RCSB. [Manifesto de fonte e GLBs canônicos](../../scripts/assets/6ke9.mjs) · [Manifesto da entrega Meshopt](../assets/scientific-meshopt-variants.v1.json)

```powershell
curl.exe -fLSs https://files-versioned.wwpdb.org/pdb_versioned/data/entries/ke/pdb_00006ke9/pdb_00006ke9_xyz_v1-2.cif.gz -o 6KE9.cif.gz
node scripts/assets/prepare-molecular-structure.mjs 6ke9 6KE9.cif.gz --check
node scripts/assets/prepare-meshopt-variants.mjs --check --manifest docs/assets/scientific-meshopt-variants.v1.json
```

O conversor lê um único modelo e as dez cadeias poliméricas. Confere coordenadas, espécies, sequência, complementaridade, átomos por cadeia, ligações fosfodiéster e arestas de anéis. Converte Å para nm e usa uma transformação rígida comum, com origem no centroide dos Cα das histonas. +Z segue a normal do caminho do DNA e +Y aponta para a díade. O mesmo DNA é renderizado nas duas vistas, com um único endereço versionado.

Os tubos atravessam posições Cα e C4′ medidas. A espessura distingue hélices alfa anotadas de outros trechos. A regra de continuidade específica desta entrada verificou 745 ligações peptídicas sucessivas pelos átomos C e N e pela numeração. O pipeline produziu oito trechos para oito cadeias de histona, preservou 753 resíduos de histona e 290 nucleotídeos depositados e excluiu 10 registros HETATM. As placas das bases marcam anéis observados. O produto preserva a geometria desenhada por coordenadas, mas omite solvente, detalhes laterais das proteínas e átomos individuais. A caixa das histonas mede cerca de **6,64 × 7,05 × 6,35 nm**, e a do DNA enrolado **10,51 × 10,18 × 5,28 nm**, incluindo a espessura gráfica. A compressão preserva posições em float32, topologia, materiais e nomes, com erro máximo de normal de **0,05660°**.

O [resultado da reconversão](evidence/scientific-model-recovery/conversion-check.json) traz matriz de rotação, origem em nm, pares, medidas, contagens e hashes. Para regenerar, remover a opção `--check` apenas nos dois comandos de conversão, na ordem indicada. Os arquivos originais de pesquisa foram mantidos fora do repositório. A licença CC0 da base de coordenadas permite redistribuir as derivações. Ela não cobre automaticamente as figuras e o texto dos artigos.

## Auditoria transversal e integração

| Representação existente | Constatação e encaminhamento |
| --- | --- |
| Corpo, sistemas e medula | Modelos de referência e procedências distintas. A documentação do Bloco 09 explicita lacunas como o disco L5–S1 no HRA e medula/pulmões/cóccix no conjunto BodyParts3D em estudo. A passagem para a escala celular deve declarar mudança de espécime e de método. |
| Tecido nervoso, soma e núcleo | São esquemas do BioScale, fora de escala. Cortes e proporções são didáticos. A inspeção do interior esquemático deve começar sem sugerir que se trata de um corte do NMO_32021 ou de uma célula humana específica. |
| Cromatina e cromossomo condensado | O estado de condensação, a distribuição dos elementos e o recorte visual são didáticos. Preservar os avisos sobre ausência de tamanho medido e evitar uma transição que simule acompanhar o mesmo espécime. |
| Nucleossomo e DNA | A validação documental sustenta o contexto telomérico e o referencial comum das duas vistas do 6KE9. As demais cenas, vindas de outras fontes, continuam exigindo suas próprias legendas de proveniência. |

O registro de cenas da prévia consome `SceneDefinition`, o catálogo consome `AssetDescriptor`, e o renderizador recebe a mesma seleção, camadas, câmera, cache e rotina de recuperação do produto. A prévia carrega um único Canvas quando há modelo, compartilha a instância e a pose entre as vistas moleculares e deixa o DNA em cache pela mesma URL. A camada de histonas é carregada sob demanda. A lista de componentes e seus textos também funciona via DOM e teclado. Botões replicam os gestos de câmera. A rota de comparação fica fora do percurso humano e a etapa bloqueada nunca monta Canvas.

Para integrar após o Bloco 09, mapear `MOLECULAR_SCENE` para os IDs existentes `nucleosome` e `dna`, preservando deep links e a etapa narrativa. Mapear os objetos de DNA para nós de seleção existentes ou acordar um contrato explícito de seleção local. Declarar a exibição do mesmo DNA com a camada de histonas oculta, sob a mesma transformação. Na entrada humana de `neuron`, o grafo continua narrável sem cena 3D e sem pré-carregar o rato. Mover a comparação para navegação explicitamente comparativa. Retirar 1KX5 e 355D do preload e do caminho humano no produto integrado. Validar no bridge do Claude a remonta de camadas, transições, histórico, restauração da câmera, créditos e estados de falha, incluindo os fluxos com a experiência guiada completa. Esses passos são dependências da integração, que ainda não ocorreu.

## Decisões, defeitos e correções

| Problema investigado | Causa e consequência | Correção e verificação |
| --- | --- | --- |
| Continuidade aparente entre espécies e amostras | Uma mudança de escala podia ser lida como ampliação de uma mesma célula. | Bloqueio sem GLB em `motoneuronio`, navegação voluntária para a comparação e origem experimental identificada nas vistas moleculares. O ensaio de rede confirmou ausência de transferência de rato no percurso humano. |
| Falsa quebra da cadeia H | O limite legado de 0,42 nm entre Cα separava H99 de H100 a 0,42506 nm. O C de H99 e o N de H100 estão a 0,144 nm. | Conferir numeração e C–N em cada trecho observado de 6KE9, com faixa de verificação de 0,115 a 0,155 nm para esse arquivo. Uma divergência aborta a geração. A correção removeu as duas tampas artificiais e preservou as coordenadas. As histonas passaram a v2 para evitar colisão de cache com o protótipo local. A versão do DNA permaneceu idêntica. |
| Validação parcial da sequência e atribuição | Uma busca por repetição isolada não comprovava os flancos. Os autores do artigo e os depositantes não são listas idênticas. | Validação das duas sequências completas e de cada monômero das dez cadeias. O catálogo segue `audit_author` e a referência bibliográfica segue `citation_author`. O painel do rato traz as três referências da coleção. |
| Câmera estreita e legibilidade | Em telas estreitas o recipiente muito alto prejudicava o enquadramento. A arborização do rato perdia definição ao ser vista de longe. | Proporção móvel de 1,1, nova pose comparativa, alternativa de seleção pela lista e controles de câmera. O cartão sem modelo passa a ocupar o centro. Dendritos finos ainda exigem zoom. |
| Custo de carregamento e seleção oculta | Esperar a hidratação para iniciar o visualizador atrasava a primeira geometria. Controles de estruturas ocultas podiam confundir a seleção. | Visualizador com importação dinâmica e pré-renderização permitida, lista derivada da camada visível, limpeza da seleção ao desligar histonas, uma instância de Canvas e uma URL de DNA. O acesso direto ao DNA solicita somente uma malha. |
| Falha parcial | Uma requisição de histonas pode falhar enquanto o DNA está visível. | O renderizador compartilhado exibe o erro e permite tentar novamente. O teste exigiu o retorno real dos 96.684 triângulos. O mesmo total voltou após perda e recuperação de contexto. Se faltar WebGL 2, a ficha e a navegação permanecem disponíveis. |

### Contratos e ordem de integração

1. Fixar os dois checkpoints das frentes a comparar. Manter os arquivos de derivação, créditos e manifestos sob controle de versão. O argumento opcional `--manifest` conserva o manifesto padrão das 79 variantes. O ESLint ignora também as saídas `.next` aninhadas.
2. Validar os descritores na revisão do catálogo do Claude. A prévia não atribui aos modelos moleculares papéis de pele ou casca anatômica. As unidades são locais à cena. O arquivo `src/scientific/scenes.ts` define os nomes dos objetos e os IDs locais de seleção. Eles não criam nós no grafo do produto.
3. Conectar o bloqueio ao nó humano e aos preloads do produto antes de expor qualquer nova rota. Preservar a jornada única, os aliases de links anteriores, o histórico e a possibilidade de sair e voltar. A travessia entre o esquema subcelular e a evidência experimental deve sinalizar a mudança de fonte.
4. Validar a camada, o realce, o enquadramento, a seleção contextual e a recuperação por asset no renderizador consolidado. Verificar os dois perfis de atlas separadamente e medir a entrega dos GLBs com a política HTTP do produto. Só então propor uma revisão conjunta. O catálogo principal, o registro de cenas, o grafo, o motor, os contratos compartilhados e os assets anatômicos permaneceram intactos nesta branch.

## Portões técnicos

| Verificação | Evidência e resultado |
| --- | --- |
| Ambiente reproduzível | Node 24.19.0, npm 11.17, Next 16.4.5 e Vitest 5.0.3. A instalação preservada usou `npm ci --offline --ignore-scripts --no-audit --no-fund` com 393 pacotes. `npm ls --all` foi reconfirmado sem erro. Nenhuma alteração no lockfile nem em dependências. |
| Regressão e integração | Baseline de 1.142 testes em 72 arquivos. `npm test -- --maxWorkers=2` passou em 1.146 testes, 73 arquivos. Os quatro testes científicos cobrem a barreira de espécie, as camadas e a reutilização do DNA, o traçado comparativo em mm, os hashes e a geometria decodificada. Uma checagem nova foi ajustada para tratar a possível ausência do asset e a união de representações reportadas pelo TypeScript. |
| Compilação e análise estática | `npm run lint`, `npm run typecheck` e `node node_modules/typescript/bin/tsc --project preview/scientific/tsconfig.json` passaram. O build preservado do produto gerou 40 páginas. O build final da prévia gerou 11 saídas, incluindo os três endpoints GLB. Depois do ajuste de atribuição, repetiram-se o lint dos arquivos afetados, os quatro testes científicos, o build da prévia, o smoke e a verificação móvel das fichas. |
| Integridade científica e gráfica | Reconversão com `--check` em 6KE9, 1KX5 e 355D, com igualdade byte a byte. As 79 variantes de produção já verificadas na primeira execução foram preservadas. As duas variantes científicas finais foram recalculadas e comparadas. Tamanho total de 2.743.820 B para 880.332 B, redução de 67,9%. |
| Segurança | `npm audit` completo e com `--omit=dev` reportaram zero vulnerabilidades. A rota de modelos limita as leituras a uma lista explícita de três caminhos. Os 13 [testes HTTP](evidence/scientific-model-recovery/smoke.json) cobriram redirecionamentos, páginas, rejeição de entradas externas ao catálogo e SHA-256 dos três binários servidos. |
| Navegador | [24 verificações principais](evidence/scientific-model-recovery/review-results.json), [seis complementares](evidence/scientific-model-recovery/supplement.json) e [seis de fontes e navegação móvel](evidence/scientific-model-recovery/credits.json) passaram. As séries exercitaram teclado, seleção por ponteiro, voltar/avançar, links diretos, câmera, redução de movimento, telas táteis emuladas de 320, 390 e 844 px, falhas de rede, WebGL e recuperação. |
| Acessibilidade | Seis análises axe-core 4.10.3 com regras WCAG 2.0/2.1 A e AA sem violações detectadas. A regra de contraste ficou incompleta. Com cores computadas em superfícies sólidas, as razões foram 12,96 para texto, 6,05 para link, 8,19 para seleção, 5,64 para cabeçalho sobre a cor de base e 3,78 para bordas. O teste não certifica cada pixel do fundo ou do modelo. Falta avaliação assistiva manual com leitor de tela. |

### Medição pareada de desempenho

Chrome 159.0.8154.58 em modo headless, Windows, GPU física NVIDIA GeForce RTX 3050 Laptop via ANGLE D3D11, 1440 × 920 CSS px, DPR 1, rede emulada a 10 Mbit/s com latência configurada de 40 ms. Builds locais de produção. A baseline usou as rotas históricas `/explore/nucleosome` e `/explore/dna` na porta 3179. A prévia usou a porta 3181. As medianas de carga foram calculadas em três perfis frios por rota, alternando a ordem. A medição começou na navegação e terminou na chamada WebGL de desenho, sem cronometrar a exibição física do quadro.

| Indicador | Nucleossomo anterior | Nucleossomo 6KE9 | DNA anterior | DNA 6KE9 |
| --- | ---: | ---: | ---: | ---: |
| Primeira geometria, mediana em ms | 1.543 | 1.415 | 1.130 | 1.264 |
| Geometria completa, mediana em ms | 1.804 | 1.673 | 1.130 | 1.264 |
| GLBs solicitados a frio | 2 | 2 | 2 | 1 |
| Corpos HTTP dos GLBs, bytes | 774.439 | 880.332 | 176.283 | 520.984 |
| Chamadas de desenho na cena completa | 11 | 11 | 12 | 3 |
| Triângulos visíveis | 111.492 | 96.684 | 19.496 | 48.236 |
| Intervalo mediano no arraste, ms | 27,60 | 27,80 | 27,65 | 27,50 |
| Desenhos em repouso durante 500 ms | 0 | 0 | 0 | 0 |
| Heap JS em bytes, amostra após a carga | 17.751.130 | 12.814.177 | 11.505.074 | 10.817.400 |

No ensaio pareado, a cena completa do nucleossomo chegou 131 ms antes e a do DNA chegou 134 ms depois. O DNA passou de um fragmento independente de 12 pb para 145 pb em conformação nucleossômica. O servidor histórico acrescentou gzip ao GLB. Na prévia, a rota estática serviu Meshopt sem essa segunda compressão, confirmado nos cabeçalhos de GET. O peso de rede e a diferença de interfaces impedem atribuir a variação exclusivamente à geometria. As medianas de arraste e as amostras de heap vêm da rodada instrumentada separada. Não são estimativas de desempenho para todos os dispositivos.

Em 40 alternâncias de visibilidade, um único contexto permaneceu ativo e houve só duas requisições GLB. A cada alternância exigiu-se o total desenhado correspondente, 48.236 ou 96.684. Após coleta forçada, o heap JS variou de 6.927.844 a 7.150.220 B e a memória de apoio de 3.908.204 a 3.908.248 B. Isso não exclui vazamento de longo prazo. O monitoramento pontual registrou CPU em 2%, aproximadamente 2,46 GiB de RAM livre e 1.255 MiB de 4.096 MiB de VRAM ocupados no sistema. Não há medição de VRAM exclusiva da página. A suíte e os builds pesados foram escalonados para limitar concorrência. Permanecem os avisos de depreciação de `THREE.Clock` no navegador e da importação CommonJS de Three em testes.

### Evidências visuais

| Aspecto | Capturas |
| --- | --- |
| Troca do octâmero e novo referencial | [Antes, 1KX5](evidence/scientific-model-recovery/baselineNucleosome.webp) · [Depois, 6KE9](evidence/scientific-model-recovery/nucleossomo-6ke9.webp) · [Seleção de H3.1](evidence/scientific-model-recovery/nucleossomo-histona-h3.webp) |
| Continuidade do DNA | [Antes, 355D](evidence/scientific-model-recovery/baselineDNA.webp) · [Depois, fitas I e J](evidence/scientific-model-recovery/dna-6ke9.webp) · [390 px](evidence/scientific-model-recovery/dna-390.webp) |
| Separação de espécies | [Etapa humana](evidence/scientific-model-recovery/motoneuronio-bloqueado.webp) · [Rato em comparação](evidence/scientific-model-recovery/motoneuronio-rato-comparativo.webp) · [Créditos em 390 px](evidence/scientific-model-recovery/creditos-comparativo-390.webp) |
| Recuperação | [Erro de rede injetado nas histonas](evidence/scientific-model-recovery/falha-recuperavel.webp) |

A inspeção confirmou que o DNA mantém a pose quando se ocultam as histonas. O PNG da região da câmera teve o mesmo SHA-256 antes das manobras e após restaurar. O centro exato da tela não acertou uma malha no teste de seleção. Foram verificados também pontos sobre a geometria que identificaram H2A, H2B, H4 e as fitas I e J. A lista permite selecionar alvos pequenos sem depender da precisão do ponteiro.

## Inventário e rastreabilidade

A entrega reúne **42 arquivos**. O primeiro checkpoint inclui 21 novos arquivos e quatro modificações em arquivos existentes. O segundo adiciona o relatório e 16 evidências. Não há exclusões de arquivos da baseline.

<details>
<summary>25 arquivos de implementação</summary>

```text
docs/assets/scientific-meshopt-variants.v1.json
eslint.config.mjs
preview/scientific/app/assets/models/[...model]/route.ts
preview/scientific/app/layout.tsx
preview/scientific/app/page.tsx
preview/scientific/app/scientific/[step]/page.tsx
preview/scientific/app/scientific/layout.tsx
preview/scientific/app/scientific/page.tsx
preview/scientific/next.config.ts
preview/scientific/repository-root.ts
preview/scientific/tsconfig.json
preview/scientific/ui/scientific-experience.tsx
preview/scientific/ui/scientific-viewer.tsx
preview/scientific/ui/scientific.module.css
public/assets/models/molecular/nucleosome/nucleosome-6ke9-dna.meshopt.v1.glb
public/assets/models/molecular/nucleosome/nucleosome-6ke9-dna.v1.glb
public/assets/models/molecular/nucleosome/nucleosome-6ke9-histones.meshopt.v2.glb
public/assets/models/molecular/nucleosome/nucleosome-6ke9-histones.v2.glb
scripts/assets/6ke9.mjs
scripts/assets/molecular-assets.mjs
scripts/assets/prepare-meshopt-variants.mjs
scripts/assets/prepare-molecular-structure.mjs
src/scientific/recovery.test.ts
src/scientific/recovery.ts
src/scientific/scenes.ts
```

</details>

<details>
<summary>17 arquivos de documentação e evidência</summary>

```text
docs/reports/SCIENTIFIC-MODEL-RECOVERY.md
docs/reports/evidence/scientific-model-recovery/baselineDNA.webp
docs/reports/evidence/scientific-model-recovery/baselineNucleosome.webp
docs/reports/evidence/scientific-model-recovery/candidate-audit.json
docs/reports/evidence/scientific-model-recovery/conversion-check.json
docs/reports/evidence/scientific-model-recovery/creditos-comparativo-390.webp
docs/reports/evidence/scientific-model-recovery/credits.json
docs/reports/evidence/scientific-model-recovery/dna-390.webp
docs/reports/evidence/scientific-model-recovery/dna-6ke9.webp
docs/reports/evidence/scientific-model-recovery/falha-recuperavel.webp
docs/reports/evidence/scientific-model-recovery/motoneuronio-bloqueado.webp
docs/reports/evidence/scientific-model-recovery/motoneuronio-rato-comparativo.webp
docs/reports/evidence/scientific-model-recovery/nucleossomo-6ke9.webp
docs/reports/evidence/scientific-model-recovery/nucleossomo-histona-h3.webp
docs/reports/evidence/scientific-model-recovery/review-results.json
docs/reports/evidence/scientific-model-recovery/smoke.json
docs/reports/evidence/scientific-model-recovery/supplement.json
```

</details>

### Execução e processos

A aplicação de revisão foi recompilada com o mesmo lockfile. Para reproduzir a partir da raiz da worktree em um ambiente com as dependências do projeto instaladas, usar os comandos abaixo. O servidor de revisão já está disponível nesta máquina.

```powershell
npm.cmd run build -- preview/scientific
npm.cmd run start -- preview/scientific --hostname 127.0.0.1 --port 3181
```

- A prévia de produção final ficou em [127.0.0.1:3181](http://127.0.0.1:3181/scientific/nucleossomo), processo Node 17956 na verificação. Está limitada ao loopback e permanece disponível para revisão das representações.
- O comparador histórico temporário na porta 3179 (PID 26484) foi encerrado. A primeira instância de 3181 (PID 24420) foi encerrada antes da recompilação dos créditos. Os navegadores CDP temporários fecharam ao fim dos ensaios. Nenhum processo de terceiros foi encerrado.
- O navegador de teste usou o utilitário local de instrumentação CDP já existente na recuperação 08C12 e axe-core de validação, sem incorporá-los ao pacote do produto. As evidências versionadas preservam os resultados. A suíte Vitest está no repositório. A automação CDP depende das ferramentas de bancada locais.
- As fontes mmCIF, os resultados anteriores e os dois protótipos superados de histonas v1 ficaram fora da árvore de entrega. A verificação do diff incluiu a lista de arquivos, hashes dos binários, inspeção de fontes, busca de credenciais e segredos conhecidos e `git diff --check`.

### Checkpoints assinados

| Registro | Valor |
| --- | --- |
| Branch | `feat/scientific-model-recovery` |
| Worktree | `C:/Users/yuri_/.codex/worktrees/scientific-model-recovery/BioScale` |
| Pai | `69bf22579ff6c90719f5e756b8d0c84e8c280218` |
| Implementação | `3dd8274c7f39e3c79fdb60e1b41e277a55449f6e` |
| Árvore revisada e gravada | `1878a48c3f6501d586cfd27fda3ee19901bfd65f` |
| Verificação da implementação | `git verify-commit` válido e estado `G` com SSH ED25519, chave `SHA256:RLt75BJkZF2KziftTsp3rvrlGFrW5yTaUcqVTcl5YCI` |
| Documentação | Commit assinado que introduz este relatório, filho direto da implementação. O comando abaixo resolve seu hash, árvore, assinatura e identidade da chave mesmo após avanços da branch. |

```powershell
git log --diff-filter=A -1 --format="%H %T %G? %GF" -- docs/reports/SCIENTIFIC-MODEL-RECOVERY.md
git verify-commit (git log --diff-filter=A -1 --format="%H" -- docs/reports/SCIENTIFIC-MODEL-RECOVERY.md)
```

## Parecer e decisões remanescentes

| Representação ou dimensão | Classificação | Fundamentação |
| --- | --- | --- |
| Motoneurônio espinal humano | BLOCKED | A etapa textual está implementada. Ainda falta reconstrução humana individual verificável e licenciada. |
| NMO_32021 | APPROVED_WITH_LIMITATIONS | Apenas comparação voluntária de rato, com axônio parcial. Como representação humana, REJECTED. |
| Nucleossomo 6KE9 | APPROVED_WITH_LIMITATIONS | Oito histonas humanas recombinantes em partícula reconstituída. Somente as regiões observadas. |
| DNA 6KE9 | APPROVED_WITH_LIMITATIONS | Contexto telomérico documentado. Fragmento construído, curvatura do estado ligado e sete bases de desenho experimental por fita. |
| Engenharia | APPROVED_WITH_LIMITATIONS | Conversão e prévia funcionais, verificação assinada e limites do produto histórico ainda ativos. |
| Arquitetura | APPROVED | Adaptador local usa os contratos sem disputar a implementação principal. |
| Funcionalidade | APPROVED_WITH_LIMITATIONS | Fluxos isolados e tratamento de falhas testados. A etapa humana sem geometria permanece navegável. |
| Performance | APPROVED_WITH_LIMITATIONS | Repouso sem novos desenhos e sem duplicação no ensaio. Maior carga fria de DNA e ausência de medição individual de VRAM. |
| Segurança | APPROVED | Escopo local, dependências auditadas, origens e rotas de binários verificadas. Parecer limitado aos controles executados. |
| Acessibilidade | APPROVED_WITH_LIMITATIONS | Operação via teclado, foco, alternativas textuais e contraste medido. Ainda falta ensaio assistivo manual. |
| Experiência visual | APPROVED_WITH_LIMITATIONS | Inspeção automatizada e visual concluída em desktop e emulação móvel. Aceite estético do proprietário pendente. |
| Integridade científica documental | APPROVED_WITH_LIMITATIONS | Procedência, escala e composição documentadas. Acesso incompleto a alguns arquivos neuronais e limitações do modelo cristalográfico explicitados. |
| Prontidão para integração | APPROVED_WITH_LIMITATIONS | Pronta para avaliação conjunta. Depende da adaptação semântica da jornada consolidada e dos testes após a composição. |
| Prontidão para revisão científica especializada | APPROVED | Fontes, construções experimentais, pares com desvios geométricos e lacunas identificados para análise de especialistas. A revisão ainda não ocorreu. |
| Prontidão para uso didático | BLOCKED | Faltam validação especializada, decisão didática sobre a etapa indisponível e validação do produto integrado. |

**Decisões humanas pendentes.** Cabe ao proprietário avaliar a apresentação visual consolidada e autorizar eventual integração futura. A revisão especializada deve avaliar a adequação de usar o exemplo telomérico na narrativa, as omissões nas caudas das histonas, a interpretação dos pares com desvio de distância e a comunicação da lacuna neuronal. Uma futura fonte humana exigirá identificação do tecido, método, célula, unidades, integridade do traçado e direitos de redistribuição antes de substituir o bloqueio. Nenhuma decisão estética pode suprir dados ausentes.
