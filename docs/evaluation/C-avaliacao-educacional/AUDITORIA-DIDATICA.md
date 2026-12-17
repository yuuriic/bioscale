# BioScale · 10.3 · Auditoria didática da jornada "Do corpo humano ao DNA"

17/12/2026 · Pacote C · Documento de trabalho, **sem aprovação do proprietário**.

## Escopo e base

- Objeto: a jornada guiada única `do-corpo-ao-dna`, com 14 etapas, como está no código.
- Versão auditada: os arquivos citados são idênticos ao commit de código `34120a7` (conferido com `git diff 34120a7 -- <arquivos>`, sem diferenças). A branch de trabalho estava em `574b84e`.
- Método: leitura do código e do conteúdo. **Nenhum estudante ou professor participou.** Nenhuma tela foi aberta: onde o efeito visual precisa ser confirmado, o achado diz "verificar na sessão".
- Fontes lidas: `src/app/experience-config.ts` (cenas, transições e etapas), `src/content/nodes/**`, `src/app/guided-journey.tsx` (o que o cartão da etapa mostra), `src/app/exploration-view-model.ts` (textos de representação), `src/scientific/recovery.ts`, `src/app/scene-catalog.ts`, `scripts/assets/generate-nervous-tissue-schematic.mjs`, `docs/ASSETS.md`, `docs/reports/TRANSICAO-CLAUDE-01-09-2.md` e `docs/reports/FINAL-INTEGRATION-01-09.md`.
- O corpo candidato BodyParts3D (`src/app/body-candidate.ts`) só existe com uma variável de ambiente e fica fora da distribuição. Esta auditoria trata a jornada com o corpo HRA.

### O que o cartão de cada etapa mostra

`src/app/guided-journey.tsx:274-282` mostra, nesta ordem: o texto da etapa (`lead`), o nome e o **resumo** do nó em foco, a dimensão do nó (se houver), o texto de representação da cena e o estado de revisão ("Fundamentado em fontes, aguardando revisão por especialista", `exploration-view-model.ts:65`). Função e características do nó **não** aparecem no cartão; aparecem só na ficha da exploração livre. O texto de representação só aparece quando a cena tem modelos (`guided-journey.tsx:281`); por isso a etapa 5 depende apenas do próprio `lead`.

## Classificações usadas

| Classificação | Significado |
| --- | --- |
| Inconsistência documental | Dois textos do produto dizem coisas diferentes, ou um texto não corresponde ao estado da etapa. |
| Risco didático (Alto, Médio, Baixo) | Algo que pode levar o estudante a uma concepção incorreta. **Alto**: concepção incorreta plausível sobre um ponto central do percurso, sem aviso na própria etapa. **Médio**: concepção incorreta possível, com aviso parcial ou só em outro lugar. **Baixo**: ruído, redundância ou termo pouco claro. |
| Limitação | Restrição já conhecida e declarada (dados, licença, espécie). Não é erro; deve ser testada para ver se o estudante a percebe. |
| Necessita especialista | A decisão depende de parecer de especialista em anatomia, histologia, biologia celular ou molecular. |

O grau de risco é uma **hipótese** desta leitura. Só os testes do protocolo podem confirmá-lo ou descartá-lo.

## 1. Objetivo educacional inferido de cada etapa

O código não declara objetivos de aprendizagem. Os objetivos abaixo foram **inferidos** do título, do `lead`, do nó em foco e da cena.

