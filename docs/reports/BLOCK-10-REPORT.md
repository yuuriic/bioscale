# BioScale · Bloco 10 · Relatório consolidado

Validação científica, acessibilidade real e avaliação educacional. Branch `claude/block-10-validation`, sobre
`a1383db` (`codex/final-integration-01-09`). Data: 17/12/2026.

## 1. Resumo executivo

**O Marco A (preparação técnica) está concluído. Os Marcos B (avaliação humana) e C (homologação) não
começaram.** O Bloco 10 não está concluído: falta tudo o que depende de pessoas.

Feito nesta frente:
- auditorias documentais, de fontes, anatômica e das prévias, todas reproduzíveis por script;
- correção dos problemas comprovados: 4 prévias celulares que distorciam a forma, 6 inconsistências de texto e
  5 problemas de acessibilidade, todos com teste de regressão (mais 3 na retomada, seção 41);
- quatro pacotes para pessoas (especialistas, tecnologia assistiva, estudantes e professores, proprietário),
  com os campos de resultado em branco.

Não houve erro científico comprovado no conteúdo textual. Nenhum parecer, teste real ou participante foi
simulado. Todos os 1.019 nós continuam em `pending_review`.

## 2. Checkpoint inicial

`a1383db69b36de61023d5bb2a9c2c7a52b16a31e`, ponta da consolidação 01–09.2 (PR #1 em rascunho, do Codex). CI
aprovado, assinatura verificada. `main` intacta. Servidor do Codex em `127.0.0.1:3251`.

## 3. Escopo oficial recuperado

Três frentes: 10.1 científica, 10.2 acessibilidade real e 10.3 educacional. Mais quatro pacotes de avaliação
humana (A a D), três marcos e este relatório. Governança preservada: identidade visual, camadas ligadas,
abas Sistemas, Regiões e Cenas, escala de 7 níveis, barra de 5 controles e jornada única de 14 etapas. Sem
merge, sem deploy e sem Bloco 11.

## 4. Estado encontrado

1.019 nós, 32 cenas, 112 descritores de ativos, 257 GLBs versionados (54 prévias). Nenhum nó aprovado por
especialista. Classificações herdadas: 7 conteúdos APPROVED_WITH_LIMITATIONS; reconstrução do motoneurônio
humano e promoção do BodyParts3D BLOCKED. Acessibilidade verificada só por automação, com uma recomendação do
axe (`region`) em todas as páginas.

## 5. Auditoria científica

Script `scripts/science/scientific-content.audit.ts`. Resultados em
[`auditoria-automatizada.json`](../evaluation/A-revisao-cientifica/auditoria-automatizada.json):
- todos os nós com conteúdo e fonte com link;
- 95 sem identificador de ontologia;
- 850 sem relação explícita no grafo;
- 2 relações `part_of` sem inversa;
- 0 ciclos;
- 5 generalizações, todas conferidas e adequadas;
- 4 nomes repetidos, corrigidos.

A prioridade de revisão foi calculada assim: 26 itens de prioridade 1, 36 de prioridade 2, 874 de prioridade
3 e 83 de prioridade 4.

## 6. Auditoria anatômica

Detalhes em [`AUDITORIA-ANATOMICA.md`](../evaluation/A-revisao-cientifica/AUDITORIA-ANATOMICA.md).
- **Lateralidade.** 707 estruturas têm lado no nome, e em nenhuma o nome, o identificador e o objeto
  divergem. Foram 351 pares: em ambas as fontes, a esquerda fica em +x. Exceções:
  - os dois pares já marcados "Lateralidade não confirmada". A nova evidência é que, nos OBJ originais do
    BodyParts3D, a malha inteira está do outro lado;
  - o timo (já marcado);
  - os aritenóideos oblíquos, que cruzam a linha média.
- **Composição das cenas.** Nenhuma cena mistura HRA e BodyParts3D.
- **Para o especialista:**
  - um fragmento distante no reto anterior da cabeça direito;
  - escala não comparável entre fontes;
  - cobertura assimétrica dos órgãos genitais do BodyParts3D.

## 7. Auditoria celular e molecular

Os 6 esquemas celulares e as 2 estruturas do 6KE9 foram conferidos com as fontes. No 6KE9, o método, a
resolução (2,22 Å), as histonas recombinantes humanas e os 145 pb com 23 repetições TTAGGG conferem. O
achado principal: as sequências depositadas das histonas não têm a maior parte das caudas, que o texto
descrevia (corrigido, F01 e F02). A auditoria didática apontou um risco alto: a etapa 12 mostra o cromossomo
condensado no percurso de um neurônio (D15). Isso foi encaminhado ao especialista (QC2), sem mudança.

## 8. Fontes verificadas

Conferidas nas bases oficiais: RCSB/PDB, UniProt, UBERON, CL, GO, FMA (OLS), OpenStax, listas oficiais do
BodyParts3D 4.0 e Luger 1997. Escopo:
- os 26 itens de prioridade 1;
- uma amostra de 30 itens do atlas: 29 exatos e 1 com ressalva, 96,7% (IC 95% de 83,3% a 99,4%);
- as 4 glândulas salivares, todas conformes.

O que não foi consultado está listado em
[`VERIFICACAO-FONTES.md`](../evaluation/A-revisao-cientifica/VERIFICACAO-FONTES.md): a edição brasileira da TA,
a FIPAT e parte da literatura.

## 9. Inconsistências identificadas

| Classificação | Itens |
| --- | --- |
| Erro comprovado | representação de 4 prévias celulares |
| Inconsistência documental | F01, F02, F03, F05, F10, F12 (corrigidas); didáticas D01, D02, D06 (corrigida), D07, D08 (= F05), D10, D15, D20 |
| Limitação | F07, F08; AN04, AN08, AN13, AN14 |
| Ausência de evidência | F04, F06, F09, F11; AN07 |
| Hipótese | AN09, AN15; acessibilidade H4 a H8 e H10 a H14 |
| Avaliação especializada | QA1 a QA8, QC1 a QC5, QM1 a QM5 |

## 10. Correções científicas

| Código | Entidade | Antes | Depois | Fonte |
| --- | --- | --- | --- | --- |
| F01 | histonas H2A, H2B, H3, H4 | comprimento sem ressalva | "…não inclui a maior parte da cauda amino-terminal. Por isso, as caudas descritas acima não aparecem no modelo." | RCSB 6KE9 × UniProt P68431, P62805, P04908, O60814 |
| F02 | nota da cena do nucleossomo | "regiões com coordenadas depositadas" | acrescenta que as caudas não estão nas sequências depositadas | idem |
| F03 | medula espinal | "O tronco encefálico a conecta ao encéfalo." | "…Na altura do forame magno, ela continua com o tronco encefálico, a parte do encéfalo mais próxima dela." | UBERON:0002240; OpenStax 13.2 |
| F05 | neurônio | "como o motoneurônio desta jornada… vários dendritos" | "como os motoneurônios do corno anterior… dois ou mais dendritos", com a fonte | OpenStax 12.2 e 13.2 |
| F10 | trapézio | osso e músculo com o mesmo nome | "Osso trapézio…" e "Músculo trapézio…" | TA98 A02.4.08.008, A04.3.01.001 |
| F12 | FMA:66358 | "Artéria mesentérica superior" | "Tronco da artéria mesentérica superior" | FMA:66358 |
| D06 | nota do tecido nervoso | sem ponto final | com ponto final | — |

Limitações: a redação de F03 aguarda o especialista. Todos os itens seguem em `pending_review`.

## 11. Avaliação das prévias

[`PREVIAS.md`](../evaluation/A-revisao-cientifica/PREVIAS.md), script `preview-geometry.audit.ts` (semente fixa,
1.500 amostras por direção, 832 malhas).
- **47 prévias ativas, incluindo 46 anatômicas e o cromossomo esquemático.** Perda p95 com mediana de 0,60% da diagonal e máximo de 1,90%. Razão de área de
  no mínimo 0,81. Nenhuma estrutura some.
- **4 esquemas celulares.** Perderam a topologia (poros, fibra contínua, ribossomos) e foram retirados.

No total, 257 → 253 GLBs e 54 → 50 prévias. Há 40 capturas lado a lado. A permanência das prévias é decisão
do proprietário (D-02). Nenhum limiar universal foi inventado.

## 12. Estado do candidato BodyParts3D

Continua **BLOCKED**, fora da aplicação. Nenhuma evidência nova pede promoção (D-03).

## 13. Auditoria de acessibilidade

- **axe-core 4.14.1** (WCAG 2.0, 2.1 e 2.2 A/AA, mais boas práticas): 8 páginas × 2 larguras, 0 violações
  depois das correções.
- **Itens "incompletos" do axe:** resolvidos por medida de pixels. Foram 1.768 medidas, a menor 4,94:1.
- **Teclado em navegador real:** busca, listas e foco a 1440 e 320 px.
- **Leitura de código:** 14 hipóteses para os testes reais.

Detalhes em [`ACCESSIBILITY.md`](../ACCESSIBILITY.md#bloco-102--auditoria-e-correções).

## 14. Tecnologias assistivas avaliadas

**Nenhuma.** A matriz tem 17 combinações (NVDA com Firefox e com Chrome, Narrator com Edge, VoiceOver no
macOS e no iPhone, TalkBack, teclado, ampliação, movimento reduzido…), todas "não testado"
([`MATRIZ.md`](../evaluation/B-acessibilidade/MATRIZ.md)). A inspeção da árvore de acessibilidade e a
automação não contam como teste real.

## 15. Dispositivos físicos avaliados

**Nenhum.** Os roteiros D01 a D17 e a sessão única do iPhone 15 (78 a 83 min) estão prontos. O celular não
alcança o build local sem a decisão D-06a.

## 16. Limitações dos testes

- Chrome no Windows apenas.
- WebGL por GPU local.
- Leitor de tela não exercitado.
- Firefox, Safari e aparelhos não testados.
- O CI usa Chromium com WebGL por software.
- A medida de contraste é feita sobre capturas, numa cena por vez.

## 17. Correções de acessibilidade

| Problema | Critério | Correção | Teste |
| --- | --- | --- | --- |
| foco no corpo da página a 320 px depois da busca | 2.4.3 | foco só em elemento visível | verificação em Chrome |
| foco no título "Explorar", não na ficha | 2.4.3 | foco no título da ficha | `ci-browser.mjs` |
| ficha inteira como região viva | 4.1.3 | status curto com nome e classificação | `exploration-interface-markup.test.ts` |
| vista 3D fora de região | boa prática | região "Modelo 3D" | `rendering-boundaries.test.ts` |
| "Restaurar câmera" anunciava "Visualização restaurada." | 4.1.3 | "Câmera restaurada." | `camera-director.test.ts` |
| foco no corpo da página durante a troca de cena (retomada) | 2.4.3 | vista focável e nomeada na troca | `rendering-boundaries.test.ts`, `ci-browser.mjs` |
| painel "Explorar" cobria a mensagem e o link da 404 (retomada) | 2.4.11 | 404 sem interface de exploração | `experience-routes.test.ts`, `ci-browser.mjs` |
| nome do modelo anunciado duas vezes (retomada) | 1.3.1 | só o grupo focável tem o nome | `rendering-boundaries.test.ts`, `ci-browser.mjs` |

O CI passou a incluir `wcag22aa`.

## 18. Auditoria didática

[`AUDITORIA-DIDATICA.md`](../evaluation/C-avaliacao-educacional/AUDITORIA-DIDATICA.md). São 25 achados (D01 a
D25):
- 1 de risco alto (D15);
- 8 inconsistências documentais;
- 6 sugestões que mudariam decisões aprovadas.

As sugestões foram registradas, não aplicadas.

## 19. Avaliação da jornada

As 14 etapas foram auditadas pelo texto, pela cena e pela fonte. Problemas encontrados:
- "uma escala por vez", embora a jornada não tenha etapa de "Sistema" (D01);
- a instrução "torne a pele transparente" nas etapas que ocultam as camadas (D02);
- o desvio do cromossomo (D15);
- a falta de definição de "telomérico" (D18).

Nenhuma etapa foi mudada. A validação com estudantes não foi feita.

## 20. Metodologia educacional proposta

[`PROTOCOLO.md`](../evaluation/C-avaliacao-educacional/PROTOCOLO.md):
- sessões moderadas individuais;
- duas rodadas de estudantes e entrevistas com professores;
- pré/pós com formas paralelas;
- análise descritiva e qualitativa, sem conclusão sobre aprendizagem.

Amostras propostas: 8 a 12 estudantes, 5 a 8 na rodada 2, 5 a 8 professores. São propostas, não cálculo
estatístico (D-05). Ética: sem submissão e sem dispensa; o enquadramento fica para o CEP (D-10).

## 21. Instrumentos de avaliação preparados

| Pacote | Instrumentos |
| --- | --- |
| A | roteiro por área (18 perguntas), formulário de parecer, metodologia, amostra de 66 itens, 32 capturas, evidências |
| B | matriz (17 combinações), roteiros de tecnologia assistiva (T01 a T16), roteiros de dispositivos (D01 a D17), registro de resultados |
| C | roteiros de estudantes (T1 a T10) e de professores, avaliação de compreensão com gabarito, registro de observação, plano de análise, referências |
| D | 12 decisões |

## 22. Testes automatizados

- **Vitest:** 89 arquivos e 1.273 testes, todos aprovados.
- **Auditorias científicas:** 5 scripts em `scripts/science/`, todos aprovados.
- **`tsc --noEmit`:** sem erros.
- **ESLint:** sem erros nos arquivos versionados. As ferramentas locais em `.bioscale-work/` (ignoradas pelo
  Git) têm erros próprios e não fazem parte do produto.

## 23. Resultados do GitHub Actions

Workflow `final-integration.yml`: testes, tipos, lint, build e verificação em navegador com axe.

| Commit | Run | Resultado |
| --- | --- | --- |
| `574b84e` | 50095794945 | aprovado |
| `4071b9b` | 50098392227 | aprovado |
| `0ca1aa4` | 50101534884 | aprovado |
| `0e17662` | 50102676890 | aprovado |
| `0b90f9b` (inclui `76618e4`) | 50103671551 | aprovado |
| `24abe53` | 50105942691 | aprovado |
| `88c7f7f` | [50107807274](https://github.com/yuuriic/bioscale/actions/runs/50107807274) | aprovado |
| `730ae98` (Codex) | [50223618787](https://github.com/yuuriic/bioscale/actions/runs/50223618787) | aprovado |
| `19acd06` (Codex) | [50223863811](https://github.com/yuuriic/bioscale/actions/runs/50223863811) | aprovado |
| `efdb26f` (inclui `24fadd2`) | [50225939320](https://github.com/yuuriic/bioscale/actions/runs/50225939320) | aprovado |

## 24. Performance

Nenhuma mudança no carregamento, na renderização ou nas otimizações gráficas, exceto a retirada das 4 prévias
celulares. Essas cenas passam a esperar o modelo completo, com uma estimativa de até ~0,4 s a mais cada, a 10
Mbit/s. **A estimativa não foi medida de novo.** As mudanças de acessibilidade são de semântica e de foco,
sem custo mensurável esperado.

## 25. Evidências visuais

- [`A-revisao-cientifica/capturas/`](../evaluation/A-revisao-cientifica/capturas/): vista inicial das 32 cenas.
- [`A-revisao-cientifica/previas/`](../evaluation/A-revisao-cientifica/previas/): 40 comparações lado a lado
  entre prévia e modelo completo.

As correções de acessibilidade não têm efeito visual.

## 26. Commits e assinaturas

A história do Marco A inclui oito commits com assinatura SSH Ed25519 verificada localmente e no GitHub.
- `574b84e`
- `4071b9b`
- `0ca1aa4`
- `0e17662`
- `76618e4`
- `0b90f9b`
- `24abe53`
- `88c7f7f`

## 27. Pull Request

Oito commits assinados do Marco A estão na [PR #2 em rascunho](https://github.com/yuuriic/bioscale/pull/2), com base em `codex/final-integration-01-09`. O [guia de avaliação](../evaluation/INICIAR-AVALIACAO.md) orienta a continuidade na [PR #3](https://github.com/yuuriic/bioscale/pull/3).

## 28. URL do ambiente

`http://127.0.0.1:3260`, porta 3260, processo 33692 na retomada (o número muda a cada
reinício). Build de produção (`next start`) do código final, acessível só neste computador.

## 29. Documentação atualizada

- [`ACCESSIBILITY.md`](../ACCESSIBILITY.md): seção 10.2.
- [`ROADMAP.md`](../ROADMAP.md): 10.1 a 10.3.
- [`ASSETS.md`](../ASSETS.md): prévias.
- `docs/anatomy/bodyparts3d-internal-organs.v1.json`: nome do tronco mesentérico.
- [`docs/evaluation/`](../evaluation/README.md): pacotes A a D.

## 30. Registro de progresso

[`BLOCK-10-PROGRESS.md`](BLOCK-10-PROGRESS.md): estado inicial, plano, etapas concluídas, commits, decisões,
bloqueios e próximas atividades.

## 31. Processos ativos

- Servidor de avaliação do Bloco 10: porta 3260, processo 33692 (reiniciado na retomada com o código novo).
- Servidor do Codex: porta 3251, processo 20524, preservado.

Os demais processos Node são do Codex e do editor; não foram tocados.

## 32. Limpeza operacional

Foram encerrados:
- os servidores temporários anteriores da porta 3260;
- o servidor de teste do CI local (porta 4173, encerrado pelo próprio script);
- os navegadores de automação;
- os três subagentes (concluídos).

Não ficou nenhum ambiente duplicado.

## 33. Bloqueios

- **Testes reais de acessibilidade:** dependem de D-06 (acesso dos celulares, NVDA e Firefox).
- **Revisão científica e avaliação educacional:** dependem de convites (D-08) e do enquadramento ético (D-10).

## 34. Riscos

- Conteúdo sem parecer usado em aula como se estivesse validado.
- O desvio do cromossomo pode ensinar que motoneurônios maduros se dividem (D15).
- Dois pares musculares com lado possivelmente trocado na fonte (D-07).
- Possível dificuldade de aproximar e girar sem gesto nem teclado (S1).
- Anúncios do leitor ainda não verificados em leitor real.

## 35. Limitações

- 95 nós sem identificador de ontologia.
- 850 estruturas sem relação no grafo.
- A amostra de fontes não garante o restante do atlas.
- A edição brasileira da TA não foi consultada.
- O contraste foi medido em capturas.
- Não há dados de usuários.

## 36. Sugestões não implementadas

S1 a S9 em [D-11](../evaluation/D-decisoes-proprietario.md#d-11--sugestões-que-mudariam-decisões-aprovadas).
Mais as propostas que aguardam o especialista: F04, F07, F08, F09 e o texto de D15.

## 37. Decisões pendentes do proprietário

D-01 a D-12 em [`D-decisoes-proprietario.md`](../evaluation/D-decisoes-proprietario.md).

## 38. Pacote de avaliação humana

[`docs/evaluation/README.md`](../evaluation/README.md): pacotes A, B, C e D, com ordem sugerida e regras de
dados pessoais.

## 39. Estado dos três marcos

| Marco | Estado | Evidência |
| --- | --- | --- |
| A · Preparação técnica | **Concluído** | Auditorias executadas; correções comprovadas feitas com teste; testes e CI aprovados; instrumentos prontos; documentação e registro atualizados; commits assinados e publicados; dependências humanas no pacote D. PR #2 aberta em rascunho. |
| B · Avaliação humana | **Não iniciado** | Nenhum participante, especialista ou teste real. |
| C · Homologação | **Não iniciado** | Depende do B. |

## 40. Próximas atividades necessárias

1. Proprietário: D-04, D-05, D-06, D-08, D-09 e D-10.
2. Revisão científica (Pacote A) e testes de acessibilidade (Pacote B), em paralelo.
3. Correções do que eles encontrarem; depois, a avaliação educacional (Pacote C).
4. Análise, correções, reavaliação, pareceres e aprovação do proprietário (Marco C).
5. Só então considerar o Bloco 11.

## 41. Retomada a partir de `19acd06`

A branch `claude/block-10-validation` avançou por fast-forward até `19acd06`, sem commit de merge e sem
reescrita. Ela incorporou os dois commits do Codex: a ponte do iPhone e o alinhamento dos instrumentos.
A [PR #3](https://github.com/yuuriic/bioscale/pull/3) aparece como mesclada porque seus commits chegaram à base.
A [PR #2](https://github.com/yuuriic/bioscale/pull/2) segue em rascunho, com a branch como origem.

Conferências:
- 50 arquivos de prévia: 47 ativos (46 anatômicos e 1 cromossomo esquemático) e 3 históricos (1 neurônio de
  rato e 2 do 1KX5), como o Codex registrou;
- guia do proprietário: o passo da ponte apontava para a worktree do Codex. Agora entra na pasta do projeto antes
  de rodar o script, porque o PowerShell de administrador abre em `System32`;
- script da ponte: sintaxe válida no Windows PowerShell 5.1; a variável `$profile` foi renomeada. O ensaio
  local de aceite e recusa não serve como prova, porque o Windows não roteia entre duas interfaces do mesmo
  computador. O teste real continua com o iPhone (D-06a).

Hipóteses do pacote B verificadas por automação no Chrome. Isso não substitui o teste com leitor de tela:
- H6 comprovada: na troca de cena, o foco caía no corpo da página. Corrigida em `efdb26f`.
- H11 comprovada: na 404, o painel cobria a mensagem e o link de retorno. Corrigida em `24fadd2`.
- H5 comprovada: grupo e imagem tinham o mesmo nome. Corrigida em `63113e0`.
- H4, H7 e H14 medidas e mantidas: são escolhas de layout e de ícone. Os dados estão no roteiro.

Depois das correções, o axe-core 4.14.1 (WCAG 2.2 AA e boas práticas) não achou violação nas 8 rotas, a 1440 e
a 390 px. Resultado da suíte: 1.274 testes aprovados; `tsc` e ESLint limpos no código versionado.

## Classificações

| Área | Classificação | Justificativa |
| --- | --- | --- |
| Engenharia | APPROVED | 1.273 testes, tipos e lint limpos; CI aprovado na ponta do Marco A; commits assinados e verificados. |
| Arquitetura | APPROVED | Sem mudança de arquitetura; auditorias fora de `src/`; os testes de fronteira passam. |
| Funcionalidade | APPROVED_WITH_LIMITATIONS | Comportamento preservado e coberto por testes; verificado só por automação, sem uso real. |
| Performance | APPROVED_WITH_LIMITATIONS | Sem regressão introduzida, salvo 4 cenas celulares sem prévia; estimativa não medida de novo. |
| Integridade científica documental | APPROVED_WITH_LIMITATIONS | Auditoria completa, nenhum erro comprovado no texto, 6 inconsistências corrigidas; lacunas de ontologia e de relações declaradas. |
| Aprovação científica especializada | PENDING_REVIEW | Nenhum especialista revisou; nenhum nó aprovado. |
| Acessibilidade automatizada | APPROVED | 0 violações do axe (WCAG 2.2 A/AA e boas práticas) nas páginas verificadas; contraste medido em pixels; CI com `wcag22aa`. Cobre só o que a automação mede. |
| Acessibilidade real | PENDING_REVIEW | Nenhum teste com tecnologia assistiva, pessoas ou aparelhos. |
| Experiência visual | PENDING_REVIEW | Sem mudança visual neste bloco; a aprovação visual da versão consolidada é do proprietário (D-01). |
| Adequação didática | PENDING_REVIEW | A auditoria encontrou um risco alto (D15) e inconsistências que aguardam especialista e testes. |
| Validação educacional | PENDING_REVIEW | Nenhum estudante ou professor participou. |
| Prontidão para uso acadêmico | PENDING_REVIEW | Depende de parecer científico, testes reais e avaliação educacional. |
| Prontidão para publicação | BLOCKED | Sem homologação (Marco C) e sem autorização de publicação. |
