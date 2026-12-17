# Fundação da expansão anatômica

O BioScale usa a pele do Visible Human Male publicada no HRA como referencial de composição do corpo. O Bloco 07A qualificou as fontes para expandir essa composição e executou uma prova local com a pelve óssea masculina. O Bloco 07B.1 publicou a pelve, os joelhos e os discos intervertebrais masculinos do HRA no corpo, em layers inicialmente ocultas, e um atlas esquelético BodyParts3D em cena própria (seção "Situação após o Bloco 07B.1"). O Bloco 07B.2 acrescentou o atlas muscular do mesmo modelo BodyParts3D (seção "Situação após o Bloco 07B.2"). As três jornadas continuam com a composição anterior.

## Inventário e critérios de licenciamento

O [inventário HRA v2.5](./hra-v2.5.csv) registra identidade, sexo, versão, elementos do crosswalk, licença de origem, atribuição, unidade, referencial, localização do arquivo e restrições da versão examinada. A fonte é a lista imutável da [coleção HRA v2.5](https://cdn.humanatlas.io/digital-objects/collection/hra/v2.5/graph.json). Para cada entrada em `ref-organ`, consultamos o `metadata.json` e a seção `was_derived_from`, o `graph.json` e o `assets/crosswalk.csv` quando distribuído. Consultas de 2026-12-08. A tabela contém 84 objetos digitais, com 83 distribuições de modelos e uma tabela de apoio. São 72 modelos disponíveis com licença confirmada para o modelo derivado, sete modelos parciais, quatro bloqueados e uma entrada sem GLB. A quantidade de linhas semânticas inclui grupos e partes, portanto a quantidade de malhas ou primitivas vem da inspeção do GLB. Totais de outras páginas ou releases podem usar recortes diferentes. [Biblioteca HRA](https://humanatlas.io/3d-reference-library)

| Estado de licença | Aplicação |
| --- | --- |
| `CONFIRMED` | Licença, proveniência e atribuição do modelo/conjunto documentadas pelas fontes revisadas. Antes de servir, ainda se verificam arquivo, hash, alinhamento e identidade. |
| `PARTIALLY_CONFIRMED` | Existe declaração de licença, com lacuna material na origem, na identificação da versão ou na natureza do recurso. |
| `UNCERTAIN` | A cadeia de terceiros exige esclarecimento para contemplar a autorização de republicação. |
| `INCOMPATIBLE` | A licença verificada impõe uma restrição que exclui o uso pretendido, como NC quando se requer opção comercial. |

`AVAILABLE` indica uma distribuição pertinente. `PARTIAL` indica distribuição com pendência de verificação para uso. `UNAVAILABLE` indica falta de distribuição de malha para o item. `BLOCKED` é o estado de aquisição ou integração do BioScale. O inventário não é o AssetCatalog.

### Fontes avaliadas

| Fonte e conjunto | Cobertura, formato, qualidade e referencial | Licença, atribuição e decisão |
| --- | --- | --- |
| [HRA/HuBMAP, liberação v2.5](https://lod.humanatlas.io/collection/hra/v2.5/) | Órgãos, regiões e conjuntos masculinos/femininos com GLB, crosswalk UBERON/FMA e placements. Referências do VHM e VHF e recursos construídos de outras fontes. Qualidade geométrica só comprovada no que foi carregado. | Verificar licença do modelo na entrada individual. Os objetos HRA derivados do VHP com CC BY 4.0 confirmada permitem redistribuição, modificação e uso comercial com atribuição, indicação de alteração e crédito NLM. Não estender esse parecer a agregados ou outras origens. |
| [BodyParts3D 4.0, IS-A e PART-OF](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) | Homo sapiens, modelo de corpo inteiro de um homem adulto. O README, a descrição da base e a nota da versão 4.0 não nomeiam o modelo de origem (conferido no 07B.1; o 07A o registrara como TARO sem citar fonte). Índices com 2.905 e 1.368 IDs de representação, incluindo compostos e sobreposição. As notas v4.0 contabilizam 1.652 elementos e 1.854 compostos únicos. OBJ de elementos, 136 MB e 62 MB, com redução de 99% declarada. Eixos na figura da nota da versão: +X esquerdo, +Y posterior e +Z superior; a unidade (mm) não é declarada em texto e foi confirmada pelas dimensões no 07B.1. Qualidade e pose a validar no arquivo de cada região. | `CONFIRMED/AVAILABLE` para os pacotes da distribuição atual sob CC BY 4.0. Atribuição BodyParts3D, Database Center for Life Science. Modificação, redistribuição e uso comercial permitidos com atribuição. O termo atual não é assumido para espelhos, snapshots históricos CC BY-SA 2.1 Japan ou derivados. Elegível para atlas independente após validar geometria; evitar sobreposição direta. [Licença DBCLS](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [Descrição dos arquivos](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html) · [Notas da v4.0 e eixos](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/release_4.0.html) · [Artigo de origem](https://doi.org/10.1093/nar/gkn613) |
| [Z-Anatomy, atlas Blender](https://github.com/Z-Anatomy/Models-of-human-anatomy) | Atlas amplo com partes ósseas, musculares, nervosas e internas. Deriva parcialmente do BodyParts3D com adaptações. `.blend`, malhas variadas. Não ficou estabelecida a genealogia de todos os objetos nem a métrica de alinhamento com VHM. | `PARTIALLY_CONFIRMED/BLOCKED` para importar o conjunto. CC BY-SA 4.0 nas contribuições cobertas pede atribuição, indicação de alterações e mesma licença nos derivados. Ouvido interno Dundee (BY-NC-SA) e rim Lissie Cowley (BY-NC) são `INCOMPATIBLE` para uso comercial. Brainder, substância branca e outros derivados precisam de rastreio isolado. Códigos, definições e geometria têm regras próprias. A página atual não resolveu as exceções anteriores. [Licença e créditos da fonte](https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/master/License.txt) |
| [NIH 3D, 3DPX-021014 v1.01](https://3d.nih.gov/entries/3DPX-021014?version=1.01) | Espelho HRA da **pelve masculina v1.2**, GLB, VHM. O candidato do 07A é a v1.3 primária do HRA. | `CONFIRMED/AVAILABLE`, CC BY 4.0 no registro e na versão HRA de origem. Atribuir Browne, Schlehlein, HRA/HuBMAP e NLM. Usar versão e hash do DOI primário. |
| [NIH 3D, 3DPX-016829](https://3d.nih.gov/entries/3dpx-016829) | Pelve, My Segmenter. STL de origem, X3D da edição antiga e GLB em saída processada recente. Sem matriz para o VHM, segmentação anatômica por objeto e sexo sem verificação nesta pesquisa. | `CONFIRMED/AVAILABLE` para a entrada CC BY 4.0, atribuir depositante. Candidata a cena independente após identificar partes, unidades e procedência do dado original. |
| [NIH 3D, 3DPX-000849](https://3d.nih.gov/entries/3dpx-000849) | Crânio e ossos faciais, reconstrução de CT de Chris Leggett. STL de origem, com versão processada para visualização. Número de regiões separáveis, escala e pose em relação ao VHM não medidos. | `CONFIRMED/AVAILABLE` para a entrada CC0 1.0. Citar autor e entrada por rastreabilidade. Cena independente até validação. A licença é individual nas três entradas. [Termos NIH 3D](https://3d.nih.gov/terms) |
| [Visible Human Project/NLM, dados originais](https://www.nlm.nih.gov/research/visible/getting_data.html) | CT, RM e fotografias criossecções masculina (1 mm em anatomia) e feminina (0,33 mm em anatomia). São séries de imagens que exigem registro, segmentação, reconstrução e controle de qualidade. Não equivalem a um pacote de malhas. | `PARTIALLY_CONFIRMED/AVAILABLE` para os dados originais neste inventário. Termos da NLM permitem acesso e contemplam redistribuição com crédito, ausência de endosso e indicação da versão. Não declarar licença CC da série original nem inferir automaticamente condições de adaptação de cada derivado. Preferir os GLBs HRA licenciados para o produto. [Termos NLM](https://www.nlm.nih.gov/databases/download/terms_and_conditions.html) |
| [TotalSegmentator, CT v2.0.1](https://zenodo.org/records/10047292) e [v3.0.0](https://zenodo.org/records/22688904) | 1.228 e 1.939 estudos respectivamente, com máscaras volumétricas de 117 classes. NIfTI, cobertura por exame, sujeitos e poses variados, transformação definida no volume. A conversão para malha e a revisão de segmentos são trabalho adicional. | `CONFIRMED/AVAILABLE` para os depósitos v2.0.1 e v3.0.0 CC BY 4.0 e sua atribuição. Dataset, código, pesos e tarefas adicionais têm escopos distintos. Útil para pesquisa futura em cenas de outra referência. Nenhum dado clínico foi adquirido. [Projeto e modelos](https://github.com/wasserth/TotalSegmentator) |
| [Dundee CAHID, nervos cranianos e forames](https://sketchfab.com/3d-models/cranial-nerves-and-foramina-a9358ee7a6dd4ea18a3622114405a4c7) | Região craniana, derivada do BodyParts3D histórico e com forames. Referência e escala sem correspondência VHM validada. Sem download por extração. | `PARTIALLY_CONFIRMED/PARTIAL`. A ficha atribui a fonte histórica BY-SA 2.1 JP. Conferir o pacote autorizado pelo autor, a licença de saída e a cadeia antes de usar. Candidato independente para 07C. |

A declaração nova no próprio HRA de que houve mudança para CC BY 4.0 no encéfalo v1.3 consta também nos metadados v1.4. Ela preserva a atribuição da geometria de origem ao Allen Human Reference Atlas. A edição antiga tinha termos Allen explícitos. Os termos oficiais atuais reservam a redistribuição comercial de certos dados e derivados sem permissão escrita. Não encontramos autorização específica da malha HRA. O ADR 0004 continua aplicável, inclusive aos agregados `united-male` e `united-female`, que contêm objetos Allen nos crosswalks. O 07A consultou apenas metadados e crosswalks desse grupo. Uma futura fonte cerebral independente requer decisão explícita e auditoria própria. [Brain, Male v1.4](https://doi.org/10.48539/HBM538.NKCT.649) · [Termos Allen](https://alleninstitute.org/legal/terms-use) · [ADR 0004](../adr/0004-encefalo-bloqueado-por-licenca.md)

### Cobertura por sistema e lacunas

| Sistema | Disponibilidade prioritária | Limites ou candidatos independentes |
| --- | --- | --- |
| Tegumentar | Pele masculina v1.4 publicada; pele feminina v1.5 disponível; camadas adiposas regionais no HRA. | A pele não corresponde a um atlas de anexos. A pele feminina constitui outra referência. |
| Esquelético | Pelve masculina v1.3 e feminina v1.3 (24 linhas cada), joelhos bilaterais (16 por lado), discos intervertebrais masculinos (50 linhas), esterno/manúbrio femininos. | Discos não substituem vértebras. Ausência de crânio, costelas abrangentes, mão, pé e ossos completos dos membros no recorte HRA v2.5. DBCLS como conjunto independente, NIH 3D como fonte focal. |
| Muscular | Nenhuma musculatura no recorte HRA. Atlas BodyParts3D 4.0 publicado no 07B.2: 398 estruturas, 326 músculos. | Faltam na distribuição o masseter, o temporal, os pterigóideos, os músculos da face (exceto o platisma), o reto do abdome, o oblíquo interno, o transverso do abdome, o quadrado do lombo, o latíssimo do dorso, o multífido e os interósseos dorsais do pé; lumbricais e interósseos da mão só como conjuntos. |
| Nervoso | Medula masculina v1.1 publicada; contraparte feminina. O catálogo inclui olhos como órgãos dos sentidos. | Encéfalo bloqueado. Nervos espinais, cranianos e periféricos exigem fontes específicas e validação. Partes nervosas do DBCLS são parciais e não formam uma rede completa. |
| Cardiovascular | Coração (17 linhas no masculino) e vasos HRA (123 linhas no masculino). | Descrição da entrada vascular masculina cita o feminino. Composição adiada até sanar a proveniência do arquivo e validar regiões/terminações. |
| Respiratório | Pulmões (72 linhas no masculino), traqueia, brônquio principal, laringe. | Conferir árvores brônquicas e sobreposição entre órgãos, troncos e o sistema. |
| Digestório | Boca, fígado (23), intestino delgado (12), pâncreas (6), omento, apêndice epiplóico. | Intestino grosso masculino usa dados de colonoscopia de terceiro. Modelo feminino traçado no referencial feminino. Estômago candidato DBCLS. |
| Urinário | Rins bilaterais, pelves renais, ureteres e bexiga masculina e feminina. | Evitar dupla visualização de cálices e papilas compartilhadas entre edições. Conferir posição/lado por objeto. |
| Endócrino | Pâncreas anatômico, com contexto endócrino e exócrino. | Sem sistema glandular completo no HRA v2.5. Suprarrenais e partes tireoidianas a qualificar em DBCLS. |
| Linfático e imunológico | Baço, timo e tonsilas palatinas. | Linfonodo Ce3D é referência local, com outra origem, sem evidência de rede ou localizações individuais em VHM. |
| Reprodutor | Próstata masculina; útero, tubas e ovários no VHF. | Placenta e mamas têm fontes adicionais e estão em verificação. Sem combinação direta de corpos masculino e feminino. |

Exemplos verificados no índice IS-A atual do DBCLS incluem fêmur `FMA9611/BP8921`, úmero `FMA13303/BP9192`, terceira vértebra cervical `FMA12521/BP9108`, sacro `FMA16202/BP9174`, primeiro metatarso direito `FMA24507/BP8230`, porção ascendente do trapézio `FMA32555/BP8226`, cabeça curta do bíceps braquial `FMA37682/BP9154`, estômago `FMA7148/BP7926`, suprarrenal `FMA9604/BP9015`, próstata `FMA9600/BP8469` e pele `FMA7163/BP9115`. Uma linha do índice é evidência de representação cadastrada, não confirmação de uma malha atômica. Para a primeira aquisição regional, consultar também os índices de elementos e compostos. [Índice IS-A DBCLS](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_parts_list_e.txt)

## Referencial, critérios e pipeline

O BioScale usa metros, com +Y superior e +Z anterior no referencial nativo da pele HRA. A pele v2/v3 e a medula já adotam a Eq. do ADR 0001. A matriz modelo → corpo no HRA é `M = Mglobal · Mlocal`, com cada etapa `T · Rx · Ry · Rz · S`. Converter translações declaradas para metros antes da multiplicação. A transformação para as Scene Units da pele é `inverse(Mpele) · Mmodelo`. A pelve v1.3, da mesma referência VHM, passou com a identidade e sem ajustes de câmera ou modelo para posicioná-la. O sinal X da lateralidade deve ser checado com rótulos e landmarks já verificados, sem inferir da posição na tela.

1. **Integração direta.** Mesmo referencial, espécime/variante compatíveis, transformação relativa igual à identidade com tolerância numérica de 10⁻⁹ nos elementos, converter unidades pelo padrão documentado, GLB validado e posições finitas; dimensões do arquivo conferidas com as do grafo dentro de 10⁻⁶ m nas comparações de versões HRA. Essas tolerâncias são de dados e cálculo, sem significado de erro clínico.
2. **Integração com transformação validada.** Para o mesmo referencial com matriz relativa não trivial, verificar e reproduzir sua inversa, lateralidade, escala, ausência de reflexão não documentada, limites/landmarks e sobreposição nas três vistas. Para registrar conjuntos distintos, declarar o modelo resultante como referência composta, documentar fonte, método e resíduos por região. Estabelecer tolerâncias antes do ajuste a partir da resolução e da incerteza dos landmarks. Critério inicial de viabilidade para dados volumétricos conhecidos: pelo menos três landmarks não colineares no ajuste, três ou mais pontos independentes de verificação incluindo os dois lados, RMS até a maior dimensão de voxel da fonte menos resolvida e desvio máximo de duas vezes essa dimensão, mais avaliação de encaixe regional. Se a resolução ou os landmarks não puderem ser verificados, manter cenas independentes. Esse critério é técnico e proposto para pesquisa, sem alegação de validação anatômica especializada.
3. **Referência separada.** VHF, DBCLS, acervos clínicos e malhas sem relação espacial verificável ficam em suas próprias cenas. Bounding boxes ou semelhança visual sozinhas não autorizam fusão. Modelos estilizados, construídos por aproximação ou representativos de outro indivíduo recebem indicação explícita.

O script `scripts/assets/prepare-hra-asset.mjs` valida o GLB binário, hashes, transformações, dimensões e mapeamentos. O pipeline permanece sem dependências adicionais. O candidato da prova fixa hashes do GLB, grafo e crosswalk, exige uma correspondência unívoca para cada grupo declarado e verifica se um grupo encapsula malhas desenháveis. `--check` é somente leitura. `--output` permite produzir o GLB num destino local e rejeita substituir bytes diferentes. As entradas publicadas e seus comandos anteriores continuam disponíveis. A pelve conserva os bytes e nomes da fonte.

```text
node scripts/assets/prepare-hra-asset.mjs human-pelvis-reference 3d-vh-m-pelvis.glb graph.json crosswalk.csv --check
node scripts/assets/prepare-hra-asset.mjs human-pelvis-reference 3d-vh-m-pelvis.glb graph.json crosswalk.csv --output human-pelvis-reference.local.v1.glb
```

Adquirir os três arquivos na [entrada HRA v1.3](https://doi.org/10.48539/HBM384.SBWX.873) e no [objeto digital oficial](https://cdn.humanatlas.io/digital-objects/ref-organ/pelvis-male/v1.3/metadata.json). Atribuir Kristen Browne, Heidi Schlehlein, HuBMAP e os dados NLM. Antes de versionar uma cópia autorizada, registrar SHA-256 de fonte/saída, material, inventário semântico, licença, versão imutável, testes de regressão e relatório do Khronos glTF Validator. No 07A, a entrada `human-pelvis-reference` era uma candidata local, fora do AssetCatalog. No 07B.1 ela passou ao catálogo com os mesmos bytes (`human-pelvis-hra.v1.glb`, [ASSETS](../ASSETS.md)).

| Arquivo da prova | SHA-256 |
| --- | --- |
| GLB original e exportado | `5bfd2c34b62a7224796d50002bcdf9ded60ea11485a118351dfd1f19c6853e77` |
| Grafo espacial | `2810afff91ef975da80efe4720649371740b9c4488116bc34e701e6fba0c8e29` |
| Crosswalk | `05f1523a4c750a2121b37f352bbeeeddbe86ffbd071ec5daedc54fdbcaf0ee2b` |
| Metadados de proveniência | `763d019a4480c327bbb85b3e25b005df57a81bbddaef766795837aac22e84e1a` |

Usar GLB para web com recursos internos sempre que viável. Para glTF separado, validar dependências e paths antes de empacotar. Para OBJ do DBCLS, manter IDs de elementos, eixos e unidades comprovados na conversão e reconstruir conjuntos via manifesto, sem mesclar partes selecionáveis. STL preserva superfícies, semântica e unidades precisam de evidência externa. PLY pode transportar vértices/cores, mas também precisa de um crosswalk e um referencial explícitos. NIfTI, CT e RM são volumes que exigem trabalho de segmentação. Não normalizar cada órgão de uma composição anatômica separadamente. Preservar silhueta, landmarks e nomes em qualquer simplificação. Avaliar divisão por região/sistema e materiais compartilhados antes de compressão, LOD ou união de primitivas. Usar versões novas se houver alteração de bytes.

## Arquitetura e prova de conceito

O grafo mantém identidades científicas e relações. UBERON/FMA identificam termos, o AssetCatalog resolve versões e créditos, `SceneAsset` agrupa montagens por layer e liga objetos a nós. Um grupo recebe o nó do osso e os descendentes têm a mesma semântica até outro binding explicitamente mais específico. Por exemplo, a pelve foi mapeada a UBERON:0001270, sacro a UBERON:0003690, cóccix a UBERON:0001350, púbis a UBERON:0001275, ílio a UBERON:0001273 e ísquio a UBERON:0001274. O crosswalk também nomeia os lados e tecidos de submalhas. A prova seleciona a parte óssea agrupada em ílio, púbis e ísquio. Os lados não receberam nós distintos porque sua escolha como identidades públicas exige justificativa e termos apropriados. A separação da geometria foi preservada para essa decisão.

A prova foi planejada como construção local isolada e **tecnicamente validada**, com superfície, medula e pelve no mesmo Canvas. As 24 linhas do crosswalk coincidem com os 24 nomes de nó, dos quais 14 contêm malhas. Foram medidos 37.151 vértices e 73.862 triângulos, um material, sem texturas. O Khronos glTF Validator 2.0.0-dev.3.10 retornou zero erros/avisos e duas sugestões de `bufferView.target`. Os limites são 283,530 × 218,486 × 172,846 mm. Em ambas as versões da pele, 153 vértices amostrados das 14 malhas ficaram dentro do volume pelos três testes de paridade de raios. O teste de volume e a inspeção visual são verificações de coerência espacial, sem medida de precisão clínica.

A pele opaca bloqueou o picking. A camada transparente permitiu cliques independentes nos cinco grupos, com o destaque limitado ao selecionado e restauração do anterior. O isolamento da camada da pelve reduziu o render para 14 draw calls sem desmontar geometrias cacheadas. Isolamento de um osso dentro do mesmo conjunto exigiria uma camada nessa granularidade ou uma extensão justificada de visibilidade. As jornadas e o mecanismo de navegação não mudam ao adicionar mapas de objetos.

Em Chrome 158/WebGL 2, produção local, 1440×900/DPR 1, ANGLE D3D11 na RTX 3050 Laptop física, a cena corpo + medula + pelve apresentou 45 draw calls, 232.712 vértices, 463.352 triângulos, 45 geometrias, uma textura, dois programas iniciais e sete materiais montados. O ensaio anterior do corpo + medula registrara 31 draw calls e 389.490 triângulos. A diferença de 14 draw calls e 73.862 triângulos corresponde ao GLB medido. O arquivo da pelve transferiu 1.142.088 B a frio em 67 ms, e zero bytes após recarga com cache. Disponibilidade total da cena em 973 ms a frio e 562 ms em recarga. Heap após coleta solicitada de 29.453.721 B. Raycast de 31 raios centrais contra a pelve isolada em mediana de 0,4 ms, com 16 interseções. O raycast amostra o custo contra a malha, sem medir latência completa do clique. Um contexto, sem perdas, zero frames em 2 s de repouso, Canvas idêntico nos testes de interação.

Os números cobrem esta amostra em uma estação. Por projeção, com uma primitiva visível por estrutura, cem ou mil estruturas podem acrescentar cerca de cem ou mil draw calls em um passe, conforme agrupamento e culling. Transparência acrescenta ordenação e sobreposição de pixels. No 07A, a composição solicitava os assets da cena mesmo com a layer oculta. O 07B.1 acrescentou layers inicialmente ocultas (`VisualLayer.initiallyHidden`), cujos assets só são montados e baixados quando a layer é mostrada. Isso torna carregamento seletivo por inclusão de conjunto um ponto de medição para 07E. `getObjectByName` por binding, clones de materiais por identidade, raycast de geometrias e retenção por URL exigem orçamento e amostras reais no 07F; nenhum ganho de BVH ou batching foi presumido. Começar com partições de dados coerentes e só introduzir otimizações quando o perfil demonstrar o gargalo. [ADR 0010](../adr/0010-fundacao-expansao-anatomica.md)

## Situação após o Bloco 07B.1

**Corpo humano (HRA, referencial do VHM).** Duas layers na cena `human`, ocultas de início até o Bloco 08 e dentro da pele desde o 09: "Pelve e joelhos HRA (amostra)" (pelve v1.3 e joelhos esquerdo e direito v1.2) e "Discos intervertebrais HRA" (v1.0). Os arquivos são os oficiais, com identidade de transformação verificada pelo script; só o arquivo dos discos tem seis normais nulas corrigidas. O "joelho" do HRA traz fêmur, tíbia, fíbula e patela inteiros, menisco, cartilagem articular e marcos de superfície. Não há crânio, coluna óssea, costelas, cintura escapular, membros superiores, mãos nem pés no HRA v2.5 masculino: a layer é uma amostra, não um esqueleto.

**Atlas esquelético (BodyParts3D 4.0, outro indivíduo e outro referencial).** Cena `skeletal-system`, 198 ossos em nove regiões: crânio 22, coluna vertebral 24 (C1–L5), caixa torácica 25 (24 costelas e o esterno, este feito de três elementos), cintura escapular 4, pelve óssea 3 (ossos do quadril e sacro), braços e antebraços 6, mãos 54, coxas e pernas 8, pés 52. Faltam o cóccix, o hioide e os seis ossículos da audição (198 + 8 = 206). Cartilagens, ligamentos e discos não entram na contagem. Cada osso é uma malha selecionável com o termo FMA do índice DBCLS; nenhum composto é desenhado junto com seus elementos. As articulações aparecem só como relações espaciais entre ossos; não há malhas de cápsula ou ligamento.

**Sem sobreposição.** As duas referências não são registradas: não há transição espacial entre elas. A navegação é um atalho declarado pela relação `human has_part skeletal-system`, com rótulos que anunciam o outro modelo anatômico. Detalhes, hashes e métricas: [ASSETS](../ASSETS.md) e [ADR 0011](../adr/0011-exploracao-esqueletica-duas-referencias.md).

## Situação após o Bloco 07B.2

**Atlas muscular (BodyParts3D 4.0, mesmo modelo do atlas esquelético).** Cena `muscular-system`, 398 estruturas selecionáveis em 15 camadas e 11 regiões. A seleção vem do índice IS-A: conceitos *muscle organ*, *head of muscle organ* e *zone of muscle organ*, mais partes do trapézio, conjuntos de músculos da mão, levantadores das costelas, intertransversários cervicais e o tendão do calcâneo. Cada malha é o conceito FMA mais específico do elemento.

São contados **326 músculos**: 295 com malha própria e 31 representados só por cabeças ou porções, como bíceps, tríceps, deltoide, gastrocnêmio e quadríceps. Não entram na contagem 42 cabeças, 39 porções, 20 conjuntos e 2 tendões. A profundidade só aparece onde o FMA a declara: no antebraço e no dorso, em camadas próprias. Critérios, ausências e hashes estão em [ASSETS](../ASSETS.md); as decisões, no [ADR 0012](../adr/0012-atlas-muscular-bodyparts3d.md).

**Mesmo referencial que o atlas esquelético.** Os ossos baixados do arquivo IS-A e do PART-OF têm vértices e faces idênticos. Os OBJ diferem só em dois comentários, o ID de representação e a lógica de montagem.

## Composição musculoesquelética (Bloco 07B.3)

A composição está disponível em `/explore/musculoskeletal-system`. Reutiliza
24 GLBs, com duas partições de controles. São dois sistemas e oito regiões
de apresentação: cabeça e pescoço, tórax e abdome, dorso e coluna, ombros e
membros superiores (exceto mãos), mãos, pelve e quadril, coxas e pernas, pés.
As métricas experimentais abaixo pertencem ao 07B.2. [ADR 0013](../adr/0013-composicao-musculoesqueletica.md)

A conferência do 07B.3 comparou os 13 OBJ esqueléticos presentes nas duas
aquisições locais. Linhas de vértices e faces coincidiram nos 13. Os comandos
de exportação preservam o posicionamento e a lateralidade. Na escápula direita,
a projeção sobre a normal anterior do plano escapular separou subescapular
(+9,5 mm) de infraespinal (−11,3 mm). Esses valores descrevem os centróides do
modelo de referência.

| Região combinada | Coerência e limites da composição |
| --- | --- |
| Cabeça e pescoço | Crânio e mandíbula enquadram as estruturas visíveis. Hioide, ossículos, masseter e temporal estão ausentes. |
| Tórax e abdome | Costelas, esterno e músculos torácicos podem ser comparados com e sem transparência. Intercostais são sob demanda e parte da parede abdominal está ausente. |
| Dorso e coluna | As vértebras e as três camadas musculares do dorso compartilham o eixo do tronco. O latíssimo e o multífido estão ausentes. |
| Ombros, braços e antebraços | Posição do manguito conferida no plano escapular. Ossos do braço e antebraço são uma única camada; profundidade do antebraço depende da classificação FMA. |
| Mãos e pés | Os pequenos alvos podem exigir zoom em tela estreita. O seletor textual por camada permite consultar mãos e pés por nome. Alguns grupos vêm agregados pela fonte. |
| Pelve e quadril | Os glúteos se organizam em torno dos ossos do quadril e do sacro. O cóccix está ausente do atlas independente. |
| Coxas e pernas | A posição relativa do quadríceps, gastrocnêmio, tíbia e fêmur segue a referência. O tendão do calcâneo mantém identificação própria. |

Na RTX 3050 Laptop a composição inicial solicitou 20 GLBs, transferiu
31.835.191 B e desenhou 500 primitivas. A revelação das quatro camadas
opcionais elevou o total a 52.063.377 B transferidos e 596 primitivas.
Os 24 arquivos somam 69.710.184 B em disco. Esse orçamento foi medido
no Chrome 158 com WebGL 2 e ANGLE/D3D11. A sessão de memória sem o
instrumentador 3D preservou os buffers da baseline após o aquecimento,
com crescimento residual de 1,40 MB no heap V8 em 120 trocas de rota.
A comparação de snapshots associou parte do crescimento a código compilado
e às entradas de Performance e histórico do navegador.

**Compatibilidade (fato verificado).** Ossos e músculos vêm do mesmo modelo de corpo inteiro e do mesmo referencial. Sete ossos têm vértices e faces idênticos nos arquivos IS-A e PART-OF.

| Propriedade | Ossos e músculos |
| --- | --- |
| Transformação | `[X, Z, −Y] / 1000`, sem translação |
| Unidade | metro |
| Eixos | +Y para cima, +Z para a frente |
| Lado direito do corpo | x < 0 (úmero direito com centróide em x = −0,184 m) |

Não é preciso registro, landmark nem ajuste.

**Relações espaciais conferidas (medido, sem ajuste).** Catorze relações músculo–osso esperadas conferem, por exemplo:
- bíceps anterior e tríceps posterior ao úmero;
- subescapular no lado costal da escápula, e infraespinal no lado dorsal;
- gastrocnêmio posterior e tibial anterior anterior à tíbia;
- glúteo máximo posterior ao osso do quadril.

Na composição de validação, o esqueleto aparece inteiro dentro da musculatura transparente.

**Custo da composição (medido).** Os nove GLBs esqueléticos foram injetados na cena muscular só no navegador de teste, sem mudar o produto. Medido em produção na RTX 3050 física, a 1440 × 900:

| Composição | Draws | Triângulos | Quadros/s | CPU de `gl.render` p95 |
| --- | ---: | ---: | ---: | ---: |
| Músculos, camadas iniciais | 302 | 1,32 mi | 129 | 1,7 ms |
| + esqueleto | 500 | 1,83 mi | 122 | 2,5 ms |
| + esqueleto, músculos transparentes | 500 | 1,83 mi | 122 | 2,5 ms |
| Todas as camadas + esqueleto | 596 | 2,92 mi | 124 | 3,0 ms |

O heap ficou em 150 MB após a coleta.

**Orçamento de carga (medido).** A primeira visita transfere 8,3 MB do esqueleto e 23,5 MB dos músculos nas camadas iniciais; as camadas sob demanda somam mais 20,2 MB. Uma cena composta reutilizaria as mesmas URLs imutáveis, e o que já está em cache transfere 0 B.

**Projeção, não medida:**
- em GPU móvel, 500 a 600 draws e até 2,9 milhões de triângulos podem não manter a taxa medida no desktop;
- se cada osso clonar o próprio material para o destaque, como hoje, serão cerca de 500 materiais, com o mesmo programa.

**Contratos atuais.**
- Uma cena composta cabe no `SceneDefinition` sem mudança: os mesmos assets já são compartilhados entre cenas, como a medula, e os nós de ossos e músculos já existem.
- Há dois riscos:
  - 24 camadas (9 de ossos e 15 de músculos) tornam o painel longo;
  - os músculos ocultam os ossos no picking. A transparência e o isolamento atuais resolvem isso, mas em celular as estruturas finas pedem zoom.
- Relações de origem e inserção músculo–osso não existem no grafo. Exigem fonte específica por músculo e não podem ser inferidas da proximidade geométrica.

**Lacunas.**
- Ausências do BodyParts3D: masseter, temporal, músculos da face, reto do abdome, oblíquo interno, transverso do abdome, quadrado do lombo e latíssimo do dorso; cóccix, hioide e ossículos.
- Não há malhas de cartilagem, cápsula, ligamento nem fáscia, exceto o tendão do calcâneo.

## Plano de implementação

| Bloco | Entrega e ordem | Dependências e portões |
| --- | --- | --- |
| **07B — Skeletal & Muscular Exploration** | Primeiro pelve, depois joelhos bilaterais e discos masculinos, com avaliação de duplicatas e cobertura por região. Para o atlas ósseo amplo, verificar crânio, coluna, caixa torácica, membros, mãos, pés e articulações no DBCLS. Começar musculatura em região curta, por exemplo cintura escapular ou quadril, medindo profundidade e tendões. | Recomenda-se separar 07B em integração esquelética HRA e pesquisa/atlas musculoesquelético em referencial independente. Apoia-se em conjuntos licenciados com proveniência por parte; faltam dados HRA de músculo e os arquivos DBCLS não passaram por verificação geométrica de alinhamento. Preservar o índice individual em qualquer redução. |
| **07C — Nervous System Expansion** | Medula como base, revisar raízes e nervos disponíveis no crosswalk, depois testar subconjuntos periféricos do DBCLS e cranianos Dundee separadamente. Relacionar nervo, região e órgão sem inventar conectividade. | Encéfalo continua bloqueado. Exigir origem do modelo e comprovação das exceções de licença e de geometria antes de publicar um conjunto. |
| **07D — Internal Organs & Systems** | Começar com coração, pulmões/traqueia e rins do mesmo VHM, depois fígado, bexiga, órgãos digestórios, linfáticos, endócrinos e reprodutores em incrementos. Referência feminina em composição própria. | Conferir compartilhamentos nas extremidades, etiquetas laterais e overlaps. Resolver descrição dos vasos e origem do cólon masculino. Ativar somente pares realmente medidos. |
| **07E — Anatomical Integration** | Combinar conjuntos licenciados por região/sistema, com layers, seleção, visibilidade/isolamento e relações no painel. Manter SceneRegistry, Experience Engine, Canvas e navegação existentes. | Definir composição e carregamento seletivos após medições. Isolamento intra-asset e identificação lateral pública dependem de necessidade e de mapeamento confirmado. |
| **07F — Anatomical Validation & Optimization** | Medir cold/cache, heap, draw calls, picking, falhas/retry, desmontagem, repouso e transições em dev e produção. Cobrir desktop 1440×900 e 1920×1080 e mobile 390×844 e 360×800, teclado, leitor de tela, toque e movimento reduzido. Planejar revisão científica das poses e landmarks. | Usar GPU física, indicar emulação e fontes. Publicação requer hashes, fonte individual, geometria verificável, zero regressão no grafo, Canvas, dez cenas e três jornadas. Fixar orçamento a partir de amostras representativas e validar clones isolados. |


## Base neuroanatômica

A [cobertura neuroanatômica](NEUROANATOMY.md) acrescenta SNC medular no referencial HRA e os recortes encefálico e orbitário BodyParts3D. Os inventários declarativos distinguem níveis medulares, estruturas macroscópicas, cavidades e ramos. O mesmo referencial BodyParts3D permite avaliar futuramente relações espaciais com os atlas esquelético e muscular. A passagem entre HRA e BodyParts3D usa navegação explícita. O encéfalo HRA permanece bloqueado pelo processo de licenciamento.

## Continuidade anatômica

A composição pública da cabeça confirma o reuso regional BodyParts3D no [ADR 0015](../adr/0015-integracao-neuroanatomica-regional.md). Os itens do encéfalo HRA permanecem bloqueados. O [planejamento do Bloco 07D](PREPARACAO-07D.md) reúne fontes documentadas e critérios de qualificação de órgãos por sistema e referencial.

## Continuidade do inventário de órgãos

Os 24 objetos HRA selecionados, os elementos DBCLS qualificados, as matrizes de compatibilidade, os recortes disponíveis e suas lacunas estão no [inventário do Bloco 07D](INTERNAL-ORGANS.md). A [preparação da integração global](PREPARACAO-07E.md) mantém referências masculinas, femininas e BodyParts3D independentes.

## Integração anatômica global

A [integração global](./GLOBAL-ANATOMY.md) preserva as três referências anatômicas e documenta cobertura, controles e limites. O [inventário global](./global-inventory.v1.json) distingue uso em cena de identidade geométrica.