| # | Etapa (id) | Cena · nó em foco | Escala (SCALES) | Representação | Objetivo inferido |
| --- | --- | --- | --- | --- | --- |
| 1 | O corpo humano (`corpo-humano`) | `human` · `human` | Organismo | Modelo de referência HRA, 1 SU = 1 m | Reconhecer o organismo como ponto de partida e os níveis de organização (resumo do nó `human.ts:12`). |
| 2 | A medula espinal no corpo (`medula-no-corpo`) | `human` · `spinal-cord` | Órgão | Mesmo modelo, pele transparente | Localizar a medula espinal no corpo. |
| 3 | A medula espinal (`medula-espinal`) | `spinal-cord` · `spinal-cord` | Órgão | Modelo de referência HRA | Observar a forma do órgão e situá-lo no SNC. |
| 4 | O tecido nervoso (`tecido-nervoso`) | `nervous-tissue` | Tecido | Esquema fora de escala | Identificar neurônios e glia como componentes do tecido. |
| 5 | O motoneurônio espinal humano (`neuronio`) | `neuron` (sem modelo) | Célula | Modelo indisponível | Saber a função do motoneurônio e que não há reconstrução 3D humana. |
| 6 | O corpo celular (`corpo-celular-reconstruido`) | `neuronal-cell-body`, organelas ocultas | Célula | Esquema fora de escala | Reconhecer o contorno do soma e o início dos prolongamentos. |
| 7 | Dentro do corpo celular (`corpo-celular`) | `neuronal-cell-body` | Célula | Esquema, corte ilustrativo | Ver que o soma contém núcleo e organelas. |
| 8 | A organização intracelular (`organizacao-intracelular`) | soma · `rough-endoplasmic-reticulum` | Organela | Esquema | Identificar RER (Nissl), Golgi e mitocôndrias. |
| 9 | O núcleo (`nucleo`) | `nucleus` | Organela | Esquema | Reconhecer envelope nuclear e poros. |
| 10 | Cromatina e nucléolo (`cromatina-e-nucleolo`) | `nucleus` · `chromatin` | Molécula (nível do nó) | Esquema | Distinguir cromatina e nucléolo dentro do núcleo. |
| 11 | A cromatina (`cromatina`) | `chromatin` | Molécula (nível do nó) | Esquema | Entender a cromatina em intérfase e os territórios cromossômicos. |
| 12 | Um desvio: o cromossomo condensado (`cromossomo-condensado`) | `chromosome` | Molécula | Esquema | Distinguir cromatina descondensada de cromossomo condensado. |
| 13 | O nucleossomo (`nucleossomo`) | `nucleosome` | Molécula | Estrutura experimental PDB 6KE9, nm | Reconhecer DNA enrolado no octâmero de histonas. |
| 14 | A dupla hélice de DNA (`dna`) | `dna` | Molécula | Mesma estrutura 6KE9, sem histonas | Reconhecer a dupla hélice, fitas e bases. |

Evidências: etapas em `experience-config.ts:639-682` e `:692-766`; escalas em `src/app/scale-navigation.ts:10`; níveis dos nós em `src/biology/graph/organization-level.ts:24-40` e nos campos `organizationLevel` de cada nó.

## 2. Leitura transversal

- **Sequência conceitual.** A descida segue a ordem dos níveis de organização, com três pausas na mesma cena (etapas 1–2, 6–8, 9–10), um desvio declarado (12) e duas etapas na mesma estrutura (13–14). O nível **Sistema** não tem etapa própria.
- **Continuidade biológica.** Não há salto de espécie dentro da jornada. Há saltos de **indivíduo e origem** (doador HRA → esquema genérico → partícula de laboratório) e de **tipo de representação** (referência → esquema → indisponível → estrutura experimental). Esses saltos estão avisados nos textos, com as exceções dos achados D05, D09 e D18.
- **Escala.** As etapas 4 a 12 são esquemas fora de escala. As etapas 13 e 14 estão em nanômetros. O cartão da jornada não dá nenhuma ordem de grandeza entre a medula (etapa 3) e o nucleossomo (etapa 13), exceto "Diâmetro: 11 nm" e "Diâmetro: 2 nm" (D22).
- **Estados indisponíveis.** A etapa 5 diz com clareza que a reconstrução 3D humana está indisponível (`experience-config.ts:708`). Ponto forte do percurso.
- **Pontos fortes que convém preservar.** O desvio do cromossomo é anunciado como desvio (`:749`). O nucleossomo é apresentado como partícula de laboratório que "não pertence ao neurônio ilustrado" (`:755`). O fecho explica as origens distintas (`:698-699`). Os esquemas são marcados como "fora de escala" em todas as etapas 4–12.

