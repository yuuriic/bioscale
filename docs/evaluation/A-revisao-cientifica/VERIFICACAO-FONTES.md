# Verificação de fontes — Bloco 10.1 (revisão científica)

Data: 2026-12-17. Base: `claude/block-10-validation`, commit `a1383db`. Dados estruturados em [verificacao-fontes.json](verificacao-fontes.json).

## Método

- Li o texto de cada nó (`summary`, `function`, `characteristics`) e as fontes que ele cita.
- Comparei o texto com a cena (`origin` e `note` em `src/app/experience-config.ts`) e com a etapa da jornada `do-corpo-ao-dna`.
- Conferi os identificadores na API do EMBL-EBI OLS4. Versões: GO 2026-07-26, CL 2026-11-13, UBERON 2026-11-05, FMA 5.1.0.
- Conferi o 6KE9 na API do RCSB (entrada e entidades 1 a 6). Alinhei as sequências das histonas com a UniProt.
- Reli as páginas da OpenStax (A&P 2e: 1.2, 12.1, 12.2, 13.2; Biology 2e: 4.3, 4.4, 10.1) e o capítulo 8 do Neuroscience Online. Também reli os resumos de Luger 1997 e de Soman 2020 no Europe PMC.
- Para o BodyParts3D, usei as listas oficiais servidas em `https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/`. Elas têm o mesmo SHA-256 das cópias locais em `.bioscale-work/block-07b1/sources/`.
- Classificações usadas: erro comprovado · inconsistência documental · limitação científica · hipótese de erro · ausência de evidência · necessita avaliação especializada · conforme. Ausência de evidência não é erro nem aprovação.
- Não alterei nenhum arquivo fora desta pasta.

## Resumo

| Classificação | Achados |
|---|---|
| Erro comprovado | nenhum |
| Inconsistência documental | F01, F02, F03, F05, F10, F12 |
| Limitação científica | F07, F08 |
| Ausência de evidência | F04, F06, F09, F11 |
| Glândulas salivares (tarefa 2) | conforme |
| Amostra do atlas (tarefa 4) | 29/30 exatos, 1 com ressalva |

## Tarefa 1 — 26 nós de prioridade 1

### Achados

