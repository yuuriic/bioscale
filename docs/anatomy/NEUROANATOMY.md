# Inventário neuroanatômico

O BioScale apresenta três contextos anatômicos novos. A medula segmentada pertence ao HRA masculino. Encéfalo e nervos orbitários vêm do BodyParts3D 4.0 e compartilham seu espaço adulto masculino. As medidas abaixo descrevem arquivos e seleção. A revisão científica especializada está pendente.

| Rota | Referência | Cobertura | Seleções | Camadas/GLBs |
| --- | --- | --- | ---: | ---: |
| `/explore/central-nervous-system` | Medula espinal HRA, masculina v1.1 | Quatro regiões medulares | 30 | 4 |
| `/explore/brain` | BodyParts3D 4.0 | Lobos, tronco, cerebelo, regiões internas e cavidades | 33 | 6 |
| `/explore/peripheral-nervous-system` | BodyParts3D 4.0 | Órbitas esquerda e direita; grupo bilateral de ramos ciliares curtos | 31 | 3 |

A composição medular abre com todas as regiões. O encéfalo abre com lobos, cerebelo e tronco. Estruturas internas e volumes ventriculares são carregados ao exibir essas camadas. As órbitas abrem com 30 alvos. Os ramos ciliares curtos são opcionais. As cores distinguem grupos e materiais de visualização. A seleção por camada usa a lista de estruturas existente e funciona com teclado. As superfícies opacas continuam a bloquear objetos posteriores. Transparência e isolamento permitem explorar sobreposições.

## Sistema central

| Região ou estrutura | Cobertura disponível | Limites |
| --- | --- | --- |
| Hemisférios esquerdo e direito | 4 lobos de cada lado | Os lobos são subpartes, sem segunda malha de hemisfério inteiro |
| Lobo frontal, parietal, temporal e occipital | Bilateral | Segmentação macroscópica DBCLS |
| Ínsula | Bilateral, camada interna | Sem subdivisões corticais |
| Cerebelo | Uma peça | Sem hemisférios, vérmis ou núcleos individualizados |
| Mesencéfalo, ponte e bulbo | Três peças no grupo do tronco | Sem núcleos ou tratos separados |
| Tálamo e hipotálamo | Tálamos bilaterais e hipotálamo único | Partes do diencéfalo |
| Hipocampo e amígdala | Bilaterais | Sem subdivisão individualizada |
| Núcleos da base | Caudado, putâmen e globo pálido de cada lado | Cobertura parcial |
| Corpo caloso | Uma peça | O volume macroscópico não descreve trajetórias de fibras |
| Sistema ventricular | Ventrículos laterais, terceiro e quarto ventrículos e aqueduto | Volumes dos espaços; sem fluxo simulado |
| Medula cervical | C1 a C8 | 8 segmentos HRA |
| Medula torácica | T1 a T12 | 12 segmentos HRA |
| Medula lombar | L1 a L5 | 5 segmentos HRA |
| Medula sacral | S1 a S5 | 5 segmentos HRA |
| Segmento coccígeo, cone medular, raízes, tratos, substância branca e cinzenta | Sem malhas próprias qualificadas | O artefato HRA contém apenas os 30 segmentos declarados |

Segmentos medulares e níveis vertebrais são estruturas diferentes e podem ter posições distintas. As cores dos segmentos não indicam substância branca ou cinzenta. O identificador de medula do BodyParts3D FMA:7647 resolve no arquivo oficial para FJ1737, canal central. O elemento foi excluído da representação do órgão. O encéfalo usa segmentação de atlas, com resolução geométrica limitada pela distribuição simplificada. A preparação não consumiu neuroimagem bruta, parâmetros de voxel nem espaços MNI, RAS ou LPS.

## Sistema periférico

| Região | Cobertura disponível | Lacunas |
| --- | --- | --- |
| Cabeça e pescoço | Órbitas bilaterais com IV, ramos do III, divisão oftálmica V1 e seus ramos, gânglios e ramos ciliares | Sem representação cervical neste recorte |
| Coluna | Nenhum segmento periférico qualificado | Nervos espinais regionais, raízes dorsais e ventrais, gânglios sensitivos e ramos dorsais e ventrais |
| Tronco | Nenhum | Inclui frênico e intercostais |
| Membros superiores | Nenhum | Plexo braquial, axilar, musculocutâneo, radial, mediano e ulnar |
| Membros inferiores | Nenhum | Femoral, obturatório, isquiático, tibial e fibular comum |
| Plexos | Nenhum plexo neste recorte | Cervical, braquial, lombar, sacral e coccígeo |
| Autonômico | Gânglios ciliares e grupo bilateral de ramos ciliares curtos | Sem troncos ou gânglios simpáticos, nervos esplâncnicos, plexos autonômicos ou entéricos |

