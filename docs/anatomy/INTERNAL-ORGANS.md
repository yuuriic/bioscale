# Órgãos e sistemas internos · Bloco 07D

A entrega explora sete sistemas em 14 cenas, todos com cobertura parcial. As cenas que compartilham a referência masculina do HRA reutilizam os mesmos GLBs no corpo e nas vistas dedicadas. O recorte reprodutivo feminino usa outro indivíduo do HRA. Grandes vasos, trato gastrointestinal, suprarrenais, hipófise e pineal e órgãos genitais masculinos usam o BodyParts3D 4.0, em cenas próprias. Proximidade, encaixe aparente e caixa envolvente não estabelecem continuidade, irrigação ou drenagem.

## Cobertura

Cada linha compara as estruturas macroscópicas esperadas com o que foi publicado. "Qualificado, não incluído" reúne geometria com origem e licença identificadas que ficou fora do recorte. Não há percentual de cobertura porque a lista esperada é uma seleção didática, sem denominador anatômico exaustivo.

| Sistema | Estruturas esperadas | Publicadas | Qualificadas, não incluídas | Ausentes ou bloqueadas |
| --- | --- | --- | --- | --- |
| Cardiovascular | Câmaras, válvulas, coronárias, grandes vasos, ramos regionais, pericárdio | HRA masculino v1.3 com quatro câmaras, septo, quatro válvulas e músculos papilares. Em cena BodyParts3D, 34 vasos. São aorta, tronco e artérias pulmonares, cavas, veias pulmonares, coronárias, vasos renais e ramos cervicais, torácicos e abdominais | Outros segmentos arteriais e venosos BodyParts3D e vasculatura HRA feminina v1.3 | Pericárdio sem malha qualificada. Agregado vascular HRA masculino bloqueado pela divergência de origem e sexo nos metadados. Nenhuma rede completa |
| Respiratório | Laringe, traqueia, brônquios, lobos, pleuras | Sete cartilagens da laringe, traqueia, brônquios principais e lobares, intermediário direito e cinco lobos, HRA masculino | Músculos da faringe e da laringe já presentes no atlas muscular BodyParts3D | Pleuras, alvéolos e árvore distal completa |
| Digestório | Boca, glândulas salivares, faringe, esôfago, estômago, intestinos, fígado, vias biliares, pâncreas, canal anal | HRA masculino com fígado, pâncreas, intestino delgado e três pares de glândulas salivares. Em cena BodyParts3D, esôfago, estômago, duodeno, jejuno, íleo, ceco, apêndice, cólons ascendente, transverso e descendente, reto, vesícula, quatro ductos biliares e ducto pancreático | Língua, palato, gengivas e dentes do objeto bucal HRA, cólon HRA feminino e ramos segmentares da árvore biliar BodyParts3D | Cólon sigmoide, canal anal e colédoco sem identificação na fonte. Cólon HRA masculino bloqueado pela cadeia de direitos dos dados de colonoscopia |
| Urinário | Rins, pelves, ureteres, bexiga, uretra, vasos renais | Rins, córtex, pirâmides e papilas, cálices e pelves, ureteres, bexiga, trígono e óstios, HRA masculino. Uretra masculina e vasos renais nas cenas BodyParts3D | Rins e bexiga da referência HRA feminina | Uretra feminina e néfrons. Os volumes do sistema coletor descrevem espaços anatômicos |
| Endócrino | Hipófise, pineal, tireoide, paratireoides, suprarrenais, ilhotas, gônadas | Pâncreas HRA masculino. Em cenas BodyParts3D, hipófise, pineal, suprarrenais e testículos. Ovários na cena HRA feminina | — | Tireoide e paratireoides sem malha qualificada. Ilhotas e camadas suprarrenais são microscópicas e tratadas no conteúdo |
| Linfático | Timo, baço, tonsilas, linfonodos, vasos e ductos | Timo, baço e tonsilas palatinas, HRA masculino | — | Linfonodos regionais, vasos, ducto torácico e cisterna do quilo. Amostra Ce3D de linfonodo bloqueada por proveniência |
| Reprodutor | Gônadas, vias, glândulas acessórias, útero, genitais externos | HRA masculino com próstata, vesículas e ducto ejaculatório. HRA feminino com ovários, tubas e útero. Em cena BodyParts3D, testículos, epidídimos, ductos deferentes, uretra, corpos cavernosos e esponjoso e glande | Próstata e vesículas aparecem nas duas referências masculinas, com identidade científica única | Escroto, glândulas bulbouretrais, vagina e vulva. Ductos deferentes HRA excluídos por falta de correspondência no crosswalk |

