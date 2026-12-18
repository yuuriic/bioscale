# BioScale · Bloco 10 · registro de progresso

Registro versionado para retomar o Bloco 10 sem repetir pesquisa ou implementação. Atualizado a cada etapa lógica.

## Estado inicial · 17/12/2026

- Branch `claude/block-10-validation`, criada sobre `a1383db69b36de61023d5bb2a9c2c7a52b16a31e` (ponta da
  `codex/final-integration-01-09`, PR #1 em rascunho). Assinatura SSH verificada localmente (`G`) e no GitHub
  (`verified: true`). `main` remoto em `7ca4fcf`, intacta. CI do checkpoint: os dois jobs aprovados.
- Worktree principal do projeto, antes em `feat/interface-consolidation` (`00bba6e`, limpa e preservada). As
  worktrees do Codex não são tocadas.
- Risco de deploy por push: nenhum encontrado. O repositório público tem só o GitHub Actions (`final-integration.yml`,
  disparado por push da branch do Codex), zero deployments registrados e nenhum status de hospedagem nos commits.
- Ambiente: Windows 11, Chrome 159 e Edge (Chromium), Narrador do Windows. NVDA e Firefox não estão instalados;
  macOS, iPhone e Android não estão acessíveis daqui.
- Servidor do Codex em `127.0.0.1:3251` (PID 20524): preservado, não é encerrado por esta frente.

## Plano

| Frente | Trabalho técnico desta frente | Depende de pessoas |
| --- | --- | --- |
| 10.1 | Auditoria documental automatizada; verificação de fontes das estruturas prioritárias; auditoria anatômica; avaliação geométrica das prévias; correções comprovadas; pacote A | parecer de especialista |
| 10.2 | Auditoria técnica (semântica, teclado, foco, anúncios, 3D, inconclusivos do axe); correções; matriz e roteiros; pacote B | leitor de tela real, aparelhos físicos |
| 10.3 | Auditoria didática e da jornada; protocolo e instrumentos; pacote C | estudantes e professores |
| Dono | Pacote D: decisões pendentes | proprietário |

Pastas: `docs/evaluation/` (pacotes A–D), `scripts/science/` (auditoria reproduzível), relatório final em
`docs/reports/BLOCK-10-REPORT.md`.

## Concluído

1. **Auditoria documental automatizada** (`npx vitest run --config scripts/science/vitest.audit.config.mts`):
   inventários em `docs/evaluation/A-revisao-cientifica/`. 1.019 nós, 32 cenas, 112 descritores, 257 GLBs
   (94 fora do catálogo ativo). Todos os nós com conteúdo, fonte com link e estado `pending_review`; nenhum marcado
   como aprovado. Sinais: 2 nomes ambíguos (trapézio osso × músculo), 95 nós sem identificador de ontologia,
   850 estruturas do atlas sem relação declarada no grafo, 2 relações `part_of` sem inversa, 5 frases com
   generalização (conferidas: todas com ressalva adequada ou descrevendo limite do recorte).

2. **Prévias de carregamento** (`preview-geometry.audit.ts`): 47 prévias ativas preservadas (46 anatômicas e o cromossomo esquemático) (95% das
   amostras a menos de 2% da diagonal); 4 prévias de esquemas celulares retiradas por erro comprovado de
   representação (poros sem abertura, cromatina partida, ribossomos sumindo). 257 → 253 GLBs, 54 → 50 prévias.
   [`PREVIAS.md`](../evaluation/A-revisao-cientifica/PREVIAS.md).
3. **Acessibilidade técnica**: axe com WCAG 2.2 e boas práticas, 8 páginas × 2 larguras, 0 violações. Os
   "incompletos" do axe foram medidos em pixels: 1.768 medidas, menor contraste 4,94:1. Cinco correções com
   teste: foco visível a 320 px, foco na ficha depois da busca, anúncio curto no lugar da ficha viva, região
   "Modelo 3D", mensagem "Câmera restaurada.". CI com `wcag22aa` e verificação do foco.
4. **Verificação de fontes** (26 itens de prioridade 1 e amostra de 30): nenhum erro comprovado; 6
   inconsistências documentais corrigidas com teste (F01, F02, F03, F05, F10, F12). Glândulas salivares: 4 de 4
   conferem. [`VERIFICACAO-FONTES.md`](../evaluation/A-revisao-cientifica/VERIFICACAO-FONTES.md).
5. **Auditoria anatômica** (`laterality.audit.ts`, `scene-sources.audit.ts`): 707 estruturas com lado, 351 pares,
   convenção única nas duas fontes; as exceções são os pares já marcados "Lateralidade não confirmada" e os
   aritenóideos oblíquos (cruzam a linha média). Nenhuma cena mistura HRA e BodyParts3D.
   [`AUDITORIA-ANATOMICA.md`](../evaluation/A-revisao-cientifica/AUDITORIA-ANATOMICA.md).
6. **Pacotes A, B, C e D** em `docs/evaluation/`, com capturas das 32 cenas, roteiro e formulário do
   especialista, matriz e roteiros de tecnologia assistiva, protocolo e instrumentos educacionais e decisões do
   proprietário. Nenhum campo de resultado preenchido.
7. **Documentação**: `ACCESSIBILITY.md` (seção 10.2), `ROADMAP.md` (10.1–10.3), `ASSETS.md` (prévias).

## Commits (todos assinados, `G` local e `verified: true` no GitHub)

| Commit | Conteúdo | CI |
| --- | --- | --- |
| `574b84e` | inventário científico reproduzível | aprovado (run 50095794945) |
| `4071b9b` | retirada das 4 prévias celulares | aprovado (50098392227) |
| `0ca1aa4` | foco, anúncio, região do modelo, mensagem da câmera, axe 2.2 | aprovado (50101534884) |
| `0e17662` | 6 correções documentais | aprovado (50102676890) |
| `76618e4` | foco na ficha depois da busca | coberto pelo run de `0b90f9b` |
| `0b90f9b` | pacotes B e C | aprovado (50103671551) |
| `24abe53` | pacote A completo, auditoria anatômica, pacote D | ver relatório final |

## Decisões tomadas nesta frente

- Retirar as 4 prévias celulares: erro comprovado; a mudança está documentada e reversível (D-02).
- Não trocar o vínculo de lateralidade de dois músculos sem especialista (D-07).
- Não aplicar sugestões que mudam decisões aprovadas; todas em D-11.

## Bloqueios e dependências humanas

- D-12 resolvida pela continuidade operacional. [PR #2 em rascunho](https://github.com/yuuriic/bioscale/pull/2).
- Testes reais de acessibilidade: NVDA e Firefox não instalados; celulares sem acesso ao build local (D-06).
- Especialistas, estudantes e professores: convite depende do proprietário (D-08); ética (D-10).

## Revisão dos instrumentos · 18/12/2026

A revisão independente de `instrumentos10` identificou inconsistências nos pacotes A, B e C. A coordenação conferiu as propostas nos formulários e corrigiu atribuição das fichas científicas, amostragem D-09, categorias de gravidade, registro por tarefa, cobertura do VoiceOver, duração, aplicação pré/pós e separação dos gabaritos. Os formulários continuam em branco. [Guia para o proprietário](../evaluation/INICIAR-AVALIACAO.md).

O checkpoint da ponte é `730ae98`, com assinatura Verified e [CI próprio](https://github.com/yuuriic/bioscale/actions/runs/50223618787). A [PR #3](https://github.com/yuuriic/bioscale/pull/3) mantém o delta desta frente sobre a PR #2. A produção local em 3260 respondeu na abertura, jornada, rota do neurônio e GLB de 6KE9. Para retomar, consulte o SHA atual e os checks da PR #3. As tarefas pendentes requerem o iPhone na rede escolhida ou participação humana. O Bloco 11 aguarda homologação.

## Próximas atividades

O Marco A foi concluído em `88c7f7f`. A sequência proposta para as avaliações humanas é:
1. Decisões D-04, D-05, D-06, D-08, D-09, D-10.
2. Revisão científica (Pacote A) e testes de acessibilidade (Pacote B), em paralelo.
3. Avaliação educacional (Pacote C), depois das correções de A e B.
4. Análise, correções, reavaliação e homologação (Marco C). O Bloco 11 não começa antes.

## Continuidade operacional · acesso de avaliação

A worktree Codex parte do Marco A em `88c7f7f`. Os oito commits foram verificados com SSH Ed25519 e GitHub Verified. O [run 50107807274](https://github.com/yuuriic/bioscale/actions/runs/50107807274) aprovou esse SHA. A [PR #2](https://github.com/yuuriic/bioscale/pull/2) conserva a branch do Claude como origem e a consolidação como base. A inspeção encontrou apenas o workflow de CI por push, sem deployments, hooks de repositório ou checks de hospedagem observados.

A frente Codex prepara uma ponte temporária IPv4 entre um único iPhone e o build de produção local. A API de rede indicou perfil público e os listeners em 3260 e 3251 apenas em loopback. A guarda de perfil rejeitou a abertura. Foram verificados sintaxe, origem permitida, rejeição de outro endereço e destino fixo. O ensaio físico aguarda D-06a. O CI da branch isolada usa os mesmos jobs e permissões do Marco A.

## Retomada · 2026-12-18

O Claude retomou o Bloco 10 em `19acd06`, por fast-forward, sem merge e sem reescrita. O Codex ficou em espera.
Os dois commits dele estão verificados, com CI aprovado. A PR #3 aparece como mesclada; a PR #2 segue em rascunho.

Feito:
- `24fadd2`: na 404, a interface de exploração some, e o link de retorno fica livre (H11);
- `efdb26f`: o foco continua na vista 3D durante a troca de cena (H6). CI: [50225939320](https://github.com/yuuriic/bioscale/actions/runs/50225939320);
- `63113e0`: o nome do modelo é anunciado uma vez (H5). O script da ponte não sobrescreve mais `$profile`;
- guia do proprietário: o passo da ponte entra na pasta do projeto; a versão de avaliação foi atualizada;
- H4, H7 e H14 foram medidas e registradas, sem mudança de layout.

Verificação: 1.274 testes; `tsc` e ESLint limpos no código versionado; o axe não achou violação em 16 medições.
O servidor de avaliação foi reiniciado em 3260 com o código novo. O 3251, do Codex, não foi tocado.

Continua igual: o Marco B depende de pessoas. Não há tarefa técnica autônoma comprovada pendente.
