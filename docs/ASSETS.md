# Assets visuais: proveniência e licença

Registro de origem, transformação e licença dos arquivos de modelo servidos
pela aplicação. A licença do código do BioScale não se aplica a estes
arquivos, e a licença de cada asset vale apenas para ele.

Este documento registra fatos documentais e o estado da revisão. Não é
parecer jurídico. Cada item distingue **fato documentado** (texto publicado
por uma fonte identificada), **inferência técnica** (conclusão tirada dos
arquivos), **posição do mantenedor** (manifestação de quem mantém a fonte,
fora do texto da licença) e **questão em aberto**.

| Asset | Arquivo | Fonte | Licença | Situação |
| --- | --- | --- | --- | --- |
| `human-body-surface` | `human-body-surface.v3.glb` | HRA, Skin, Male v1.4 | CC BY 4.0 | malha simplificada, em uso |
| (histórico) superfície v2 | `human-body-surface.v2.glb` | HRA, Skin, Male v1.4 | CC BY 4.0 | preservada para reprodução e cache |
| `human-spinal-cord` | `human-spinal-cord.v1.glb` | HRA, Spinal Cord, Male v1.1 | CC BY 4.0 | versionado e servido pela aplicação (arquivo oficial, sem modificação) |
| `nervous-tissue-neurons`, `nervous-tissue-glia`, `nervous-tissue-axons` | três GLBs `*.schematic.v1.glb` | gerador original BioScale | distribuição no projeto autorizada pelo proprietário | esquema fora de escala, em uso |
| `rat-spinal-motoneuron` | `rat-spinal-motoneuron-nmo32021.v1.glb` | NeuroMorpho.Org, NMO_32021 | CC BY 4.0 | adaptação de reconstrução experimental, em uso |
| `neuronal-soma-*` (6) | seis GLBs `neuronal-soma-*.schematic.v1.glb` | gerador original BioScale | obra original; licença ainda não definida pelo proprietário | esquema intracelular fora de escala, em uso |
| `nucleus-*` (3) | três GLBs `nucleus-*.schematic.v1.glb` | gerador original BioScale | obra original; licença ainda não definida pelo proprietário | esquema do núcleo em intérfase, fora de escala, em uso |
| `interphase-chromatin`, `condensed-chromosome` | `interphase-chromatin.schematic.v1.glb`, `condensed-chromosome.schematic.v1.glb` | gerador original BioScale | obra original; licença ainda não definida pelo proprietário | esquemas da cromatina em intérfase e do cromossomo condensado, fora de escala, em uso |
| `nucleosome-1kx5-dna`, `nucleosome-1kx5-histones` | `nucleosome-1kx5-dna.v1.glb`, `nucleosome-1kx5-histones.v1.glb` | wwPDB, entrada 1KX5 (revisão 1.3) | dados CC0 1.0; atribuição aos autores do depósito | estrutura experimental do nucleossomo, geometria derivada, em uso |
| `dna-355d-strand-a`, `dna-355d-strand-b` | `dna-355d-strand-a.v1.glb`, `dna-355d-strand-b.v1.glb` | wwPDB, entrada 355D (revisão 1.3) | dados CC0 1.0; atribuição aos autores do depósito | estrutura experimental de DNA B, geometria derivada, em uso |
| `human-pelvis-reference`, `human-left-knee`, `human-right-knee` | `human-pelvis-hra.v1.glb`, `human-left-knee-hra.v1.glb`, `human-right-knee-hra.v1.glb` | HRA, Pelvis, Male v1.3; Knee, Male, Left e Right v1.2 | CC BY 4.0 | arquivos oficiais, sem modificação; carregados na cena `human` quando a pele fica transparente ou oculta, em uso |
| `human-intervertebral-disks` | `human-intervertebral-disks-hra.v1.glb` | HRA, intervertebral discs, Male v1.0 | CC BY 4.0 | seis normais nulas corrigidas; carregado na cena `human` quando a pele fica transparente ou oculta, em uso |
| `bp3d-*` (9) | nove GLBs `bp3d-*.v1.glb` | BodyParts3D 4.0 (DBCLS), 200 elementos OBJ | CC BY 4.0 | atlas esquelético independente (198 ossos), cena `skeletal-system`, em uso |
| `bp3d-muscles-*` (15) | quinze GLBs `bp3d-muscles-*.v1.glb` | BodyParts3D 4.0 (DBCLS), 423 elementos OBJ do arquivo IS-A | CC BY 4.0 | atlas muscular (398 estruturas, 326 músculos), cena `muscular-system`, mesmo referencial do atlas esquelético, em uso |
| (bloqueado) encéfalo | — | HRA, Brain, Male v1.4 (dados do Allen Institute) | CC BY 4.0 declarada, com base não documentada | **não baixado para o repositório**, fora do catálogo; decisão do proprietário |
| (histórico) | `human-body-surface.v1.glb` | Z-Anatomy | CC BY-SA 4.0, com pendências | somente local: ignorado pelo Git, fora do catálogo |

`src/app/experience-composition.test.ts` verifica que todo arquivo do
catálogo aparece aqui com o SHA-256 atual, título e DOI iguais aos créditos
exibidos na interface, nome versionado com cache HTTP imutável, e que nenhum
arquivo ignorado pelo Git é servido.