Os manifestos [HRA](hra-internal-organs.v1.json) e [BodyParts3D](bodyparts3d-internal-organs.v1.json) são o inventário publicável por estrutura. Eles ligam termo, seleção científica, objetos de origem, versão, arquivo resultante e hash. IDs renais em que o crosswalk oficial usa o mesmo termo UBERON para ambos os lados são preservados como classificação de origem. O grafo usa nós distintos por lateralidade e omite a equivalência ontológica nesses casos. O mesmo critério mantém a lateralidade das glândulas salivares e das cartilagens pares.

Dois limites da fonte BodyParts3D ficam visíveis na cena. A malha do cólon descendente alcança a linha média sem distinguir o sigmoide, e a do ducto hepático comum segue abaixo do ducto cístico sem distinguir o colédoco. Nenhum dos dois trechos recebeu nome próprio. O composto do íleo na distribuição também repete um elemento do ceco, que foi atribuído apenas ao ceco.

### Contagem

São 168 identidades selecionáveis únicas, 105 HRA e 67 BodyParts3D, com quatro identidades presentes nas duas fontes (duodeno, jejuno, íleo e vesículas seminais). O total inclui regiões, grupos e volumes. O total de 38 órgãos distintos usa a contagem por lado e inclui órgãos identificáveis por suas subpartes, como laringe, intestino grosso e pênis. Vesículas seminais, epidídimos e partes do pênis não incrementam essa contagem. Os 34 vasos e os 11 ductos (dois ureteres, o ejaculatório, dois deferentes, a uretra, quatro biliares e o pancreático) são contados separadamente. Os brônquios são entidades de condução aérea. Segmentos agrupados, válvulas, óstios, limites, tecidos e papéis funcionais não aumentam a contagem de órgãos. Pâncreas, intestino delgado e próstata contam uma vez na união, mesmo quando aparecem em mais de uma cena ou fonte.

## Fontes e licenciamento

