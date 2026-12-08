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
| `human-body-surface` | `human-body-surface.v2.glb` | HRA, Skin, Male v1.4 | CC BY 4.0 | versionado e servido pela aplicação |
| (histórico) | `human-body-surface.v1.glb` | Z-Anatomy | CC BY-SA 4.0, com pendências | somente local: ignorado pelo Git, fora do catálogo |

`src/app/experience-composition.test.ts` verifica que todo arquivo do
catálogo aparece aqui com o SHA-256 atual e que nenhum arquivo ignorado pelo
Git é servido.

---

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
  **Decisão aberta** para o proprietário (Open Decisions).

---

## `human-body-surface` (v2, em uso)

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

1. Baixar o GLB da URL acima.
2. `node scripts/assets/prepare-human-body-surface.mjs <3d-vh-m-skin.glb> public/assets/models/anatomy/human/human-body-surface.v2.glb`
   O script recusa uma fonte com SHA-256 diferente.
3. Conferir o SHA-256 da saída com o da tabela de identificação.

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
| Three.js | carrega pelo `GLTFLoader` (verificado em teste, `src/app/human-scene-camera.test.ts`) |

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

Esses dados estão registrados para alinhar sistemas futuros do HRA. Como
compor esses posicionamentos com o referencial nativo do GLB usado aqui é
**questão em aberto**, a verificar ao adicionar o segundo sistema.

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

O mesmo conteúdo está em `asset.copyright` do GLB. O BioScale não sugere
endosso do HuBMAP, do NIH nem da NLM.

### Revisões

- Revisão científica: **não realizada** (ARCHITECTURE.md §23).
- Revisão de licença: licença do objeto, proveniência e termos dos dados de
  origem verificados em fontes oficiais; cadeia de arquivos verificada por
  hash. Pontos em aberto, nenhum impeditivo da distribuição:
  1. exibir a atribuição na interface antes de uma publicação pública da
     aplicação (o repositório já a distribui neste documento e no GLB);
  2. a citação publicada traz apenas Kristen Browne, enquanto os metadados
     listam também Heidi Schlehlein; o texto adotado credita as duas;
  3. a regra da NLM sobre versão mais recente foi aplicada de forma
     conservadora: a versão usada (v1.4) está registrada, e versões
     posteriores do HRA podem existir.

**LICENSE REVIEW: CONFIRMED** (CC BY 4.0; pendências acima são de apresentação)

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