## 3. Achados

| ID | Etapa | Achado | Evidência (arquivo:linha) | Classificação | Sugestão (sem implementar) |
| --- | --- | --- | --- | --- | --- |
| D01 | 1 | O texto promete descer "uma escala por vez", mas 14 etapas cobrem 6 das 7 escalas: 1→2 e 2→3 ficam na mesma escala, 6–8 na mesma cena, 12 é desvio e 13–14 têm a mesma escala. O nível Sistema não tem etapa. | `experience-config.ts:642`; etapas `:700-764`; `scale-navigation.ts:10` | Inconsistência documental · Risco didático Médio | Reescrever o `lead` sem prometer uma escala por etapa. Testar se o estudante percebe a ausência do nível Sistema (tarefa T5, item C01). |
| D02 | 1 e 2 | O texto de representação do corpo diz "Pelve, joelhos, discos e recortes de órgãos internos compartilham esta referência. Torne a pele transparente para vê-los." Na jornada essas camadas estão ocultas. Na etapa 2 a pele já está transparente e elas continuam invisíveis. | origem `experience-config.ts:403`; exibida via `guided-journey.tsx:281` e `exploration-view-model.ts:541`; camadas ocultas `:644` e `:655` | Inconsistência documental | Usar na jornada um texto de origem sem a instrução, ou mostrar as camadas citadas. Decisão de conteúdo do proprietário. |
| D03 | 2 | A câmera da etapa 2 fica atrás do corpo (vista posterior), sem aviso. O `lead` diz "superfície", e a camada se chama "Pele". "Human Reference Atlas" aparece em inglês, sem explicação. | câmera `:652` (corpo voltado para +Z, `:338`); `lead` `:649`; rótulo `:385` | Risco didático Baixo | Nomear a vista ("vista posterior") e usar "pele". Verificar na sessão se há confusão de lado. |
| D04 | 1–3 e exploração livre | No corpo HRA, o grupo "Nervoso" contém só a medula espinal. O encéfalo HRA está bloqueado por licença; o encéfalo BodyParts3D fica em outra cena e outro referencial. O estudante pode concluir que "sistema nervoso = medula". | grupo `:394`; camada `:387`; motivo `:364-366` | Limitação · Risco didático Médio | Testar (T2, T5). Se confirmado, o rótulo do grupo pode dizer que mostra só a medula. |
| D05 | 3→4 | O esquema do tecido coloca a substância cinzenta **em cima** e a branca **embaixo**, com axônios na horizontal. Na medula, a substância cinzenta é central (em H) e os axônios da substância branca correm ao longo do órgão. Nem o `lead`, nem a nota, nem os rótulos das camadas dizem que o "em cima/embaixo" é só uma convenção do esquema. A transição aproxima a câmera do meio da medula, o que sugere que o bloco é um pedaço real daquele ponto. | gerador `scripts/assets/generate-nervous-tissue-schematic.mjs:10-12`, `:36-42`; `docs/ASSETS.md:859-866`; `lead` `experience-config.ts:668`; nota `:430`; rótulos `:422-426`; transição `:626`; nó `spinal-cord.ts:24` | Risco didático Médio · Necessita especialista | Dizer na nota ou no `lead` que a parte de cima representa a substância cinzenta e a de baixo a branca, e que a disposição não é a da medula. O especialista decide se a orientação dos axônios precisa de aviso. |
| D06 | 4 | A nota do tecido termina sem ponto final ("...é ilustrativo"). | `experience-config.ts:430` | Inconsistência documental (cosmética) | Acrescentar o ponto. |
| D07 | 5 | O `lead` afirma "O motoneurônio conduz sinais da medula até os músculos". O nó `neuron` não tem essa afirmação nem fonte sobre motoneurônios. O comentário do código diz que o conteúdo científico vem dos nós, com referências. | `lead` `:708`; política `:684-688`; nó `neuron.ts:13-18` (só OpenStax 12.2) | Inconsistência documental · Risco didático Baixo | Registrar a fonte da frase (as fontes já listadas em `src/scientific/recovery.ts:52-53` são candidatas) ou levar a afirmação ao nó. |
| D08 | 5 e exploração livre | O resumo do nó genérico `neuron` diz "como o motoneurônio desta jornada". O mesmo nó aparece na exploração livre (objeto "neurons" do tecido), fora de qualquer jornada, e a jornada não mostra o motoneurônio. | `neuron.ts:12`; uso no tecido `experience-config.ts:417` | Inconsistência documental · Risco didático Baixo | Retirar a referência à jornada do resumo do nó. |
| D09 | 5→6 | O soma esquemático é genérico ("sem vínculo com um motoneurônio individual"), mas a sequência 5→6 ("A seguir, um esquema mostra a organização do corpo celular" → "O corpo celular") sugere que é o corpo do motoneurônio. O aviso está só no texto de representação, no fim do cartão. Uma frase mais clara existe em `recovery.ts:62`, mas essa página redireciona e não é exibida. | `:708`, `:714-715`; nota `:480`; `src/scientific/recovery.ts:62`; redirecionamento `src/app/scientific/[step]/page.tsx:29` | Risco didático Médio | Dizer no `lead` da etapa 6 que o esquema mostra a organização típica de um neurônio, não o motoneurônio da etapa 5. |
| D10 | 6 | O identificador histórico `corpo-celular-reconstruido` aparece na URL da etapa (âncora) e contradiz "esquema". | id `:713`; comentário `:712`; âncora `guided-journey.tsx:237`; preservação `TRANSICAO-CLAUDE-01-09-2.md:21` | Inconsistência documental · Risco didático Baixo | Ver seção 4 (muda decisão aprovada). |
| D11 | 2–3, 6–7, 10–11 | O mesmo resumo de nó aparece em duas etapas seguidas. O aviso "esquema do BioScale, fora de escala" se repete no `lead` e na representação das etapas 4, 6, 7 e 9. A repetição pode levar o estudante a parar de ler os avisos. | `:668`, `:674`, `:680`, `:715`; `guided-journey.tsx:275-281` | Risco didático Baixo | Verificar no pensar em voz alta se os avisos são lidos. Não mudar antes do teste. |
| D12 | 8 | O nó do RER diz que sua membrana é contínua com o envelope nuclear. Não se sabe se o esquema mostra essa continuidade. Se não mostrar, texto e modelo divergem. | `rough-endoplasmic-reticulum.ts:23`; `nuclear-envelope.ts:26`; cena `experience-config.ts:461-467` | Necessita especialista | Verificar no modelo. Se não houver continuidade, avisar que o esquema separa as estruturas. |
| D13 | 9–10 | O nó do nucléolo diz que, em neurônios, ele tem cerca de um terço do tamanho do núcleo. A nota da cena diz que a **posição** do nucléolo é ilustrativa, mas não fala do tamanho. | `nucleolus.ts:17`; nota `experience-config.ts:506` | Necessita especialista · Risco didático Baixo | Conferir a proporção no esquema ou estender a nota ao tamanho. |
| D14 | 10–11 | A cromatina está no nível "Molécula", embora os territórios do esquema tenham escala de micrômetros. Na exploração livre, a barra de escalas mostra a cromatina como "Molécula". Isso pode reforçar a ideia de que a cromatina tem o tamanho de uma molécula. | `chromatin.ts:11-15`, `:22-23`; `scale-navigation.ts:17-22` | Risco didático Médio · Necessita especialista | Ver seção 4 (muda decisão aprovada). Testar com o item C01/C08. |
| D15 | 12 | **O cromossomo condensado é mostrado no meio do percurso de um neurônio.** O `lead` diz que a forma "aparece quando a célula se prepara para se dividir", sem dizer que um motoneurônio maduro normalmente não entra em divisão. "A célula" pode ser lida como o neurônio do percurso. A frase que resolve isso existe no repositório (`recovery.ts:92`), mas não é exibida: a rota `/scientific/cromossomo` redireciona para a exploração. | `lead` `experience-config.ts:749`; nota `:538`; `src/scientific/recovery.ts:88-92`; `page.tsx:29` | **Risco didático Alto** · Inconsistência documental · Necessita especialista | Incluir no `lead` a frase sobre o motoneurônio maduro, depois de confirmada por especialista. Usar a sondagem S1 do pós-teste. |
| D16 | 11→13 | A transição cromatina → nucleossomo aproxima a câmera de um ponto da fibra esquemática, mas o esquema "não representa nucleossomos e DNA". A animação pode sugerir que a partícula foi encontrada naquela fibra. O `lead` da etapa 13 corrige isso por escrito. | transição `:635`; comentário `:606-611`; nota `:522`; `lead` `:755` | Risco didático Médio | Verificar na sessão se a aproximação acontece na jornada e se o estudante lê o aviso. |
| D17 | 13 | O resumo do nucleossomo chama o octâmero de "um núcleo formado por oito proteínas" e diz "O núcleo é um octâmero de histonas". Quatro etapas antes, "O núcleo" era o núcleo da célula. | `nucleosome.ts:26`, `:28`; etapa 9 `experience-config.ts:679` | Risco didático Médio | Usar "octâmero de histonas" ou "cerne proteico" no resumo. Testar com o item C06. |
| D18 | 13–14 | "Telomérico" aparece na descrição e nas etapas 13 e 14, mas nenhum nó define telômero. O resumo do DNA fala de "material hereditário" e de informação codificada, ao lado de um fragmento repetitivo de 145 pb feito em laboratório. O título da jornada reforça a continuidade "corpo → DNA". O estudante pode pensar que vê "o DNA do neurônio", "um gene" ou "o genoma". O `lead` da etapa 13 diz que a partícula não pertence ao neurônio. A frase mais clara, de `recovery.ts:120`, não é exibida. | `:697`, `:755`, `:761`; `dna.ts:16`, `:25`; `recovery.ts:119-120`; busca sem definição de telômero em `src/content` | Risco didático Médio | Definir telômero em uma frase no `lead` da etapa 13 ou 14 e dizer que a sequência não identifica cromossomo, doador ou neurônio. Testar com C11 e a sondagem S2. |
| D19 | 14 | O nó do DNA descreve a hélice B ideal (2 nm, cerca de 10 pb por volta). O modelo mostra a conformação curva, ligada às histonas. As ligações de hidrogênio, descritas no nó das bases, não são desenhadas. | `dna.ts:19`, `:22`, `:25`; nota `experience-config.ts:588`; `nucleobase.ts:17` | Limitação · Risco didático Baixo | Testar se o estudante percebe as diferenças (item C07, tarefa T8). |
| D20 | 13 | Pares de bases: o nó diz 146–147 pb em partículas típicas, e o modelo tem 145 pb. Histonas: os nós dizem "H3", e `recovery.ts` diz "H3.1". | `nucleosome.ts:30`, `:34`; `core-histones.ts:23`; `recovery.ts:110` | Inconsistência documental · Necessita especialista | Uniformizar a nomenclatura da histona após parecer. |
| D21 | 13–14 | Carga de texto. O cartão da etapa 13 soma cerca de 140 palavras (contagem manual de `lead`, resumo, dimensão, representação e estado), com termos como Å, PDB, difração de raios X e "coordenadas depositadas". O da etapa 11 tem cerca de 100, e o da etapa 4 cerca de 70. | `:755`; `nucleosome.ts:26`; `exploration-view-model.ts:546-547`; `:565-566` | Risco didático Médio (carga cognitiva) | Medir com o item de esforço mental e o pensar em voz alta antes de propor cortes. Os princípios de coerência e de sinalização ajudam a interpretar o resultado (Mayer e Moreno, 2003). |
| D22 | 3→13 | Nenhuma etapa informa o salto de ordem de grandeza entre núcleo (micrômetros) e nucleossomo (nanômetros). O tamanho do núcleo (3–18 µm em neurônios) está só nas características, e o cartão não mostra características. Estudantes têm dificuldade com escalas abaixo do microscópico (Tretter, Jones e Minogue, 2006). | `nucleus.ts:24`; `guided-journey.tsx:275-280`; `nucleosome.ts:23`; `dna.ts:13` | Risco didático Médio | Testar com C08. Se confirmado, citar a ordem de grandeza no `lead`, sem nova funcionalidade. |
| D23 | Exploração livre | As comparações HeLa (linhagem tumoral humana) e motoneurônio de rato só aparecem na aba Cenas das cenas `neuron`, `neuronal-cell-body` e `nucleus`. As páginas identificam espécie e origem. | `scene-catalog.ts:57-61`; `recovery.ts:96-101`, `:124-129` | Limitação | Testar se o estudante distingue a comparação da jornada humana (T9, item C12). |
| D24 | 1 | "O corpo humano" é o corpo de um único doador masculino de referência. O atlas de esqueleto e músculos usa outro indivíduo e outro referencial. A exploração livre avisa a troca de modelo. | `experience-config.ts:324`; `exploration-view-model.ts:297-303` | Limitação · Risco didático Baixo | Testar se o estudante generaliza (item C09). |
| D25 | Todas | Cada cartão termina com "Conteúdo: Fundamentado em fontes, aguardando revisão por especialista". É transparente, mas pode ser lido como "conteúdo não confiável" ou ser ignorado. | `guided-journey.tsx:282`; `exploration-view-model.ts:65` | Risco didático Baixo | Perguntar aos professores (roteiro, bloco C). |