O [inventário do Bloco 07A](./anatomy/FOUNDATION.md) registra fontes elegíveis,
licenças e referenciais da expansão. A pelve masculina HRA v1.3, prova local do
07A, foi publicada no Bloco 07B.1 com os mesmos bytes, junto com os joelhos e
os discos masculinos e com o atlas BodyParts3D (seções "Esqueleto HRA no corpo
humano" e "Atlas esquelético BodyParts3D 4.0"). O Bloco 07B.2 acrescentou o atlas
muscular do mesmo modelo (seção "Atlas muscular BodyParts3D 4.0"). Os agregados HRA com objetos
Allen permanecem bloqueados com o encéfalo.

**Nomes imutáveis.** O conteúdo de um arquivo servido nunca muda sob o mesmo
nome: `/assets/models/**` é servido com
`Cache-Control: public, max-age=31536000, immutable` (`next.config.ts`).
Qualquer alteração de bytes exige um novo nome (`.v2`, `.v3`…) e uma nova
entrada neste documento.

---

## Inventário dos arquivos (Bloco 07B.2, 2026-12-09)

| Universo | Quantidade | Composição |
| --- | ---: | --- |
| Arquivos `.glb` em `public/assets/models` numa cópia de trabalho de desenvolvimento | 51 | 50 versionados + `human-body-surface.v1.glb`, local, ignorado pelo Git e fora do catálogo |
| GLBs versionados | 50 | 35 do Bloco 07B.1 + 15 do atlas muscular |
| Assets ativos no catálogo | 49 | todos usados por alguma cena; nenhum órfão |
| Entradas de asset nas cenas | 50 | `human-spinal-cord` é compartilhado pelas cenas `human` e `spinal-cord` |
| Assets carregados por cena | — | muscular-system 11 (+4 sob demanda); demais cenas como no 07B.1 |

Os 50 arquivos versionados têm o SHA-256 documentado neste arquivo e conferido
em 2026-12-09. Um clone limpo tem 50 GLBs.

## Inventário dos arquivos (Bloco 07B.1, 2026-12-09)

| Universo | Quantidade | Composição |
| --- | ---: | --- |
| Arquivos `.glb` em `public/assets/models` numa cópia de trabalho de desenvolvimento | 36 | 35 versionados + `human-body-surface.v1.glb`, local, ignorado pelo Git e fora do catálogo |
| GLBs versionados | 35 | 22 do Bloco 06C + 4 HRA esqueléticos + 9 do atlas BodyParts3D |
| Assets ativos no catálogo | 34 | todos usados por alguma cena; nenhum órfão |
| Entradas de asset nas cenas | 35 | `human-spinal-cord` é compartilhado pelas cenas `human` e `spinal-cord` |
| Assets carregados por cena | — | human 2 (+4 sob demanda, ao mostrar as layers esqueléticas), skeletal-system 9; demais cenas como no 06C |

Os 35 arquivos versionados têm o SHA-256 documentado neste arquivo e conferido
em 2026-12-09. Um clone limpo tem 35 GLBs.

## Inventário dos arquivos (Bloco 06C, 2026-12-08)

Contagens de universos diferentes, reconciliadas a partir do repositório, do
catálogo (`src/app/experience-config.ts`) e das cenas:

| Universo | Quantidade | Composição |
| --- | ---: | --- |
| Arquivos `.glb` em `public/assets/models` numa cópia de trabalho de desenvolvimento | 23 | 22 versionados + `human-body-surface.v1.glb`, local, ignorado pelo Git e fora do catálogo |
| GLBs versionados | 22 | 21 ativos + `human-body-surface.v2.glb`, histórico preservado com URL imutável |
| Assets ativos no catálogo | 21 | todos usados por alguma cena; nenhum órfão |
| Entradas de asset nas cenas | 22 | `human-spinal-cord` é compartilhado pelas cenas `human` e `spinal-cord` |
| Assets carregados por cena | — | human 2, spinal-cord 1, nervous-tissue 3, neuron 1, neuronal-cell-body 6, nucleus 3, chromatin 1, chromosome 1, nucleosome 2, dna 2 |

Os "11 GLBs" citados no Bloco 06A são as saídas do gerador subcelular (9 do
Bloco 05 e 2 do 06A); o Bloco 06B acrescentou 4 moleculares (18 → 22
versionados). Os 22 arquivos versionados têm o SHA-256 documentado neste
arquivo e conferido em 2026-12-08. Um clone limpo tem 22 GLBs.

## Seleção da fonte anatômica

Pesquisa feita em 2026-12-07, em fontes primárias. O critério foi uma
superfície externa do corpo inteiro com licença que permita, sem ambiguidade,
uso comercial, redistribuição, modificação e conversão, independente da
licença do código do BioScale, e com proveniência verificável.

| Fonte | Superfície do corpo | Outros sistemas | Formato | Licença (fato documentado) | Avaliação |
| --- | --- | --- | --- | --- | --- |
| **Human Reference Atlas (HRA) 3D Reference Object Library** (HuBMAP) | sim: `skin-male` (v1.0–v1.4) e `skin-female` (até v1.5) | 88 conjuntos `ref-organ` no catálogo, entre eles `brain`, `spinal-cord`, `heart`, `blood-vasculature`, `lymph-node` e `united` (todos os órgãos), por sexo, no mesmo referencial do Visible Human | GLB | CC BY 4.0, declarada por objeto digital nos metadados oficiais | **escolhida** |
| BodyParts3D (DBCLS) | um arquivo por ID da FMA; segundo um relato de terceiros (não verificado), a pele (FMA7163) mistura superfícies interna e externa | estruturas por ID da FMA num referencial comum (quantidade não verificada nesta revisão) | OBJ (`isa_BP3D_4.0_obj_99.zip`, `partof_…`) | CC BY 4.0 na página oficial (atualizada em 2025-02-27); versões antigas citadas como CC BY-SA 2.1 Japan | candidata futura para estruturas internas; nenhuma malha foi baixada nem verificada |
| Z-Anatomy | sim (collection `9: Regions of human body`) | atlas completo em `.blend` | Blender | CC BY-SA 4.0, com exceções NC de terceiros e divergências (ver Histórico) | não distribuível sem decisão do proprietário |
| NIH 3D | hospeda entradas do HRA: "Skin, Male" (3DPX-021016) e "Skin, Female" (3DPX-020986), ambas CC-BY | outros modelos com licenças por entrada | vários | por entrada | plataforma de distribuição; a fonte canônica com DOI é o CDN do HRA |
| Human-Atlas (`slorksmo/Human-Atlas`) | — | — | — | a licença de um repositório de código não licencia modelos que ele distribua | apenas referência de engenharia; não usado como fonte de assets |

Por que o HRA:

- **Licença:** CC BY 4.0 sem ShareAlike nem NC, declarada no próprio objeto
  digital (`license` nos metadados JSON-LD do CDN). O BioScale não precisa
  mudar a licença do seu código.
- **Proveniência:** DOI por versão, autoras identificadas, financiamento do
  NIH, dados de origem públicos (Visible Human Project, NLM).
- **Evolução:** os órgãos de referência do HRA compartilham o referencial do
  Visible Human, com posicionamentos publicados em milímetros. É a base
  natural para alinhar sistemas futuros (encéfalo e medula, na jornada do
  MVP).
- **Sexo do modelo:** foi escolhida a pele masculina (v1.4), do mesmo doador
  que deu origem ao BodyParts3D e ao primeiro asset. É uma escolha de
  continuidade, não científica; a pele feminina (v1.5) tem a mesma licença.
  A medula espinal segue a mesma escolha (masculina), pois os órgãos de
  referência de um sexo compartilham o referencial daquele corpo.
  **Decisão aberta** para o proprietário (Open Decisions).

---

## Referencial espacial compartilhado (HRA)

Verificado em 2026-12-07. Todos os assets do HRA usados pela aplicação são
servidos no **referencial nativo da pele masculina v1.4**, sem transformação
em runtime. Isso foi demonstrado, não presumido.

### Convenção oficial (fato documentado)

O `hra-api` oficial (`hubmapconsortium/hra-api`,
`src/library/shared/spatial/spatial-graph.js`, commit `e51be9d`, 2024-10-11)
compõe um `SpatialPlacement` como `translate(T) · rotateXYZ(R) · scale(S)`,
com translações em milímetros convertidas para metros, e encadeia o caminho
objeto 3D → entidade espacial → corpo de referência como `global · local`.

### Cálculo (inferência técnica, verificada pelo script)

Para cada objeto digital, `scripts/assets/prepare-hra-asset.mjs` aplica essa
convenção aos posicionamentos publicados no `graph.json` oficial e exige que a
transformação objeto → `hra-ccf-body#VHMale` seja a de referência (tolerância
1e-9). Para os objetos usados, o resultado é o mesmo:

| Objeto | Local (objeto → entidade) | Global (entidade → corpo) | Objeto → corpo |
| --- | --- | --- | --- |
| Skin, Male v1.4 | R = (−90°, 0, 0); T = (524,4569; 913,102269; 167,86468) mm | T = (−524,4569; −913,102269; −167,86468) mm | Rx(−90°), sem translação |
| Spinal Cord, Male v1.1 | R = (−90°, 0, 0); T = (13,5615151; −284,494936; 81,5236047) mm | T = (−13,5615151; 284,494936; −81,5236047) mm | Rx(−90°), sem translação |
| Brain, Male v1.4 (não usado) | mesma composição | — | Rx(−90°), sem translação |

Como objeto → corpo é a mesma matriz para todos, a transformação entre os
referenciais nativos dos arquivos é a **identidade**: os GLBs se alinham como
publicados. A rotação Rx(−90°), comum a todos, relaciona o referencial dos
arquivos ao do corpo de referência do HRA; o BioScale permanece no referencial
dos arquivos (+Y para cima) e não a aplica. Os posicionamentos datam de
2024-06-15 (medula) e 2025-06-15 (pele).

### Confirmação independente (fato documentado)

O conjunto `ref-organ/united-male` v1.10 do HRA (todos os órgãos montados num
único GLB) contém `VH_M_spinal_cord` e `Allen_brain` sem transformação de nó,
com limites iguais aos dos arquivos isolados. A pele (`VH_M_skin`), porém,
tem ali a translação (0,00357532129; 0; 0,000653232564) m — 3,6 mm em X e
0,7 mm em Z — que não aparece nos posicionamentos publicados da pele v1.4.
**Questão em aberto:** a origem dessa diferença não está documentada. O
BioScale segue os posicionamentos publicados (o arquivo isolado e seu
`graph.json`); a diferença é menor que a espessura da pele e não altera a
composição visível.

### Não inventar posicionamentos

Nenhum offset, escala ou rotação é ajustado à mão. Um asset do HRA cuja
transformação objeto → corpo diferir da de referência faz o script falhar; a
integração exigiria então registrar a transformação neste documento e
aplicá-la de forma explícita.

---

## Preparação reprodutível dos assets do HRA

```text
node scripts/assets/prepare-hra-asset.mjs <assetId> <source.glb> <graph.json> <crosswalk.csv> [--check | --output <novo.glb>]
```

`scripts/assets/hra-assets.mjs` é o manifesto: objeto digital, título, DOI,
URL e SHA-256 da fonte, SHA-256 do `graph.json` e do crosswalk, objeto
principal, termo de ontologia (UBERON ou FMA), objetos adicionais com seus
termos, política de material, reparo declarado e SHA-256 esperado da saída. Os três arquivos de entrada vêm do objeto digital
oficial (`https://cdn.humanatlas.io/digital-objects/<objeto>/`: o GLB e o
`crosswalk.csv` em `assets/`, e o `graph.json`). O script, sem dependências:

1. confere o SHA-256 da fonte;
2. valida a estrutura GLB 2.0 e a ausência de transformações de nó;
3. confere no crosswalk oficial o termo do objeto principal e dos objetos adicionais, cada um com nó único e malhas desenháveis;
4. calcula a transformação objeto → corpo (seção anterior) e exige a de referência;
5. confere as dimensões declaradas no `graph.json` com os limites do arquivo (1e-6 m);
6. aplica a política de material: `original` copia o arquivo sem mudar um
   byte (exceto o reparo declarado `disk-t9-normals`, que só reescreve seis
   normais); `neutral-opaque` troca só o material, no chunk JSON;
7. grava a saída e confere o SHA-256 esperado.

Substitui `prepare-human-body-surface.mjs` (removido), cujo resultado
reproduz byte a byte. Executado de novo em 2026-12-08 para os dois assets, com
as saídas idênticas às versionadas, e em 2026-12-09 (`--check`) para os quatro
assets esqueléticos, também idênticos. Os arquivos-fonte não são versionados.

---

## `human-body-surface` (v3, em uso)

A v3 deriva da v2 abaixo, com simplificação da malha e reordenação dos índices.
Preserva material, identificação `VH_M_skin`, UBERON, atribuição CC BY 4.0 e
referencial nativo. O GLB não usa quantização, extensões de compressão ou
transformações de nó. A modelagem da medula e o alinhamento HRA são independentes
da simplificação da superfície.

- Caminho `public/assets/models/anatomy/human/human-body-surface.v3.glb`.
- SHA-256 `d628928534b625f3e7a71cea973edb8c47a6d66f9ba56fd0aec3527f048fa16b`.
- 8.957.028 bytes, 373.132 triângulos, 186.568 vértices, uma malha.
- Preparação por `scripts/assets/prepare-human-surface-variant.mjs` com o
  `cli.js` do pacote `gltfpack@1.3.0` extraído fora da aplicação. Executar
  `node scripts/assets/prepare-human-surface-variant.mjs <cli.js> --check`
  reproduz os bytes a partir da v2 e compara com a v3 versionada. Omitindo
  `--check`, o comando só grava se o caminho da v3 ainda não existir.
- Opções `-noq -si 0.45 -se 0.0002 -kn -km -ke`, com verificação do hash
  de entrada e restauração do crédito no GLB. Métricas de geometria, navegador
  e técnicas avaliadas estão em [ARCHITECTURE.md §26](./ARCHITECTURE.md#26-performance).
  Referência da ferramenta: [gltfpack](https://meshoptimizer.org/gltf/).

**Revisão de licença confirmada.** A cadeia e a atribuição da v2 abaixo
aplicam-se à v3 com a declaração adicional de simplificação. A v2 fica na URL
original com o mesmo SHA-256.

---

## `human-body-surface` (v2, preservada)

### Identificação

| Campo | Valor |
| --- | --- |
| assetId | `human-body-surface` |
| Arquivo | `public/assets/models/anatomy/human/human-body-surface.v2.glb` |
| URL pública | `/assets/models/anatomy/human/human-body-surface.v2.glb` |
| BiologicalNode | `human` (a cena `human` referencia o asset) |
| VisualLayer | `surface` |
| SHA-256 do GLB | `e4e7f12ced700b81539b4b64d4386bad9e81e22056990d73c6b8809a0b26a99b` (19.902.280 bytes) |

### Fonte (fato documentado)

Metadados oficiais do objeto digital, lidos em 2026-12-07 em
<https://cdn.humanatlas.io/digital-objects/ref-organ/skin-male/v1.4/>:

| Campo | Valor |
| --- | --- |
| Nome | 3D Reference Organ for Skin, Male |
| Versão | v1.4 (a mais recente do catálogo `ref-organ/skin-male` na data) |
| DOI | <https://doi.org/10.48539/HBM953.DCMN.563> |
| Criadoras | Kristen Browne, Heidi Schlehlein |
| Financiamento | National Institutes of Health |
| Publicador | HuBMAP |
| Licença | <https://creativecommons.org/licenses/by/4.0/> |
| Citação publicada | Browne, Kristen. 2024. *3D Reference Organ for Skin, Male v1.4*. https://doi.org/10.48539/HBM953.DCMN.563 |
| Arquivo | <https://cdn.humanatlas.io/digital-objects/ref-organ/skin-male/v1.4/assets/3d-vh-m-skin.glb> (`model/gltf-binary`) |
| Ontologia (`crosswalk.csv`) | `VH_M_skin` → `UBERON:0002097` (skin of body) |

Descrição publicada (resumo): o órgão de referência foi criado com dados do
Visible Human Male, fornecidos pela National Library of Medicine (Spitzer et
al. 1996; Ackerman 1998); foi ajustado para abrir espaço ao tríceps sural e
aos ossos do tornozelo, e na v2.3 a cabeça foi aproximada da pele original do
Visible Human Male.

Outros documentos consultados:

- A biblioteca CCF/HRA declara: "All CCF 3D reference objects are released
  under Attribution 4.0 International (CC BY 4.0)"
  (<https://hubmapconsortium.github.io/ccf/pages/ccf-3d-reference-library.html>).
- O repositório-fonte `hubmapconsortium/ccf-3d-reference-object-library` tem
  licença CC-BY-4.0 detectada pelo GitHub.
- Termos de uso do HuBMAP: dados fornecidos sem garantias, inclusive de não
  violação de direitos de terceiros.

### Dados de terceiros: Visible Human Project (fato documentado)

Páginas da NLM consultadas em 2026-12-07
(<https://www.nlm.nih.gov/research/visible/visible_human.html>,
<https://www.nlm.nih.gov/research/visible/getting_data.html>,
<https://www.nlm.nih.gov/databases/download/terms_and_conditions.html>):

- "As of 2019, a license is no longer required to access the VHP datasets."
  A licença de dados da NLM foi substituída por Termos e Condições em julho
  de 2019.
- Os termos pedem reconhecimento da NLM como fonte, com a frase "Courtesy of
  the U.S. National Library of Medicine", e proíbem sugerir endosso da NLM.
- Quem redistribui dados da NLM deve manter a versão mais recente ou deixar
  claro que não a reflete. Os termos não tratam de uso comercial nem de obras
  derivadas.

### Cadeia de proveniência

Cada elo foi verificado por hash em 2026-12-07.

```text
CDN oficial do HRA: ref-organ/skin-male/v1.4/assets/3d-vh-m-skin.glb
  SHA-256 4764602f0866fbdad19382e7f12ba148ee33141677153b556f7238116bc33c2a (19.901.928 bytes)
    ↓  scripts/assets/prepare-human-body-surface.mjs (determinístico, sem dependências)
public/assets/models/anatomy/human/human-body-surface.v2.glb
  SHA-256 e4e7f12ced700b81539b4b64d4386bad9e81e22056990d73c6b8809a0b26a99b (19.902.280 bytes)
  chunk BIN idêntico ao da fonte: SHA-256 0581aa2df85406927161f9997da6c25cd6e181b344e05b4ce0f71b08bbdeca55
```

O arquivo-fonte não é versionado. Para reproduzir:

1. Baixar do objeto digital o GLB, `graph.json` e `assets/crosswalk.csv`.
2. `node scripts/assets/prepare-hra-asset.mjs human-body-surface <3d-vh-m-skin.glb> <graph.json> <crosswalk.csv>`
   (seção "Preparação reprodutível"). O script recusa uma fonte com SHA-256
   diferente e confere o da saída.

A primeira preparação (2026-12-07) usou `prepare-human-body-surface.mjs`, já
removido; o script atual mantém a mesma string `asset.generator` para que os
bytes publicados não mudem.

### Transformação realizada

- **Somente o chunk JSON muda.** O material de visualização do HRA (azul,
  `alphaMode: BLEND`, opacidade 0,65) foi substituído pelo material neutro
  opaco do primeiro asset (`baseColorFactor` 0,65/0,48/0,36, metallic 0,
  roughness 0,85), de face única. `asset.generator` e `asset.copyright`
  registram a origem e a atribuição.
- **Geometria inalterada:** o chunk BIN é copiado byte a byte. Não há
  soldagem, remalhamento, simplificação, compressão nem recálculo de normais.
- **Transformação espacial nativa preservada:** nenhum nó tem transformação, e
  o BioScale não aplica escala, rotação nem translação.

### Características do arquivo

| Item | Valor |
| --- | --- |
| Estrutura | 1 cena, 1 nó (`VH_M_skin`), 1 malha, 1 primitiva, 1 material, sem texturas, UVs, animações, skins nem extensões |
| Geometria | 414.594 vértices, 829.184 triângulos (índices `uint32`), atributos `POSITION` e `NORMAL` |
| Draw calls | 1 |
| Limites (Scene Units) | x −0,5245 a 0,5187; y −0,9131 a 0,9112; z −0,1679 a 0,1578 |
| Dimensões | 1,0432 × 1,8243 × 0,3256 SU (largura com os braços abduzidos) |
| Centro dos limites | (−0,003; −0,001; −0,005): origem no centro do corpo |
| Validação Khronos | glTF-Validator 2.0.0-dev.3.10: 0 erros, 0 avisos, 2 *hints* `BUFFER_VIEW_TARGET_MISSING` (já presentes na fonte) |
| Three.js | carrega pelo `GLTFLoader` (verificado em teste, `src/app/anatomical-scenes.test.ts`) |

Inferências técnicas, verificadas nos arquivos:

- **Unidade = metro.** O grafo oficial do objeto declara dimensões de
  1043,15 × 1824,28 × 325,63 mm, exatamente os limites do GLB × 1000. Como as
  Scene Units não são convertidas (ARCHITECTURE.md §11.2), 1 SU corresponde a
  1 m neste asset por coincidência de dados, não por regra.
- **Orientação:** +Y para cima e frente voltada para +Z. Nos pés, a sola se
  estende 8,6 cm em +Z além do tornozelo e quase nada em −Z (os dedos ficam à
  frente). A vista lateral renderizada confirma.
- **Normais e winding:** 99,995% dos triângulos têm winding coerente com as
  normais declaradas, então o asset é renderizado com face única.

### Posicionamento no referencial do HRA (fato documentado)

O grafo do objeto (`graph.json`, posicionamentos datados de 2025-06-15)
publica:

- posicionamento local do objeto 3D: rotação x −90°, translação
  (524,4569; 913,102269; 167,86468) mm;
- posicionamento global em `hra-ccf-body#VHMale`: translação
  (−524,4569; −913,102269; −167,86468) mm, sem rotação nem escala.

A composição desses posicionamentos foi resolvida ao adicionar o segundo
sistema: ver "Referencial espacial compartilhado". O referencial nativo deste
arquivo é o referencial comum dos assets do HRA na aplicação.

### Atribuição

A CC BY 4.0 exige crédito, aviso de licença, link e indicação das
modificações. Texto adotado para o asset:

> Superfície do corpo humano (`human-body-surface.v2.glb`): derivada de
> "3D Reference Organ for Skin, Male v1.4", Kristen Browne e Heidi
> Schlehlein, Human Reference Atlas 3D Reference Object Library (HuBMAP),
> https://doi.org/10.48539/HBM953.DCMN.563, licenciada sob CC BY 4.0
> (https://creativecommons.org/licenses/by/4.0/). Dados do Visible Human
> Project: Courtesy of the U.S. National Library of Medicine. Modificações:
> material substituído por material neutro opaco; geometria inalterada.

O mesmo conteúdo está em `asset.copyright` do GLB e, desde o Bloco 02, na
interface ("Créditos dos modelos 3D", a partir do `AssetDescriptor.credit` do
catálogo). O BioScale não sugere endosso do HuBMAP, do NIH nem da NLM.

### Revisões

- Revisão científica: **não realizada** (ARCHITECTURE.md §23).
- Revisão de licença: licença do objeto, proveniência e termos dos dados de
  origem verificados em fontes oficiais; cadeia de arquivos verificada por
  hash. Pontos em aberto, nenhum impeditivo da distribuição:
  1. ~~exibir a atribuição na interface~~ — **resolvido no Bloco 02**: a
     interface exibe título, autoras, publicador, links da fonte (DOI) e da
     licença, modificações e o aviso da NLM;
  2. a citação publicada traz apenas Kristen Browne, enquanto os metadados
     listam também Heidi Schlehlein; o texto adotado credita as duas;
  3. a regra da NLM sobre versão mais recente foi aplicada de forma
     conservadora: a versão usada (v1.4) está registrada, e versões
     posteriores do HRA podem existir.

**LICENSE REVIEW: CONFIRMED** (CC BY 4.0; pendências acima são de apresentação)

---

## `human-spinal-cord` (v1, em uso)

### Identificação

| Campo | Valor |
| --- | --- |
| assetId | `human-spinal-cord` |
| Arquivo | `public/assets/models/anatomy/human/human-spinal-cord.v1.glb` |
| URL pública | `/assets/models/anatomy/human/human-spinal-cord.v1.glb` |
| BiologicalNode | `spinal-cord` (objeto selecionável `VH_M_spinal_cord`); aparece também na cena `human` |
| VisualLayer | `central-nervous-system` na cena `human`; conteúdo base na cena `spinal-cord` |
| SHA-256 do GLB | `b8a2c2a288a8f7af84d5b93900b3c506a7996aa28518e9fb8a3ab9b6db6e6827` (490.652 bytes) |

### Fonte (fato documentado)

Metadados oficiais do objeto digital, lidos em 2026-12-07 em
<https://cdn.humanatlas.io/digital-objects/ref-organ/spinal-cord-male/v1.1/>
(registro em <https://lod.humanatlas.io/ref-organ/spinal-cord-male/v1.1>):

| Campo | Valor |
| --- | --- |
| Nome | 3D Reference Organ for Spinal Cord, Male |
| Versão | v1.1 (a mais recente do catálogo `ref-organ/spinal-cord-male` na data) |
| Título nos créditos | 3D Reference Organ for Spinal Cord, Male v1.1 |
| DOI | <https://doi.org/10.48539/HBM575.VDJW.494> |
| Criadoras | Kristen Browne (ORCID 0000-0003-4066-7531), Heidi Schlehlein (ORCID 0000-0002-3333-5646) |
| Financiamento | National Institutes of Health |
| Publicador | HuBMAP |
| Licença | <https://creativecommons.org/licenses/by/4.0/> |
| Citação publicada | Browne, Kristen, and Heidi Schlehlein. 2024. *3D Reference Organ for Spinal Cord, Male, v1.1*. https://doi.org/10.48539/HBM575.VDJW.494 |
| Arquivo | <https://cdn.humanatlas.io/digital-objects/ref-organ/spinal-cord-male/v1.1/assets/3d-vh-m-spinal-cord.glb> (`model/gltf-binary`) |
| Entidade espacial | "Spatial entity of male spinal cord", `representation_of` `UBERON:0002240`, dimensões 20,709 × 465,183 × 79,635 mm, criada em 2024-06-15 |

Descrição publicada (resumo): criado com dados do Visible Human Male,
fornecidos pela National Library of Medicine (Spitzer et al. 1996; Ackerman
1998); Frostell et al. 2016 (diâmetro segmentar da medula saudável) foi usado
como referência na preparação do modelo. Os dados da NLM seguem os termos
descritos na seção da superfície ("Courtesy of the U.S. National Library of
Medicine").

### Crosswalk oficial (fato documentado)

`assets/crosswalk.csv` do objeto digital tem 31 linhas: `VH_M_spinal_cord →
UBERON:0002240` (spinal cord) e 30 segmentos (C1–C8, T1–T12, L1–L5, S1–S5,
ex.: `VH_M_C1_segment_of_cervical_spinal_cord → UBERON:0006469`). O BioScale
mapeia só o objeto inteiro ao nó `spinal-cord`; os segmentos não são nós do
grafo, e um clique num segmento seleciona a medula (ARCHITECTURE.md §17.7).

### Transformação realizada

**Nenhuma.** O arquivo servido é o arquivo oficial, byte a byte (SHA-256 da
fonte = SHA-256 da saída; política de material `original`). O material do HRA
já é opaco: `pasted__retina2`, amarelo (`baseColorFactor` 1/0,88/0,025),
metallic 0, roughness 0,26, com cores por vértice (`COLOR_0`).

```text
CDN oficial do HRA: ref-organ/spinal-cord-male/v1.1/assets/3d-vh-m-spinal-cord.glb
  SHA-256 b8a2c2a288a8f7af84d5b93900b3c506a7996aa28518e9fb8a3ab9b6db6e6827 (490.652 bytes)
    ↓  scripts/assets/prepare-hra-asset.mjs human-spinal-cord … (cópia verificada)
public/assets/models/anatomy/human/human-spinal-cord.v1.glb  (mesmo SHA-256)
```

### Características do arquivo

| Item | Valor |
| --- | --- |
| Estrutura | 1 cena, 31 nós (raiz `VH_M_spinal_cord` com 30 segmentos), 30 malhas, 1 material, sem texturas, UVs, animações, skins nem extensões; nenhum nó com transformação |
| Geometria | 8.993 vértices, 16.358 triângulos, atributos `POSITION`, `NORMAL` e `COLOR_0` |
| Draw calls | 30 |
| Limites (Scene Units = m) | x −0,0136 a 0,0071; y 0,2845 a 0,7497; z −0,0815 a −0,0019 |
| Dimensões | 0,0207 × 0,4652 × 0,0796 SU, iguais às do `graph.json` × 1/1000 (tolerância 1e-6 m) |
| Validação Khronos | glTF-Validator 2.0.0-dev.3.10: 0 erros, 0 avisos, 3 *hints* `BUFFER_VIEW_TARGET_MISSING` (do arquivo oficial) |
| Gerador | babylon.js glTF exporter for Autodesk MAYA 2023.2 |
| Three.js | carrega pelo `GLTFLoader`; contida na superfície, posterior ao centro do corpo, abaixo do topo da cabeça (`src/app/anatomical-scenes.test.ts`) |

A medula é curva no plano sagital: o centro das seções transversais medidas
varia de z = −0,077 (y = 0,45) a z = −0,009 (y = 0,70). Por isso o centro da
caixa envolvente, (−0,003; 0,517; −0,042), fica fora da malha. A câmera da
cena `spinal-cord` mira esse centro para enquadrá-la inteira; os testes de
picking miram um ponto sobre a malha.

### Atribuição

> Medula espinal (`human-spinal-cord.v1.glb`): "3D Reference Organ for Spinal
> Cord, Male v1.1", Kristen Browne e Heidi Schlehlein, Human Reference Atlas
> 3D Reference Object Library (HuBMAP),
> https://doi.org/10.48539/HBM575.VDJW.494, licenciada sob CC BY 4.0
> (https://creativecommons.org/licenses/by/4.0/). Dados do Visible Human
> Project: Courtesy of the U.S. National Library of Medicine. Arquivo
> original, sem modificações do BioScale.

Exibida na interface a partir do catálogo. Como o arquivo não é modificado,
não há `asset.copyright` próprio do BioScale nele.

### Revisões

- Revisão científica: **não realizada** (ARCHITECTURE.md §23).
- Revisão de licença: mesma base documental da superfície (objeto digital do
  HRA com CC BY 4.0 nos metadados, dados do Visible Human sob os termos da
  NLM); cadeia verificada por hash.

**LICENSE REVIEW: CONFIRMED** (CC BY 4.0)

---

## Esqueleto HRA no corpo humano (Bloco 07B.1)

Quatro objetos digitais do HRA masculino, no mesmo referencial da pele e da
medula. São amostras do esqueleto: o HRA v2.5 masculino não tem crânio, coluna
óssea, costelas, cintura escapular, membros superiores, mãos nem pés.

### Fonte (fato documentado)

Metadados oficiais (`metadata.json` de cada objeto digital em
`https://cdn.humanatlas.io/digital-objects/ref-organ/<objeto>/`), lidos em
2026-12-08 e conferidos em 2026-12-09. Criadoras: Kristen Browne (ORCID
0000-0003-4066-7531) e Heidi Schlehlein (ORCID 0000-0002-3333-5646).
Publicador: HuBMAP. Licença: <https://creativecommons.org/licenses/by/4.0/>.
Dados do Visible Human Male (NLM).

| assetId | Título nos créditos | Objeto digital | DOI |
| --- | --- | --- | --- |
| `human-pelvis-reference` | 3D Reference Organ for Pelvis, Male v1.3 | `ref-organ/pelvis-male/v1.3`, `3d-vh-m-pelvis.glb` | <https://doi.org/10.48539/HBM384.SBWX.873> |
| `human-left-knee` | 3D Reference Organ for Knee, Male, Left v1.2 | `ref-organ/knee-male-left/v1.2`, `3d-vh-m-knee-l.glb` | <https://doi.org/10.48539/HBM839.JJQF.873> |
| `human-right-knee` | 3D Reference Organ for Knee, Male, Right v1.2 | `ref-organ/knee-male-right/v1.2`, `3d-vh-m-knee-r.glb` | <https://doi.org/10.48539/HBM984.JRHT.838> |
| `human-intervertebral-disks` | 3D reference organ for intervertebral discs, Male v1.0 | `ref-organ/intervertebral-disk-male/v1.0`, `3d-vh-m-intervertebral-disk.glb` | <https://doi.org/10.48539/HBM747.XJJX.236> |

### Arquivos

| Arquivo | SHA-256 | Bytes | Transformação |
| --- | --- | ---: | --- |
| `public/assets/models/anatomy/human/human-pelvis-hra.v1.glb` | `5bfd2c34b62a7224796d50002bcdf9ded60ea11485a118351dfd1f19c6853e77` | 1.348.340 | nenhuma (SHA da fonte = SHA da saída) |
| `public/assets/models/anatomy/human/human-left-knee-hra.v1.glb` | `2f15b825da044aafef760ab62aa2e9111f63d674efaa4c3d96ddb04f9b1ef6aa` | 440.020 | nenhuma |
| `public/assets/models/anatomy/human/human-right-knee-hra.v1.glb` | `668b23ebdd01d8140a5fe32d4092fe53c541ba413f30159c48369653798f5100` | 440.080 | nenhuma |
| `public/assets/models/anatomy/human/human-intervertebral-disks-hra.v1.glb` | `0888ec6eea5a434345c01920247a5473b8e1c759283e66ee6bcadd009ae6cf74` | 19.567.220 | seis normais corrigidas (abaixo); fonte `f63335f49b3d90a97ab97cfb604fed7c524ea035ade350c9b44955d4c1f58de4` |

Hashes dos insumos de metadados, fixados no manifesto: pelve `graph.json`
`2810afff…ba0c8e29`, crosswalk `05f1523a…f0ee2b`; joelho esquerdo `07c4407e…3fba6d`
e `c897d534…46f7ad`; joelho direito `060e0a97…c95a3` e `1386537d…85bbec3`;
discos `787ab807…9753ec` e `d82764d3…abe084` (valores completos em
`scripts/assets/hra-assets.mjs`).

### Características (medidas no arquivo)

| Asset | Estrutura | Geometria | Dimensões (SU = m) | Khronos 2.0.0-dev.3.10 |
| --- | --- | --- | --- | --- |
| pelve | 24 nós, 14 malhas, 1 material | 37.151 vértices, 73.862 triângulos | 0,2835 × 0,2185 × 0,1728 | 0 erros, 0 avisos, 2 hints `BUFFER_VIEW_TARGET_MISSING` |
| joelho esquerdo | 22 nós, 20 malhas, 3 materiais | 11.840 vértices, 22.892 triângulos | 0,1734 × 0,8875 × 0,1646 | 0 erros, 0 avisos, 2 hints |
| joelho direito | 22 nós, 20 malhas, 3 materiais | 11.840 vértices, 22.892 triângulos | 0,1734 × 0,8875 × 0,1646 | 0 erros, 0 avisos, 2 hints |
| discos | 51 nós, 43 malhas, 43 materiais | 542.051 vértices, 271.146 triângulos | 0,0650 × 0,5415 × 0,0905 | 0 erros, 0 avisos, 3 hints |

Os hints vêm dos arquivos oficiais. Nenhum nó tem transformação, e o script
confirmou a identidade da matriz objeto → corpo e as dimensões do `graph.json`
(seção "Referencial espacial compartilhado").

- O "joelho" do HRA traz o fêmur (0,480 m), a tíbia (0,410 m), a fíbula e a
  patela inteiros, o menisco, a cartilagem articular e marcos de superfície
  (côndilos, entese dos cruzados e epicôndilos). Seis marcos não têm linha no
  crosswalk e herdam a seleção do fêmur.
- Os discos são 22 níveis (C2–C7, T1–T12, L1–L4; sem L5) e 21 núcleos
  pulposos. O nó `VH_M_intervertebral_joint` não tem linha no crosswalk.

### Crosswalk e objetos selecionáveis (fato documentado)

| Asset | Objeto → nó | Termos (crosswalk oficial) |
| --- | --- | --- |
| pelve | `VH_M_pelvis` → `bony-pelvis`; sacro, cóccix, ílio, púbis e ísquio → nós homônimos | UBERON 0001270, 0003690, 0001350, 0001273, 0001275, 0001274 |
| joelhos | `VH_M_knee_L/R` → `left-knee`/`right-knee`; fêmur, tíbia, fíbula e patela de cada lado → nós dos ossos do atlas | FMA 24978/24977; fêmur 24475/24474, tíbia 24478/24477, fíbula 24481/24480, patela 24487/24486 |
| discos | `VH_M_intervertebral_disk` → `intervertebral-disks`; cada disco → `disc-<nível>`; núcleos pulposos → conjunto `intervertebral-disks` devido à divergência entre nível e posição na fonte | UBERON 0001066; C2–C7 UBERON 0007265 e 0007260–0007264; T1–T12 e L1–L4 FMA (`src/content/nodes/anatomy/hra-discs.ts`, 22 de 22 conferidos no crosswalk em 2026-12-09) |

Ílio, púbis e ísquio do HRA juntam os dois lados e as partes compacta e
esponjosa; a seleção usa o grupo bilateral. Os lados não viram nós próprios.

### Correção do arquivo dos discos

O exportador deixou seis normais nulas (0, 0, 0) na malha
`VH_M_intervertebral_disk_of_ninth_thoracic_vertebra` (vértices 20408, 20410,
20412, 20413, 20684 e 20685). O manifesto declara o reparo `disk-t9-normals`,
que copia a normal do vértice válido mais próximo (a até 0,5 µm, medido na
fonte). Posições, índices, nomes, materiais, cores e demais bytes ficam iguais.
O script exige o layout esperado e falha se qualquer uma dessas normais não for
nula na fonte.

### Uso na aplicação

- Cena `human`, layers "Pelve e joelhos" e "Discos
  intervertebrais", dentro da pele: os assets só são baixados quando a pele
  fica transparente ou oculta ([LAYERS.md](rendering/LAYERS.md)).
- Simplificação dos discos avaliada e não adotada: com o `gltfpack` 1.3, de
  542 mil para 99 mil vértices (266 mil na variante precisa), desvio máximo
  de 2,43 mm e RMS de 0,08 mm (ADR 0011).
- Transferência medida em produção (Next.js, compressão HTTP): pelve 1.142.088 B,
  joelhos 362.129 e 360.784 B, discos 9.467.388 B; 0 B com cache.

### Atribuição

> Pelve, joelhos e discos intervertebrais (`human-pelvis-hra.v1.glb`,
> `human-left-knee-hra.v1.glb`, `human-right-knee-hra.v1.glb`,
> `human-intervertebral-disks-hra.v1.glb`): "3D Reference Organ for Pelvis,
> Male v1.3", "3D Reference Organ for Knee, Male, Left v1.2", "3D Reference
> Organ for Knee, Male, Right v1.2" e "3D reference organ for intervertebral
> discs, Male v1.0", Kristen Browne e Heidi Schlehlein, Human Reference Atlas
> 3D Reference Object Library (HuBMAP), licenciados sob CC BY 4.0. Dados do
> Visible Human Project: Courtesy of the U.S. National Library of Medicine.
> Modificação do BioScale só no arquivo dos discos: seis normais nulas do
> disco T9 corrigidas.

### Revisões

- Revisão científica: **não realizada** (ARCHITECTURE.md §23).
- Revisão de licença: metadados oficiais com CC BY 4.0, mesma base documental
  da pele e da medula; cadeia verificada por hash.

**LICENSE REVIEW: CONFIRMED** (CC BY 4.0)

---

## Atlas muscular BodyParts3D 4.0 (Bloco 07B.2)

A composição musculoesquelética (07B.3) reutiliza estes 15 GLBs e os nove GLBs
esqueléticos, com versões, hashes, bindings e CC BY 4.0 preservados. As
malhas dos 24 arquivos continuam com a segmentação original da
preparação dos atlas. A cena não inclui arquivos da referência HRA.
[Proveniência DBCLS](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)

### Fonte, licença e referencial (fatos documentados, lidos em 2026-12-09)

Mesma base, licença e atribuição do atlas esquelético (seção seguinte): BodyParts3D, DBCLS, release 4.0, CC BY 4.0, termo atual conferido de novo em 2026-12-09 ("The license for this database is specified in the Creative Commons Attribution 4.0 International", página atualizada em 2025-02-27). Os músculos vêm do arquivo IS-A `isa_BP3D_4.0_obj_99.zip` (142.717.267 B), e os ossos do atlas esquelético, do arquivo PART-OF.

**Mesmo referencial (inferência técnica, verificada):** sete ossos baixados dos dois arquivos (quadris, sacro, úmeros, escápula, clavícula) têm vértices idênticos (Δ = 0 mm) e faces idênticas; os OBJ diferem só em dois comentários (ID de representação e lógica de montagem). Músculos e ossos estão no mesmo modelo de corpo inteiro e no mesmo referencial, sem transformação entre eles.

### Seleção (regras explícitas, `docs/anatomy/bodyparts3d-muscles.v1.json`)

- **Universo:** elementos dos conceitos FMA5022 (*muscle organ*, 323 elementos), FMA85453 (*head of muscle organ*, 42) e FMA10474 (*zone of muscle organ*, 38) do índice `isa_element_parts.txt`; mais as partes ascendente e descendente do trapézio, os conjuntos de lumbricais e de interósseos palmares e dorsais da mão, os levantadores longos e curtos das costelas, os intertransversários cervicais anteriores e posteriores e o tendão do calcâneo. São 423 elementos.
- **Estrutura:** cada malha é o conceito FMA mais específico que contém o elemento, e os elementos do mesmo conceito formam uma malha. O resultado tem 398 estruturas e nenhum elemento repetido; o script rejeita elemento ou conteúdo duplicado.
- **Excluídos:** músculos papilares (cardíacos), subdivisões de camada muscular (lisa), retináculos, membranas interósseas, zona da fáscia lata, ligamentos de contenção, tróclea do oblíquo superior, tendão intermédio, tendão do levantador da pálpebra e arco tendíneo do levantador do ânus.
- **Ausentes da distribuição** (nenhum conceito no índice): masseter, temporal, pterigóideos, músculos da expressão facial (exceto o platisma), reto do abdome, oblíquo interno, transverso do abdome, quadrado do lombo, latíssimo do dorso, multífido, lumbricais e interósseos individuais da mão (só os conjuntos), interósseos dorsais do pé e extensor curto dos dedos.
- **Elementos espelhados:** o sufixo `M` marca o elemento do lado oposto. As malhas não são cópias vértice a vértice (as contagens diferem em 105 pares), mas os 191 pares direito/esquerdo são simétricos em relação a x = 0, com centróides a até 8,6 mm.

### Critério de contagem

| Natureza | Estruturas | Conta como músculo? |
| --- | ---: | --- |
| músculo (*muscle organ*) | 295 | sim |
| músculo representado só por cabeças ou porções (sem conceito no índice, um por lado) | 31 nós | sim |
| cabeça | 42 | não: parte do músculo |
| porção (*zone* do FMA, ex.: reto femoral, partes do deltoide) | 39 | não: parte do músculo |
| conjunto (uma malha para vários músculos: intercostais, lumbricais…) | 20 | não |
| tendão | 2 | não |

**326 músculos** contados em **398 estruturas selecionáveis**. A contagem segue o FMA (o reto femoral e os vastos são porções do quadríceps femoral).

### Pipeline reprodutível

```text
node scripts/assets/prepare-bodyparts3d-skeleton.mjs <pasta dos FJ*.obj> [--check | --report] --manifest docs/anatomy/bodyparts3d-muscles.v1.json
```

É o pipeline do atlas esquelético, estendido sem mudar a saída do esqueleto (`--check` sem `--manifest` continua idêntico): pasta de saída, materiais, gerador e aviso de copyright vêm do manifesto; o sufixo `M` é aceito; cada GLB leva só os materiais que usa. A transformação é a mesma (`[X, Z, −Y] / 1000`, normais recalculadas por área, ordem dos triângulos preservada, sem centralizar nem normalizar estruturas). `--check` regera os 15 arquivos em memória e os compara byte a byte com os versionados: 15 de 15 idênticos em 2026-12-09.

**Materiais ilustrativos:** três tons de músculo alternados por estrutura (sem significado anatômico, só para separar vizinhas) e um tom claro para o tendão; `roughness` 0,7, sem metal nem textura.

### Arquivos

| Arquivo | Camada | SHA-256 | Bytes | Estruturas | Vértices | Triângulos |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| `public/assets/models/anatomy/muscles/bp3d-muscles-head.v1.glb` | Cabeça: olhos, língua, palato, faringe e laringe | `bf5bcb434ae479d756d7a6c2b6cb8c5c870e728a476404365cfb4544edd382d4` | 7.963.352 | 52 | 230.092 | 400.810 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-neck.v1.glb` | Pescoço | `be9bc803d437bd08c5b84eb6d9d48d717362c438df9b3c575403a31842466b94` | 2.635.684 | 35 | 77.839 | 123.836 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-back-extrinsic.v1.glb` | Dorso: trapézio, romboides, levantador da escápula e serráteis posteriores | `463b9242cbbb2aca8545ce3419ccd1e1e2ed081b504b45b4b735474aa4a60da1` | 2.673.908 | 16 | 81.698 | 116.908 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-back-postvertebral.v1.glb` | Dorso: esplênios, eretores da espinha e semiespinais | `c92804de257cd04f7b20514056df460b08195e07cfcc130049c7dd2cf4cdb792` | 3.978.760 | 25 | 124.715 | 161.292 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-back-deep.v1.glb` | Dorso: pós-vertebrais profundos | `4f9caf0c19b5032ac71dcd5826db10be373ce616c630a99d170aaeb68fba10e3` | 2.727.028 | 23 | 88.822 | 96.484 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-thorax-abdomen.v1.glb` | Tórax e abdome | `2c0a9e61b91550a58777586daa5072674c2df822ff3d550eca7ea97df900c0af` | 8.662.156 | 15 | 252.013 | 433.806 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-thoracic-wall.v1.glb` | Parede torácica: intercostais e transverso do tórax | `b1b214b74087554780a9d239c81e6b016fa032df2d5aba61029e6ea0b3a650c0` | 17.796.644 | 5 | 463.271 | 560.344 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-shoulder-arm.v1.glb` | Ombro e braço | `c4c7095fb5babd95232d585ac7dd1aa3985be8e0d2fe7b7705cfea373f7b04bd` | 1.252.292 | 32 | 39.964 | 45.132 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-forearm-superficial.v1.glb` | Antebraço: superficiais | `2367a2df0e696d3d499dac6892a24e49afafb28dc664d43f78db5e5514e9ce53` | 2.099.000 | 26 | 66.029 | 82.656 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-forearm-deep.v1.glb` | Antebraço: profundos | `c51dc80a101ef0d87bcb70006ec11fb0b8f9c201bde81d129147201340f46ab2` | 897.548 | 16 | 28.843 | 32.292 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-hand.v1.glb` | Mão | `a9b53d698a0994df29c82fd69f5614547c16391daa882e269763ac6a8966820a` | 851.844 | 24 | 28.728 | 24.248 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-pelvis-hip.v1.glb` | Pelve e quadril | `6dcd6c88ef1a52fb9fbb61de278d8c6fdbbbc0d8300b9f9ad4c6d7996612e75a` | 2.422.028 | 33 | 76.163 | 95.164 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-thigh.v1.glb` | Coxa | `2fc8c961ee0f0d20708b7f6001882acacc9cc552183c0fb1180687b70b188829` | 2.400.592 | 30 | 71.466 | 110.712 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-leg.v1.glb` | Perna | `0e053e788fc3765d8e8cf11cd4773fc56fcc83e2710e26496d94fa977d273cd6` | 2.300.152 | 30 | 71.836 | 92.456 |
| `public/assets/models/anatomy/muscles/bp3d-muscles-foot.v1.glb` | Pé | `5aae9d421c5f7076ede475b5698d9d4d04be2d53fed6afd41326dbda18afa80f` | 1.068.868 | 36 | 35.423 | 32.260 |
| **Total** | | | **59.729.856** | **398** | **1.736.902** | **2.408.400** |

Khronos glTF-Validator 2.0.0-dev.3.10: 0 erros, avisos, infos e hints nos 15 arquivos. Validação geométrica: as 398 malhas têm volume assinado positivo (normais para fora) e coordenadas finitas; 14 relações músculo–osso esperadas conferem, entre elas bíceps anterior e tríceps posterior ao úmero, subescapular no lado costal da escápula, gastrocnêmio posterior à tíbia e glúteo máximo posterior ao quadril.

### Cobertura por camada

| Camada | Músculos (malha própria) | Cabeças | Porções | Conjuntos | Tendões |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cabeça: olhos, língua, palato, faringe e laringe | 46 | 0 | 6 | 0 | 0 |
| Pescoço | 32 | 0 | 3 | 0 | 0 |
| Dorso: trapézio, romboides, levantador da escápula e serráteis posteriores | 10 | 0 | 6 | 0 | 0 |
| Dorso: esplênios, eretores da espinha e semiespinais | 24 | 0 | 0 | 1 | 0 |
| Dorso: pós-vertebrais profundos | 14 | 0 | 0 | 9 | 0 |
| Tórax e abdome | 9 | 2 | 4 | 0 | 0 |
| Parede torácica: intercostais e transverso do tórax | 2 | 0 | 0 | 3 | 0 |
| Ombro e braço | 16 | 10 | 6 | 0 | 0 |
| Antebraço: superficiais | 18 | 8 | 0 | 0 | 0 |
| Antebraço: profundos | 16 | 0 | 0 | 0 | 0 |
| Mão | 12 | 6 | 0 | 6 | 0 |
| Pelve e quadril | 26 | 0 | 6 | 1 | 0 |
| Coxa | 18 | 4 | 8 | 0 | 0 |
| Perna | 24 | 4 | 0 | 0 | 2 |
| Pé | 28 | 8 | 0 | 0 | 0 |

As camadas de antebraço e dorso seguem a classificação de profundidade do FMA; as estruturas mostram essa classificação quando o FMA a declara. Cabeça, dorso profundo, parede torácica e antebraço profundo começam ocultos e só baixam o modelo quando mostrados.

### Atribuição

> Atlas muscular (`bp3d-muscles-*.v1.glb`): BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Títulos nos créditos: "BodyParts3D 4.0 — Músculos (Cabeça: olhos, língua, palato, faringe e laringe)", "BodyParts3D 4.0 — Músculos (Pescoço)", "BodyParts3D 4.0 — Músculos (Dorso: trapézio, romboides, levantador da escápula e serráteis posteriores)", "BodyParts3D 4.0 — Músculos (Dorso: esplênios, eretores da espinha e semiespinais)", "BodyParts3D 4.0 — Músculos (Dorso: pós-vertebrais profundos)", "BodyParts3D 4.0 — Músculos (Tórax e abdome)", "BodyParts3D 4.0 — Músculos (Parede torácica: intercostais e transverso do tórax)", "BodyParts3D 4.0 — Músculos (Ombro e braço)", "BodyParts3D 4.0 — Músculos (Antebraço: superficiais)", "BodyParts3D 4.0 — Músculos (Antebraço: profundos)", "BodyParts3D 4.0 — Músculos (Mão)", "BodyParts3D 4.0 — Músculos (Pelve e quadril)", "BodyParts3D 4.0 — Músculos (Coxa)", "BodyParts3D 4.0 — Músculos (Perna)", "BodyParts3D 4.0 — Músculos (Pé)". Modificações do BioScale: OBJ convertido em GLB com transformação dos eixos, milímetros para metros, normais recalculadas, materiais ilustrativos e agrupamento por estrutura e região.

### Revisões

- Revisão científica: **não realizada** (ARCHITECTURE.md §23); a fonte avisa que os dados podem conter erros.
- Revisão de licença: termo atual da distribuição oficial; elementos verificados por CRC do ZIP e SHA-256.

**LICENSE REVIEW: CONFIRMED** (CC BY 4.0)

---

## Atlas esquelético BodyParts3D 4.0 (Bloco 07B.1)

### Fonte (fatos documentados, lidos em 2026-12-09)

| Campo | Valor |
| --- | --- |
| Base | BodyParts3D, Database Center for Life Science (DBCLS), LSDB Archive; DOI da base <https://doi.org/10.18908/lsdba.nbdc00837-000> |
| Criador | Kousaku Okubo (DBCLS) |
| Versão | 3D data Release 4.0 (nota de versão de 2013-05-16; histórico do site: atualização em 2013-06-19) |
| Distribuição | `partof_BP3D_4.0_obj_99.zip` (PART-OF, redução de polígonos de 99%), em <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html> |
| Licença | "The license for this database is specified in the Creative Commons Attribution 4.0 International" (<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>, atualizada em 2025-02-27): redistribuição e obras derivadas livres, com atribuição |
| Atribuição pedida | "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International" |
| Artigo | Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K. BodyParts3D: 3D structure database for anatomical concepts. *Nucleic Acids Res.* 2009;37(Database issue):D782–D785. <https://doi.org/10.1093/nar/gkn613> (Crossref) |
| Modelo | "a three-dimensional whole-body model for an adult human male"; as páginas oficiais não nomeiam o modelo de origem |
| Aviso da fonte | a nota da versão 4.0 avisa que os dados podem incluir conceitos ainda sem modelo 3D e erros que impedem o uso como modelo de anatomia normal |

Só a distribuição atual, sob CC BY 4.0, foi usada; espelhos e edições
históricas CC BY-SA 2.1 Japan ficaram de fora.

### Seleção e pipeline

O índice `partof_element_parts.txt` liga cada conceito FMA aos elementos
(arquivos `FJ*.obj`) que o compõem. Foram escolhidos 198 conceitos de ossos e
200 elementos: cada osso é um único elemento, exceto o esterno (três). Nenhum
elemento é usado duas vezes, e nenhum composto é desenhado junto com seus
elementos. Os OBJ foram extraídos do ZIP oficial por faixas HTTP, com CRC do ZIP
e SHA-256 de cada elemento registrados em
`docs/anatomy/bodyparts3d-skeleton.v1.json`, junto com os índices (SHA-256),
o termo FMA, o nome e a região de cada osso.

```text
node scripts/assets/prepare-bodyparts3d-skeleton.mjs <pasta com os FJ*.obj> [--check | --report]
```

O script, sem dependências: confere o SHA-256 de cada elemento; lê vértices e
triângulos; converte eixos e unidade com `[X, Z, −Y] / 1000` (OBJ com +Z
superior e +Y posterior, em mm, para +Y superior, +Z anterior, em m; a unidade
não é declarada em texto pela fonte e foi confirmada pelas dimensões: 1,706 m
do pé ao vértice do crânio); preserva a ordem dos triângulos; recalcula as
normais por área; aplica um material neutro ("Osso · cor ilustrativa"); grava
um GLB por região, com um nó e uma malha por osso, nomeada `FMA_<id>`; e confere
o SHA-256 esperado. `--check` regera em memória e compara com os arquivos
versionados (9 de 9 idênticos em 2026-12-09). Translação zero: o atlas fica no
referencial próprio do BodyParts3D, sem registro com o corpo HRA.

### Arquivos

| Arquivo | SHA-256 | Bytes | Ossos | Vértices | Triângulos |
| --- | --- | ---: | ---: | ---: | ---: |
| `public/assets/models/anatomy/skeleton/bp3d-skull.v1.glb` | `5e6d40c7302820b18d79ae74f50d095433443c8e3224fa3e13c9aee36c074b6f` | 2.590.480 | 22 | 75.521 | 127.094 |
| `public/assets/models/anatomy/skeleton/bp3d-spine.v1.glb` | `cd406b7324a9b5bbda75bed4e76bf4f909b80b4421be959ff96dd8f4ae2321c5` | 1.241.628 | 24 | 35.996 | 60.164 |
| `public/assets/models/anatomy/skeleton/bp3d-thorax.v1.glb` | `c862b41b5fa686eee4051b973cfc23882570cec953230c4617625809e084a747` | 3.289.420 | 25 | 91.615 | 178.876 |
| `public/assets/models/anatomy/skeleton/bp3d-shoulder-girdle.v1.glb` | `eb0c699c187a05e3955d21953a144d588b12be2f80f7dbae0c6d6e9d4a654dd5` | 1.023.724 | 4 | 28.371 | 56.600 |
| `public/assets/models/anatomy/skeleton/bp3d-bony-pelvis.v1.glb` | `96453fbd21d9e9406508dd986ba2f9576b724e6ce1fda11fabbf422e457406da` | 278.292 | 3 | 7.832 | 14.628 |
| `public/assets/models/anatomy/skeleton/bp3d-upper-limb-bones.v1.glb` | `f54ec8fcf95cf2da7a30e5dd4b73a4d9034fbf85d11dcf691500487c3ec354ce` | 213.468 | 6 | 6.058 | 10.590 |
| `public/assets/models/anatomy/skeleton/bp3d-hand-bones.v1.glb` | `a1472665b0c71c724c3830a47c6c9347ee2db4438e153234acfc1afc371fa363` | 452.268 | 54 | 12.331 | 19.948 |
| `public/assets/models/anatomy/skeleton/bp3d-lower-limb-bones.v1.glb` | `ec18edcbf8ffb640efa0d0dd6c7569905b1fd68b385bee2116dc77f3e3c0d173` | 236.248 | 8 | 6.462 | 12.544 |
| `public/assets/models/anatomy/skeleton/bp3d-foot-bones.v1.glb` | `1c6db3e595700cda42a7a38681d4c9ae818e601174aa25c124f126bab87d373b` | 654.800 | 52 | 18.218 | 30.328 |
| **Total** | | **9.980.328** | **198** | **282.404** | **510.772** |

Khronos glTF-Validator 2.0.0-dev.3.10: 0 erros, avisos, infos e hints nos nove
arquivos. Transferência em produção (compressão HTTP): 8.292.579 B a frio; 0 B
com cache.

### Cobertura

| Região (layer) | Ossos |
| --- | --- |
| Crânio | 22: frontal, occipital, esfenoide, etmoide, vômer, mandíbula; parietais, temporais, maxilas, zigomáticos, nasais, lacrimais, palatinos e conchas nasais inferiores (pares) |
| Coluna vertebral | 24 vértebras: C1–C7, T1–T12, L1–L5 |
| Caixa torácica | 24 costelas e o esterno (manúbrio, corpo e processo xifoide como uma estrutura) |
| Cintura escapular | clavículas e escápulas |
| Pelve óssea | ossos do quadril esquerdo e direito e o sacro |
| Braços e antebraços | úmeros, rádios e ulnas |
| Mãos | 54: carpo (8), metacarpo (5) e falanges (14) de cada lado |
| Coxas e pernas | fêmures, patelas, tíbias e fíbulas |
| Pés | 52: tarso (7), metatarso (5) e falanges (14) de cada lado |

**Ausentes:** cóccix, hioide e os seis ossículos da audição (198 + 8 = 206).
Cartilagens, ligamentos, cápsulas articulares e discos não fazem parte do atlas
nem da contagem óssea. As articulações aparecem só como a relação espacial
entre ossos vizinhos.

### Atribuição

> Atlas esquelético (`bp3d-*.v1.glb`): BodyParts3D, © The Database Center for
> Life Science licensed under CC Attribution 4.0 International. Títulos nos
> créditos: "BodyParts3D 4.0 — Crânio", "BodyParts3D 4.0 — Coluna vertebral",
> "BodyParts3D 4.0 — Caixa torácica", "BodyParts3D 4.0 — Cintura escapular",
> "BodyParts3D 4.0 — Pelve óssea", "BodyParts3D 4.0 — Braços e antebraços",
> "BodyParts3D 4.0 — Mãos", "BodyParts3D 4.0 — Coxas e pernas" e
> "BodyParts3D 4.0 — Pés". Modificações do BioScale: OBJ convertido em GLB
> com transformação dos eixos, milímetros para metros, normais recalculadas,
> material neutro e agrupamento por osso e região.

O GLB grava o aviso em `asset.copyright`.

### Revisões

- Revisão científica: **não realizada** (ARCHITECTURE.md §23); a fonte avisa
  que os dados podem conter erros.
- Revisão de licença: termo atual da distribuição oficial lido na fonte;
  elementos verificados por hash.

**LICENSE REVIEW: CONFIRMED** (CC BY 4.0)

---

## Tecido nervoso (esquema BioScale)

O gerador original usa uma semente fixa e escreve três GLBs estáticos.
`node scripts/assets/generate-nervous-tissue-schematic.mjs --check` tem de
reproduzir os bytes de cada arquivo.
[Código-fonte](https://github.com/yuuriic/bioscale/blob/main/scripts/assets/generate-nervous-tissue-schematic.mjs)

| Crédito | Caminho | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| Tecido nervoso, esquema do BioScale: neurônios | `public/assets/models/histology/nervous-tissue/nervous-tissue-neurons.schematic.v1.glb` | 181.424 | `c943c9793d1c5f1362dc6dc6daff925917f01895a80feeb4fc809b4ea53d5720` |
| Tecido nervoso, esquema do BioScale: células da glia e mielina | `public/assets/models/histology/nervous-tissue/nervous-tissue-glia.schematic.v1.glb` | 243.848 | `d57d946db16a006b0c42fc2cdb92ac286a3741494c7c888fb3bc92fc59eb3a72` |
| Tecido nervoso, esquema do BioScale: axônios | `public/assets/models/histology/nervous-tissue/nervous-tissue-axons.schematic.v1.glb` | 6.468 | `aa306461560aae49c04eb624dbbc20897c7209e67f84723e79dcdabdb8407b90` |

A composição coloca corpos neuronais multipolares com astrócitos e micróglia
acima e axônios com mielina e oligodendrócitos abaixo. A disposição distingue
características de substância cinzenta e branca com fins didáticos. As
quantidades (7 neurônios, 13 células da glia e 9 axônios), a disposição,
as formas, as cores e as dimensões são ilustrativas. Os volumes não
representam uma amostra de uma pessoa ou um corte histológico. Os nomes
`neurons`, `glia` e `axons` ligam os objetos a neurônio, células da glia e
axônio no grafo. O asset da glia também contém a mielina, produzida por
oligodendrócitos no SNC. A posição do neurônio em destaque é uma coordenada
do esquema, em SU.

Os fatos subjacentes são de Betts et al., *Anatomy and Physiology 2e*, OpenStax,
seções [12.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-2-nervous-tissue)
e [13.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system).
Nenhum texto, figura, volume ou malha dessas fontes foi incorporado. O projeto
distribui suas próprias malhas, sem declarar licença de reutilização para
terceiros. A revisão especializada está pendente.

## Motoneurônio espinal de rato (NeuroMorpho.Org)

- **Alvarez-Control-Cell-1 (NeuroMorpho.Org NMO_32021)**. Motoneurônio alfa do
  gastrocnêmio, corno ventral lombar L4–L5, fêmea Wistar adulta de 14 a
  15 meses, grupo controle, marcação com Neurobiotina e reconstrução
  Neurolucida. A fonte descreve dendritos completos e axônio incompleto.
  [Metadados do espécime](https://neuromorpho.org/neuron_info.jsp?neuron_name=Alvarez-Control-Cell-1)
- Entrada SWC CNG de 3.477.547 bytes, SHA-256
  `814521b19c14883d03c6598cef7b77e7670b8e64c638c372e7c05431bda28c4f`,
  com 84.254 pontos. A URL de download e a versão estão em
  `scripts/assets/neuromorpho-assets.mjs`.
- A malha usa soma, dendritos e axônio, com raio de exibição mínimo de
  0,35 µm nos neuritos, simplificação Douglas–Peucker com tolerância de
  1,5 µm por seção sem ramificação e materiais próprios. Coordenadas em
  milímetros, com 1 SU = 1 mm e origem do SWC preservada.
  O GLB contém 56.121 vértices e 106.596 triângulos. A redução e as cores
  têm fins visuais. Núcleo, sinapses, atividade e mielina não foram modelados.
- Saída de 2.629.320 bytes em
  `public/assets/models/cellular/neuron/rat-spinal-motoneuron-nmo32021.v1.glb`,
  SHA-256 `7818400f6ad7ebaf1840cb2f3bccb99b5db9fff7857c4ab77d641a440060fce9`.
  Reprodução: `node scripts/assets/prepare-neuromorpho-neuron.mjs rat-spinal-motoneuron <source.swc> --check`.

**Licença CC BY 4.0 confirmada.** Os termos do NeuroMorpho.Org permitem uso
comercial, redistribuição e adaptação sob as condições da licença. As três
referências são atribuídas no GLB e na interface. [Termos de uso](https://neuromorpho.org/useterm.jsp)

1. Rotterman TM, Nardelli P, Cope TC, Alvarez FJ. *Normal distribution of VGLUT1
   synapses on spinal motoneuron dendrites and their reorganization after
   nerve injury*. J Neurosci. 2014;34(10):3475–3492. [DOI](https://doi.org/10.1523/JNEUROSCI.4768-13.2014)
2. NeuroMorpho.Org (RRID:SCR_002145).
3. Tecuatl C, Ljungquist B, Ascoli GA. *Accelerating the continuous community
   sharing of digital neuromorphology data*. FASEB Bioadv. 2024;6(7):207–221.
   [DOI](https://doi.org/10.1096/fba.2024-00048)

A escolha representa um espécime de rato. O conteúdo científico geral do nó
`neuron` continua com revisão especializada pendente.

### Outras fontes histológicas e celulares avaliadas

| Fonte | Recurso e adequação |
| --- | --- |
| NeuroMorpho.Org | SWC com morfologia, unidades e metadados por espécime. A consulta de neurônios humanos de medula encontrou motoneurônios iPSC em cultura sem soma ou axônio nas reconstruções avaliadas. O SWC Wistar preserva os três domínios necessários. |
| NIH 3D | Catálogo 3D com licenças por entrada. Não foi incorporado um volume histológico ou uma reconstrução neuronal desta fonte. |
| Allen Institute | Atlas experimentais com termos próprios e direitos a conferir por recurso. O atlas encefálico e suas condições constam na seção seguinte. |
| Cell Image Library | Imagens com licença individual, incluindo domínio público, CC BY e termos NC ou ND. Um corte 2D permite estudar a histologia sem fornecer profundidade 3D. [Licenças](https://cellimagelibrary.org/pages/license) |
| Human Protein Atlas | Dados e imagens de expressão associados a tecidos, incluindo medula. CC BY 4.0 para conteúdo próprio, com ressalvas para dados de terceiros e atribuição específica. [Licença e atribuição](https://www.proteinatlas.org/about/licence) |
| OpenStax | Referência dos fatos histológicos e celulares. A edição consultada declara CC BY-NC-SA 4.0 para seu conteúdo, que não foi incorporado aos assets. |

---

## Corpo celular e núcleo (esquemas intracelulares do BioScale)

Bloco 05, 2026-12-08. As cenas `neuronal-cell-body` e `nucleus` usam
representações **esquemáticas e originais**, geradas por
`scripts/assets/generate-subcellular-schematic.mjs`
([código-fonte](https://github.com/yuuriic/bioscale/blob/main/scripts/assets/generate-subcellular-schematic.mjs)).
Não são reconstruções: não descrevem o interior do motoneurônio NMO_32021 nem
de outro espécime.

### Por que não o interior do motoneurônio reconstruído (fato documentado e inferência técnica)

O SWC do NMO_32021 descreve a morfologia (pontos e raios do soma, dendritos e
axônio). Não contém organelas, posição do núcleo, distribuição de mitocôndrias,
organização da cromatina nem dimensões intracelulares daquele espécime. Por
isso a reconstrução continua a terminar na forma do neurônio, nenhum objeto
dela recebe nome de núcleo ou organela (verificado em teste), e a passagem
para o interior troca de representação, com a mudança declarada na interface
(`SceneRepresentation.note`) e na jornada guiada. O foco da transição
neurônio → corpo celular é o centroide dos vértices do soma publicado
(−0,0032; 0,0121; −0,0225 mm), um ponto da morfologia, não a posição de um
núcleo.

### Fontes candidatas avaliadas (fatos documentados em 2026-12-08)

Tipos de representação considerados: (1) reconstrução experimental,
(2) modelo científico de referência, (3) esquema educacional, (4) modelo
procedural original e (5) estrutura molecular experimental.

| Fonte | Recurso e licença (texto da fonte) | Adequação ao soma neuronal e ao núcleo |
| --- | --- | --- |
| Allen Cell Explorer (Allen Institute for Cell Science) | Termos de uso: "You may not redistribute the Content or Improvements for commercial purposes without our written permission"; uso, cópia e obras derivadas "for research or other noncommercial purposes". [Termos](https://www.allencell.org/terms-of-use.html) | O site organiza o conteúdo em torno de células hiPS humanas (menu "About our hiPS cells"; os termos não listam tipos celulares); nenhum modelo de soma neuronal foi identificado. Redistribuição comercial exige permissão escrita. **Não usado.** |
| EMPIAR (EMBL-EBI) | "All data archived in EMPIAR can be re-used freely without any conditions or restrictions" (CC0). [Sobre](https://www.ebi.ac.uk/empiar/about) | Dados brutos de microscopia eletrônica (tipo 1/5), volumosos, sem malha de soma neuronal pronta; exigiriam segmentação própria de um espécime. Não usado neste bloco. |
| EMDB (EMBL-EBI) | "EM data and metadata of an EMDB entry are distributed publicly without restriction"; os termos do EMBL-EBI esperam atribuição. [Políticas](https://www.ebi.ac.uk/emdb/documentation/policies) | Mapas de densidade de complexos macromoleculares (tipo 5), escala molecular; candidatos futuros para o complexo de poro ou nucleossomos, não para o soma. Não usado. |
| NIH 3D | "Users are responsible for selecting and applying the appropriate license to their content"; licença por entrada. [Termos](https://3d.nih.gov/terms) | Não houve busca exaustiva de entradas; licença e proveniência teriam de ser conferidas entrada a entrada. Nenhuma foi incorporada. |
| Cell Image Library | Licença escolhida por item: domínio público, CC BY, CC BY-NC-SA, CC BY-NC-ND ou copyright. [Licenças](https://cellimagelibrary.org/pages/license) | Imagens e volumes por item; cortes 2D não dão a geometria 3D de um esquema didático. Não usado. |
| Human Protein Atlas | "Creative Commons Attribution 4.0 International License" para as partes próprias, com dados de terceiros sob outras condições. [Licença](https://www.proteinatlas.org/about/licence) | Imunofluorescência subcelular 2D de linhagens celulares; referência de localização, não de geometria. Não usado. |
| OpenStax Biology 2e, seções 4.3 e 4.4 | CC BY-NC-SA 4.0 (página do livro). | Fatos gerais de membrana, organelas, envelope, poros, nucléolo e cromatina; apenas citados, nada copiado. |
| Gene Ontology (via OLS4) | "licensed under the Creative Commons Attribution 4.0 Unported License". [Política de citação](https://geneontology.org/docs/go-citation-policy/) | Identificadores e definições das estruturas (release 2026-07-26); citados. |
| Neuroscience Online (UTHealth), seção 1, cap. 8 | Livro eletrônico de acesso aberto; sem licença de reutilização declarada na página. [Capítulo](https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html) | Características do soma neuronal (substância de Nissl, cone de implantação, núcleo e nucléolo de neurônios); apenas fatos citados. |
| NCBI Bookshelf (Basic Neurochemistry; Cooper, *The Cell*) | Acesso automatizado bloqueado por reCAPTCHA na data. | Não verificados; **não citados**. |

Decisão: nenhum recurso externo reúne, ao mesmo tempo, identidade neuronal,
geometria 3D adequada a um esquema didático, proveniência e licença
compatível. A representação é um **modelo procedural original (tipo 4)**
fundamentado nas fontes acima e identificado como esquemático. UniProt e Cell
Ontology tratam de proteínas e tipos celulares; não foram consultados para
geometria.

### Arquivos

| Crédito | Caminho | Bytes | SHA-256 | Vértices | Triângulos | Malhas |
| --- | --- | ---: | --- | ---: | ---: | ---: |
| Corpo celular neuronal, esquema do BioScale: membrana plasmática | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-surface.schematic.v1.glb` | 523.936 | `8d6b110dcfd860a9e53283a7290b06f34c4e9e342fa4ea54fec00f47f2f12fad` | 10.978 | 21.504 | 2 |
| Corpo celular neuronal, esquema do BioScale: início dos dendritos e do axônio | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-processes.schematic.v1.glb` | 46.464 | `a625295ee564f26b30e1e63410aa240c2496240d36f2aedc4d4a993d0b432ed9` | 1.000 | 1.678 | 2 |
| Corpo celular neuronal, esquema do BioScale: núcleo | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-nucleus.schematic.v1.glb` | 92.756 | `1c20b12d8757f3cba99642743120391394e54dd164c6a21105439e80b1ebe8c9` | 2.108 | 3.312 | 2 |
| Corpo celular neuronal, esquema do BioScale: retículo endoplasmático rugoso | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-rough-er.schematic.v1.glb` | 707.108 | `7cd10b0447e0e25260eb4bf5b20d618b764f12ce551d85772fd0c410debdfb24` | 15.760 | 27.200 | 2 |
| Corpo celular neuronal, esquema do BioScale: complexo de Golgi | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-golgi.schematic.v1.glb` | 93.148 | `de18721bef346b2045829d49b12cd96211e39b5c20eba7032589d668eee6767a` | 1.944 | 3.744 | 1 |
| Corpo celular neuronal, esquema do BioScale: mitocôndrias | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-mitochondria.schematic.v1.glb` | 123.956 | `c8e29c555aebdb7a7bfb55ea6f5ab32f2071aead8157ba8fa9e0e9f5aacdcee4` | 2.580 | 5.040 | 1 |
| Núcleo em intérfase, esquema do BioScale: envelope nuclear e poros | `public/assets/models/cellular/nucleus/nucleus-envelope.schematic.v1.glb` | 1.757.388 | `7339d0bfe31c90e9af06c13b64b4f7b85654fb9ff85c3207d67ce8ab9c0e4720` | 38.214 | 69.672 | 4 |
| Núcleo em intérfase, esquema do BioScale: cromatina | `public/assets/models/cellular/nucleus/nucleus-chromatin.schematic.v1.glb` | 951.284 | `5cb283baf46f2b0356c77072704ff2c7c702ac79ccb2d72f28b3f99f2f1df3ad` | 19.942 | 39.260 | 1 |
| Núcleo em intérfase, esquema do BioScale: nucléolo | `public/assets/models/cellular/nucleus/nucleus-nucleolus.schematic.v1.glb` | 58.616 | `416762a45d5f55a39d24cad5047a956ccff25e599bc26ee0376426bac712468e` | 1.190 | 2.376 | 1 |

Cena do corpo celular: 1.587.368 bytes, 62.478 triângulos e 10 draw calls.
Cena do núcleo: 2.767.288 bytes, 111.308 triângulos e 6 draw calls. Sem
texturas, UVs, animações, extensões nem transformações de nó. Khronos
glTF-Validator 2.0.0-dev.3.10: **0 erros, 0 avisos, 0 infos e 0 hints** nos
nove arquivos.

### Conteúdo, objetos e simplificações

- **Corpo celular** (coordenadas esquemáticas, sem unidade física): membrana
  com espessura (`plasma_membrane`), aberta por um plano de corte frontal em
  z = 0,25, com a face do corte em material claro; forma levemente mais alta
  que larga, com elevações de onde partem cinco dendritos (dois ramificados,
  `dendrites`) e um cone de implantação que se afina até o início do axônio
  (`axon`), ambos truncados; núcleo fechado e central (`nucleus`), não
  esférico, com marcas de poros; 12 pilhas de 3 a 4 cisternas do RE rugoso com
  1.092 ribossomos nas duas faces (substância de Nissl,
  `rough_endoplasmic_reticulum`); três pilhas curvas do Golgi com vesículas,
  junto ao núcleo (`golgi_apparatus`); 30 mitocôndrias ovais
  (`mitochondria`). Regras do gerador, verificadas em teste: nenhuma organela
  à frente do corte, todas dentro da membrana e afastadas do cone de
  implantação (fonte: livre de ribossomos e da maioria das organelas).
- **Núcleo em intérfase:** membranas nucleares externa e interna com espaço
  perinuclear, todas abertas por um plano em z = 0,22 (`nuclear_envelope`);
  115 complexos de poro, com anel citoplasmático, anel nuclear, canal e disco
  escuro marcando a abertura (`nuclear_pores`; as membranas não são
  perfuradas na malha); 26 fibras de cromatina descondensada no nucleoplasma,
  sem territórios nem cromossomos individualizados (`chromatin`); nucléolo
  irregular, sem membrana, perto do centro, com cerca de um terço do núcleo
  (`nucleolus`).
- **Ilustrativo, não medido:** quantidades, tamanhos relativos, posições,
  espessura das membranas, largura do espaço perinuclear, forma do núcleo e
  disposição da cromatina. O mesmo perfil de forma do núcleo é usado nas duas
  cenas para continuidade perceptiva, sem afirmar continuidade geométrica.
- **Recursos de visualização:** o corte frontal, a face clara do corte, o
  truncamento dos prolongamentos e a espessura exagerada das membranas.

### Convenção de cores

As cores são convenções do BioScale para distinguir estruturas, não
propriedades naturais (organelas não têm essas cores; em microscopia, cor vem
de corantes ou marcadores). Membrana e soma usam o laranja do soma da
reconstrução, dendritos o azul e o axônio o amarelo dela, para continuidade
entre as cenas. Envelope nuclear lilás, poros creme com canal escuro,
cromatina rosada, nucléolo violeta, RE rugoso verde-azulado com ribossomos
escuros, Golgi verde e mitocôndrias vermelhas.

### Reprodução

`node scripts/assets/generate-subcellular-schematic.mjs --check` regenera os
nove arquivos (semente 2026120805, posições e normais arredondadas a 1e-5) e
compara byte a byte; o script recusa qualquer saída cujo SHA-256 difira do
fixado. Sem `--check`, grava os arquivos, sempre com os mesmos bytes. Usa só
`glb-writer.mjs`, sem dependências.

### Fatos de apoio (sem cópia de texto ou figuras)

- Clark MA, Douglas M, Choi J. *Biology 2e*. OpenStax; 2018. Seções
  [4.3](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells) e
  [4.4](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins).
- Gene Ontology, definições de GO:0005635, GO:0005643, GO:0005730 e
  GO:0005794 (release 2026-07-26), consultadas no OLS4.
- Waymire JC. *Organization of Cell Types*. Neuroscience Online, seção 1,
  capítulo 8. McGovern Medical School, UTHealth; revisado em 2026-08-18.
  [Capítulo](https://nba.uth.tmc.edu/neuroscience/m/s1/chapter08.html)

**Licença:** obra original do projeto, distribuída no repositório; a licença
das obras do BioScale ainda não foi definida pelo proprietário. Revisão
científica especializada **pendente**.

## Cromatina em intérfase e cromossomo condensado (esquemas do BioScale)

Bloco 06A, 2026-12-08. Gerados pelo mesmo script, com semente própria
(2026120806) aplicada depois da geração anterior, cujos nove arquivos
continuam idênticos byte a byte. Nenhum recurso externo foi usado: os
repositórios avaliados no Bloco 05 não oferecem cromatina interfásica nem
cromossomo condensado em malha com licença e proveniência adequadas a um
esquema didático, e estruturas moleculares (nucleossomos, DNA) ficam para um
bloco próprio.

| Crédito | Caminho | Bytes | SHA-256 | Vértices | Triângulos | Malhas |
| --- | --- | ---: | --- | ---: | ---: | ---: |
| Cromatina em intérfase, esquema do BioScale: territórios cromossômicos | `public/assets/models/cellular/chromatin/interphase-chromatin.schematic.v1.glb` | 814.592 | `75e7b9816bcd18deec105b17c2b65c746f5d19e989ebe4001e61efdb09e3dc5d` | 16.900 | 33.660 | 5 |
| Cromossomo condensado, esquema do BioScale: cromátides-irmãs | `public/assets/models/molecular/chromosome/condensed-chromosome.schematic.v1.glb` | 605.488 | `243dc37c43157d6e9c6d0df6e95f2dbdc7cc52f4fc8bc51d9c97e453fab4b0fd` | 12.612 | 25.032 | 2 |

Khronos glTF-Validator 2.0.0-dev.3.10: 0 erros, 0 avisos, 0 infos e 0 hints
nos dois arquivos.

- **Cromatina em intérfase** (`chromatin_territories` → `chromatin`): recorte
  ilustrativo do nucleoplasma (elipsoide de semieixos 0,82 × 1,10 × 0,82 SU)
  com cinco territórios. Cada território é **uma única fibra contínua**
  (verificado em teste), que pode cruzar um pouco a borda do vizinho. Cores
  convencionais, como na pintura cromossômica; número, forma, posição dos
  territórios e espessura das fibras são ilustrativos (células somáticas
  humanas têm 46 cromossomos).
- **Cromossomo condensado** (`condensed_chromosome` → `chromosome`): duas
  cromátides-irmãs, cada uma uma fibra enrolada em hélice em torno de um núcleo
  liso, lado a lado, mais próximas e mais estreitas no centrômero (constrição);
  braços de comprimentos diferentes. Representa o estado da divisão celular,
  não o núcleo em intérfase. Comprimentos, enrolamento e cores são ilustrativos.
- Não há nucleossomos nem DNA desenhados, e nenhuma medida física é atribuída
  às formas. O diâmetro de cerca de 1 µm do par de cromátides condensadas
  aparece só como texto do nó `chromosome`, com fonte.

Fatos de apoio, sem cópia de texto ou figuras: Clark MA, Douglas M, Choi J.
*Biology 2e*. OpenStax; 2018. Seções
[10.1](https://openstax.org/books/biology-2e/pages/10-1-cell-division) e
[10.2](https://openstax.org/books/biology-2e/pages/10-2-the-cell-cycle)
(CC BY-NC-SA 4.0); Cremer T, Cremer M. Chromosome territories. *Cold Spring
Harb Perspect Biol*. 2010;2:a003889,
[doi:10.1101/cshperspect.a003889](https://doi.org/10.1101/cshperspect.a003889)
(consultado o resumo; texto completo indisponível na data).

**Licença:** obra original do projeto; licença das obras do BioScale ainda não
definida pelo proprietário. Revisão científica especializada **pendente**.

---

## Estruturas moleculares experimentais (arquivo PDB)

Bloco 06B, 2026-12-08. As cenas `nucleosome` e `dna` usam coordenadas
atômicas experimentais do arquivo do Protein Data Bank (wwPDB). As posições
dos átomos são as depositadas, convertidas de ângstrons para nanômetros
(÷ 10, exato; 1 SU = 1 nm) e movidas por uma transformação rígida. Tubos,
bastões, placas e esferas são **geometria derivada** dessas posições: não
são átomos, ligações nem superfícies medidos. Nenhum átomo, ligação ou
resíduo foi inventado.

| Crédito | Caminho | Bytes | SHA-256 | Vértices | Triângulos | Malhas |
| --- | --- | ---: | --- | ---: | ---: | ---: |
| X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 A Resolution (PDB 1KX5, revisão 1.3): DNA | `public/assets/models/molecular/nucleosome/nucleosome-1kx5-dna.v1.glb` | 1.593.928 | `9156a2fd7f6721042be8ada2a047fd20a887fd0535989ba20dfd0f1a519a9525` | 41.820 | 48.900 | 3 |
| X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 A Resolution (PDB 1KX5, revisão 1.3): histonas | `public/assets/models/molecular/nucleosome/nucleosome-1kx5-histones.v1.glb` | 1.511.708 | `88145f28e16bf2e5dcaca369e938ebda4ae1cae91d31ed82791d86d41cedfad1` | 31.392 | 62.592 | 8 |
| The B-DNA dodecamer at high resolution (PDB 355D, revisão 1.3): fita A | `public/assets/models/molecular/dna/dna-355d-strand-a.v1.glb` | 284.812 | `d5e64e1050b4622f3eda6501c54088644c3a3d87df017877d8c38ff425574ee4` | 6.744 | 9.748 | 6 |
| The B-DNA dodecamer at high resolution (PDB 355D, revisão 1.3): fita B | `public/assets/models/molecular/dna/dna-355d-strand-b.v1.glb` | 284.820 | `e4159cdc5ec9af697589728916f12532b24ee09198c01bfd69998e2e0de717b0` | 6.744 | 9.748 | 6 |

Khronos glTF-Validator 2.0.0-dev.3.10: 0 erros, 0 avisos, 0 infos e 0 hints
nos quatro arquivos. Uma malha por material (um draw call por malha), sem
texturas, UVs, animações nem extensões; atributos `POSITION` e `NORMAL`.

### Seleção das estruturas (fatos documentados em 2026-12-08)

Metadados lidos na RCSB Data API e análise própria do `atom_site` de cada
candidata. Detalhes e evidências ficam nos registros operacionais do bloco.

| Entrada | Método e resolução | Conteúdo | Completude | Decisão |
| --- | --- | --- | --- | --- |
| 1AOI (Luger et al. 1997) | raios X, 2,8 Å | partícula central com 146 pb, histonas de *Xenopus laevis* | 31 resíduos não modelados | superada por 1KX5 (mesmo laboratório) |
| **1KX5** (Davey et al. 2002) | raios X, 1,94 Å; Rwork 0,208, Rfree 0,275 | H3, H4, H2A, H2B ×2 (*Xenopus laevis*) + 147 pb derivados de α-satélite humano | 1268 de 1274 resíduos; ausentes só H2B 123–125 (cadeias D e H) e o fosfato 5′ terminal de cada fita; sem posições alternativas | **nucleossomo** |
| 3AFA (Tachiwana et al. 2010) | raios X, 2,5 Å | histonas humanas (H3.1) + 146 pb | 256 resíduos não modelados (caudas) | alternativa humana documentada; caudas ausentes |
| 3LZ0, 5AV8 | 2,5 Å; 2,2 Å | DNA 601; H4 tetra-acetilada | 211 e 242 não modelados | não usadas (DNA artificial; modificação) |
| 1BNA (Drew et al. 1981) | raios X, 1,9 Å; R 0,178, sem Rfree nem fatores de estrutura | d(CGCGAATTCGCG)₂ | 24 de 24 nucleotídeos | determinação original, documentada |
| **355D** (Shui et al. 1998) | raios X, 1,4 Å, 136 K; Rwork 0,197, Rfree 0,216 | a mesma molécula sintética (dodecâmero de Dickerson–Drew) | 24 de 24 nucleotídeos; sem ocupação parcial | **DNA** |

Validação wwPDB de 1KX5: clashscore 18,79; *outliers* de Ramachandran
7,62%; rotâmeros 4,09%. Montagem biológica de ambas = unidade assimétrica
(operação identidade). Não há representação procedural no lugar das
estruturas experimentais.

### Licença e proveniência (fatos documentados)

- **Dados do arquivo PDB: CC0 1.0** (domínio público), segundo a política de
  uso do wwPDB, que incentiva a atribuição aos autores do depósito e não dá
  garantias. [Política do wwPDB](https://www.wwpdb.org/about/usage-policies)
  · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
- **Artigos**: direitos das editoras. Só fatos dos resumos são usados, sem
  cópia de texto ou figuras.
- **Imagens e textos da RCSB** (por exemplo, *Molecule of the Month*): não
  usados.
- **Modelos derivados** (os GLBs): gerados pelo BioScale com código próprio a
  partir dos dados CC0; a atribuição aos autores do depósito e ao artigo é
  exibida nos créditos e gravada no `asset.copyright` de cada GLB.
- **Software de conversão**: só o código do repositório
  (`scripts/assets/mmcif.mjs`, `scripts/assets/prepare-molecular-structure.mjs`,
  `scripts/assets/glb-writer.mjs`). Nenhuma ferramenta de terceiros entra no
  pipeline.
- **Arquivos de origem não versionados** (como o SWC do neurônio): o pipeline
  recebe o caminho local e confere o SHA-256.

| Campo | 1KX5 | 355D |
| --- | --- | --- |
| Fonte (arquivo versionado do wwPDB, revisão 1.3) | <https://files-versioned.wwpdb.org/pdb_versioned/data/entries/kx/pdb_00001kx5/pdb_00001kx5_xyz_v1-3.cif.gz> | <https://files-versioned.wwpdb.org/pdb_versioned/data/entries/55/pdb_0000355d/pdb_0000355d_xyz_v1-3.cif.gz> |
| SHA-256 do `.cif.gz` | `a8fa3d8942f94ec03b11b089d0a3e55d8cf02dbf1134b6773444ac86f1c306f8` | `d192ed716e8d29fcc382e4d4d9a6586a7137840ff10df0de33c891aff344aa8c` |
| SHA-256 do mmCIF | `a55dc600553caf7b7b14f217768fed1566c5101ab0543dc86895224238b284a0` | `3ece94f6336cca257dad896539980b1582425dc0f8d05c65fef7c678fe12696d` |
| DOI dos dados | [doi:10.2210/pdb1kx5/pdb](https://doi.org/10.2210/pdb1kx5/pdb) | [doi:10.2210/pdb355d/pdb](https://doi.org/10.2210/pdb355d/pdb) |
| Autores do depósito | Davey CA, Sargent DF, Luger K, Maeder AW, Richmond TJ | Hu LD, Shui X, McFail-Isom L, Williams GG (como constam na entrada) |
| Artigo | Davey CA et al. *J Mol Biol*. 2002;319:1097–1113. [doi:10.1016/S0022-2836(02)00386-8](https://doi.org/10.1016/S0022-2836(02)00386-8) | Shui X, McFail-Isom L, Hu GG, Williams LD. *Biochemistry*. 1998;37:8341–8355. [doi:10.1021/bi973073c](https://doi.org/10.1021/bi973073c) |

O mmCIF descomprimido de cada arquivo versionado é idêntico, byte a byte, ao
servido por `files.rcsb.org` na data da consulta.

### Pipeline reprodutível

```sh
node scripts/assets/prepare-molecular-structure.mjs 1kx5 <pdb_00001kx5_xyz_v1-3.cif.gz | .cif> [--check]
node scripts/assets/prepare-molecular-structure.mjs 355d <pdb_0000355d_xyz_v1-3.cif.gz | .cif> [--check]
```

O manifesto `scripts/assets/molecular-assets.mjs` registra a URL e o SHA-256
da fonte, a revisão, as contagens esperadas de cadeias, resíduos e átomos,
as cadeias de cada histona, as fitas e os pares de DNA, e o SHA-256 de cada
saída. O script:

1. confere o SHA-256 da fonte (descomprime o `.gz` quando é o arquivo
   registrado) e o identificador da entrada;
2. lê o `atom_site` do modelo 1, exige ausência de posições alternativas e
   as contagens do manifesto; água, íons e ligantes (`HETATM`: 3.148 em 1KX5,
   174 em 355D) são omitidos;
3. converte Å → nm e aplica a transformação rígida registrada no relatório
   (origem, linhas da matriz de rotação);
4. confere toda ligação desenhada (1,2–1,9 Å; 3.381 ligações em 1KX5,
   1,300–1,497 Å; 556 em 355D, 1,216–1,617 Å), a ligação fosfodiéster O3′–P
   entre nucleotídeos vizinhos e a complementaridade dos pares (N1 da purina
   – N3 da pirimidina ≤ 3,5 Å);
5. gera a geometria, arredonda posições a 1e-5 nm e normais a 1e-6, escreve o
   GLB determinístico e compara o SHA-256 com o manifesto (`--check` compara
   também com o arquivo versionado).

**Referenciais.** 1KX5: origem no centroide dos carbonos alfa das histonas;
+Z no eixo da superhélice de DNA (eixo de menor variância dos átomos C4′,
orientado para a extremidade 5′ da fita I); +Y para o par da díade I:0–J:0.
355D: origem no centro dos pontos médios C1′–C1′ dos 12 pares; +Y no eixo da
hélice (eixo principal desses pontos), para a extremidade 5′ da fita A; +X
para o fósforo de A7.

### Representação

- **Histonas (1KX5)**: um tubo por cadeia (A–H), Catmull-Rom pelos carbonos
  alfa (o tubo passa pelos átomos), raio 0,17 nm nas hélices α anotadas no
  depósito (`struct_conf`, classe 1; 535 de 974 resíduos) e 0,075 nm no
  restante; sem setas de folha β. Objetos `histone_h3|h4|h2a|h2b`, cada um com
  as duas cadeias da histona (`histone_h3_chain_A` e `_E`; H4: B e F; H2A: C e
  G; H2B: D e H), sob `histone_octamer`. Cores: H3 azul, H4 verde, H2A
  amarelo, H2B vermelho.
- **DNA do nucleossomo (1KX5)**: um tubo por fita (I e J) pelos átomos C4′,
  raio 0,16 nm, e, na malha `dna_bases`, bastões das ligações C4′–O4′,
  O4′–C1′ e C1′–N9/N1 e placas dos anéis das bases. Objeto `nucleosomal_dna`.
- **Dodecâmero (355D)**: por fita, bastões das ligações do esqueleto (P–OP1,
  P–OP2, P–O5′, O5′–C5′, C5′–C4′, C3′–O3′, O3′–P seguinte), placa do anel da
  desoxirribose e esferas nos fósforos (`strand_x_backbone`); bases como
  placas dos anéis (purinas 6 + 5, pirimidinas 6) com bastões glicosídicos e
  exocíclicos, uma malha por tipo de base (`strand_x_bases`). Cores: adenina
  vermelha, timina amarela, guanina verde, citosina roxa; o número de anéis e
  os grupos exocíclicos distinguem as bases sem depender da cor.
- **Ligações de hidrogênio não são desenhadas**: o espaço entre as bases
  pareadas é o real. Nenhuma ligação entre as fitas é desenhada como
  covalente.

### Limitações declaradas

- 1KX5 é uma **partícula central purificada e cristalizada**, com histonas de
  rã e uma sequência de DNA específica: não tem DNA de ligação nem histona
  H1, e **não foi extraída** do esquema da cromatina.
- O par I:53–J:−53 (T–A) de 1KX5 está fora da geometria de Watson–Crick
  (N1–N3 de 4,20 Å; N6–O4 de 4,85 Å); os outros 146 pares têm N1–N3 de 2,49 a
  3,39 Å. A exceção é declarada no manifesto e exigida pelo pipeline.
- 802 átomos de polímero de 1KX5 têm ocupação menor que 1 (cadeias laterais e
  caudas), mantidos como depositados; as caudas modeladas estendem-se além do
  disco (até y = 9,17 nm) por contatos com partículas vizinhas no cristal.
- 355D é um **fragmento sintético de 12 pb**, pouco mais de uma volta de
  hélice B: não é o DNA do nucleossomo nem vale como conformação universal.
  A curvatura de cerca de 19° do eixo vem do empacotamento cristalino (Drew
  et al. 1981); um íon Mg²⁺ desloca parcialmente citosinas da pilha (Shui
  et al. 1998).
- Faltam os fosfatos 5′ terminais (não depositados) e, em 1KX5, os resíduos
  123–125 de H2B.

Fatos de apoio, sem cópia de texto ou figuras: Clark MA, Douglas M, Choi J.
*Biology 2e*. OpenStax; 2018. Seção
[14.2](https://openstax.org/books/biology-2e/pages/14-2-dna-structure-and-sequencing)
(CC BY-NC-SA 4.0); resumos de Luger et al. 1997
([doi:10.1038/38444](https://doi.org/10.1038/38444)), Davey et al. 2002,
Drew et al. 1981 ([doi:10.1073/pnas.78.4.2179](https://doi.org/10.1073/pnas.78.4.2179)),
Shui et al. 1998, Fyodorov et al. 2018
([doi:10.1038/nrm.2017.94](https://doi.org/10.1038/nrm.2017.94)) e o título
de Simpson 1978 ([doi:10.1021/bi00618a030](https://doi.org/10.1021/bi00618a030)).

Revisão científica especializada **pendente**.

---

## Encéfalo (bloqueado por licenciamento)

O encéfalo é o próximo passo natural da jornada (Corpo → Sistema nervoso
central → Encéfalo), e o HRA publica "3D Reference Organ for Brain, Male" no
mesmo referencial. **Não foi integrado.** O GLB não está no repositório, no
catálogo nem em `public/`; não há cena do encéfalo nem do sistema nervoso
central. Os nós `brain` e `central-nervous-system` continuam no grafo e são
exibidos na interface só como informação ("Representação visual ainda não
disponível para esta estrutura.").

### Fatos documentados (metadados oficiais do HRA, lidos em 2026-12-07)

| Versão | DOI | Licença declarada | Texto da descrição |
| --- | --- | --- | --- |
| v1.2 (2022) | <https://doi.org/10.48539/HBM946.SSFX.636> | `https://alleninstitute.org/legal/terms-use` | criado com dados do "Allen Human Reference Atlas – 3D, 2020" (Ding et al. 2016), metade do encéfalo espelhada; "this organ is not licensed under Creative Commons Attribution 4.0 International (CC BY 4.0). Instead, these terms of use apply: Allen Institute Terms of Use" |
| v1.3 (2023) | <https://doi.org/10.48539/HBM929.XKCL.339> | CC BY 4.0 | mesma origem; "In version v1.3, an update in licensing occurred; this brain model is now licensed under Creative Commons Attribution 4.0 International (CC BY 4.0)" |
| v1.4 (2024, a mais recente) | <https://doi.org/10.48539/HBM538.NKCT.649> | CC BY 4.0 | mesma origem e mesma frase sobre a mudança de licença na v1.3 |

### Por que está bloqueado

- **Questão em aberto:** os metadados afirmam a mudança de licença, mas não
  citam documento, acordo ou autorização do Allen Institute que a
  fundamente. A v1.2, com a mesma origem de dados, declarava explicitamente
  os termos do Allen Institute e negava a CC BY 4.0.
- Os Termos de Uso do Allen Institute, consultados na revisão de 2026-12-07,
  restringem uso comercial e obras derivadas. Se ainda alcançam a malha
  derivada do atlas, a CC BY 4.0 declarada pelo HRA não bastaria para o
  BioScale.
- A regra do projeto é não publicar asset com licenciamento incerto. Uma
  declaração de licença sem base documentada é incerteza, não confirmação.

**LICENSE REVIEW: BLOCKED.** Decisão do proprietário: obter confirmação
escrita do HRA (HuBMAP) ou do Allen Institute (terms@alleninstitute.org) de
que a malha do encéfalo do HRA v1.3+ pode ser usada sob CC BY 4.0, inclusive
comercialmente; ou escolher outra fonte do encéfalo com licença verificável.
O pipeline já aceita o encéfalo do HRA sem código novo: basta adicioná-lo ao
manifesto (a transformação objeto → corpo dele é a de referência).

### Candidatas e consulta ao proprietário

- O registro NIH 3D `3DPX-020960` replica a declaração CC BY 4.0 e cita
  a mesma origem no Allen Institute, sem documento de autorização adicional.
  [NIH 3D](https://3d.nih.gov/entries/20960)
- Os [Termos de Uso do Allen Institute](https://alleninstitute.org/legal/terms-of-use)
  exigem permissão escrita para redistribuição comercial do conteúdo ou das
  adaptações sujeitas aos termos. A questão específica permanece pendente.
- BodyParts3D 4.0 identifica o encéfalo `FMA50801` como `BP6687` no pacote
  OBJ, proveniente de um modelo masculino adulto. A página do DBCLS declara
  CC BY 4.0 com atribuição ao BodyParts3D e ao DBCLS. A qualidade da malha e o
  referencial ainda precisam de conferência após a decisão de prosseguir.
  A candidata é adequada para avaliação em cena independente, sem registro
  espacial presumido com o HRA. [Licença do DBCLS](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)

Minuta para o proprietário enviar a `terms@alleninstitute.org` ou ao HRA:

> Subject: Redistribution rights for the HRA male brain reference mesh
>
> I maintain BioScale, an educational 3D explorer. The HRA male brain v1.2
> (10.48539/HBM946.SSFX.636) cites the Allen Institute terms. Versions v1.3
> (10.48539/HBM929.XKCL.339) and v1.4 (10.48539/HBM538.NKCT.649) list CC BY 4.0.
> Could you confirm in writing whether the v1.4 mesh, including the parts
> derived from the Allen Human Reference Atlas, may be adapted and
> redistributed publicly in a web app and Git repository under CC BY 4.0,
> including commercial use? Please share the applicable permission or
> agreement and any specific attribution requirements. Thank you.

---

## Histórico: `human-body-surface` v1 (Z-Anatomy), somente local

Primeiro asset da superfície, retirado do catálogo em 2026-12-07 e
substituído pela v2. O arquivo
`public/assets/models/anatomy/human/human-body-surface.v1.glb`
(SHA-256 `226423f242dbd8630f0ff92132772c3d4bc2a6cae251b328b069bdefb1727fd2`,
1.461.068 bytes) **não é versionado nem distribuído**: está no `.gitignore`,
nenhum código o referencia, e pode existir apenas em cópias locais de
desenvolvimento. Um clone limpo funciona sem ele.

### Cadeia de proveniência

Verificada por hash em 2026-09-29.

```text
Repositório oficial Z-Anatomy/Models-of-human-anatomy
  Z-Anatomy.zip  (blob Git f43cabc6f366b2a6058dd2ed4a2b3c7b9b2492cb,
                  inalterado desde o commit bb293be456f6, 2024-06-07)
  Z-Anatomy/Startup.blend  (306.838.281 bytes,
                  SHA-256 9f08a17ea0115fed80b2a73ecdf0a1bc2ab2f6956f37c593ce23d513ea35afcd)
    ↓  collection "9: Regions of human body", extração direta (sem Blender)
  human-body-surface.v1.glb  (254 malhas, 29.536 vértices, 47.910 triângulos,
                  material neutro único, eixos Blender Z-up → glTF Y-up)
```

### Licença e pendências (fato documentado)

- `License.txt` e `Readme.md` do repositório oficial (commit `fe708ede50ac`,
  consultado em 2026-09-29): "All the code and content shared by 'Z-Anatomy'
  is under Creative Commons Attribution-ShareAlike 4.0 International License."
- O repositório "includes models derived from 'BodyParts3D'". A licença do
  BodyParts3D aparece de três formas: CC BY-SA 2.1 Japan (`License.txt` do
  Z-Anatomy), CC BY 4.0 (documento de licença do Z-Anatomy) e CC BY 4.0
  (página oficial do DBCLS, <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>,
  atualizada em 2025-02-27).
- Exceções de terceiros declaradas: "Anatomy of the Inner Ear" (University of
  Dundee, **CC BY-NC-SA 4.0**), "Kidney" (Lissie Cowley, **CC BY-NC 4.0**),
  "Cranial Nerves and Foramina" (CC BY 4.0) e "Brainder"/"White matter" (sem
  licença declarada). A collection exportada contém 42 malhas da orelha
  externa; não se sabe se o crédito "Anatomy of the Inner Ear" as alcança.
- Não está documentado se as malhas da collection 9 derivam do BodyParts3D ou
  foram modeladas pelo Z-Anatomy.

### Posição do mantenedor sobre ShareAlike (não é o texto da licença)

A conta `Z-Anatomy` (OWNER) declarou nas issues #5, #6 e #8 (2026-07 e
2026-08) que um aplicativo feito para ler o modelo teria de ter o código
aberto sob a mesma licença. O texto da licença trata de obras derivadas, não
de software que apenas lê o modelo. Este documento não conclui se essa
interpretação se aplica ao BioScale, que não tem licença de código definida.

**LICENSE REVIEW: PARTIALLY CONFIRMED.** Não distribuir sem decisão do
proprietário.


## Neuroanatomia HRA e BodyParts3D

A medula regional usa [HRA medula masculina v1.1](https://doi.org/10.48539/HBM575.VDJW.494). Crédito a Kristen Browne, Heidi Schlehlein e HRA/HuBMAP, CC BY 4.0, com dados do Visible Human Project por cortesia da U.S. National Library of Medicine. A segmentação regional preserva os buffers geométricos de cada segmento e aplica cores ilustrativas.

O encéfalo e os feixes orbitários vêm da [distribuição oficial BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html). BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. BioScale converteu OBJ em GLB, eixos e unidades, recalculou normais e aplicou cores ilustrativas. A licença abrange os OBJ qualificados. [Licença DBCLS](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html).

| Arquivo | Título de crédito | Bytes | Triângulos | SHA-256 |
| --- | --- | ---: | ---: | --- |
| public/assets/models/anatomy/nervous-system/hra-spinal-cervical.v1.glb | Medula espinal HRA v1.1 — Região cervical | 83068 | 3960 | 3fd78b4893b32da0687444076b4e5dc7c18bc2de32c3ab92551eb63c24888c23 |
| public/assets/models/anatomy/nervous-system/hra-spinal-thoracic.v1.glb | Medula espinal HRA v1.1 — Região torácica | 174680 | 8736 | dc1d94bc4e29e5fe8957d55f641ec76adc958097b7e6c4414ed86cda51adaf58 |
| public/assets/models/anatomy/nervous-system/hra-spinal-lumbar.v1.glb | Medula espinal HRA v1.1 — Região lombar | 43316 | 1980 | 21ce9b71c91d3e876e6758159745805cba9d4d01ca23902270843f54bc7e6531 |
| public/assets/models/anatomy/nervous-system/hra-spinal-sacral.v1.glb | Medula espinal HRA v1.1 — Região sacral | 37472 | 1682 | 805cfe56dfdba702aacbbbb2a05e7b67292dccc7556eb4a57343c3a3aa42e609 |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-left-hemisphere.v1.glb | BodyParts3D 4.0, neuroanatomia — Lobos do hemisfério esquerdo | 878320 | 44222 | eb6b9a51347fa3334d13cae8624da6442802e9569ee2af542c19609aa6fc4ee6 |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-right-hemisphere.v1.glb | BodyParts3D 4.0, neuroanatomia — Lobos do hemisfério direito | 893380 | 44816 | 55e71fd26c634899979f580de7905162c7bf962882288e81ad560f390220bddc |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-cerebellum.v1.glb | BodyParts3D 4.0, neuroanatomia — Cerebelo | 871212 | 47700 | 1af22bec084c599f690223d35ccc9cf2f752e80912d92ff50959b9877808fe88 |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-brainstem.v1.glb | BodyParts3D 4.0, neuroanatomia — Tronco encefálico | 915560 | 45654 | 5c9619c8e4cbdd8eab348720741687f785dee2966813808eb0890f6a12da99be |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-deep.v1.glb | BodyParts3D 4.0, neuroanatomia — Estruturas internas | 1480924 | 77696 | 5e9682e4ef49b7b36db0eb170c846b60524042d5f621439ee48a954a532f2380 |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-ventricles.v1.glb | BodyParts3D 4.0, neuroanatomia — Sistema ventricular | 860640 | 47312 | 1413b125217f163544c3fe424bcd9f3f62345836f53fd82fcf464ef4d49e6030 |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-orbit-left.v1.glb | BodyParts3D 4.0, neuroanatomia — Órbita esquerda | 350320 | 17418 | 8ed1b14fe11bd0a14da1004083f298c32f193b36288cce01cc241685cdbb6124 |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-orbit-right.v1.glb | BodyParts3D 4.0, neuroanatomia — Órbita direita | 350036 | 17414 | 41e536870c900b7fbdea4c513001969aec52d80fd140a7f1486a0da80629ad82 |
| public/assets/models/anatomy/nervous-system/bp3d-neuro-orbit-ciliary.v1.glb | BodyParts3D 4.0, neuroanatomia — Ramos ciliares curtos bilaterais | 31164 | 1240 | 0459aeea6b54489ef9dd0e818a3faf95da9e70d79dc8d8dc6dbadc1cb8d1df30 |

Cobertura, termos e reprodução no [inventário neuroanatômico](anatomy/NEUROANATOMY.md). O [bloqueio do encéfalo HRA](adr/0004-encefalo-bloqueado-por-licenca.md) mantém-se. Cada artefato foi reproduzido com SHA-256 idêntico e validado via Khronos sem avisos ou erros.

## Reutilização na cena da cabeça

A composição regional usa `bp3d-skull.v1.glb`, `bp3d-muscles-head.v1.glb` e os nove `bp3d-neuro-*.v1.glb` existentes. Atribuição CC BY 4.0 BodyParts3D de cada descriptor e hashes originais preservados. São 63 GLBs sob versionamento, 62 ativos no catálogo e a superfície HRA v2 histórica. Nenhum asset foi adicionado neste bloco. [Cobertura e evidência geométrica](anatomy/NEUROANATOMY.md).

## Órgãos e sistemas internos · Bloco 07D

36 GLBs HRA (17.491.420 bytes) e 17 BodyParts3D (3.139.212 bytes) somam 20.630.632 bytes. O catálogo contém 115 GLBs ativos, mais a superfície HRA v2 histórica ainda versionada. A vista da hipófise e da pineal reutiliza `bp3d-neuro-deep.v1.glb`, do Bloco 07C. Modelos CC BY 4.0. Crédito HRA conforme autores por DOI e aviso Visible Human Project, Courtesy of the U.S. National Library of Medicine. BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Cores ilustrativas e separação de estruturas. [Distribuição BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), [licença](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), [inventário, pipeline e limites](anatomy/INTERNAL-ORGANS.md).

| Objeto HRA | Versão | Alvo | Autores | DOI |
| --- | --- | --- | --- | --- |
| heart-male | v1.3 | VHMale | Kristen Browne | <https://doi.org/10.48539/HBM564.WKNG.249> |
| lung-male | v1.4 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM532.KLZD.394> |
| trachea-male | v1.1 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM357.VGJC.676> |
| main-bronchus-male | v1.1 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM373.XHXV.928> |
| liver-male | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM896.WMSL.867> |
| pancreas-male | v1.3 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM396.QWWJ.639> |
| small-intestine-male | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM789.XTDK.794> |
| kidney-male-left | v1.3 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM759.JKKF.434> |
| ureter-male-left | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM434.VLQJ.299> |
| kidney-male-right | v1.3 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM364.QTSC.334> |
| ureter-male-right | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM852.SVFJ.388> |
| urinary-bladder-male | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM722.RMHQ.397> |
| spleen-male | v1.3 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM437.LMTZ.752> |
| thymus-male | v1.3 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM923.RZCC.934> |
| palatine-tonsil-male-left | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM366.GHGT.974> |
| palatine-tonsil-male-right | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM867.FQCX.589> |
| prostate-male | v1.2 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM545.CTNV.442> |
| ovary-female-left | v1.3 | VHFemale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM695.KCXS.294> |
| fallopian-tube-female-left | v1.2 | VHFemale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM529.KBQT.896> |
| ovary-female-right | v1.3 | VHFemale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM277.TVMB.676> |
| fallopian-tube-female-right | v1.2 | VHFemale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM952.XJJV.857> |
| uterus-female | v1.2 | VHFemale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM627.VTKD.892> |
| larynx-male | v1.1 | VHMale | Kristen Browne, Heidi Schlehlein | <https://doi.org/10.48539/HBM362.HNZB.247> |
| mouth-male | v1.0 | VHMale | Heidi Schlehlein | <https://doi.org/10.48539/HBM568.RFGM.978> |

| Arquivo | Atribuição de interface | Bytes | Triângulos | SHA-256 |
| --- | --- | ---: | ---: | --- |
| public/assets/models/anatomy/internal-organs/hra-heart-chambers.v1.glb | 3D Reference Organ for Heart, Male v1.3 · Câmaras e septo | 2291988 | 127178 | 8f647fa945938d54bf24c01d3c7e9cd326518d23496a183259067367d6dd166d |
| public/assets/models/anatomy/internal-organs/hra-heart-valves.v1.glb | 3D Reference Organ for Heart, Male v1.3 · Válvulas cardíacas | 632976 | 34926 | 006d2c1dd2bf147aa000b3236c9ae10fdd1bfc665d8bb6ca559aad8c885a2bc1 |
| public/assets/models/anatomy/internal-organs/hra-heart-papillary.v1.glb | 3D Reference Organ for Heart, Male v1.3 · Músculos papilares | 41756 | 2015 | 447ce61e3f7b8d359e0a17c3cd30a4333fa702e761aac74cc97c02179e945806 |
| public/assets/models/anatomy/internal-organs/hra-lung-left.v1.glb | 3D Reference Organ for Lung, Male v1.4 · Pulmão esquerdo | 153224 | 7462 | ebc369a3d6277247a96b3c67f2680fac93518be62338f7627648761e30e247d4 |
| public/assets/models/anatomy/internal-organs/hra-lung-right.v1.glb | 3D Reference Organ for Lung, Male v1.4 · Pulmão direito | 184900 | 9202 | f7eb12c960a652d592fcb7cb731230ca33b10b1048ba1eeca4bb2be1c7f999e9 |
| public/assets/models/anatomy/internal-organs/hra-trachea.v1.glb | 3D Reference Organ for Trachea, Male v1.1 · Traqueia | 825092 | 44042 | 3485857a0905a5e621c64f51bdd4b72976485250a93ec88de107d9cbf6589ab8 |
| public/assets/models/anatomy/internal-organs/hra-main-bronchi.v1.glb | 3D Reference Organ for Main Bronchus, Male v1.1 · Brônquios principais | 284436 | 6023 | 43b71e1f830b8cf12ba7513ed553d572a74503c1f72490d2669c58a94367b5d1 |
| public/assets/models/anatomy/internal-organs/hra-lobar-bronchi.v1.glb | 3D Reference Organ for Lung, Male v1.4 · Brônquios lobares | 121692 | 6090 | e71b01efc9af9e4ae7bd0b23809ae6f15eb1795c7b80f5da66f13b402473b471 |
| public/assets/models/anatomy/internal-organs/hra-liver-surface.v1.glb | 3D Reference Organ for Liver, Male v1.2 · Superfície hepática | 517148 | 28578 | 3497762b6ace220349cd910f1cbb75b293b47ff6206edcc1564fe7b9e2e253b8 |
| public/assets/models/anatomy/internal-organs/hra-liver-lobes.v1.glb | 3D Reference Organ for Liver, Male v1.2 · Segmentação hepática | 326408 | 16813 | daa4c3bdfc8ebd53df5080c904c2b0a05e8a4a8cfce4d13ced0208c429f557d2 |
| public/assets/models/anatomy/internal-organs/hra-pancreas.v1.glb | 3D Reference Organ for Pancreas, Male v1.3 · Pâncreas | 2109644 | 38930 | 3da81daab299b5447101f4c6bbb97c1fdb241fdd161e3eead5110bedc28ad3ad |
| public/assets/models/anatomy/internal-organs/hra-small-intestine.v1.glb | 3D Reference Organ for Small Intestine, Male v1.2 · Intestino delgado | 583168 | 31798 | 6f971b912e34fe9906d4e5f8650d464bd116ca2895421ada7257949d5a0ed515 |
| public/assets/models/anatomy/internal-organs/hra-kidney-left.v1.glb | 3D Reference Organ for Kidney, Male, Left v1.3 · Rim esquerdo | 286452 | 15643 | c0bbdcb21f0ae0b61d0c14a3efb509ee756ea3740e5e17d93413a79d6dbc68ba |
| public/assets/models/anatomy/internal-organs/hra-kidney-inner-left.v1.glb | 3D Reference Organ for Kidney, Male, Left v1.3 · Interior do rim esquerdo | 1246924 | 68049 | 15bf81554ee262ca6f17148eecf30fd8435b66d0286745ac7bf7fb69aece5ea5 |
| public/assets/models/anatomy/internal-organs/hra-ureter-left.v1.glb | 3D Reference Organ for Ureter, Male, Left v1.2 · Ureter esquerdo | 233772 | 12860 | 2ee16beb951562cc92919fbdf48da7aaeafe5697022c94e8ab46d61d4e620187 |
| public/assets/models/anatomy/internal-organs/hra-collecting-left.v1.glb | 3D Reference Organ for Ureter, Male, Left v1.2 · Sistema coletor do rim esquerdo | 343628 | 17758 | eb84e29bea64c895e33e8aca9e5b66d8ff8da66fc09f7e3a308018d022835647 |
| public/assets/models/anatomy/internal-organs/hra-kidney-right.v1.glb | 3D Reference Organ for Kidney, Male, Right v1.3 · Rim direito | 282464 | 15397 | d79964dcc19ec66447c2081a3c30d023bc2fd8f54ca342f387dbd5491356a731 |
| public/assets/models/anatomy/internal-organs/hra-kidney-inner-right.v1.glb | 3D Reference Organ for Kidney, Male, Right v1.3 · Interior do rim direito | 1260916 | 68691 | 9fa8b1c5955d841ffac99e863546508ecda8feea854936c91d66049347cd2571 |
| public/assets/models/anatomy/internal-organs/hra-ureter-right.v1.glb | 3D Reference Organ for Ureter, Male, Right v1.2 · Ureter direito | 190568 | 10462 | 9ea39361024ae20215b2dada8dfea5f5ec4636b2c77a2d4006b158408e389347 |
| public/assets/models/anatomy/internal-organs/hra-collecting-right.v1.glb | 3D Reference Organ for Ureter, Male, Right v1.2 · Sistema coletor do rim direito | 348636 | 17948 | b7c7dfdd2e7679c9aabf66ca322ae51f986454bdb474bf888276df79fbcd87e0 |
| public/assets/models/anatomy/internal-organs/hra-bladder.v1.glb | 3D Reference Organ for Urinary Bladder, Male v1.2 · Bexiga urinária | 183364 | 9498 | ce8e221b1c70076d54d99ff11891c18f5c6b5f448496aad77a1d97ae1fdfba5c |
| public/assets/models/anatomy/internal-organs/hra-bladder-inner.v1.glb | 3D Reference Organ for Urinary Bladder, Male v1.2 · Trígono e óstios vesicais | 15192 | 575 | 45d021a376d477618589c36b578eeac62e4acf9538d1d085236a1bb8ed562283 |
| public/assets/models/anatomy/internal-organs/hra-spleen.v1.glb | 3D Reference Organ for Spleen, Male v1.3 · Baço | 321748 | 16872 | c71ceba0c56ef94473534961fbee9daa82d35bbee52d2688df7541190c1343e4 |
| public/assets/models/anatomy/internal-organs/hra-thymus.v1.glb | 3D Reference Organ for Thymus, Male v1.3 · Timo | 51992 | 2730 | 254b1daf92c7113b75c9b985b625a6e5782884788f516347bc23d6db55064544 |
| public/assets/models/anatomy/internal-organs/hra-tonsil-left.v1.glb | 3D Reference Organ for Palatine Tonsil, Male, Left v1.2 · Tonsila esquerda | 311052 | 17202 | 6e53b4175fde989b018dbaf6c88c023823f0eedd103bd5c7da55f046181fa415 |
| public/assets/models/anatomy/internal-organs/hra-tonsil-right.v1.glb | 3D Reference Organ for Palatine Tonsil, Male, Right v1.2 · Tonsila direita | 222024 | 12256 | 313a0c7259fcb151ce341191ef1a5fed1307c1204838d5670acc6d794a0b12dd |
| public/assets/models/anatomy/internal-organs/hra-prostate.v1.glb | 3D Reference Organ for Prostate, Male v1.2 · Próstata e zonas | 297184 | 15805 | ad82e9acde5d19242b40998fd7261abbb664cd71098430ab540dcf5b31e4427c |
| public/assets/models/anatomy/internal-organs/hra-seminal-tract.v1.glb | 3D Reference Organ for Prostate, Male v1.2 · Vesículas e ducto ejaculatório | 1488928 | 82583 | 6e43a6bdfa930f2d24b8f6f6e5b53c54b8042660bf1b18f288ec0387a0221f1c |
| public/assets/models/anatomy/internal-organs/hra-ovary-left.v1.glb | 3D Reference Organ for Ovary, Female, Left v1.3 · Ovário esquerdo | 9004 | 424 | ec4afb4e7ff21d198258f62942e89ae2578f865c8c9c1d53d4474664e2d0319d |
| public/assets/models/anatomy/internal-organs/hra-uterine-tube-left.v1.glb | 3D Reference Organ for Fallopian Tube, Female, Left v1.2 · Tuba uterina esquerda | 336168 | 18281 | ba35a97a589d5f69c83f49edfd3a2a0cb3c608476cc63d250ee3167b80565c2f |
| public/assets/models/anatomy/internal-organs/hra-ovary-right.v1.glb | 3D Reference Organ for Ovary, Female, Right v1.3 · Ovário direito | 8756 | 410 | 6bfd8259be695f207d976a77a9aeda6c57143a19d0c73b45a634755dd598ceab |
| public/assets/models/anatomy/internal-organs/hra-uterine-tube-right.v1.glb | 3D Reference Organ for Fallopian Tube, Female, Right v1.2 · Tuba uterina direita | 326948 | 17770 | f1292f4bb016387c18b240a981fe708b8c57f2d65c1341b1b8efd56beb1bf15a |
| public/assets/models/anatomy/internal-organs/hra-uterus.v1.glb | 3D Reference Organ for Uterus, Female v1.2 · Útero | 225212 | 11914 | 4fec0a6ce769d1a0a923412e0558ac209187b6464725c65f40ee26067f381d58 |
| public/assets/models/anatomy/internal-organs/hra-uterus-inner.v1.glb | 3D Reference Organ for Uterus, Female v1.2 · Paredes e óstios uterinos | 436932 | 22656 | 9d720c18749a37b5d20e91c0e6cd473ef230e36fa93077793e2b5e9cbde4d530 |
| public/assets/models/anatomy/internal-organs/hra-larynx.v1.glb | 3D Reference Organ for Larynx, Male v1.1 · Cartilagens da laringe | 248252 | 13238 | 0acbf2cb52e740b05b96b9568c20443420020b68d5aefe90c3eb18c7bbe853eb |
| public/assets/models/anatomy/internal-organs/hra-salivary-glands.v1.glb | 3D Reference Organ for Mouth, Male v1.0 · Glândulas salivares maiores | 742872 | 39470 | 929337f6b21a200ed15ffc7ae2974b3c3ddb74a5286b6cf5eb42eaee7b3bce54 |
| public/assets/models/anatomy/internal-organs/bp3d-great-arteries.v1.glb | BodyParts3D 4.0 · Artérias centrais | 333412 | 17618 | 853bb7dc152e2c7dfe3149cfb7b819b0a208cac5bcd75b330a3fa48e0b667ef3 |
| public/assets/models/anatomy/internal-organs/bp3d-vena-cava.v1.glb | BodyParts3D 4.0 · Veias cavas | 73808 | 3678 | 74844b7d637fdf51f90c277f59e52f13b6ad3f0b4796bea0e7337276eb1c5c4b |
| public/assets/models/anatomy/internal-organs/bp3d-adrenal-glands.v1.glb | BodyParts3D 4.0 · Glândulas suprarrenais | 115172 | 6290 | ff8a5097816cd1523ed499faf4a202bdfacf1a6dceb376979c8b4eff51be4159 |
| public/assets/models/anatomy/internal-organs/bp3d-pulmonary-veins.v1.glb | BodyParts3D 4.0 · Veias pulmonares | 50756 | 2598 | b9aac115630d1fa80ff46c42cf2f29835dc0ba1bb268275c392cfe26546631b3 |
| public/assets/models/anatomy/internal-organs/bp3d-coronary-arteries.v1.glb | BodyParts3D 4.0 · Artérias coronárias | 587968 | 27348 | 64ef505d663a47ff7cbdba0da7d8cc9e2d88c88db6598b615563cc66fece26a0 |
| public/assets/models/anatomy/internal-organs/bp3d-renal-vessels.v1.glb | BodyParts3D 4.0 · Vasos renais | 370140 | 15038 | 88506e2e647cbdf39fff6ac91be20b4e40ce19cf5b80c0011f47313b85d01d5f |
| public/assets/models/anatomy/internal-organs/bp3d-regional-arteries.v1.glb | BodyParts3D 4.0 · Ramos arteriais regionais | 105420 | 5172 | 43be5e3a098d0e5d0e4b88e9717ff360c037bc7ae5ab63a64eef4aabd3336500 |
| public/assets/models/anatomy/internal-organs/bp3d-regional-veins.v1.glb | BodyParts3D 4.0 · Veias regionais | 431676 | 23642 | d906121351bbd733d78374ffa687166885ef4ac0ca6b048f87748d50fd46bbb9 |
| public/assets/models/anatomy/internal-organs/bp3d-upper-digestive.v1.glb | BodyParts3D 4.0 · Esôfago e estômago | 45868 | 2388 | 91a78a64df21be84de3435b8340c29fc22de0b4a7fb2ae032bb6a19828c2a275 |
| public/assets/models/anatomy/internal-organs/bp3d-small-intestine.v1.glb | BodyParts3D 4.0 · Duodeno, jejuno e íleo | 300752 | 15770 | f2348b20416003cfa205d1f0b31aa18c17e211da5811c852ab71550847f36409 |
| public/assets/models/anatomy/internal-organs/bp3d-large-intestine.v1.glb | BodyParts3D 4.0 · Ceco, apêndice, cólon e reto | 294920 | 15218 | e3558700552341d887217224b44f6916e6950333955369096c9fc5f7cbb16dbc |
| public/assets/models/anatomy/internal-organs/bp3d-biliary.v1.glb | BodyParts3D 4.0 · Vesícula biliar e ductos | 212168 | 8480 | d0f665cc379c746ffb75ebd996772c6bb217162bdfe6c9bcb4c3c0822cae96e9 |
| public/assets/models/anatomy/internal-organs/bp3d-cranial-endocrine.v1.glb | BodyParts3D 4.0 · Hipófise e glândula pineal | 33940 | 1744 | b81b4982893b123e1225651666a5615d81d5e265d0478859b91adc64d6938a01 |
| public/assets/models/anatomy/internal-organs/bp3d-testes.v1.glb | BodyParts3D 4.0 · Testículos e epidídimos | 20044 | 736 | b3a80efd49d7d0a3b3f53511ca2d954f45a06a5c09df0595184b673a1d611327 |
| public/assets/models/anatomy/internal-organs/bp3d-male-accessory.v1.glb | BodyParts3D 4.0 · Próstata e vesículas seminais | 25736 | 1172 | 71c04663a2dfe4387264278340aa7ca0cd22e9d1bc8e57a84779007019a49515 |
| public/assets/models/anatomy/internal-organs/bp3d-male-ducts.v1.glb | BodyParts3D 4.0 · Ductos deferentes e uretra | 65816 | 2494 | 832d190ed312f0f88799c9bf2b075b7184be7f2250f8d29275b8c19a65b02a14 |
| public/assets/models/anatomy/internal-organs/bp3d-penile.v1.glb | BodyParts3D 4.0 · Corpos erécteis e glande | 71616 | 3222 | 4a81bc4f10a8517074ab4b75b5e5dd7bb8c4c4764cef36d2a0c6ff91bb3c1a72 |

## Integração anatômica global

A cena global reutiliza 50 GLBs BodyParts3D. O [inventário global](anatomy/global-inventory.v1.json) registra 115 GLBs ativos e um histórico. As atribuições e os manifestos de origem continuam vinculados aos assets.

## Variantes de entrega Meshopt · Bloco 07F

A aplicação entrega 79 dos 115 assets por uma variante comprimida com
`EXT_meshopt_compression` ([ADR 0018](adr/0018-entrega-comprimida-meshopt.md)). São os que
economizam ao menos 100 kB de transferência (gzip). O original de cada um continua versionado,
com o SHA-256 das seções acima, e é a fonte da variante. O navegador nunca baixa os dois.

| | Original | Entrega |
| --- | ---: | ---: |
| Bytes dos 79 arquivos | 137.404.640 | 47.571.372 |
| Posições | float32 | float32, idênticas bit a bit |
| Triângulos, sentido, nomes, nós, materiais e cores | — | idênticos (só a ordem no arquivo muda) |
| Normais (só iluminação) | float32 | 12 bits; pior desvio 0,06°, tolerância 0,1° |

Não há simplificação, soldagem, recorte nem mudança de escala, referencial ou lateralidade.
A tolerância das normais é um critério de engenharia, não uma aprovação clínica. A licença e a
atribuição são as do original, e a compressão aparece nos créditos como modificação do BioScale.

**Reprodução:** `node scripts/assets/prepare-meshopt-variants.mjs --check` gera cada variante de novo,
com o `meshoptimizer` fixado em 1.1.1, e a compara byte a byte com a versionada. O
[manifesto](assets/meshopt-variants.v1.json) liga cada variante ao SHA-256 do original.
`src/app/delivery-variants.test.ts` confere posições, triângulos, sentido, cores, nomes e
materiais de todas contra os originais, pelo mesmo leitor do navegador. O Khronos glTF Validator
não aponta erros nem avisos; ele não lê os dados comprimidos, que só esse teste confere.

### Prévias de carregamento (Bloco 09.2)

Os arquivos com entrega de 150 kB ou mais têm também uma prévia, `<nome>.preview.vN.glb`, ao lado do
original ([ADR 0034](adr/0034-exploracao-contextual.md)). Ela é mostrada só enquanto a entrega completa
carrega e é trocada por ela assim que chega; nunca substitui um arquivo que falhou.

| O que | Original | Prévia |
| --- | --- | --- |
| Nós, nomes, malhas, materiais, transformações, referencial | — | idênticos |
| Posições que restam | float32 | as do original, sem arredondamento |
| Triângulos | todos | cerca de 8%, com erro geométrico de até 2% do tamanho de cada malha (meshoptimizer 1.1.1, `simplify` com `Prune` e `Permissive`) |
| Compressão | — | a mesma das entregas (Meshopt, normais em 12 bits) |

**Reprodução:** `node scripts/assets/prepare-preview-variants.mjs --check` gera cada prévia de novo e a
compara byte a byte. O [manifesto](assets/preview-variants.v1.json) liga cada prévia ao SHA-256 do
original e registra os triângulos antes e depois. `src/app/preview-variants.test.ts` confere nomes,
transformações e materiais, que cada malha fica dentro da caixa do original (com a folga do erro) e que o
crédito declara a prévia como modificação. Eram 54 prévias no 09.2; desde o Bloco 10.1 são 50, 5,0 MB, para
43,4 MB de entregas. Quatro esquemas celulares (`nucleus-envelope`, `nucleus-chromatin`, `interphase-chromatin`,
`neuronal-soma-rough-er`) ficaram sem prévia porque a simplificação desfazia a forma que eles ensinam: fibra de
cromatina partida, poro nuclear sem abertura, ribossomos apagados. A exclusão e o motivo ficam no manifesto
(`excluded`) e a medição em [PREVIAS.md](evaluation/A-revisao-cientifica/PREVIAS.md).

| Asset | Entrega | Original | Bytes do original | Bytes da entrega | SHA-256 da entrega |
| --- | --- | --- | ---: | ---: | --- |
| `human-body-surface` | `public/assets/models/anatomy/human/human-body-surface.meshopt.v3.glb` | `human-body-surface.v3.glb` | 8.957.028 | 2.432.544 | `60bbb341aa3dfaaeafe4204762661c62470354df29b65411a411b28457bf6aca` |
| `human-intervertebral-disks` | `public/assets/models/anatomy/human/human-intervertebral-disks-hra.meshopt.v1.glb` | `human-intervertebral-disks-hra.v1.glb` | 19.567.220 | 5.855.072 | `f46dde3e05ee75464b89709849db1937b9004251a452b7baf8bce6fdb72478df` |
| `human-left-knee` | `public/assets/models/anatomy/human/human-left-knee-hra.meshopt.v1.glb` | `human-left-knee-hra.v1.glb` | 440.020 | 190.600 | `c09c474cf45de6a084656c94348e03b761d9ac8941387aee88ca3e3eb9f7b314` |
| `human-pelvis-reference` | `public/assets/models/anatomy/human/human-pelvis-hra.meshopt.v1.glb` | `human-pelvis-hra.v1.glb` | 1.348.340 | 540.920 | `a2e89959263119cea6adcb8e19f9a380ea1256f071db57595c2896d7c607bc17` |
| `human-right-knee` | `public/assets/models/anatomy/human/human-right-knee-hra.meshopt.v1.glb` | `human-right-knee-hra.v1.glb` | 440.080 | 190.932 | `fb8c990832813293b1d56ba3cc170449e499b5a128b60b8a1762a8eadb9f528a` |
| `human-spinal-cord` | `public/assets/models/anatomy/human/human-spinal-cord.meshopt.v1.glb` | `human-spinal-cord.v1.glb` | 490.652 | 182.300 | `a835777a6b8061fb562a71b7b85d388727cd01aded972f81a48d16fbfcbaad67` |
| `bp3d-coronary-arteries` | `public/assets/models/anatomy/internal-organs/bp3d-coronary-arteries.meshopt.v1.glb` | `bp3d-coronary-arteries.v1.glb` | 587.968 | 217.676 | `bb9dbac0ecf38bbcc4d17cb2f52df51d31efdac3cef4db1600250710e3089409` |
| `bp3d-arteries` | `public/assets/models/anatomy/internal-organs/bp3d-great-arteries.meshopt.v1.glb` | `bp3d-great-arteries.v1.glb` | 333.412 | 126.164 | `cad101ae10f08723da5c81628a16bf6ad596c11f29e565087a77aa7dda3f0c5d` |
| `bp3d-large-intestine` | `public/assets/models/anatomy/internal-organs/bp3d-large-intestine.meshopt.v1.glb` | `bp3d-large-intestine.v1.glb` | 294.920 | 117.784 | `0d8dda0fb3969e6bba0a69ab3dd0a1f0834570508d1c396510f8e51b9f3c7cce` |
| `bp3d-regional-veins` | `public/assets/models/anatomy/internal-organs/bp3d-regional-veins.meshopt.v1.glb` | `bp3d-regional-veins.v1.glb` | 431.676 | 154.876 | `c27e7b42280c6e26be15f0969ba5906d58839651be970a211b8cbd79b9aaee9d` |
| `bp3d-renal-vessels` | `public/assets/models/anatomy/internal-organs/bp3d-renal-vessels.meshopt.v1.glb` | `bp3d-renal-vessels.v1.glb` | 370.140 | 144.060 | `a2529437b196d2b638da9dca96939ce6f0109a1202efa2179cd104ea82854b02` |
| `bp3d-small-intestine` | `public/assets/models/anatomy/internal-organs/bp3d-small-intestine.meshopt.v1.glb` | `bp3d-small-intestine.v1.glb` | 300.752 | 118.672 | `af3e980e3ee323e7197bd42a19a2edb2d6d7e08c693a56b401a8072c8f6225e5` |
| `hra-collecting-left` | `public/assets/models/anatomy/internal-organs/hra-collecting-left.meshopt.v1.glb` | `hra-collecting-left.v1.glb` | 343.628 | 135.488 | `cf6954f4990c09492c9cb161698686777898d70e990c94f14bb0c9d0e01dc053` |
| `hra-collecting-right` | `public/assets/models/anatomy/internal-organs/hra-collecting-right.meshopt.v1.glb` | `hra-collecting-right.v1.glb` | 348.636 | 139.540 | `8206c49297b5d406db1b5244bf98c640dbd3e8c03ce7671dc404cfa400223de1` |
| `hra-heart-chambers` | `public/assets/models/anatomy/internal-organs/hra-heart-chambers.meshopt.v1.glb` | `hra-heart-chambers.v1.glb` | 2.291.988 | 823.020 | `2d525298546df8c41dbe3f6becb4d74dd9df38aed7fd77359d142b26302be7eb` |
| `hra-heart-valves` | `public/assets/models/anatomy/internal-organs/hra-heart-valves.meshopt.v1.glb` | `hra-heart-valves.v1.glb` | 632.976 | 230.444 | `2c274c4b3aaf74e462d18421b3dd1c4426da5cc5beccb2015163b5e8e6dfab7d` |
| `hra-kidney-inner-left` | `public/assets/models/anatomy/internal-organs/hra-kidney-inner-left.meshopt.v1.glb` | `hra-kidney-inner-left.v1.glb` | 1.246.924 | 467.164 | `96bd483d267ee23851659ecbfee712ab8e836c37384444ecd3fd13a61bfb0866` |
| `hra-kidney-inner-right` | `public/assets/models/anatomy/internal-organs/hra-kidney-inner-right.meshopt.v1.glb` | `hra-kidney-inner-right.v1.glb` | 1.260.916 | 480.804 | `b012d1f25f89c8ff318f8b3eeff612902a102a3f0c94fc885f082412edaaa3b8` |
| `hra-kidney-left` | `public/assets/models/anatomy/internal-organs/hra-kidney-left.meshopt.v1.glb` | `hra-kidney-left.v1.glb` | 286.452 | 106.480 | `f3f601ee20d799c55cb25b3a2e613566239ebd4d7d9d3e58292a917c291485ca` |
| `hra-kidney-right` | `public/assets/models/anatomy/internal-organs/hra-kidney-right.meshopt.v1.glb` | `hra-kidney-right.v1.glb` | 282.464 | 107.064 | `9830078e009d9b1d1fd03c514397d4818f6a3aeaeddd6bec7bf0f27f93172868` |
| `hra-larynx` | `public/assets/models/anatomy/internal-organs/hra-larynx.meshopt.v1.glb` | `hra-larynx.v1.glb` | 248.252 | 99.732 | `9eb196f1b8bf278a2c16adb690b4498d8a54f9e267935a6fae84d3e0aa8cf5cf` |
| `hra-liver-lobes` | `public/assets/models/anatomy/internal-organs/hra-liver-lobes.meshopt.v1.glb` | `hra-liver-lobes.v1.glb` | 326.408 | 134.452 | `b0a3aa3bd854c23e2dd44a46d22d0b4754fb218a49e0d64e06e570f0517c058a` |
| `hra-liver-surface` | `public/assets/models/anatomy/internal-organs/hra-liver-surface.meshopt.v1.glb` | `hra-liver-surface.v1.glb` | 517.148 | 193.520 | `64ecd0e60c8270efc3f6800c86c8396a45268f9d1e10d5f818c43f97badcedbb` |
| `hra-pancreas` | `public/assets/models/anatomy/internal-organs/hra-pancreas.meshopt.v1.glb` | `hra-pancreas.v1.glb` | 2.109.644 | 758.036 | `78af9bd8f1f4aac66a2fa4e6f77ca69236df299007da71e755c222c0cf0ecd3b` |
| `hra-prostate` | `public/assets/models/anatomy/internal-organs/hra-prostate.meshopt.v1.glb` | `hra-prostate.v1.glb` | 297.184 | 131.796 | `5315864e8b09679321be36200135a3bf8e4e0e10b32f657c8f1c65631eafd0f4` |
| `hra-salivary-glands` | `public/assets/models/anatomy/internal-organs/hra-salivary-glands.meshopt.v1.glb` | `hra-salivary-glands.v1.glb` | 742.872 | 261.616 | `534636d33135f1f58143b7b4879059e0d2e4f04a66b490922352888a3229942c` |
| `hra-seminal-tract` | `public/assets/models/anatomy/internal-organs/hra-seminal-tract.meshopt.v1.glb` | `hra-seminal-tract.v1.glb` | 1.488.928 | 518.680 | `f247a3da12a6d2eaeef096f2213d349030fdcd5da882330b2d1dd1242c37445a` |
| `hra-small-intestine` | `public/assets/models/anatomy/internal-organs/hra-small-intestine.meshopt.v1.glb` | `hra-small-intestine.v1.glb` | 583.168 | 230.488 | `9794381dab9661d2c95910b7bbf5b245fee9fa3c1dc4a1b7cb11c0c76e695232` |
| `hra-spleen` | `public/assets/models/anatomy/internal-organs/hra-spleen.meshopt.v1.glb` | `hra-spleen.v1.glb` | 321.748 | 120.856 | `519a4c98b6977499a943ed1123c4999ccc7eef3c1d7c6f08f3ac65913af647ec` |
| `hra-tonsil-left` | `public/assets/models/anatomy/internal-organs/hra-tonsil-left.meshopt.v1.glb` | `hra-tonsil-left.v1.glb` | 311.052 | 107.512 | `10d66352e1868559201f08164fc60009d018bd8e965918639fb084dfba7d36b7` |
| `hra-tonsil-right` | `public/assets/models/anatomy/internal-organs/hra-tonsil-right.meshopt.v1.glb` | `hra-tonsil-right.v1.glb` | 222.024 | 77.224 | `731b50ed3304c81d9a0b93c55560d751c538e7a5defb20ad69196b88a6606c23` |
| `hra-trachea` | `public/assets/models/anatomy/internal-organs/hra-trachea.meshopt.v1.glb` | `hra-trachea.v1.glb` | 825.092 | 313.296 | `3d1f9f6838a079de06397a532f8f10608f65b70fc2d08e5311b81f34e6c837ae` |
| `hra-ureter-left` | `public/assets/models/anatomy/internal-organs/hra-ureter-left.meshopt.v1.glb` | `hra-ureter-left.v1.glb` | 233.772 | 86.240 | `abd3ef30393a5a0ebab7fccd355f93146e5395669696d12e68aa7e5766ab2319` |
| `hra-ureter-right` | `public/assets/models/anatomy/internal-organs/hra-ureter-right.meshopt.v1.glb` | `hra-ureter-right.v1.glb` | 190.568 | 71.156 | `3458e651e03ca5d179b506728b99b3626dbed918bbcc25afe91b0a1688b9003e` |
| `hra-uterine-tube-left` | `public/assets/models/anatomy/internal-organs/hra-uterine-tube-left.meshopt.v1.glb` | `hra-uterine-tube-left.v1.glb` | 336.168 | 120.640 | `68dd5633cb860e0bfb65529d46801f1eaa2e02b1d4b24363df3f4f05e33a3172` |
| `hra-uterine-tube-right` | `public/assets/models/anatomy/internal-organs/hra-uterine-tube-right.meshopt.v1.glb` | `hra-uterine-tube-right.v1.glb` | 326.948 | 116.484 | `7209fc04bab6723ccc095974d8a096761c539b6feaa6ae43e39c99ac84e41599` |
| `hra-uterus-inner` | `public/assets/models/anatomy/internal-organs/hra-uterus-inner.meshopt.v1.glb` | `hra-uterus-inner.v1.glb` | 436.932 | 160.984 | `2262882e7144de0e0a985133b0e93d52a47ab78ff622b264a206b822139bd1e9` |
| `hra-uterus` | `public/assets/models/anatomy/internal-organs/hra-uterus.meshopt.v1.glb` | `hra-uterus.v1.glb` | 225.212 | 87.212 | `93045fbb631734779ce6ded988415cdb4044b5df355f8b371afe9d8ac2481450` |
| `bp3d-muscles-back-deep` | `public/assets/models/anatomy/muscles/bp3d-muscles-back-deep.meshopt.v1.glb` | `bp3d-muscles-back-deep.v1.glb` | 2.727.028 | 1.097.608 | `77367e1a90ab378010ce5cedf399871a325722d5325a85ed8ad140555188a454` |
| `bp3d-muscles-back-extrinsic` | `public/assets/models/anatomy/muscles/bp3d-muscles-back-extrinsic.meshopt.v1.glb` | `bp3d-muscles-back-extrinsic.v1.glb` | 2.673.908 | 1.076.720 | `10ace16456da2a2709b27b7575f6c9b95f31241094594834f0917142f281fb7d` |
| `bp3d-muscles-back-postvertebral` | `public/assets/models/anatomy/muscles/bp3d-muscles-back-postvertebral.meshopt.v1.glb` | `bp3d-muscles-back-postvertebral.v1.glb` | 3.978.760 | 1.596.656 | `c248412709aae24c10866011616fa31ab98e790cdaa29dac548ada78f818a662` |
| `bp3d-muscles-foot` | `public/assets/models/anatomy/muscles/bp3d-muscles-foot.meshopt.v1.glb` | `bp3d-muscles-foot.v1.glb` | 1.068.868 | 464.212 | `fe665356d1a425a01b475a4dca1efe40ec571a6abf5e59835c79c65e50710c23` |
| `bp3d-muscles-forearm-deep` | `public/assets/models/anatomy/muscles/bp3d-muscles-forearm-deep.meshopt.v1.glb` | `bp3d-muscles-forearm-deep.v1.glb` | 897.548 | 354.092 | `c9ff2fc7d570c206f732ca55896788202fad75c5375e179808b746bb8c38fa2f` |
| `bp3d-muscles-forearm-superficial` | `public/assets/models/anatomy/muscles/bp3d-muscles-forearm-superficial.meshopt.v1.glb` | `bp3d-muscles-forearm-superficial.v1.glb` | 2.099.000 | 808.080 | `fd3a12d76c6bf410a2b98a40de50e82976dde2f0f21fea74dd580f8976c564a1` |
| `bp3d-muscles-hand` | `public/assets/models/anatomy/muscles/bp3d-muscles-hand.meshopt.v1.glb` | `bp3d-muscles-hand.v1.glb` | 851.844 | 341.516 | `2a7ea4df825a134bc50089a7b5ebc46ddf8cceab13bcfbfcb25d2b1500da8c34` |
| `bp3d-muscles-head` | `public/assets/models/anatomy/muscles/bp3d-muscles-head.meshopt.v1.glb` | `bp3d-muscles-head.v1.glb` | 7.963.352 | 2.865.196 | `c4c9a61d3f2b4bf281a995aefbcb6dff988409bd443fffa582760c3ef163c2c9` |
| `bp3d-muscles-leg` | `public/assets/models/anatomy/muscles/bp3d-muscles-leg.meshopt.v1.glb` | `bp3d-muscles-leg.v1.glb` | 2.300.152 | 933.600 | `cce3ff140745714955abcf2406588ee259ca1464130b86ebe3c8ecacb79f820b` |
| `bp3d-muscles-neck` | `public/assets/models/anatomy/muscles/bp3d-muscles-neck.meshopt.v1.glb` | `bp3d-muscles-neck.v1.glb` | 2.635.684 | 1.013.516 | `8b0365ee6890cf987d2af92b467ff48353443d4d3aae773b8873d88cfc94c091` |
| `bp3d-muscles-pelvis-hip` | `public/assets/models/anatomy/muscles/bp3d-muscles-pelvis-hip.meshopt.v1.glb` | `bp3d-muscles-pelvis-hip.v1.glb` | 2.422.028 | 969.604 | `9764a71d00520ce3b8dde6c0aa7d70e78c54dd5814880bff82d1982cc83a2c4e` |
| `bp3d-muscles-shoulder-arm` | `public/assets/models/anatomy/muscles/bp3d-muscles-shoulder-arm.meshopt.v1.glb` | `bp3d-muscles-shoulder-arm.v1.glb` | 1.252.292 | 515.548 | `a2bd7d48c7677f66550d4b5fa252e5a5467eabf494f3d9b010cac5ab08b966c4` |
| `bp3d-muscles-thigh` | `public/assets/models/anatomy/muscles/bp3d-muscles-thigh.meshopt.v1.glb` | `bp3d-muscles-thigh.v1.glb` | 2.400.592 | 943.184 | `baab364f4fbf83631ccd03580bd5069daa606ca96baa76a2cd7533a074f780a5` |
| `bp3d-muscles-thoracic-wall` | `public/assets/models/anatomy/muscles/bp3d-muscles-thoracic-wall.meshopt.v1.glb` | `bp3d-muscles-thoracic-wall.v1.glb` | 17.796.644 | 5.438.584 | `aa2b97d4c8584a6c33c62cda1cd62adc25b3fd3391ea2cd45a14c8983af5be94` |
| `bp3d-muscles-thorax-abdomen` | `public/assets/models/anatomy/muscles/bp3d-muscles-thorax-abdomen.meshopt.v1.glb` | `bp3d-muscles-thorax-abdomen.v1.glb` | 8.662.156 | 3.146.432 | `837f28920243bb18c15fab66c5406aff67ccd0332cab61f753714ba7869280a5` |
| `bp3d-neuro-brainstem` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-brainstem.meshopt.v1.glb` | `bp3d-neuro-brainstem.v1.glb` | 915.560 | 330.676 | `932711849c073ace35406bcdf81c6de0d757f7f40ee39075807531f748ae49c4` |
| `bp3d-neuro-cerebellum` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-cerebellum.meshopt.v1.glb` | `bp3d-neuro-cerebellum.v1.glb` | 871.212 | 314.920 | `c22cd0f4c74e3c4b0b6103a5de0695d072a63cb59ccc680f88a462e260894ed1` |
| `bp3d-neuro-deep` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-deep.meshopt.v1.glb` | `bp3d-neuro-deep.v1.glb` | 1.480.924 | 540.264 | `7e146f6270ccd47e34b1aab30a15f90d674e4076c8874738ba307efb0101a4f2` |
| `bp3d-neuro-left-hemisphere` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-left-hemisphere.meshopt.v1.glb` | `bp3d-neuro-left-hemisphere.v1.glb` | 878.320 | 342.932 | `8ea37678f482dc7a21751f8dfae86fc02a3cdfc884fe6acab855db99da2434d8` |
| `bp3d-neuro-orbit-left` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-orbit-left.meshopt.v1.glb` | `bp3d-neuro-orbit-left.v1.glb` | 350.320 | 138.328 | `cbea3105dbea4eef71032ac4b9ec5863369ad7f2ee99ff7d78b2dfe69bccb487` |
| `bp3d-neuro-orbit-right` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-orbit-right.meshopt.v1.glb` | `bp3d-neuro-orbit-right.v1.glb` | 350.036 | 137.708 | `bfd57f2ca2a788e2715a37347b8a39cd736d62d8c04e8bda989d5e3f1f352ed7` |
| `bp3d-neuro-right-hemisphere` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-right-hemisphere.meshopt.v1.glb` | `bp3d-neuro-right-hemisphere.v1.glb` | 893.380 | 347.896 | `bfc9b3ba1c6876b7180f36d4517db3154dbd689a0352cc83174cfc359b79e373` |
| `bp3d-neuro-ventricles` | `public/assets/models/anatomy/nervous-system/bp3d-neuro-ventricles.meshopt.v1.glb` | `bp3d-neuro-ventricles.v1.glb` | 860.640 | 305.368 | `677ad0bed150561ab38a8539c91c9efb3fb6354dd5184c3feee8320e8fa0e704` |
| `bp3d-bony-pelvis` | `public/assets/models/anatomy/skeleton/bp3d-bony-pelvis.meshopt.v1.glb` | `bp3d-bony-pelvis.v1.glb` | 278.292 | 112.548 | `68f57fddc93ca6393d16cde45d2049b377af7397d1ddb58e3947d3ff750e1d58` |
| `bp3d-foot-bones` | `public/assets/models/anatomy/skeleton/bp3d-foot-bones.meshopt.v1.glb` | `bp3d-foot-bones.v1.glb` | 654.800 | 306.404 | `b2bbeed9e7a4b0ba7c919bf2168c5bb2ea9d9fc9afc1bf33bef3722500cf686a` |
| `bp3d-hand-bones` | `public/assets/models/anatomy/skeleton/bp3d-hand-bones.meshopt.v1.glb` | `bp3d-hand-bones.v1.glb` | 452.268 | 222.188 | `5a674cba68dac0b5f9d5f323eae208a3e598288b88daba808afe2e992b72b532` |
| `bp3d-lower-limb-bones` | `public/assets/models/anatomy/skeleton/bp3d-lower-limb-bones.meshopt.v1.glb` | `bp3d-lower-limb-bones.v1.glb` | 236.248 | 99.340 | `2f3956512c0645852dc7fa8e4941071db45764a93ba1637985047441f6ac721e` |
| `bp3d-shoulder-girdle` | `public/assets/models/anatomy/skeleton/bp3d-shoulder-girdle.meshopt.v1.glb` | `bp3d-shoulder-girdle.v1.glb` | 1.023.724 | 360.220 | `b3e6bcfe517a5952fbe08e74862b6a23dd2344570dfd34afc5941719ed5445c2` |
| `bp3d-skull` | `public/assets/models/anatomy/skeleton/bp3d-skull.meshopt.v1.glb` | `bp3d-skull.v1.glb` | 2.590.480 | 996.016 | `28ab2acc8560daf55e6fad77eea4f1594e29f71d1fcdefff993b962bba797edd` |
| `bp3d-spine` | `public/assets/models/anatomy/skeleton/bp3d-spine.meshopt.v1.glb` | `bp3d-spine.v1.glb` | 1.241.628 | 512.716 | `c838c65c6f21bf90d860cd6a5eed469a148c51ae230bbe4f056f34e5c653601a` |
| `bp3d-thorax` | `public/assets/models/anatomy/skeleton/bp3d-thorax.meshopt.v1.glb` | `bp3d-thorax.v1.glb` | 3.289.420 | 1.190.984 | `01572f5658360f74fa676b5e895082ef171b72c79f4690189546981ffa06e102` |
| `bp3d-upper-limb-bones` | `public/assets/models/anatomy/skeleton/bp3d-upper-limb-bones.meshopt.v1.glb` | `bp3d-upper-limb-bones.v1.glb` | 213.468 | 84.992 | `52e09cf0ddf1bd1b3a205e8112de3897dd7526c611fb7cc05988ec2347f5b52e` |
| `interphase-chromatin` | `public/assets/models/cellular/chromatin/interphase-chromatin.schematic.meshopt.v1.glb` | `interphase-chromatin.schematic.v1.glb` | 814.592 | 246.708 | `49f7c2ed0bdc5f22cd19d69e324581eaa6309c697779c39f1d961a78f102790f` |
| `rat-spinal-motoneuron` | `public/assets/models/cellular/neuron/rat-spinal-motoneuron-nmo32021.meshopt.v1.glb` | `rat-spinal-motoneuron-nmo32021.v1.glb` | 2.629.320 | 722.144 | `60948dc4fd00aae3e8e2c54af402857237a532b661135018597b73e293a06cb0` |
| `neuronal-soma-rough-er` | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-rough-er.schematic.meshopt.v1.glb` | `neuronal-soma-rough-er.schematic.v1.glb` | 707.108 | 221.640 | `e161f49188f8344e288fc7a69673e050035a6b677315f7f1a7adb944be9765fa` |
| `neuronal-soma-surface` | `public/assets/models/cellular/neuronal-cell-body/neuronal-soma-surface.schematic.meshopt.v1.glb` | `neuronal-soma-surface.schematic.v1.glb` | 523.936 | 148.380 | `14104293e6abb5f959ad092211551e57e8b65c3daa5d78f2711f2b5f1606388b` |
| `nucleus-chromatin` | `public/assets/models/cellular/nucleus/nucleus-chromatin.schematic.meshopt.v1.glb` | `nucleus-chromatin.schematic.v1.glb` | 951.284 | 284.092 | `e8a8fa0083c1cb9083978221068a2e08a089d421bee26919b0cd6f14c54ea95d` |
| `nucleus-envelope` | `public/assets/models/cellular/nucleus/nucleus-envelope.schematic.meshopt.v1.glb` | `nucleus-envelope.schematic.v1.glb` | 1.757.388 | 520.800 | `bc5250a94e169a13d12a098e818bc3a7955edb2d66ac8792c8cbaa70f06b5a52` |
| `condensed-chromosome` | `public/assets/models/molecular/chromosome/condensed-chromosome.schematic.meshopt.v1.glb` | `condensed-chromosome.schematic.v1.glb` | 605.488 | 186.100 | `1fa5e1361312f27cca8957fc8187d2c7e29dfca83bced07f3385529d1d38c58c` |
| `nucleosome-1kx5-dna` | `public/assets/models/molecular/nucleosome/nucleosome-1kx5-dna.meshopt.v1.glb` | `nucleosome-1kx5-dna.v1.glb` | 1.593.928 | 528.516 | `e0c061232b5d36d32bce0bdf77828d3fb2d123793b4e2e3f335a80380facef78` |
| `nucleosome-1kx5-histones` | `public/assets/models/molecular/nucleosome/nucleosome-1kx5-histones.meshopt.v1.glb` | `nucleosome-1kx5-histones.v1.glb` | 1.511.708 | 453.416 | `3ef4694a17e03f845c32f744eff2f1f8824552062fe5ac821be1f263c026b70f` |

## Superfície humana e materiais

A superfície padrão segue a origem HRA Skin Male v1.4 CC BY 4.0 e sua variante Meshopt. A v2 histórica qualificada está disponível no catálogo de desenvolvimento. O acabamento usa parâmetros de renderização. [Superfície HRA](./anatomy/HUMAN-SURFACE.md) · [Inventário de materiais](./rendering/MATERIALS.md)

## Consolidação 01–09 · referências moleculares ativas

A cena humana do motoneurônio fica sem geometria. NMO_32021 permanece apenas para comparação explícita de espécie. As descrições de 1KX5 e 355D acima registram o histórico do pipeline. As duas cenas moleculares da aplicação passam a usar o mesmo referencial do [PDB 6KE9](https://doi.org/10.2210/pdb6ke9/pdb).

- Human telomeric nucleosome (PDB 6KE9, revisão 1.2): DNA
- Human telomeric nucleosome (PDB 6KE9, revisão 1.2): histonas

Dados do wwPDB sob CC0 1.0. Soman A, Liew CW, Teo HL, Berezhnoy N, Korolev N, Rhodes D e Nordenskiöld L. [Publicação](https://doi.org/10.1093/nar/gkaa289). Difração de raios X a 2,22 Å, histonas humanas recombinantes e trecho de DNA telomérico de laboratório de 145 pares de bases. Rotação e translação comuns em nanômetros. A vista do DNA oculta as histonas, conservando as posições. As fitas e os anéis das bases permitem selecionar o esqueleto e as bases. O GLB único de DNA preserva as duas fitas em conjunto. A representação não identifica um neurônio ou cromossomo particular.

[Proveniência, limitações e hashes](reports/SCIENTIFIC-MODEL-RECOVERY.md) · [Manifesto de entrega](assets/scientific-meshopt-variants.v1.json)

- `public/assets/models/molecular/nucleosome/nucleosome-6ke9-histones.v2.glb` — SHA-256 `e69bb58e9584a0d08876644a0315c9ffe924b31fc5fd305a63002b3fff509bea`
- `public/assets/models/molecular/nucleosome/nucleosome-6ke9-histones.meshopt.v2.glb` — SHA-256 `1ef7a4c26eedd78a2afcd06c1c5213321b6bb45f5b5fcac85048b974b7c792ed`
- `public/assets/models/molecular/nucleosome/nucleosome-6ke9-dna.v1.glb` — SHA-256 `b1e91cc5bb003dbf9fafe2233009399de3a973ffe3a7b2f276d7d893ec312dc3`
- `public/assets/models/molecular/nucleosome/nucleosome-6ke9-dna.meshopt.v1.glb` — SHA-256 `6f4af146a85d643b77cce8406f49f0a9a05de8dac8f461766272b15d912b3a8c`