| ID | Entidade | Afirmação original | Problema | Fonte consultada (URL · ID) | Evidência | Classificação | Correção sugerida (texto exato) | Especialista | Gravidade | Impacto educacional |
|---|---|---|---|---|---|---|---|---|---|---|
| F01 | `histone-h2a/h2b/h3/h4` (`src/content/nodes/molecular/core-histones.ts`) | "A cauda amino-terminal passa sobre e entre as voltas do DNA…" e "No PDB 6KE9, a sequência depositada da histona humana X tem N resíduos." | As sequências depositadas começam depois da cauda amino-terminal. O modelo não mostra as caudas que o texto descreve, e o texto não avisa. | [RCSB 6KE9, entidade 1](https://data.rcsb.org/rest/v1/core/polymer_entity/6KE9/1) · doi:10.2210/pdb6ke9/pdb; [UniProt P68431](https://rest.uniprot.org/uniprotkb/P68431.json), P62805, P04908, O60814 | Alinhamento exato (numeração sem a Met inicial): H3.1 40–135 de 135; H4 16–102 de 102; H2A 14–118 de 129; H2B 31–125 de 125. Os comprimentos citados (96, 87, 105, 95) estão certos. | Inconsistência documental | "No PDB 6KE9, a sequência depositada da histona humana ${variant} tem ${residues} resíduos e não inclui a maior parte da cauda amino-terminal. Por isso, as caudas descritas acima não aparecem no modelo." | não | média | O aluno lê sobre caudas e não as encontra no modelo. |
| F02 | `nucleosome` (nó) e cena `nucleosome` (`experience-config.ts`, `note`) | "As caudas das histonas, na ponta amino-terminal, passam sobre e entre as voltas do DNA." / nota: "As histonas mostram apenas regiões com coordenadas depositadas." | Mesma causa de F01. A nota é verdadeira, mas não diz que faltam as caudas. | [RCSB 6KE9](https://www.rcsb.org/structure/6KE9) · doi:10.2210/pdb6ke9/pdb; [Luger 1997](https://europepmc.org/article/MED/9305837) · doi:10.1038/38444 | O resumo de Luger 1997 sustenta o texto sobre as caudas. O 6KE9 não as contém (F01). | Inconsistência documental | Nota: "A partícula foi reconstituída em laboratório, sem DNA de ligação nem histona H1. As sequências depositadas das histonas não incluem a maior parte das caudas amino-terminais, que por isso não aparecem. As cores e espessuras são ilustrativas." | não | média | Igual a F01, na etapa 13. |
| F03 | `spinal-cord` (`src/content/nodes/anatomy/spinal-cord.ts`) | "…fica na cavidade vertebral da coluna vertebral. O tronco encefálico a conecta ao encéfalo." | Em português, o tronco encefálico faz parte do encéfalo. A frase sugere o contrário. A própria OpenStax é ambígua: chama o tronco de região do encéfalo e diz que ele liga o encéfalo à medula. O termo da TA para o espaço é "canal vertebral". | [UBERON:0002240](https://www.ebi.ac.uk/ols4/ontologies/uberon/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FUBERON_0002240); [OpenStax A&P 13.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system) | Para a UBERON, a medula continua com o encéfalo e fica abaixo dele, com limite no plano do forame magno. A OpenStax 13.2 lista o tronco entre as quatro regiões do encéfalo adulto. | Inconsistência documental | "A medula espinal faz parte do sistema nervoso central e fica no canal vertebral. Na altura do forame magno, ela continua com o tronco encefálico, a parte do encéfalo mais próxima dela." | sim (redação) | média | Pode ensinar que encéfalo e tronco encefálico são coisas separadas. |
| F04 | `spinal-cord` | "Em corte transversal, a substância cinzenta tem um contorno semelhante à letra H." | As fontes citadas não fazem essa comparação. A OpenStax 13.2 compara a forma a uma mancha de teste de tinta. | [OpenStax A&P 13.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system) | Busquei no texto das seções 12.1 e 13.2 e não encontrei a comparação com a letra H. | Ausência de evidência | "Em corte transversal, a substância cinzenta fica no centro, cercada pela substância branca, e forma cornos anteriores e posteriores." | não | baixa | Pequeno: a frase não tem fonte vinculada. |
| F05 | `neuron` (`src/content/nodes/cellular/neuron.ts`) | "Um neurônio multipolar, como o motoneurônio desta jornada, tem um axônio e vários dendritos." | O nó é genérico (CL:0000540) e aparece fora da jornada, por exemplo na cena do tecido nervoso. Nenhuma fonte do nó fala de motoneurônio. | [CL:0000540](https://www.ebi.ac.uk/ols4/ontologies/cl/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FCL_0000540); [OpenStax 13.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system); [OpenStax 12.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-2-nervous-tissue) | A OpenStax 13.2 cita motoneurônios multipolares no corno anterior. A 12.2 diz que neurônios multipolares têm "dois ou mais" dendritos. | Inconsistência documental | "O corpo celular do neurônio abriga o núcleo e a maior parte das organelas. Neurônios multipolares, como os motoneurônios do corno anterior da medula espinal, têm um axônio e dois ou mais dendritos." Acrescentar `openStaxAnatomyCentralNervousSystem` às fontes. | não | baixa | "Desta jornada" confunde quem chega pelo modo Explorar. |
| F06 | Etapa 5 `neuronio` (`experience-config.ts`) | "O motoneurônio conduz sinais da medula até os músculos." | A frase está correta, mas nenhum nó com fonte a sustenta. | [CL:0011001](https://www.ebi.ac.uk/ols4/ontologies/cl/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FCL_0011001) | A definição de "spinal cord motor neuron" sustenta a frase. | Ausência de evidência | Texto mantido. Registrar CL:0011001 como referência da etapa, ou resolver junto com F05. | não | baixa | Nenhum para o aluno; afeta a rastreabilidade. |
| F07 | `histone-h2a/h2b/h3` | Nomes genéricos ao citar o 6KE9. | No 6KE9, as variantes são H3.1, H2A tipo 1-B/E e H2B tipo 1-K. | [RCSB 6KE9](https://www.rcsb.org/structure/6KE9) | Entidades: H3.1 (P68431), H4 (P62805), H2A tipo 1-B/E (P04908), H2B tipo 1-K (O60814). Origem *Homo sapiens*, expressão em *E. coli*. | Limitação científica | Exemplo para a H3: "No PDB 6KE9, a histona é a H3.1 humana (UniProt P68431), e a sequência depositada tem 96 resíduos…" | não | baixa | Pequeno: mostra que existem variantes. |
| F08 | `mitochondrion` (`src/content/nodes/cellular/mitochondrion.ts`) | "Mitocôndrias são organelas ovais… responsáveis pela produção de ATP…" | O texto **não** afirma origem materna; esse ponto de risco está limpo. Restam duas simplificações: "ovais" não vale para todas, e há ATP produzido fora delas. | [OpenStax Bio 4.3](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells); [GO:0005739](https://www.ebi.ac.uk/ols4/ontologies/go/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FGO_0005739) | A OpenStax usa "oval-shaped". O GO fala de "números, formas e tamanhos variados". | Limitação científica | "Mitocôndrias são organelas delimitadas por membrana dupla, de forma variável, muitas vezes oval ou alongada. São o principal local de produção de ATP, a principal molécula transportadora de energia da célula." | sim | baixa | Pequeno. |
| F09 | `human`, `dna`, `nucleobase`, `sugar-phosphate-backbone`, histonas | Sem `externalIds`. | Reduz a rastreabilidade. Não é erro. | [CHEBI:16991](https://www.ebi.ac.uk/ols4/ontologies/chebi/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FCHEBI_16991); [UBERON:0000468](https://www.ebi.ac.uk/ols4/ontologies/uberon/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252FUBERON_0000468) | Termos válidos e não obsoletos: CHEBI:16991 (deoxyribonucleic acid), CHEBI:18282 (nucleobase), UBERON:0000468 (multicellular organism), NCBITaxon:9606. | Ausência de evidência | Avaliar `dna` → CHEBI:16991, `nucleobase` → CHEBI:18282 e `human` → UBERON:0000468 ou NCBITaxon:9606. Manter histonas genéricas e esqueleto açúcar-fosfato sem ID. | sim (escolha de esquema) | baixa | Nenhum direto. |

### Conferências sem problema (conforme)

| Ponto de risco | Resultado |
|---|---|
| 6KE9: método, resolução, histonas e DNA | Difração de raios X, 2,22 Å (o resumo do artigo arredonda para 2,2 Å), revisão 1.2 de 2023-11-22. Histonas humanas expressas em *E. coli*, ou seja, recombinantes. DNA de 145 nt por fita (I e J). A fita I tem 23 repetições TTAGGG, com 3 nt antes e 4 depois. Tudo confere com o texto. Fontes: [RCSB](https://data.rcsb.org/rest/v1/core/entry/6KE9) · [Soman 2020](https://doi.org/10.1093/nar/gkaa289) (PMID 32374876). |
| Mesmo DNA na etapa 14, sem histonas | A nota da cena, a etapa e o fechamento da jornada dizem que é a mesma estrutura, na conformação ligada. O texto do nó `dna` avisa que a curvatura é a do DNA ligado. Coerente. |
| Cromossomo condensado × cromatina interfásica | A etapa 12 é chamada de "desvio" e diz que a forma condensada não existe no núcleo em intérfase. As notas das cenas `nucleus` e `chromatin` dizem que não há cromossomos individualizados. O diâmetro de cerca de 1 µm bate com a [OpenStax Bio 10.1](https://openstax.org/books/biology-2e/pages/10-1-cell-division). |
| Corpo celular do neurônio (motoneurônio BLOCKED) | A cena é declarada como esquema sem vínculo com um motoneurônio individual, e a etapa 5 declara a reconstrução indisponível. Cone de implantação, zona de disparo e substância de Nissl batem com a OpenStax 12.2 e o [Neuroscience Online, cap. 8](https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html). |
| Nucléolo | Sem membrana, não visto na mitose, um ou mais por núcleo (GO:0005730). Cerca de 1/3 do núcleo em neurônios (Neuroscience Online). A posição na cena é declarada ilustrativa. |
| Poro nuclear | O rótulo do GO:0005643 é "nuclear pore", com sinônimo exato "nuclear pore complex". Correspondência válida. |
| Envelope, núcleo, retículo, Golgi | Espaço de 20 a 40 nm e lâmina nuclear (GO:0005635). Núcleo de neurônio com 3 a 18 µm. RER presente em dendritos grandes e ausente no axônio além do segmento inicial. Fita do Golgi junto ao núcleo (nota do GO:0005794). Tudo confere. |
| 18 externalIds de prioridade 1 | Todos existem, nenhum está obsoleto, e o rótulo oficial corresponde à estrutura: GO:0030424, 0000785, 0005694, 0030425, 0005794, 0005739, 0043025, 0005635, 0005643, 0005730, 0000786, 0005634, 0005886 e 0005791; CL:0000125 e 0000540; UBERON:0003714 e 0002240. |

## Tarefa 2 — Glândulas salivares do candidato BodyParts3D

Fonte: listas oficiais do BodyParts3D 4.0.
- [isa_element_parts.txt](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt): Last-Modified 2013-05-22, SHA-256 `a3de7442…f87c423a544f8db98113b1980817cbeaf`.
- [partof_element_parts.txt](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_element_parts.txt): SHA-256 `3f5f6df1…`.

As duas listas são idênticas às cópias locais em `.bioscale-work/block-07b1/sources/`. Os rótulos FMA foram confirmados no OLS4 (FMA 5.1.0). O lado foi conferido pelo [sistema de coordenadas oficial](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/coordinate_system.png): esquerda em x > 0, anterior em y < 0.

| FJ | Uso no código | FMA (metadado oficial) | Nome oficial | Centroide x, y, z (mm) | Lado confere |
|---|---|---|---|---|---|
| FJ2766 | `left-submandibular-gland` | FMA:59803 | left submandibular gland | 22,4 · −130,4 · 1450,5 | sim |
| FJ2768 | `right-submandibular-gland` | FMA:59802 | right submandibular gland | −23,5 · −130,7 · 1450,3 | sim |
| FJ2765 | `left-sublingual-gland` | FMA:59805 | left sublingual gland | 14,0 · −152,9 · 1447,4 | sim |
| FJ2767 | `right-sublingual-gland` | FMA:59804 | right sublingual gland | −16,1 · −151,2 · 1447,8 | sim |

Resultado: **conforme**. A identificação geométrica do Bloco 09.2 coincide com os metadados oficiais. As sublinguais ficam mais mediais e mais anteriores, como diz o comentário em `corpo.mjs`. Recomendação: citar FMA:59802 a 59805 no comentário de `.bioscale-work/block-09/tools/corpo.mjs` em vez da justificativa geométrica.

## Tarefa 3 — Duplicidade "trapézio"

| ID | Entidade | Afirmação original | Problema | Fonte consultada (URL · ID) | Evidência | Classificação | Correção sugerida (texto exato) | Especialista | Gravidade | Impacto educacional |
|---|---|---|---|---|---|---|---|---|---|---|
| F10 | `left/right-trapezium` (`atlas-bones.ts`, linhas 83 e 110) e `left/right-trapezius` (`atlas-muscles.ts`, linhas 407 e 408) | "Trapézio esquerdo" e "Trapézio direito" usados para o osso e para o músculo. | Duas estruturas diferentes com o mesmo nome exibido. | [TA98 A02.4.08.008, os trapezium](https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/02.4.08.008%20Entity%20TA98%20EN.htm) (FMA:23721); [TA98 A04.3.01.001, m. trapezius](https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/04.3.01.001%20Entity%20TA98%20EN.htm) (FMA:9626); fonte secundária: Wikidata [Q265617](https://www.wikidata.org/wiki/Q265617) (TA2 1255, "osso trapézio") e [Q204113](https://www.wikidata.org/wiki/Q204113) (TA2 2226, "músculo trapézio") | Os termos latinos preferidos já trazem "os" (osso) e "m." (músculo). Traduzi-los não cria terminologia nova. | Inconsistência documental | `left-trapezium`: "Osso trapézio esquerdo"; `right-trapezium`: "Osso trapézio direito"; `left-trapezius`: "Músculo trapézio esquerdo"; `right-trapezius`: "Músculo trapézio direito". Opcional: "Parte descendente do músculo trapézio esquerdo" etc. | não | média | Na busca e na ficha, o aluno pode confundir um osso do carpo com um músculo do dorso. |
| F11 | `left/right-trapezius` (`atlasMuscleParents`) | Comentário: "o índice não traz o conceito do músculo inteiro, então o nó existe sem identificador externo". | Está certo para o BodyParts3D, mas a FMA tem os conceitos. | [FMA:13420](https://www.ebi.ac.uk/ols4/ontologies/fma/classes/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma13420) (Left trapezius); FMA:13419 (Right trapezius) | Os dois existem na FMA 5.1.0 e não estão nas listas do BodyParts3D 4.0. | Ausência de evidência | Acrescentar FMA:13420 e FMA:13419, com nota de que a malha é a soma das três partes do BodyParts3D. | não | baixa | Melhora a rastreabilidade. |

Limite: a edição brasileira da Terminologia Anatômica (SBA, 2001) não foi consultada diretamente (ver "Não verificado").

## Tarefa 4 — Amostra de controle do atlas

- Universo: 880 nós de prioridade 2 ou 3 com pelo menos um ID FMA ou UBERON (28 de prioridade 2 e 852 de prioridade 3), ordenados por `id`.
- Sorteio: Python 3.13, `random.Random(20261217).sample(pool, 30)`. **Semente: 20261217.**
- Cada ID foi conferido no OLS4 (FMA 5.1.0 e UBERON 2026-11-05) contra o nome exibido.

Resultado:
- 29/30 conformes exatos.
- 1 conforme com ressalva (F12).
- 0 não conformes.
- Taxa estrita: **96,7%**, com intervalo de Wilson de 95% entre 83,3% e 99,4%.

É uma amostra. A taxa não garante a conformidade dos demais nós. A lista completa está no JSON.

| ID | Entidade | Afirmação original | Problema | Fonte consultada (URL · ID) | Evidência | Classificação | Correção sugerida (texto exato) | Especialista | Gravidade | Impacto educacional |
|---|---|---|---|---|---|---|---|---|---|---|
| F12 | `superior-mesenteric-artery` (`internal-organs-data.ts`, linha 230) | Nome "Artéria mesentérica superior" com FMA:66358. | O ID é do tronco, e o nome é o da artéria inteira (FMA:14749). A descrição já avisa que "a malha mostra o tronco". | [FMA:66358](https://www.ebi.ac.uk/ols4/ontologies/fma/classes/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma66358); listas `*_parts_list_e.txt` do BodyParts3D 4.0 | FMA:66358 = "Trunk of superior mesenteric artery"; FMA:14749 = "superior mesenteric artery". | Inconsistência documental | Nome exibido: "Tronco da artéria mesentérica superior". | não | baixa | Pequeno: a descrição já esclarece. |

Observação sem achado: `disc-t1` ("Disco intervertebral (T1)") corresponde a FMA:10458, que tem o sinônimo "Intervertebral disk, T1-T2". O nome está correto. "Disco intervertebral T1–T2" seria mais claro.

## Não verificado

- **Edição brasileira da TA (SBA, 2001).** É uma obra impressa, sem acesso online. Os termos em português da tarefa 3 vêm do latim da TA98 e dos rótulos do Wikidata, que é fonte secundária.
- **Site FIPAT TA2** (`fipat.library.dal.ca`). Não respondeu. Os IDs TA2 1255 e 2226 vêm do Wikidata, base do TA2 Viewer.
- **Histonas do 6KE9 completas ou truncadas na amostra cristalizada.** Não obtive o texto completo de Soman 2020. Só verifiquei a sequência depositada, que não tem as caudas.
- **Literatura não relida nesta rodada:** Drew 1981, Shui 1998, Davey 2002, Fyodorov 2018, Simpson 1978 (só o título) e Cremer 2010.
- **MedlinePlus Genetics** (cell, chromosome, DNA). Não relido.
- **"A referência HRA representa os 30 primeiros" segmentos.** Não refeito; está documentado em `docs/anatomy/NEUROANATOMY.md`.
- **Morfologia fina das glândulas do BodyParts3D.** Só conferi identidade, lado e posição relativa. O resto pede um especialista.