| Craniano | Malhas qualificadas no atlas publicado |
| --- | --- |
| I · Olfatório | Ausente. Filetes periféricos, bulbo e trato central exigem identificação separada |
| II · Óptico | Fora do recorte periférico. A via óptica é extensão do SNC |
| III · Oculomotor | Ramos superior e inferior, dos dois lados. Sem nervo inteiro |
| IV · Troclear | Dois segmentos nomeados, direito e esquerdo. Um par representado parcialmente |
| V · Trigêmeo | V1 bilateral e ramos; sem tronco, V2 ou V3 |
| VI · Abducente | Ausente |
| VII · Facial | Ausente |
| VIII · Vestibulococlear | Ausente |
| IX · Glossofaríngeo | Ausente |
| X · Vago | Ausente |
| XI · Acessório | Ausente |
| XII · Hipoglosso | Ausente |

O critério de contagem é uma seleção por identidade mapeada, com elementos da mesma identidade em uma malha quando apropriado. Há dois segmentos do IV, duas divisões V1, 24 ramos unilaterais (quatro de III e vinte de V1), dois gânglios e um grupo bilateral de ramos curtos. O grupo é um alvo com dois elementos de origem. A contagem de nervos nomeados é dois, um de cada lado para o IV, com trajetos parciais. Ramos, divisões e gânglios são contabilizados à parte. Nenhum dos 31 pares espinais foi publicado. Os manifestos identificam FMA, BP/FJ, lateralidade, arquivos e hashes para todos os recortes DBCLS e UBERON do crosswalk para os segmentos HRA.

## Fontes e licenciamento

| Candidato | Licença | Disponibilidade e decisão |
| --- | --- | --- |
| BodyParts3D 4.0 IS-A e PART-OF, OBJ 4.0_obj_99 | CONFIRMED | PARTIAL. A licença oficial CC BY 4.0 cobre os OBJ usados e a distribuição de derivados com crédito, inclusive em uso comercial. Os OBJ oficiais declaram versão 4.0 e apontam para a licença. Arquivos ZIP e índices identificados no manifesto |
| HRA medula masculina v1.1 | CONFIRMED | AVAILABLE. CC BY 4.0, Kristen Browne e Heidi Schlehlein, HRA/HuBMAP. Regiões derivadas do GLB já registrado. Dados do Visible Human Project por cortesia da NLM |
| HRA encéfalo masculino/feminino | PARTIALLY_CONFIRMED | BLOCKED. O catálogo atual declara CC BY 4.0. A cadeia de direitos sobre a geometria Allen não foi confirmada por autorização específica |
| NIH 3D, espelho HRA 20960 | PARTIALLY_CONFIRMED | BLOCKED. A página remete à mesma proveniência. O espelho não resolve a cadeia de direitos |
| NIH 3D 3DPX-000761, 021160, 003765 | UNCERTAIN | PARTIAL. Candidatos com proveniência ou termos específicos insuficientemente verificados para esta entrega. Nenhum arquivo adquirido |
| BigBrain / BigBrainWarp | PARTIALLY_CONFIRMED | PARTIAL. As ofertas incluem volumes histológicos e derivados próprios. A qualificação exigiria licença e escala da geometria derivada específica, cadeia de reconstrução e recorte |
| Julich-Brain v2.4 EBRAINS | INCOMPATIBLE | BLOCKED. A distribuição v2.4 avaliada declara CC BY-NC-SA 4.0 |
| OpenNeuro e FreeSurfer | PARTIALLY_CONFIRMED | PARTIAL. Ferramenta ou política de depósito não qualifica geometria derivada individual. Nenhum conjunto segmentado foi selecionado |
| Z-Anatomy | UNCERTAIN | BLOCKED para aquisição neste bloco. Mantidas as pendências por submodelo e terceiros |
| Open 3D Model / AnatomyTOOL, plexo braquial | PARTIALLY_CONFIRMED | PARTIAL. Candidato para investigação em referencial independente. Os índices divulgam CC BY-SA para geometria, com proveniência e termos a conferir por entrada e textura |

