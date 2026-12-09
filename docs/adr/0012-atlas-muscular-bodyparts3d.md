# ADR 0012 — Atlas muscular no mesmo modelo do atlas esquelético

- **Status:** aceita
- **Data:** 2026-12-09
- **Relacionados:** [ADR 0010](./0010-fundacao-expansao-anatomica.md), [ADR 0011](./0011-exploracao-esqueletica-duas-referencias.md), [Fundação anatômica](../anatomy/FOUNDATION.md) e [ASSETS](../ASSETS.md)

## Contexto

O HRA v2.5 não tem musculatura; o BodyParts3D 4.0 (DBCLS, CC BY 4.0) tem músculos esqueléticos no índice IS-A. A cobertura não é a de um atlas completo: faltam, entre outros, o masseter, o temporal, os músculos da face (exceto o platisma), o reto do abdome, o oblíquo interno, o transverso do abdome, o quadrado do lombo e o latíssimo do dorso. Vários músculos só existem como cabeças ou porções (bíceps, tríceps, deltoide, gastrocnêmio, quadríceps), e alguns grupos são uma única malha (intercostais, lumbricais e interósseos da mão). O atlas completo tem 59,7 MB em GLB e 2,41 milhões de triângulos, cinco vezes o esqueleto.

## Decisão

1. **Mesmo modelo, cena própria.** A cena `muscular-system` usa o mesmo pipeline do atlas esquelético (`prepare-bodyparts3d-skeleton.mjs --manifest`), o mesmo referencial e o mesmo modelo de corpo inteiro. A compatibilidade foi verificada: os elementos ósseos do arquivo IS-A e do PART-OF têm vértices e faces idênticos. Nenhuma composição de ossos e músculos é publicada neste bloco.
2. **Unidade selecionável = conceito FMA mais específico.** Cada malha é o conceito mais específico que contém o elemento: músculo, cabeça, porção (zona do FMA), conjunto ou tendão. Os elementos do mesmo conceito formam uma malha. Cabeças e porções ligam-se ao músculo por `has_part`; quando o índice não traz o músculo inteiro, o nó do músculo existe sem identificador FMA.
3. **Critério de contagem.** São músculos os conceitos "muscle organ" do índice mais os músculos representados só por partes, um por lado: 295 + 31 = 326. Cabeças (42), porções (39), conjuntos (20) e tendões (2) são estruturas selecionáveis, mas não músculos adicionais. A contagem segue o FMA: o reto femoral e os vastos são porções do quadríceps femoral, embora o OpenStax os descreva como quatro músculos do grupo.
4. **Profundidade só quando o FMA a declara.** O antebraço (superficiais × profundos) e o dorso (extrínsecos × pós-vertebrais superficiais e intermediários × profundos) viram camadas separadas, e cada estrutura mostra a classificação do FMA quando ela existe. Não há classificação por distância geométrica. Superficial e profundo usam as mesmas camadas, a mesma transparência e o mesmo isolamento; não há um segundo estado.
5. **Camadas profundas ou internas sob demanda.** Cabeça (olhos, língua, palato, faringe, laringe), parede torácica (intercostais), dorso profundo e antebraço profundo começam ocultas (`initiallyHidden`, ADR 0011). A primeira visita transfere 23,5 MB em vez de 43,8 MB.
6. **Navegação entre modelos anatômicos.** `describeAnatomicalDestinations` devolve uma lista derivada das relações declaradas (`human has_part skeletal-system`, `human has_part muscular-system`, `muscular-system associated_with skeletal-system`). O rótulo diz se a troca muda de modelo ("outro modelo anatômico") ou continua no mesmo atlas ("mesmo modelo BodyParts3D"). Não há `SceneTransition`: não é descida de escala.
7. **Pipeline estendido, não duplicado.** O script aceita `--manifest`, materiais e textos do manifesto, o sufixo `M` dos elementos espelhados e materiais compactos por GLB. Os nove GLBs esqueléticos continuam idênticos byte a byte.

## Alternativas avaliadas

- **Malha única por músculo, unindo cabeças e porções.** Recusada: perderia a seleção das cabeças, que a distribuição delimita.
- **Contar cabeças e porções como músculos.** Recusada: inflaria a contagem sem critério anatômico explícito.
- **Classificar profundidade pela distância à superfície.** Recusada pelo prompt e pela anatomia: a profundidade varia ao longo do músculo.
- **Simplificar os intercostais e os músculos internos da cabeça.** Adiada: o carregamento sob demanda tira o custo do caminho comum, e a GPU física mantém 122 quadros/s com todas as camadas.
- **Composição de ossos e músculos.** Fica para o 07B.3; a medição em ambiente de validação está em FOUNDATION.md.

## Consequências

O atlas muscular tem 398 estruturas selecionáveis em 15 camadas e 11 regiões, com 326 músculos contados. Medido na RTX 3050 física:

| Composição | Draws | Triângulos | Quadros/s | Heap |
| --- | ---: | ---: | ---: | ---: |
| Camadas iniciais | 302 | 1,32 milhão | 123 | 100 MB |
| Todas as camadas | 398 | 2,41 milhões | 122 | 159 MB |

O picking é exato no desktop. Em celular, músculos que aparecem como frestas de um pixel pedem zoom. Origem, inserção, ação por músculo e inervação não foram publicadas: exigem fontes específicas por músculo. A revisão científica especializada continua pendente.
