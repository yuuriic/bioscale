# Corpo: o atual e o candidato

**Estado: em avaliação. Nada foi trocado no produto.** A troca depende da aprovação do
proprietário, visual, e de um especialista, científica: uma não vale pela outra.

Com `NEXT_PUBLIC_BIOSCALE_BODY=bp3d` e os modelos em `public/assets/models/anatomy/candidates/`, que o Git
ignora, a cena do corpo usa o candidato (`src/app/body-candidate.ts`). Sem a variável, nada muda.

## Por que o corpo atual parece de argila

| Causa | Medida | Dá para corrigir sem trocar o modelo? |
| --- | --- | --- |
| Sem textura nem coordenadas UV | HRA v3: 0 UV, 1 material | não |
| Sem olhos, lábios ou cabelo | uma malha só | não; seria modelar anatomia |
| Pouco relevo de músculos e articulações | visto no laboratório | não |
| Um tom único, sem variação | 1 material, sem mapas | em parte |
| Luz difusa, sem reflexos nem sombra própria | sem mapa de ambiente nem oclusão | sim |

As duas últimas são do BioScale. As três primeiras são do modelo.

## Comparação

| | HRA masculino v3 (atual) | BodyParts3D 4.0 (candidato) |
| --- | --- | --- |
| Licença | CC BY 4.0 | CC BY 4.0 |
| Triângulos da pele | 373.132 | 232.210 |
| Pele, comprimida | 2,43 MB | 2,22 MB |
| Rosto, mãos, relevo muscular | suavizados | nítidos |
| Olhos, cabelo, sobrancelhas | — | sim |
| Esqueleto no mesmo referencial | pelve, ossos da coxa e da perna, discos | 198 ossos, dentes, hioide, discos |
| Músculos no mesmo referencial | — | 326 |
| Encéfalo | — | sim |
| **Medula espinal** | sim | **não** |
| **Pulmões** | sim | **não, só a árvore brônquica** |
| Cóccix | sim | não |
| Textura | não | não |

As outras fontes estão em [HUMAN-SURFACE-CANDIDATES.md](HUMAN-SURFACE-CANDIDATES.md), que rejeitava o
BodyParts3D como pele **sobre os órgãos HRA**. Isso continua valendo: o candidato troca o corpo inteiro e não
mistura os dois (`body-candidate.test.ts` confere).

## O que falta ao candidato

**Glândulas salivares (Bloco 09.2).** As submandibulares e as sublinguais entraram no candidato, com os
arquivos do BodyParts3D 4.0 já baixados (FJ2766/FJ2768 e FJ2765/FJ2767). O lado e o tipo foram conferidos pela
geometria: +x é a esquerda do corpo, e as sublinguais são menores, mais anteriores e mais mediais. As
parótidas não existem no BodyParts3D: o sistema digestório do candidato diz "Faltam as parótidas".

**Pulmões e medula.** A jornada desce do corpo ao neurônio pela medula. Com a variável ligada, a etapa
da medula no corpo some, e a seguinte mostra a medula do HRA, **de outro indivíduo**, com um aviso no texto.

## A busca por uma referência única

O Bloco 09.1 procurou **um** corpo com pele detalhada, esqueleto inteiro, músculos, pulmões e medula.

| Fonte | Pele e músculos | Esqueleto | Pulmões | Medula | Licença | Serve? |
| --- | --- | --- | --- | --- | --- | --- |
| BodyParts3D 4.0 | sim | sim | só brônquios | não | CC BY 4.0 | o melhor até agora, incompleto |
| HRA masculino v2.5 | pele suave; sem músculos | parcial | sim | sim | CC BY 4.0 | incompleto, do outro lado |
| Z-Anatomy | parte do BodyParts3D | sim | não verificado | não verificado | CC BY-SA 4.0 | a verificar |
| Open 3D Model (AnatomyTOOL) | corpo masculino com órgãos, segundo a página | não verificado | não verificado | não verificado | CC BY-SA | a verificar |
| BodyParts3D 4.3 | — | — | — | — | — | não achada: o arquivo oficial oferece a 4.0 |

**Nenhuma está pronta para uso.** As duas "a verificar" só foram vistas em resultados de busca: a página da
AnatomyTOOL não abriu, e os arquivos não foram baixados, o que exige autorização. Ambas:

- pedem que a obra derivada siga a mesma licença (CC BY-SA). Vale para os modelos que o BioScale modificar e
  servir. É decisão do proprietário;
- têm licenças por item ou em cadeia, e por isso estão bloqueadas em
  [HUMAN-SURFACE-CANDIDATES.md](HUMAN-SURFACE-CANDIDATES.md);
- podem ter partes modeladas à mão, sem origem em imagem médica. Isso precisa ser visto peça a peça.

**O que não serve como atalho:** pôr os pulmões e a medula do HRA dentro do corpo BodyParts3D. São pessoas
diferentes; encaixá-los exigiria deformar a anatomia.

## Três caminhos

| | O que muda | Jornada | Regra dos referenciais |
| --- | --- | --- | --- |
| A. Manter o HRA | nada | intacta | respeitada |
| B. Trocar o corpo | o candidato no lugar do HRA | a medula passa a ser de outro indivíduo | respeitada |
| C. Somar | pele e órgãos BodyParts3D no atlas; HRA na jornada | intacta | respeitada |

**Recomendação técnica: C.** Dá o corpo detalhado e o esqueleto inteiro a quem explora, sem perder a medula.
Custa manter dois corpos para sempre, o que só o proprietário pode autorizar.

**Enquanto isso**, o BodyParts3D é o candidato prioritário e fica em avaliação. A interface não depende da
escolha: funciona igual com os dois.

## Aparência do candidato

- Cores e tom de pele são ilustrativos, não dado anatômico.
- `skin-shading.ts` imita o espalhamento da luz na pele por canal de cor. É uma aproximação, não
  espalhamento físico.
- A oclusão é calculada uma vez, sobre a própria malha, e gravada por vértice.
- `studio-environment.tsx` acrescenta reflexos largos de estúdio.
- Os lábios têm a cor da pele: a malha não os separa.

A revisão anatômica por especialista continua pendente para os dois.