| Fonte ou item | Licenciamento | Disponibilidade e decisão |
| --- | --- | --- |
| Objetos HRA masculinos e femininos publicados | CONFIRMED · CC BY 4.0 | AVAILABLE. Escopo determinado por DOI e versão da distribuição GLB. Crédito aos autores indicados no manifesto e ao Visible Human Project da National Library of Medicine |
| BodyParts3D DBCLS 4.0, elementos IS-A e PART-OF dos manifestos | CONFIRMED · CC BY 4.0 | AVAILABLE. 187 elementos OBJ, com atribuição DBCLS, licenças e indicação de mudanças. Evitada combinação de composto e elementos repetidos |
| VCCF | CONFIRMED para tabelas CC BY 4.0, PARTIALLY_CONFIRMED para o agregado masculino | PARTIAL. Tabelas de nomenclatura e medidas e biblioteca de geometria são artefatos distintos. A descrição do agregado HRA masculino v1.3 aponta para indivíduo feminino. [VCCF](https://humanatlas.io/vccf), [registro dos dados](https://www.nature.com/articles/s41597-023-02018-0), [agregado masculino](https://doi.org/10.48539/HBM473.XTPP.725) |
| Vasculatura HRA feminina v1.3 | CONFIRMED na distribuição inventariada | AVAILABLE no HRA, fora da composição masculina. [Objeto feminino](https://doi.org/10.48539/HBM322.KKFC.394) |
| Cólon HRA masculino v1.3 | PARTIALLY_CONFIRMED | BLOCKED no BioScale. A ficha declara CC BY 4.0 e envolve dados de colonoscopia de terceiros. Falta comprovação da cadeia de redistribuição da geometria derivada. [Objeto masculino](https://doi.org/10.48539/HBM487.ZKSN.693), [ficha NIH 3D](https://3d.nih.gov/entries/21005) |
| Cólon HRA feminino v1.3 | CONFIRMED na distribuição inventariada | AVAILABLE no HRA, excluído do recorte digestório masculino. Qualificação geométrica pendente para cena independente. [Objeto feminino](https://doi.org/10.48539/HBM682.RSXX.965) |
| Linfonodos Ce3D HRA v1.4 | PARTIALLY_CONFIRMED | BLOCKED para integração anatômica. A amostra carece de confirmação da origem e da relação espacial com o indivíduo de referência. Não é uma rede in situ. [Objeto masculino](https://doi.org/10.48539/HBM532.TNXR.875), [objeto feminino](https://doi.org/10.48539/HBM425.PTPB.732) |
| NIH 3D | Licença por entrada | PARTIAL como fonte complementar. Usado para confrontar fichas do HRA. A versão de aquisição é a do objeto digital no CDN HRA, conforme manifesto. [Coleção](https://3d.nih.gov/collections/hra) |
| AnatomyTOOL e Open 3D Model | Avaliação por arquivo necessária | Sem fonte incorporada. A licença de uma ficha ou da plataforma não qualifica derivados, texturas ou modelos de terceiros. [AnatomyTOOL](https://anatomytool.org/) |

CC BY 4.0 autoriza compartilhamento, adaptação e uso comercial com atribuição, link de licença e indicação de mudanças. Os arquivos publicados não dependem de texturas de terceiros. O ensaio não identificou obrigações ShareAlike nos assets publicados. O bloqueio do encéfalo HRA permanece. [Biblioteca HRA](https://humanatlas.io/3d-reference-library), [licença BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Referenciais e validação geométrica

| Combinação | Classificação | Evidência ou limite |
| --- | --- | --- |
| Superfície, medula, pelve/joelhos/discos e órgãos masculinos HRA deste bloco | SAME_REFERENCE | Todos posicionados no alvo Visible Human Male, com composição oficial de matrizes equivalente à convenção ADR 0001. Escala nativa em metros e checagem de marcos e superfícies |
| Órgãos femininos deste bloco entre si | SAME_REFERENCE | Alvo Visible Human Female e convenção verificada por grafo. O contexto usa recorte pélvico sem uma superfície feminina publicada |
| Recortes masculino e feminino HRA entre si | INDEPENDENT_REFERENCE | Alvos e indivíduos de referência distintos. O mesmo sistema de notação não autoriza sobreposição |
| Esqueleto, musculatura, encéfalo, órbitas, vasos, trato gastrointestinal, glândulas e genitais masculinos BodyParts3D | SAME_REFERENCE | Mesma distribuição 4.0, elementos oficiais e transformação global em metros. O resultado estabelece coordenadas compatíveis para avaliação e carece de revisão de encaixe e proveniência regional antes de uma publicação multissistêmica |
| Qualquer recorte HRA × BodyParts3D | INDEPENDENT_REFERENCE | Falta registro espacial validado. Os recortes BodyParts3D deste bloco têm rotas próprias, e os destinos indicam a mudança de modelo |
| Modelos independentes e amostras Ce3D | UNKNOWN | Avaliação necessária antes de qualquer composição |

Os modelos HRA selecionados preservam vértices e faces na posição nativa. Na checagem diagnóstica, 6.348 vértices distribuídos pelas 30 saídas masculinas ficaram dentro da superfície masculina pelo teste de paridade de interseções anteroposteriores. A caixa envolvente posicionou coração entre os pulmões, fígado abaixo da maior parte do conjunto pulmonar e cruzando seu envelope inferior, rim esquerdo acima do direito, bexiga superior à próstata e ureteres com caixas que alcançam a região vesical. A segmentação e a sobreposição entre contornos, por exemplo cápsula hepática e lobos, são examinadas por transparência ou separação das camadas. Interseções de caixas não medem interpenetração real, e o limite inferior do pulmão é somente uma aproximação para comparação com a região diafragmática, que está sem malha própria. No recorte feminino, a abertura natural junto ao ovário e lacunas entre algumas malhas em direção ao útero permanecem registradas; nenhum trecho foi reconstruído. Revisão científica especializada permanece pendente.

## Reprodução

Cada fonte HRA contém quatro URLs oficiais e quatro SHA-256. Em uma pasta de fontes fora dos artefatos versionados, baixe cada arquivo selecionado em `<id>/source.glb`, `<id>/graph.json`, `<id>/crosswalk.csv` e `<id>/metadata.json` com as chaves `url`, `graphUrl`, `crosswalkUrl` e `metadataUrl` do manifesto. Rode com Node.js 24.

```powershell
node scripts/assets/prepare-hra-internal-organs.mjs <fontes-hra> --report
node scripts/assets/prepare-hra-internal-organs.mjs <fontes-hra> --check
node scripts/assets/prepare-bodyparts3d-skeleton.mjs <fontes-obj> --manifest docs/anatomy/bodyparts3d-internal-organs.v1.json --check
```

Sem `--check` ou `--report` os scripts criam saídas imutáveis ou conferem as presentes. Para o BodyParts3D, obtenha apenas membros `FJ*.obj` declarados nas distribuições IS-A e PART-OF, por extração de ZIP ou intervalo HTTP. O SHA-256 de cada membro é obrigatório. O transformador preserva posição esperada, conectividade e nomes de origem. Os GLBs HRA acrescentam um nó por seleção semântica, com as malhas originais sob ele. Os GLBs BodyParts3D usam a convenção [X, Z, −Y]/1000 e normais por média ponderada pela área. No HRA, normais fora da tolerância são normalizadas e as nulas são recuperadas de faces vizinhas quando disponíveis. O fallback de uma normal isolada é +Y. Materiais e cores são ilustrativos. GLBs são validados com Khronos e conferidos por hash. [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator).

## Contexto científico

O grafo identifica partes e relações anatômicas. Contém relações funcionais específicas como pâncreas no contexto endócrino e digestório, ovários e testículos no contexto reprodutivo e endócrino, artérias renais no contexto urinário, circulação pulmonar e drenagem linfática. Vias sem malha constam no conteúdo quando fundamentadas. As explorações anatômicas preservam as três jornadas existentes e preparam relações futuras entre órgão, tecido e célula. As cenas internas atuais permanecem macroscópicas.

Fontes fisiológicas e anatômicas. [Coração](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy), [vias aéreas](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-1-organs-and-structures-of-the-respiratory-system), [digestão](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder), [esôfago e faringe](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-3-the-mouth-pharynx-and-esophagus), [estômago](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach), [rins](https://openstax.org/books/anatomy-and-physiology-2e/pages/25-3-gross-anatomy-of-the-kidney), [hipófise](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-3-the-pituitary-gland-and-hypothalamus), [pineal](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-7-the-pineal-gland), [pâncreas endócrino](https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas), [sistema linfático](https://openstax.org/books/anatomy-and-physiology-2e/pages/21-1-anatomy-of-the-lymphatic-and-immune-systems), [sistema reprodutor masculino](https://openstax.org/books/anatomy-and-physiology-2e/pages/27-1-anatomy-and-physiology-of-the-testicular-reproductive-system), [sistema reprodutor feminino](https://openstax.org/books/anatomy-and-physiology-2e/pages/27-2-anatomy-and-physiology-of-the-ovarian-reproductive-system).

## Orçamento e medições de produção

Orçamentos de abertura em bytes GLB descomprimidos.

- **Até 0,25 MB:** suprarrenais, hipófise e pineal, órgãos genitais masculinos.
- **Até 1 MB:** grandes vasos, glândulas salivares, trato gastrointestinal, linfático, reprodutor feminino.
- **Até 2 MB:** urinário, respiratório, reprodutor masculino.
- **Até 3,5 MB:** cardíaco, pâncreas endócrino, digestório.

As 14 aberturas observadas respeitaram o orçamento. O cenário corporal preserva sua transferência inicial. As 22 camadas internas do corpo somam 12.443.248 bytes GLB e só são baixadas quando o usuário as ativa.

Chrome headless, WebGL 2 ANGLE D3D11 na NVIDIA RTX 3050 Laptop, viewport 1440 × 900. Tempo de navegação à cena estável em uma passagem de carga a frio. A última coluna indica primeiro desenho do modelo e disponibilidade completa com rede emulada de 10 Mbit/s e atraso de 40 ms. A recarga devolveu 0 byte de transferência GLB nos 19 casos. As medidas são pontuais e variam com a máquina e a rede.

| Cena | GLBs iniciais | Bytes GLB | Bytes HTTP a frio | Draw calls | Triângulos exibidos | Cena estável (ms) | 10 Mbit/s, desenho/completa (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Corpo humano | 2 | 9.447.680 | 5.561.397 | 31 | 389.490 | 967 | 1.309 / 5.663 |
| Musculoesquelética | 20 | 40.325.612 | 31.835.191 | 500 | 1.829.242 | 1.073 | — |
| SNC medular | 4 | 338.536 | 265.313 | 30 | 16.358 | 659 | — |
| Encéfalo | 4 | 3.558.472 | 2.940.062 | 12 | 182.392 | 699 | — |
| SNP orbitário | 2 | 700.356 | 560.487 | 30 | 34.832 | 653 | — |
| Cardiovascular | 1 | 2.291.988 | 1.986.711 | 5 | 127.178 | 651 | 2.550 / 2.551 |
| Grandes vasos | 3 | 457.976 | 384.227 | 10 | 23.894 | 650 | 1.030 / 1.278 |
| Respiratório | 5 | 1.695.904 | 1.310.659 | 39 | 79.967 | 638 | 1.278 / 1.839 |
| Digestório | 3 | 3.209.960 | 1.920.324 | 14 | 99.306 | 656 | 1.888 / 2.431 |
| Trato gastrointestinal | 4 | 853.708 | 700.838 | 17 | 41.856 | 638 | 1.045 / 1.651 |
| Glândulas salivares | 1 | 742.872 | 606.787 | 6 | 39.470 | 640 | 1.309 / 1.310 |
| Urinário | 5 | 1.176.620 | 1.017.861 | 9 | 63.860 | 639 | 1.419 / 1.671 |
| Endócrino | 1 | 2.109.644 | 971.519 | 5 | 38.930 | 656 | 1.635 / 1.635 |
| Suprarrenais | 1 | 115.172 | 96.992 | 2 | 6.290 | 647 | 1.016 / 1.017 |
| Hipófise e pineal | 1 | 33.940 | 28.778 | 2 | 1.744 | 659 | 1.014 / 1.016 |
| Linfático | 4 | 906.816 | 775.035 | 9 | 49.060 | 649 | 1.012 / 1.574 |
| Reprodutor masculino | 2 | 1.786.112 | 1.548.126 | 12 | 98.388 | 662 | 1.213 / 2.036 |
| Órgãos genitais masculinos | 4 | 183.212 | 142.405 | 12 | 7.624 | 642 | 1.013 / 1.014 |
| Reprodutor feminino | 5 | 906.088 | 771.625 | 13 | 48.799 | 697 | 1.017 / 1.576 |

Com todas as camadas internas do corpo ativas e a pele transparente, a cena teve 129 draw calls e 981.645 triângulos. Em sete cenas novas, a submissão de CPU por quadro durante a rotação teve p95 de 0,3 a 0,5 ms e a GPU, por query EXT, p95 de 0,11 a 1,49 ms. A mediana do intervalo entre quadros desenhados ficou perto de 49 ms porque acompanha o ritmo dos eventos enviados pelo ensaio, e por isso não estima a taxa contínua de renderização. O raycast diagnóstico ficou entre 0 e 5 ms nas cenas novas. Logs e capturas são operacionais e permanecem fora do Git.

## Integração anatômica global

A [integração global](./GLOBAL-ANATOMY.md) conserva a abertura e as 22 camadas internas opcionais do corpo HRA masculino. O pâncreas e os ovários mantêm uma camada por GLB, com estado compartilhado nos grupos aplicáveis.
