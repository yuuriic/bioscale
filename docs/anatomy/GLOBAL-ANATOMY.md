# Integração anatômica global

O BioScale explora sistemas parciais em três referências anatômicas. O catálogo e o grafo são comuns. Cada cena só monta a geometria do seu contexto. A passagem entre atlas é uma navegação reversível com aviso de mudança de modelo. A jornada multiescalar continua a partir da medula HRA e informa as mudanças de representação e de organismo ao longo do percurso.

| Contexto | Rota de exploração | GLBs | Camadas | Grupos por sistema ou contexto | Grupos regionais | Seleções possíveis |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Corpo HRA masculino | `/explore/human` | 28 | 26 | 10 | 6 | 102 |
| Atlas BodyParts3D 4.0 | `/explore/anatomy` | 50 | 50 | 10 | 10 | 727 |
| Região reprodutiva HRA feminina | `/explore/female-reproductive-system` | 6 | 6 | 2 | 3 | 17 |

O [inventário global](./global-inventory.v1.json) vincula cena, asset, nó selecionável, referencial, tamanho e SHA-256. A contagem por referencial usa a união de IDs semânticos dos assets em uso, com 158 no HRA masculino, 17 no HRA feminino e 727 no BodyParts3D. Um órgão pode ter vários segmentos com seleção. Uma geometria pode ter vários contextos de uso. As contagens de ossos, músculos, nervos, vasos e ductos seguem os critérios dos respectivos [inventários](./FOUNDATION.md). Há 115 GLBs ativos e um histórico, com zero alterações nos binários do Bloco 07E. Desde o Bloco 07F, 79 deles chegam ao navegador por uma variante comprimida, com as mesmas posições e estruturas ([ADR 0018](../adr/0018-entrega-comprimida-meshopt.md)).

## Referencial e limites

| Referência | HRA masculino | HRA feminino | BodyParts3D 4.0 |
| --- | --- | --- | --- |
| HRA masculino | SAME_REFERENCE | INDEPENDENT_REFERENCE | INDEPENDENT_REFERENCE |
| HRA feminino | INDEPENDENT_REFERENCE | SAME_REFERENCE | INDEPENDENT_REFERENCE |
| BodyParts3D 4.0 | INDEPENDENT_REFERENCE | INDEPENDENT_REFERENCE | SAME_REFERENCE |

A classificação interna vale para os assets publicados com a proveniência e transformações documentadas. O HRA masculino preserva as poses oficiais relativas à superfície. O contexto feminino reúne útero, ovários e tubas HRA em uma cena sem superfície corporal. BodyParts3D conserva a transformação única `[X, Z, -Y] / 1000` e o espaço compartilhado entre esqueleto, músculos, encéfalo, nervos e órgãos. As representações esquemáticas, a reconstrução neuronal de rato e os modelos moleculares PDB são contextos independentes. A compatibilidade de candidatos sem registro espacial suficiente é `UNKNOWN`. Evidências de origem e landmarks sustentam a composição sem ajustes adicionais. [ADR 0001](../adr/0001-referencial-espacial-hra.md) · [ADR 0016](../adr/0016-referenciais-dos-sistemas-internos.md)

| Região | Recorte BodyParts3D e limites observados |
| --- | --- |
| Cabeça e pescoço | Crânio, músculos regionais, encéfalo e estruturas orbitárias. O crânio opaco encobre parte do encéfalo. Transparência e isolamento revelam o interior. O SNP cobre o recorte orbitário. |
| Tórax | Caixa torácica, músculos da parede e grandes vasos. A extensão dos GLBs vasculares pode exceder o enquadramento torácico. Coração e pulmões desse referencial estão ausentes. |
| Abdome | Segmentos digestórios, suprarrenais e vasos renais. As lacunas entre órgãos e vasos permanecem visíveis. Os rins visualizados no BioScale pertencem ao HRA. |
| Pelve e quadril | Cintura pélvica, músculos regionais e estruturas reprodutivas masculinas. O GLB com uretra inclui ductos deferentes. O GLB permanece indivisível para controle de camadas. |
| Dorso e membros | Coluna, musculatura dorsal e recortes bilaterais de ossos e músculos dos membros. Mãos e pés têm grupos próprios. Vasos ramificados de múltiplas regiões permanecem em grupos de distribuição ampla. |

