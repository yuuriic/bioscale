# Auditoria anatômica · Bloco 10.1

Versão auditada: branch `claude/block-10-validation`. Os números abaixo vêm de scripts que qualquer pessoa pode
rodar de novo (seção "Como reproduzir"). Nenhum item aqui é parecer de especialista. O que pede olhar humano
está marcado como **especialista**.

Classificações usadas: **erro comprovado**, **inconsistência documental**, **limitação**, **hipótese**,
**ausência de evidência**, **avaliação especializada**.

## 1. O que existe

| Fonte | Cenas | Tipo | Observação |
|---|---|---|---|
| Human Reference Atlas (HRA, homem e mulher do Visible Human) | 12 | modelo de referência | Referência principal. Corpo, medula, sistemas cardiovascular, respiratório, digestório, urinário, endócrino, linfático, reprodutores. |
| BodyParts3D 4.0 (DBCLS) | 12 | modelo de referência | Esqueleto, músculos, encéfalo, nervos, cabeça, grandes vasos, trato gastrointestinal, adrenais, glândulas cranianas, órgãos genitais masculinos, atlas. |
| Esquemas do BioScale | 6 | esquema | Tecido nervoso, corpo celular, núcleo, cromatina, cromossomo (a cena do neurônio não tem arquivo próprio). |
| PDB 6KE9 | 2 | estrutura molecular | Nucleossomo e DNA telomérico. |

Arquivo: [`fontes-por-cena.json`](fontes-por-cena.json).

**Nenhuma cena junta fontes diferentes.** Cada cena usa só o HRA, só o BodyParts3D, só o PDB ou só esquemas
próprios. Assim, nenhuma cena apresenta indivíduos ou atlas distintos como uma anatomia única. O candidato
de corpo do BodyParts3D continua fora da aplicação (BLOCKED).

## 2. Achados

| # | Item verificado | Resultado | Classificação |
|---|---|---|---|
| AN01 | **Lateralidade: nome × identificador × objeto** | 707 estruturas com lado no nome. Nenhuma diverge entre o nome em português, o identificador do nó e o nome do objeto no arquivo (`_L`/`_R`, `left`/`right`). | conforme |
| AN02 | **Lateralidade: posição** | 351 pares esquerdo/direito. HRA: 34 de 35 com a esquerda em +x. BodyParts3D: 313 de 316 com a esquerda em +x. As duas fontes usam a mesma convenção. | conforme, com 4 exceções (AN03, AN04) |
| AN03 | Flexor curto do polegar e constritor médio da faringe (BodyParts3D) | Nos OBJ originais, a malha que os metadados oficiais chamam de "esquerda" fica inteira do lado direito (FJ1469: x médio −271,9; FJ2754: x de −19,2 a −0,4), e vice-versa. Os músculos vizinhos do polegar seguem a convenção (FJ1483M, abdutor curto esquerdo: +277,5). | **avaliação especializada**. Já tratado no Bloco 08: os dois pares mostram "Lateralidade não confirmada" e mantêm os IDs da fonte (`laterality.test.ts`). A nova evidência é que a malha inteira está do outro lado. Decidir se o mapeamento deve ser trocado (D-07 em [`../D-decisoes-proprietario.md`](../D-decisoes-proprietario.md)). |
| AN04 | Lobos do timo (HRA) e aritenóideos oblíquos (BodyParts3D) | Timo: centros a 0,011 de distância, os dois do mesmo lado. Já marcado como "Lateralidade não confirmada". Aritenóideos oblíquos: cada um cruza a linha média (x de −7 a +6), como na anatomia; o centro não decide o lado. | limitação (timo, já documentada); sem achado (aritenóideos) |
| AN05 | Nomes repetidos | Osso trapézio e músculo trapézio tinham o mesmo nome. Corrigido (F10), com teste que impede nomes repetidos. | inconsistência documental, **corrigida** |
| AN06 | Identificação pela ontologia | Amostra de 30 nós do atlas (semente 20261217): 29 exatos, 1 com ressalva (artéria mesentérica superior era o tronco, FMA:66358; corrigido, F12). Glândulas salivares do BodyParts3D: 4 de 4 conferem com os metadados oficiais. | conforme na amostra; 96,7%, IC 95% 83,3–99,4% |
| AN07 | Nós sem identificador de ontologia | 95 nós, 83 deles estruturas do atlas. | ausência de evidência (rastreabilidade) |
| AN08 | Relações no grafo | 850 nós sem relação explícita (817 do atlas). A pertença aparece pela cena e pela camada, não pelo grafo. 2 nós têm `part_of` sem a relação inversa (`anatomy`, `head-neuroanatomy`). Nenhum ciclo `part_of`. | limitação (navegação e busca funcionam; o grafo não serve, sozinho, para raciocínio anatômico) |
| AN09 | Integridade geométrica dos modelos completos | Reto anterior da cabeça direito (FMA_46313): uma das 6 partes fica a 53% da diagonal da estrutura, longe do resto. | **hipótese**, especialista |
| AN10 | Prévias de carregamento | 47 prévias ativas (46 anatômicas e um cromossomo esquemático): 95% das amostras a menos de 2% da diagonal. 4 prévias celulares desfaziam a forma e foram retiradas. Ver [`PREVIAS.md`](PREVIAS.md). | erro comprovado (4), **corrigido**; restante, avaliação especializada |
| AN11 | Medula espinal: "o tronco encefálico a conecta ao encéfalo" | O tronco encefálico é parte do encéfalo (TA, UBERON:0002240). Texto corrigido (F03). | inconsistência documental, **corrigida**; redação final, especialista |
| AN12 | Orientação | As duas fontes põem a esquerda do corpo em +x (AN02). A bússola da vista mostra S, I, A, P, E, D. Coerência entre a bússola e cada câmera inicial não foi medida aqui. | conforme (convenção); bússola, verificação visual no pacote D |
| AN13 | Proporções e escala | Cada cena usa a escala da própria fonte. Não há medida que compare cenas HRA com cenas BodyParts3D. | limitação: não comparar tamanhos entre cenas de fontes diferentes |
| AN14 | Cobertura | Há órgãos genitais masculinos do BodyParts3D, sem cena feminina equivalente dessa fonte. O sistema reprodutor feminino existe no HRA. | limitação de cobertura |
| AN15 | Ficha do nucleossomo | A ficha lista "Sistema nervoso periférico e Sistema nervoso central". A informação vem do percurso da jornada, mas nucleossomos existem em todas as células com núcleo. | **hipótese**, didática (C) e especialista |