## 4. Sugestões que mudariam decisões aprovadas

Estas sugestões tocam em decisões registradas. Só o proprietário pode decidir. A auditoria não recomenda adotá-las sem os dados dos testes.

| Ref. | Decisão vigente | Evidência | O que mudaria |
| --- | --- | --- | --- |
| D10 | Preservar o ID histórico `corpo-celular-reconstruido` para links e progresso. | `experience-config.ts:712-713`; `TRANSICAO-CLAUDE-01-09-2.md:21` | Trocar o ID, com redirecionamento do antigo. |
| D14 | Cromatina no nível molecular, junto do cromossomo, do nucleossomo e do DNA. | `chromatin.ts:11-15`; `organization-level.ts` | Mudar o nível da cromatina ou o rótulo da escala. |
| D15 | Manter o desvio do cromossomo condensado dentro da jornada única de 14 etapas. | `experience-config.ts:746-751`; jornada única (ADR 0033, comentário `:684-686`) | Retirar o desvio da jornada. **Alternativa que não muda a decisão:** só acrescentar a frase sobre o motoneurônio maduro ao `lead`. |
| D18 | Título "Do corpo humano ao DNA". | `experience-config.ts:695` | Mudar o título para indicar a origem distinta do DNA. **Alternativa que não muda a decisão:** definir telômero e a origem no `lead`. |
| D05 | Esquema do tecido com geometria fixa, conferida por SHA-256. | gerador `:22-36`; `docs/ASSETS.md:848-857` | Mudar a disposição do esquema exige gerar de novo o modelo e atualizar o inventário. **Alternativa:** mudar só o texto. |
| D02 | Camadas opcionais do corpo ocultas nas etapas 1 e 2. | `experience-config.ts:638`, `:644`, `:655` | Mostrar as camadas na jornada em vez de ajustar o texto. |

## 5. Achados que pedem decisão ou parecer

- **Inconsistências documentais:** D01, D02, D06, D07, D08, D10, D15, D20.
- **Risco didático Alto:** D15.
- **Necessita especialista:** D05, D12, D13, D14, D15, D20.
- **A testar com estudantes antes de qualquer mudança:** D01, D04, D09, D11, D16, D17, D18, D21, D22, D23, D24.

Nenhuma mudança foi feita no produto.