Fontes primárias. [DBCLS, downloads e índices](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), [DBCLS, licença](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), [DBCLS, release 4.0](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/release_4.0.html), [artigo BodyParts3D](https://doi.org/10.1093/nar/gkn613), [HRA ScM v1.1](https://doi.org/10.48539/HBM575.VDJW.494), [HRA encéfalo masculino v1.4](https://doi.org/10.48539/HBM538.NKCT.649), [termos Allen](https://alleninstitute.org/legal/terms-of-use), [NIH 3D espelho](https://3d.nih.gov/entries/20960), [BigBrain](https://bigbrainproject.org/maps-and-models.html), [Julich-Brain v2.4](https://search.kg.ebrains.eu/instances/Dataset/5249afa7-5e04-4ffd-8039-c3a9231f717c), [AnatomyTOOL](https://anatomytool.org/content/open3dmodel-brachial-plexus-english-labels). Referências educacionais nos nós. [OpenStax SNC](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system), [OpenStax SNP](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-4-the-peripheral-nervous-system), [NCBI Bookshelf, órbita](https://www.ncbi.nlm.nih.gov/books/NBK531490/).

## Referenciais e preparação

| Combinação | Classificação | Evidência |
| --- | --- | --- |
| SNC medular com medula e corpo HRA | SAME_REFERENCE | Região derivada com identidade espacial, posições e matrizes idênticas ao GLB oficial em uso |
| Encéfalo com órbitas DBCLS | SAME_REFERENCE | Mesma distribuição oficial 4.0, mesmos eixos de origem e a mesma matriz sem translação |
| Encéfalo e órbitas com esqueleto, músculos ou composição DBCLS | SAME_REFERENCE | Versão, eixos, lateralidade e política de transformação comuns aos manifestos. Isto estabelece referencial compartilhado, com revisão anatômica ainda pendente |
| Medula ou corpo HRA com encéfalo ou órbitas DBCLS | INDEPENDENT_REFERENCE | Espaços de origem distintos, sem registro validado |
| BodyParts3D com Open 3D Model / AnatomyTOOL | UNKNOWN | Não há matriz de registro ou recorte de origem qualificado |
| Medula HRA com tecido, neurônio e escalas inferiores | INDEPENDENT_REFERENCE | Contextos didáticos de representações diferentes. A reconstrução NeuroMorpho.Org é um motoneurônio de rato |

Não existe fusão pública neuro-musculoesquelética. Para o 07C.3, verificar limites e trajetos orbitários usando landmarks, incluir os custos de transparência e de picking em malhas finas e qualificar a cobertura periférica adicional antes de ampliar a composição. Proximidade espacial não estabelece inervação.

- [Manifesto DBCLS](bodyparts3d-nervous-system.v1.json). O pipeline usa o empacotador OBJ existente. As entradas necessárias são os 90 membros listados exclusivamente nos ZIPs oficiais. Extraia-os para o diretório de origem usando o nome listado e confirme o SHA-256 de cada arquivo. `node scripts/assets/prepare-bodyparts3d-skeleton.mjs <diretório-dos-OBJ> --manifest docs/anatomy/bodyparts3d-nervous-system.v1.json [--check]`. Transformação em metros `[X,Z,-Y]/1000`. Não há normalização por objeto. Cores e normais foram preparadas para visualização. Os triângulos da distribuição, já reduzida pelo DBCLS, foram preservados.
- [Manifesto HRA](hra-spinal-regions.v1.json). `node scripts/assets/prepare-hra-spinal-regions.mjs [--check]`. Asset fonte rastreado no repositório com hash, crosswalk oficial pinado, transformação identidade. Posições, normais e índices são copiados sem transformação. As cores por região substituem as cores de vértice originais. Os 50 GLBs anteriores preservam suas URLs.
- Evidências dos 13 artefatos. Khronos glTF Validator 2.0.0-dev.3.10 registrou zero erros, avisos, informações ou hints. Os comandos `--check` reproduziram os SHA-256. Os testes com GLTFLoader confrontam os objetos do catálogo, os identificadores e a geometria medular.


## Orçamento e medições de produção

O recorte mantém os assets novos fora das cenas anteriores. Para a abertura fria de cada rota nova, o orçamento é de até 4 MB de GLB descomprimido. As camadas internas e os ramos ciliares são carregados separadamente. Os arquivos completos somam 6.970.092 bytes, 197.388 vértices e 359.830 triângulos em 13 GLBs.

| Contexto inicial | GLBs | Bytes dos GLBs | Transferidos a frio com compressão HTTP | Draw calls | Triângulos |
| --- | ---: | ---: | ---: | ---: | ---: |
| SNC medular | 4 | 338.536 | 265.313 | 30 | 16.358 |
| Encéfalo externo | 4 | 3.558.472 | 2.940.062 | 12 | 182.392 |
| SNP orbitário | 2 | 700.356 | 560.487 | 30 | 34.832 |
| SNP com ramos ciliares opcionais | 3 | 731.520 | 584.416 | 31 | 36.072 |

Medição local em Next.js de produção, Chrome e WebGL 2 via NVIDIA RTX 3050 Laptop, 1440 × 900. O atlas periférico transferiu zero bytes de GLB ao recarregar com cache HTTP. As amostras de repouso sem interação registraram zero novos frames em 1,5 s. O custo da rotação periférica, medido em 29 quadros durante entrada CDP, teve p95 de 0,90 ms de submissão CPU e 2,23 ms de GPU. O espaçamento p95 de 47,5 ms inclui a cadência do ensaio. Uma alternância de transparência observou 61,7 ms de CPU em uma única amostra. Os resultados descritos não caracterizam a distribuição de latência entre dispositivos.

O ensaio mínimo pós-aquecimento mediu 400 trocas. O heap V8 foi de 13.089.796 para 14.167.804 bytes, com pico intermediário de 15.079.176 bytes seguido de redução. O armazenamento de buffers variou −381 bytes no mesmo intervalo. Os snapshots não mostraram nós destacados do DOM. A atribuição causal do crescimento residual permanece inconclusiva. O teste de toque mostrou que acertar o nervo troclear pode exigir tentar outra parte da malha em tela pequena. A lista semântica continua disponível após abrir a camada correspondente. Os ensaios móveis usaram emulação em Chrome.
