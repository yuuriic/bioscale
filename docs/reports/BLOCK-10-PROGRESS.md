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

## Próximas atividades

Ver a seção "Em execução" abaixo, atualizada ao fim de cada etapa.

## Em execução

- Verificação de fontes e identificação das estruturas prioritárias (subagente, só leitura).
- Pacotes B e C (subagentes, cada um em sua pasta).
- Auditoria de acessibilidade técnica e prévias (coordenação).