Na referência BodyParts3D faltam superfície, medula, coração, pulmões e rede linfática. A composição HRA conserva superfície, medula, esqueleto regional e 22 camadas de órgãos já publicadas. O encéfalo HRA e o cólon masculino HRA permanecem bloqueados. Plausibilidade espacial e conformidade com as coordenadas de origem são verificações de engenharia. A revisão científica especializada continua pendente.

## Operação da composição

Os controles de sistema e de região registram ações sobre as mesmas camadas. A última ação explícita sobre uma camada compartilhada determina sua visibilidade ou transparência e aparece em todos os grupos associados. Por exemplo, mudar a visibilidade de pâncreas no grupo endócrino atualiza o grupo digestório. A indicação de estado misto é derivada da composição corrente.

Quando há um subconjunto de abertura, **Mostrar** usa esse subconjunto e **Mostrar todas as camadas** inclui as opcionais. **Isolar** filtra a visibilidade efetiva, sem duplicar malhas ou descartar a configuração subjacente. **Restaurar camadas** recupera as condições iniciais. **Enquadrar** aplica um preset regional apenas sob solicitação. **Restaurar visualização** devolve a câmera à pose inicial. As estruturas ocultas saem da lista de seleção efetiva. Transparência facilita a exploração interna, com as regras de oclusão e picking existentes. As cores dos atlas são ilustrativas. [ADR 0017](../adr/0017-integracao-anatomica-global.md)

## Custo e limites operacionais

Os números abaixo são do Bloco 07E. Os atuais estão em [PERFORMANCE.md](../PERFORMANCE.md).

O orçamento de abertura do atlas integrado é 5 MB de GLBs descomprimidos, aproximadamente 70 primitivas na abertura e nenhum asset opcional antecipado. Foram observados sete GLBs com 4.967.336 bytes, 69 draw calls e 246.316 triângulos. Em Chrome com RTX 3050 Laptop e rede emulada de 10 Mbit/s com 40 ms, a abertura transferiu 4.123.450 bytes HTTP de GLBs, com primeiro quadro em 1,80 s e cena pronta em 4,52 s no ensaio. O máximo verificável de 50 GLBs tem 79.480.952 bytes, 727 draw calls e 3.415.252 triângulos na configuração medida. Seu uso depende do equipamento e da rede. Regiões e grupos opcionais limitam o carregamento inicial.

O corpo HRA preserva a abertura com dois GLBs, 9.447.680 bytes antes da compressão HTTP, 31 draw calls e 389.490 triângulos. O conjunto corporal de todas as camadas tem 28 GLBs, 226 draw calls e 1.372.437 triângulos na medição de referência. O contexto feminino abre com cinco GLBs, 906.088 bytes descomprimidos, 13 draw calls e 48.799 triângulos. Os números de desenho dependem da pose, do frustum e dos estados de visibilidade. [Preparação do Bloco 07F](./PREPARACAO-07F.md)

## Proveniência

O atlas BodyParts3D 4.0 reutiliza os GLBs sob CC BY 4.0 atribuídos ao Database Center for Life Science. O HRA conserva as atribuições e licenças por asset descritas nos manifestos existentes. A organização do atlas e as relações no grafo usam evidência de origem e referências educacionais. Contato visual entre malhas não fundamenta continuidade, inervação ou irrigação. [Distribuição BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) · [Licença BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [HRA 3D Reference Library](https://humanatlas.io/3d-reference-library) · [OpenStax, circulação](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways)
