# BioScale · Recuperação celular e subcelular

**14 de dezembro de 2026 • Blocos 04–06 • Parecer técnico APPROVED_WITH_LIMITATIONS**

A [prévia celular](http://127.0.0.1:3182/scientific/soma) recupera quatro esquemas existentes e oferece uma [comparação experimental HeLa](http://127.0.0.1:3182/scientific/hela) com quatro superfícies e 700 cortes de segmentação. As duas vistas de [6KE9](https://www.rcsb.org/structure/6KE9) continuam no mesmo referencial. O [motoneurônio espinal humano](http://127.0.0.1:3182/scientific/motoneuronio) permanece **BLOCKED** para reconstrução. As revisões científica especializada, didática e estética continuam pendentes.

| Antes da correção de seleção | Depois, na mesma orientação |
| --- | --- |
| ![O núcleo opaco encobre o nucléolo marcado na lista](evidence/cellular-recovery/hela-antes.webp) | ![A seleção do nucléolo revela sua superfície](evidence/cellular-recovery/hela-depois.webp) |

## Escopo, histórico e decisão

A worktree `codex/cellular-subcellular-recovery` parte de `493caac109c63c6cce14321a54cb370091903423`. Ela contém a [recuperação dos blocos 06–08](BLOCKS-06-08-RECOVERY.md) em `3d691ff` e `69bf225` e a [qualificação SM01–SM10](SCIENTIFIC-MODEL-RECOVERY.md) de `3dd8274` e `493caac`. Os quatro checkpoints foram verificados. O [registro de retomada](CELLULAR-RECOVERY-PROGRESS.md) descreve o cache, o que foi validado e os marcos seguintes.

A prévia SM tinha quatro destinos, com o bloqueio humano, duas vistas moleculares e o comparativo animal. O acervo principal já incluía nove GLBs de soma e núcleo e dois de cromatina e cromossomo. O adaptador traz esses onze arquivos para a prévia sem copiá-los. O total passa a nove destinos e de três a dezoito GLBs permitidos pelo servidor da prévia. Cada modelo é carregado ao entrar na respectiva vista, conforme as camadas visíveis.

**Limite de entrega.** As mudanças funcionais estão na prévia científica isolada. Os quatro GLBs novos ficam em `public`, sem registro de cena na aplicação principal. As rotas históricas `/explore` e `/guided` ainda têm NMO_32021, 1KX5 e 355D na base desta branch. A trajetória humana pública precisa de integração e revisão antes de uso didático. Nenhuma alteração em BioWave, logotipo, câmera compartilhada, motor, grafo, catálogo global, assets anatômicos ou jornada de 14 etapas. Não houve merge, rebase, cherry-pick, publicação ou início do Bloco 10.

## Inventário e decisão por representação

A classificação se refere ao uso indicado na prévia. APPROVED indica verificação técnica no escopo indicado. APPROVED_WITH_LIMITATIONS exige conservar as ressalvas. BLOCKED indica dados ou validação insuficientes. REJECTED indica uso inadequado para esta finalidade.

| Estrutura | Situação inicial e entrega | Parecer |
| --- | --- | --- |
| Neurônio humano | O alvo do roteiro é um motoneurônio espinal individual. Etapa textual sem GLB. Dados corticais ou de cultura não atendem ao alvo. | BLOCKED |
| Motoneurônio de rato | [NMO_32021](https://neuromorpho.org/neuron_info.jsp?neuron_name=Alvarez-Control-Cell-1), reconstrução SWC de rato Wistar, medula lombar. Milímetros, axônio parcial, CC BY 4.0 segundo o manifesto anterior. Acesso por comparação explícita. | APPROVED_WITH_LIMITATIONS para comparação, REJECTED para a sequência humana |
| Corpo celular | [Soma](http://127.0.0.1:3182/scientific/soma) BioScale com seis arquivos, cinco camadas e processos proximais. Recuperado como corte esquemático sem escala. | APPROVED_WITH_LIMITATIONS |
| Núcleo | [Esquema](http://127.0.0.1:3182/scientific/nucleo) de intérfase, envelope aberto, três camadas. Também há uma máscara e uma superfície de outra linhagem, HeLa. | APPROVED_WITH_LIMITATIONS |
| Nucléolo | Esquema selecionável no núcleo e classe segmentada no campo HeLa. A seleção revela o interior. | APPROVED_WITH_LIMITATIONS |
| Membrana plasmática | Camada de superfície esquemática junto aos prolongamentos. HeLa tem somente cortes da classe pm. | APPROVED_WITH_LIMITATIONS |
| Mitocôndrias | Esquema no soma e superfície agrupada por classe em HeLa, com cortes. Sem reconstrução de cristas ou do genoma mitocondrial. | APPROVED_WITH_LIMITATIONS |
| Ribossomos | Os 1.092 marcadores do RER já existiam. Não constituem partículas experimentais individuais. | APPROVED_WITH_LIMITATIONS no esquema |
| Retículo rugoso | Esquema da substância de Nissl. Os cortes HeLa mostram RE sem classificação entre rugoso e liso. | APPROVED_WITH_LIMITATIONS |
| Retículo liso | Sem classe específica validada no campo e sem cena própria prevista. | BLOCKED como classe separada |
| Golgi | Camada esquemática, superfície e cortes comparativos do campo HeLa. | APPROVED_WITH_LIMITATIONS |
| Lisossomos | Não constavam das cenas. Segmentações externas de U2-OS seriam outra amostra. | BLOCKED para integração neste campo |
| Peroxissomos | Mesma restrição de amostra e de escopo dos lisossomos. | BLOCKED para integração neste campo |
| Citoesqueleto | Sem cena prevista ou reconstrução validada nesta aquisição para esta entrega. | BLOCKED para expansão |
| Cromossomo | [Modelo condensado](http://127.0.0.1:3182/scientific/cromossomo) conservado como comparação de célula em divisão. | APPROVED_WITH_LIMITATIONS como esquema, REJECTED como estado usual do neurônio maduro |
| Cromatina | [Territórios esquemáticos](http://127.0.0.1:3182/scientific/cromatina) na intérfase. A classe chrom em HeLa permite consultar cortes, sem identificação de cromossomos. | APPROVED_WITH_LIMITATIONS |
| Nucleossomo | [6KE9](http://127.0.0.1:3182/scientific/nucleossomo) com histonas humanas recombinantes e DNA telomérico em partícula reconstituída, difração a 2,22 Å. Escala de exibição em nm. | APPROVED_WITH_LIMITATIONS |
| DNA | [Mesma conformação ligada](http://127.0.0.1:3182/scientific/dna), duas fitas de 145 bases, ocultação das histonas. Não identifica o telômero de uma célula específica. | APPROVED_WITH_LIMITATIONS |

Bases do inventário e da interpretação didática incluem [ASSETS](../ASSETS.md), [arquitetura](../ARCHITECTURE.md), [UTHealth](https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html), [OpenStax, organização eucariótica](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells), [sistema de endomembranas](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins) e [Cremer e Cremer](https://pubmed.ncbi.nlm.nih.gov/20300217/). O inventário físico e a licença [CC0 do arquivo PDB](https://www.wwpdb.org/about/usage-policies) estão detalhados na recuperação SM. A [API do PDBe](https://www.ebi.ac.uk/pdbe/api/pdb/entry/summary/6ke9) e o RCSB confirmaram a identidade e o método do 6KE9. Nenhuma substituição por modelo preditivo.

### O que cada aproximação significa

1. Organismo, sistema nervoso e medula dão a localização anatômica. O tecido nervoso é um esquema didático. Essa troca de representação impede atribuir uma célula individual ao doador anatômico.
2. Tecido → motoneurônio é uma relação de tipo e localização. O bloqueio evita desenhar uma célula sem fonte. A passagem para soma, núcleo e cromatina explica organização celular em esquemas independentes de medições individuais. Apenas soma → núcleo e núcleo → cromatina reutilizam os focos da aplicação.
3. Cromatina → partícula telomérica muda de fonte e escala. Nucleossomo → DNA conserva o modelo e oculta as histonas. Não há vínculo espacial com a aquisição HeLa nem transição de DNA mitocondrial para um telômero nuclear.
4. Rato, HeLa e cromossomo condensado ficam fora da progressão. A lista local de revisão não cria outra jornada. Há links diretos, foco no título após navegação, histórico do navegador e retorno às vistas de referência.

## Aquisição, licença e transformação

**Janelia COSEM, jrc_hela-2 • APPROVED_WITH_LIMITATIONS.** O [registro da aquisição](https://doi.org/10.25378/janelia.13114211.v2) descreve uma célula HeLa de linhagem tumoral cervical humana em intérfase. Créditos de aquisição a FIB-SEM Technology Group, CellMap Project Team, Davis Bennett, Harald Hess, Amalia Pasolli, Gleb Shtengel, Aubrey Weigel e C. Shan Xu. O registro informa campo aproximado de 48 × 6 × 33 µm e amostragem final de 4 × 4 × 5,24 nm. O espaçamento de amostragem não mede a resolução efetiva nem a precisão da segmentação.

A entrada do gerador são os rótulos automáticos do [OpenOrganelle](https://openorganelle.janelia.org/datasets/jrc_hela-2), distribuídos no [acervo COSEM da Janelia](https://registry.opendata.aws/janelia-cosem/) sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Atribuição, link da licença e identificação das adaptações acompanham a ficha e as malhas. Preservar estes créditos também ao extrair os PNGs ou as capturas. O método de segmentação é descrito por [Heinrich, Bennett, Ackerman e colaboradores](https://doi.org/10.1038/s41586-021-03977-3). Não se redistribuíram figuras de artigos nem o volume bruto.

- O [manifesto com hashes](../assets/cellular-hela.v1.json) registra sete classes N5 em `labels/{classe}_seg/s4`. O nível tem 750 × 100 × 398 posições XYZ. Das 84 entradas de blocos previstas no recorte, 66 tinham objeto no índice e 18 eram esparsas. O gerador confere os SHA-256 desses 66 blocos e de sete atributos. Só as entradas ausentes no inventário são interpretadas como zero. Uma falha de download interrompe a operação.
- O recorte comum é [384, 576) × [0, 100) × [128, 256), com **192 × 100 × 128** posições. Os atributos declaram eixos ZYX e posição inicial XYZ de 30, 30 e 39,3 nm. O nível tem passo de 64 × 64 × 83,84 nm, 16 vezes o passo linear de aquisição. Extensão física de 12,288 × 6,400 × 10,73152 µm contando a largura dos voxels.
- Para índice global `i` em XYZ, `p = (deslocamento + i × passo) / 1000` em µm. A origem é o centro (30,718, 3,198, 16,09466) µm. Após subtraí-lo, a rotação `(x, y, z) → (x, −z, y)` preserva distâncias e orientação. Uma unidade de cena equivale a 1 µm. A superfície usa pontos médios entre amostras binárias por Marching Cubes a 0,5. Sem suavização de posições nem tampas artificiais. Cores ilustrativas, materiais não metálicos, rugosidade 0,66 e compressão Meshopt.
- Os sete atlas PNG sem perdas ocupam 707.535 B. Cada um contém 100 planos XZ em uma grade 10 × 10, ordenados pelo eixo Y. O plano conta a classe ativa em tom claro e mostra as demais em cinza. O campo mantém a proporção física 12,288/10,73152, cerca de 1,145. A posição Y do primeiro plano é 0,030 µm. O controle preserva a profundidade ao trocar de classe e pode localizar o plano de maior área marcada.

| Classe | Voxels ativos | Vértices | Triângulos | GLB em bytes |
| --- | ---: | ---: | ---: | ---: |
| Núcleo | 756.578 | 52.658 | 104.532 | 631.504 |
| Nucléolo | 46.782 | 32.410 | 63.938 | 419.140 |
| Mitocôndrias | 59.516 | 68.228 | 135.484 | 860.012 |
| Golgi | 9.652 | 20.917 | 41.610 | 272.700 |
| Retículo | 78.876 | — | — | Só cortes |
| Cromatina | 143.048 | — | — | Só cortes |
| Membrana | 15.846 | — | — | Só cortes |

As quatro malhas somam **174.213 vértices, 345.564 faces e 2.183.356 B**. A integração conserva o mesmo campo, sem inferir que toda a região seja uma única célula completa. Todas as classes tocam bordas do recorte. A binarização perde IDs de instância e pode unir elementos vizinhos. As [contagens independentes](evidence/cellular-recovery/masks.json) confirmam que todos os voxels nucleolares e de cromatina estão no núcleo. Há interseções originais do núcleo com 19.906 voxels de RE, 11 de mitocôndrias e 4 de Golgi. Não inferir contatos, contagens de organelas ou volumes de instâncias. O nível de detalhe, as bordas e as sobreposições desaconselham interpretar membrana, cromatina e RE como superfícies finas resolvidas. Permanecem acessíveis em cortes.

### Pesquisa adicional e exclusões

Os critérios do motoneurônio são origem em tecido espinal humano nativo, identidade individual, soma e arborização tridimensional rastreáveis, escala física e direito de redistribuição. A investigação retomou lacunas de SM01 e consultou índices, registros primários, arquivos e material suplementar disponível. A falta de um candidato nesses registros não prova inexistência. Sem volume ou traçado elegível, dimensões, integridade 3D e licença da malha ficam indeterminadas.

| Evidência | Resultado e decisão |
| --- | --- |
| [Pennsieve 520](https://discover.pennsieve.io/datasets/520) · [dados](https://doi.org/10.26275/7ozi-u6bk) | Xenium em medula lombar humana, polígonos pelo QuPath, limites de células e núcleos e medições de expressão. CC BY 4.0. REJECTED para reconstrução individual em 3D. Extrudar polígonos inventaria profundidade. |
| [Barbone e colaboradores](https://doi.org/10.1148/radiol.2020201622) · [ESRF](https://www.esrf.fr/home/news/spotlight/content-news/spotlight/spotlight374.html) | Microtomografia de contraste de fase em material humano post mortem, voxels de 46 e 8 µm. Somas no corno anterior, sem árvore individual com escala e direitos demonstrados para reutilização. BLOCKED. |
| [Abdel-Maguid e colaboradores](https://pubmed.ncbi.nlm.nih.gov/447884/), [Schoenen](https://europepmc.org/article/MED/7174892) e [marcação por DiI](https://pubmed.ncbi.nlm.nih.gov/9686912/) | Estudos histológicos humanos, com impregnação de Golgi ou marcação retrógrada. O primeiro explicita limitações para axônios. Sem arquivo 3D calibrado redistribuível identificado nos registros consultados. BLOCKED para ingestão. |
| [Human Cell Atlas](https://explore.data.humancellatlas.org/projects/9e3370a0-144a-49a9-9e92-6f6a9290125a), [Human Protein Atlas](https://www.proteinatlas.org/humanproteome/brain/spinal%2Bcord), [HuBMAP](https://hubmapconsortium.org/hubmap-tools/) e [EBRAINS](https://ebrains.eu/data-tools-services/tools/morphio) | Triagem de atlas, expressão tecidual e ferramentas morfológicas. O projeto murino não atende à espécie. Ferramentas de leitura não fornecem por si uma aquisição. Nenhum traçado espinal humano qualificado. Preservada a investigação anterior de NeuroMorpho.Org e Allen Cell Types. |
| [EMPIAR-11746](https://www.ebi.ac.uk/empiar/EMPIAR-11746/) · [metadados](https://www.ebi.ac.uk/empiar/api/entry/11746/) · [artigo](https://doi.org/10.1038/s41556-024-01381-3) | Belevich e equipe, U2-OS humana de osteossarcoma. FIB-SEM, 3.394 × 1.385 × 1.168 com passo 2,5 × 2,5 × 5 nm, 8,485 × 3,4625 × 5,84 µm. Metadados e TIFF 0500 examinados. Envelope, Golgi, mitocôndrias e RE automáticos. Lisossomos e peroxissomos com intervenção manual. [Política do EMPIAR](https://www.ebi.ac.uk/empiar/faq) e [projetos de segmentação MIB no Zenodo](https://zenodo.org/records/10043461) com licenças distintas, CC0 e CC BY 4.0, respectivamente. REJECTED para compor HeLa. Sem classe de nucléolo nessa lista. A integridade do volume completo não foi homologada. |
| [Allen Cell Explorer](https://www.allencell.org/data-downloading.html) · [termos](https://www.allencell.org/terms-of-use.html) | hiPSC humanas, contexto distinto. Restrição de uso não comercial nos termos gerais. BLOCKED para distribuição irrestrita sem licença específica compatível. |
| [EMD-29258](https://www.ebi.ac.uk/emdb/EMD-29258) | Mapa composto de pré-60S nucleolar humano, estado D1, 480³ com passo de 1,072 Å. REJECTED como nucléolo inteiro ou ribossomo maduro. A representação molecular independente extrapola o escopo. |
| [BioImage Archive S-BSST729](https://www.ebi.ac.uk/biostudies/bioimages/studies/S-BSST729) e [Cell Image Library](https://www.cellimagelibrary.org/pages/license) | Microscopia crio-correlativa de HeLa no primeiro e acervo com verificação por item no segundo. BLOCKED para combinação com o recorte. Identidade de campo, direitos específicos e compatibilidade geométrica não comprovados. |

Não se converteram imagens isoladas em malhas nem se ajustaram tipos celulares diferentes para simular uma única aquisição.

## Implementação e regressões corrigidas

- A [composição de servidor](../../src/scientific/cellular.ts) resolve os IDs e conteúdos reais dos quatro esquemas. Transfere ao cliente descritores, estado inicial de câmera, partes e duas transições aplicáveis. Catálogo e controladores são instanciados localmente. O servidor estático restringe os arquivos às fontes autorizadas da prévia.
- O [visualizador](../../preview/scientific/ui/scientific-viewer.tsx) usa o canvas existente. Os esquemas reaproveitam seleção, realce e controle de orientação. Trocar de cena limpa seleção e isolamento. Restaurar vista recupera as três superfícies iniciais de HeLa. O núcleo inicia oculto para que a estrutura interna seja legível e seus 631.504 B só sejam pedidos ao exibi-lo.
- A seleção de Nucléolo podia permanecer ativa atrás da superfície nuclear opaca. Agora ela expõe o interior mesmo após trocar de camada isolada. Reexibir o núcleo remove o realce ocluído. A inspeção confirmou o contorno adicional na GPU, a remoção desse desenho ao limpar a seleção e o resultado visual. A ficha de cromatina passou a citar a revisão específica de territórios cromossômicos.
- O [explorador de cortes](../../preview/scientific/ui/mask-explorer.tsx) tem controle nativo, unidade e posição acessíveis, texto alternativo, estado de ausência da classe e nova tentativa. Continua utilizável sem WebGL 2. Se o GLB falha, há nova tentativa na área 3D. Nos testes, uma primeira falha de imagem foi compensada por outra requisição. A injeção de falha foi mantida até a tentativa manual para testar a interface de erro real.
- Uma segunda aquisição revelou metadados com caminho temporário do Windows produzidos durante a compressão. A chamada local usa um nome de arquivo estável com barra antes do nome. O compressor compartilhado não foi alterado. O segundo cache e a geração final reproduziram todos os hashes.

## Validação e evidências

| Portão | Resultado observado |
| --- | --- |
| Ambiente | Node 24.19.0, Next 16.4.5, Vitest 5.0.3. Instalação offline pelo lockfile, 393 pacotes instalados. `npm ls` passou. Nenhuma mudança em dependências ou lockfile. |
| Testes | **1.150 em 74 arquivos**, com limite de dois workers. Incluem contratos, jornadas, cenas, catálogo e o [teste das quatro malhas](../../src/scientific/cellular.test.ts). Suíte repetida após a correção de seleção. |
| Integridade dos dados | Duas aquisições, conferência independente em Python dos cortes e revisão dos vértices, normais e bordas. Pontos nas arestas da grade, nenhuma face degenerada, nenhuma abertura interna detectada. Desvio angular máximo registrado pelo compressor abaixo de 0,05°. |
| Análise e builds | ESLint, TypeScript da raiz, domínio e prévia aprovados. Produção da aplicação com 40 saídas e prévia com 31. |
| Segurança | Auditoria npm completa e de produção com zero vulnerabilidades reportadas. Diff e arquivos examinados para segredos, caminhos temporários e fontes indevidas. Não constitui uma auditoria externa de segurança. |
| [HTTP](evidence/cellular-recovery/smoke.json) | 35 respostas esperadas. 18 GLBs idênticos aos arquivos locais, com tipo MIME verificado. Os cinco 404 incluem a rota interna de ausência e quatro controles negativos. O 500 é o teste intencional de `/_global-error`. |
| [Navegador](evidence/cellular-recovery/checks.json) | 44 verificações de bloqueio, histórico, continuidade molecular, isolamento, recuperação de rede, perda e restauração de contexto WebGL, operação sem WebGL, leitores de máscaras e responsividade. [Cinco rotas diretas](evidence/cellular-recovery/first.json) também desenharam os totais previstos. |
| [Teclado e cores](evidence/cellular-recovery/keyboard.json) | Oito verificações adicionais com preferência por movimento reduzido. Enter, espaço, Tab, End, foco no novo título, profundidade e seleção de classe. Pares observados sobre fundos sólidos no conteúdo e navegação entre 6,05 e 12,96 para 1. |
| Acessibilidade | Quatro execuções do axe-core 4.10.3 com regras WCAG 2.0/2.1 A e AA sem violações detectadas. Contraste incompleto no axe. Amostra de pares sólidos não cobre todo fundo gráfico. Falta avaliação com leitor de tela e dispositivo móvel físico. |
| Apresentação | Chrome com GPU real, 1440 × 960 e emulação de toque em 320, 390 e 844 px de largura. Sem extravasamento horizontal nas três vistas avaliadas. A inspeção técnica cobre enquadramento, materiais, iluminação e destaques. Aprovação estética reservada ao proprietário. |

**Capturas.** [Soma](evidence/cellular-recovery/soma.webp) · [Isolamento](evidence/cellular-recovery/soma-isolado.webp) · [Núcleo](evidence/cellular-recovery/nucleo.webp) · [Nucléolo](evidence/cellular-recovery/nucleolo.webp) · [Cromatina](evidence/cellular-recovery/cromatina.webp) · [Cromossomo](evidence/cellular-recovery/cromossomo.webp) · [HeLa](evidence/cellular-recovery/hela.webp) · [Cortes](evidence/cellular-recovery/cortes.webp). A 390 px, [soma](evidence/cellular-recovery/soma-390.webp), [núcleo](evidence/cellular-recovery/nucleo-390.webp), [HeLa](evidence/cellular-recovery/hela-390.webp) e [cortes](evidence/cellular-recovery/cortes-390.webp). A [indisponibilidade anterior](evidence/scientific-model-recovery/motoneuronio-bloqueado.webp) continua válida para a reconstrução humana.

### Medições

Chrome headless via CDP, ANGLE D3D11 em RTX 3050 Laptop, 1440 × 960, DPR 1, 10 Mbit/s e latência configurada de 40 ms. Dois ensaios de três perfis frios por destino, com ordem alternada e um navegador de cada vez. O primeiro desenho registra a primeira chamada com geometria. O conjunto inicial fica pronto quando o quadro contém a quantidade esperada de triângulos. Não equivale ao tempo de apresentação física nem ao tempo até a primeira interação.

A [primeira série](evidence/cellular-recovery/performance.json) esperava a resposta de cada evento de mouse e mais 12 ms. O intervalo mediano variou de 16,3 ms no DNA anterior para 31,3 ms no atual. Essa cadência misturou tempo de comando e de desenho. Na [segunda série](evidence/cellular-recovery/cadence.json), 60 movimentos foram agendados ao longo de um segundo independentemente das respostas do CDP. A diferença entre versões não se reproduziu. A tabela usa a mediana de três amostras dessa segunda série, inclusive para os percentis de cada arraste.

| Destino | GLBs iniciais | Bytes GLB | 1º desenho | Inicial completo | Triângulos | Desenhos por quadro | Arraste p50 / p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| DNA SM, porta 3181 | 1 | 520.984 | 1.303 ms | 1.303 ms | 48.236 | 3 | 15,7 / 31,2 ms |
| DNA atual | 1 | 520.984 | 1.255 ms | 1.255 ms | 48.236 | 3 | 15,7 / 31,5 ms |
| Soma | 6 | 726.344 | 1.064 ms | 1.630 ms | 62.478 | 10 | 15,7 / 31,2 ms |
| Núcleo | 3 | 863.508 | 1.057 ms | 1.619 ms | 111.308 | 6 | 15,9 / 31,3 ms |
| HeLa | 3 | 1.551.852 | 1.687 ms | 2.267 ms | 241.032 | 3 | 15,8 / 31,1 ms |

O volume da tabela exclui bundles, páginas e imagens de cortes. As 30 amostras tiveram zero novos desenhos 3D em 500 ms de repouso observado. Após 20 alternâncias de visibilidade em HeLa houve quatro pedidos GLB e um contexto. Com coleta forçada, o heap JS passou de 10.432.660 para 10.686.168 B e o armazenamento de apoio permaneceu em 8.682.158 B. Essa janela não exclui vazamento em uso prolongado. As leituras pontuais do sistema registraram cerca de 1,6 a 2,9 GiB de RAM livre, CPU entre 1 e 41% e VRAM entre 1.198 e 1.334 MiB de 4.096 MiB. Sem medição exclusiva de VRAM por aba. A amostra é pequena e não fundamenta promessa de ganho de velocidade.

## Reprodução e coordenação

Executar na raiz da worktree com as versões do lockfile. Um diretório de cache novo força a aquisição. Em validações seguintes, a opção `--download` só busca objetos ausentes. Omitir `--check` para gravar os derivados após conferir o manifesto. O último comando inicia a prévia se a porta estiver livre.

```powershell
npm.cmd ci --offline
$cache = Join-Path $env:LOCALAPPDATA 'BioScale\cache\jrc_hela-2'
node scripts/assets/prepare-cellular.mjs $cache --download --check
npm.cmd test -- --maxWorkers=2
npm.cmd run typecheck
npm.cmd run lint
npm.cmd ls
npm.cmd audit
npm.cmd audit --omit=dev
$env:CIRCLE_NODE_TOTAL = '3'
npm.cmd run build
$env:CIRCLE_NODE_TOTAL = '2'
.\node_modules\.bin\next.cmd build preview/scientific
.\node_modules\.bin\tsc.cmd --noEmit --project preview/scientific/tsconfig.json
.\node_modules\.bin\next.cmd start preview/scientific --hostname 127.0.0.1 --port 3182
```

Sem cache npm local, usar `npm.cmd ci` para obter as mesmas versões. Não repetir a instalação enquanto o servidor da worktree estiver ativo. As sondas CDP, axe e conferências auxiliares Python ficaram no laboratório local identificado no registro de retomada. Elas não são dependências da aplicação nem parte da suíte Vitest. Os arquivos JSON aqui registram os ensaios realizados. Para verificar a regressão visual, abrir HeLa, selecionar Núcleo, depois Nucléolo e alternar o isolamento. O nucléolo precisa permanecer exposto. Ao marcar Mostrar núcleo novamente, a seleção interna deve ser limpa. Restaurar vista deve voltar ao quadro inicial de 241.032 triângulos.

### Orquestração, limitações e processos

- **neuronal** separou traçados humanos, medições e expressão espacial. **microscopia** triou COSEM, EMPIAR e licenças. Ambos devolveram achados parciais antes de atingir o limite de uso. A engenharia principal conferiu fontes, arquivos, tipos celulares e licenças e concluiu as verificações pendentes.
- **roadmap** mapeou o acervo e as relações. Revisou o adaptador, auditou as malhas e os cortes e apontou o problema de oclusão e a lacuna bibliográfica. Os achados foram confrontados com o manifesto, o navegador, as contagens independentes e a publicação.
- Em paralelo ocorreram leitura das worktrees, pesquisa documental e consulta de metadados. Aquisição, testes, builds e perfis de GPU ocorreram em segundo plano com as etapas pesadas em série. A engenharia principal repetiu os portões afetados. Algumas páginas institucionais e consultas combinadas expiraram. Registros individuais, metadados EBI, índices públicos e dados versionados permitiram verificar os pontos usados. Não se presumiram direitos ou anatomia a partir de um timeout.
- Encerrados navegadores de teste, subprocessos de aquisição, compilação, instrumentação e servidores próprios substituídos de PIDs 9720 e 17864. Mantida a prévia de revisão local em 3182, PID 20660 no fechamento. A prévia SM preexistente em 3181 e processos de terceiros foram preservados. Permanecem os avisos de depreciação de `THREE.Clock` no navegador e de `require("three")` em testes.

### Contratos e próximos passos

A frente reservada do Claude é o Bloco 09.2. A última leitura do checkout mostrou `feat/interface-consolidation` em `81ef1c933670b6ec7f1ed5a75af540d52223ce39` sem alterações locais visíveis. A base comum é `7ca4fcf`. A interseção dos 144 caminhos dessa frente desde a base comum com o delta celular desde `493caac` é vazia. Isso não certifica a compatibilidade do histórico acumulado anterior à recuperação celular nem cobre trabalho ainda não registrado.

| Dependência lida | Risco de integração e verificação obrigatória antes da promoção |
| --- | --- |
| `src/app/experience-config.ts`, conteúdo e referências | Confirmar os IDs de cena, objetos, camadas, nomes dos meshes, descrições e focos. A composição falha se um esquema mudar de natureza ou faltar um descritor. |
| `src/assets/registry/asset-catalog.ts`, contratos de cena e camada | Confirmar crédito, escala, visibilidade inicial e regra de carregar ativos ocultos. A lista estática da prévia é local. |
| `src/rendering/canvas/experience-canvas.tsx`, grupos e visibilidade | Revalidar hit testing, contorno, seleção, isolamento, restauração e eventos WebGL após as alterações da frente anatômica. |
| Controles, navegação guiada e contexto do Bloco 09.2 | Manter os 14 passos de “Do corpo humano ao DNA”, aliases, progresso, links, retorno, pausa e movimento reduzido. Impedir entrada automática em comparação interespecífica ou em divisão celular. |

1. Aguardar o checkpoint do Claude e comparar os contratos acima em uma worktree de integração futura. Rever primeiro 06–08 e SM01–SM10, depois os dados celulares e por fim o adaptador. Nenhuma operação de integração foi executada.
2. Antes de liberar o fluxo humano, exigir traçado verificável ou uma decisão editorial explícita sobre uma etapa humana apenas textual. Um especialista deverá conferir o contexto, a interpretação das máscaras e o alcance didático. O proprietário mantém a aprovação estética.
3. Condicionar eventual expansão de lisossomos, peroxissomos, REL e citoesqueleto a uma decisão de escopo e a uma série experimental identificada. Se U2-OS for estudada, conservar identidade, transformação e comparação próprias. Medir também em dispositivos móveis físicos e completar a avaliação assistiva.

### Checkpoints e inventário exato

Identidade Git local conferida antes da gravação. Commits Conventional Commits, assinatura SSH ED25519, sem trailers de coautoria. Chave pública com impressão `SHA256:RLt75BJkZF2KziftTsp3rvrlGFrW5yTaUcqVTcl5YCI`.

| Entrega | Commit | Árvore verificada | Assinatura |
| --- | --- | --- | --- |
| Dados e gerador | `2b026416337bc0f41e41812233a2048f04b8f340` | `dcd2d4abb0a5deb11e8c422e7467833caf914d03` | G |
| Adaptador, interação e testes | `fce707ecd14c192cee5b4f43e65e721e8b937ffe` | `4c8330946b2ac38a597b910423d9d7797656cc39` | G |

O commit que introduz este relatório pode ser resolvido sem autorreferência com o comando abaixo. As quatro colunas mostram hash, árvore, validade e impressão da chave.

```powershell
git log -1 --diff-filter=A --format="%H %T %G? %GF" -- docs/reports/CELLULAR-SUBCELLULAR-RECOVERY.md
```

Desde `493caac` há 46 caminhos, 39 novos (A) e sete modificados (M), sem remoções. Nenhum deles coincide com a lista observada na frente do Claude.

```text
A  docs/assets/cellular-hela.v1.json
A  docs/reports/CELLULAR-RECOVERY-PROGRESS.md
A  docs/reports/CELLULAR-SUBCELLULAR-RECOVERY.md
A  docs/reports/evidence/cellular-recovery/cadence.json
A  docs/reports/evidence/cellular-recovery/checks.json
A  docs/reports/evidence/cellular-recovery/cortes-390.webp
A  docs/reports/evidence/cellular-recovery/cortes.webp
A  docs/reports/evidence/cellular-recovery/cromatina.webp
A  docs/reports/evidence/cellular-recovery/cromossomo.webp
A  docs/reports/evidence/cellular-recovery/first.json
A  docs/reports/evidence/cellular-recovery/hela-390.webp
A  docs/reports/evidence/cellular-recovery/hela-antes.webp
A  docs/reports/evidence/cellular-recovery/hela-depois.webp
A  docs/reports/evidence/cellular-recovery/hela.webp
A  docs/reports/evidence/cellular-recovery/keyboard.json
A  docs/reports/evidence/cellular-recovery/masks.json
A  docs/reports/evidence/cellular-recovery/nucleo-390.webp
A  docs/reports/evidence/cellular-recovery/nucleo.webp
A  docs/reports/evidence/cellular-recovery/nucleolo.webp
A  docs/reports/evidence/cellular-recovery/performance.json
A  docs/reports/evidence/cellular-recovery/smoke.json
A  docs/reports/evidence/cellular-recovery/soma-390.webp
A  docs/reports/evidence/cellular-recovery/soma-isolado.webp
A  docs/reports/evidence/cellular-recovery/soma.webp
A  preview/scientific/slices/chrom.png
A  preview/scientific/slices/er.png
A  preview/scientific/slices/golgi.png
A  preview/scientific/slices/mito.png
A  preview/scientific/slices/nucleolus.png
A  preview/scientific/slices/nucleus.png
A  preview/scientific/slices/pm.png
A  preview/scientific/ui/mask-explorer.tsx
A  public/assets/models/cellular/hela/hela-golgi.meshopt.v1.glb
A  public/assets/models/cellular/hela/hela-mito.meshopt.v1.glb
A  public/assets/models/cellular/hela/hela-nucleolus.meshopt.v1.glb
A  public/assets/models/cellular/hela/hela-nucleus.meshopt.v1.glb
A  scripts/assets/prepare-cellular.mjs
A  src/scientific/cellular.test.ts
A  src/scientific/cellular.ts
M  preview/scientific/app/assets/models/[...model]/route.ts
M  preview/scientific/app/scientific/[step]/page.tsx
M  preview/scientific/app/scientific/layout.tsx
M  preview/scientific/ui/scientific-experience.tsx
M  preview/scientific/ui/scientific-viewer.tsx
M  preview/scientific/ui/scientific.module.css
M  src/scientific/recovery.ts
```