## 3. Tipos de representação

| Tipo | Onde | Como a interface diz |
|---|---|---|
| Anatomia de referência | 24 cenas HRA e BodyParts3D | "Modelo de referência", com fonte e licença |
| Representação experimental | 6KE9 (nucleossomo, DNA) | "Estrutura molecular experimental", com método e resolução |
| Esquema | 6 cenas celulares | "Esquema", com nota sobre o que é ilustrativo |
| Modelo simplificado | prévias de carregamento | Aparecem só durante o carregamento, com "Carregando modelo 3D…" |
| Modelo comparativo | HeLa, motoneurônio de rato | Páginas científicas próprias, com espécie e limitações |
| Reconstrução | motoneurônio humano 3D | **BLOCKED**: a etapa da jornada diz que a reconstrução não está disponível |
| Estrutura indisponível | escalas sem cena | A navegação de escalas mostra a escala apagada, com o motivo |

## 4. O que não foi verificado

- Morfologia fina de cada estrutura. Pede especialista.
- Correspondência entre a descrição e a forma, estrutura por estrutura. Feita só nos 26 nós de prioridade 1
  e na amostra de 30.
- Posição relativa entre órgãos vizinhos, além do lado.
- Edição brasileira da Terminologia Anatômica (obra impressa, não consultada).

## 5. Como reproduzir

```
npx vitest run --config scripts/science/vitest.audit.config.mts laterality
npx vitest run --config scripts/science/vitest.audit.config.mts scene-sources
npx vitest run --config scripts/science/vitest.audit.config.mts scientific-content
npx vitest run --config scripts/science/vitest.audit.config.mts preview-geometry
```

Saídas: [`lateralidade.csv`](lateralidade.csv), [`lateralidade.json`](lateralidade.json),
[`fontes-por-cena.json`](fontes-por-cena.json), [`inventario-nos.csv`](inventario-nos.csv),
[`previas-geometria.csv`](previas-geometria.csv). Os OBJ originais do BodyParts3D citados em AN03 estão no
arquivo oficial do DBCLS (`dbarchive.biosciencedbc.jp`, BodyParts3D 4.0, `isa_element_parts.txt`).
