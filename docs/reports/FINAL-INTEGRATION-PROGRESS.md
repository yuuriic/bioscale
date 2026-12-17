# BioScale • Retomada da integração final

## Entrega documental · 17/12/2026

O [CI 50074827878](https://github.com/yuuriic/bioscale/actions/runs/50074827878) aprovou os dois jobs de `34120a7bedb876a28e62dca556cfb7bdb872ce6a`. GitHub Verified confirmado. Artefatos 17126636626 e 17127190801 conferidos. O revisor independente `handoff_review` localizou referências históricas de arquitetura e confirmou a condição de proposta do roadmap. O fechamento corrige os roteiros de acessibilidade, atualiza a arquitetura, este registro e o relatório, e acrescenta a [transição para Claude](TRANSICAO-CLAUDE-01-09-2.md). Sem novo delta de aplicação.

Para retomar, conferir o SHA atual da [PR #1](https://github.com/yuuriic/bioscale/pull/1), o run de push desse SHA e o registro local `ci-<run_id>.json` no diretório de ensaio descrito abaixo. Os registros seguintes são históricos. A prévia local responde em 3251. O Bloco 10 depende de autorização e não foi iniciado.

## Fechamento FI08 · Blocos 01–09.2

O [CI 50062781445](https://github.com/yuuriic/bioscale/actions/runs/50062781445) aprovou o reparo `7f2d0a6` com 1.268 testes, 89 suítes, 47 rotas e recursos e 257 GLBs conferidos. O GitHub confirmou a assinatura. A indicação de revalidação pendente ao fim do histórico abaixo foi superada.

Retomada em árvore limpa. `00bba6e` e `2f36039` são ancestrais. Claude permanece em sua worktree original. A integração é responsável somente pelo contraste em `preview/scientific/ui/scientific.module.css`, pelo teste em `scripts/testing/ci-browser.mjs` e pelas evidências e documentação deste fechamento. Nenhum contrato, modelo ou token global foi alterado.

Na RTX 3050, o zoom nativo de 400% passou nas cinco rotas amostradas. Uma segunda medição com máscara de glifos descartou os falsos positivos em rótulos recortados, mas confirmou 4,004:1 no retorno das comparações. Os tokens de maior contraste elevaram o mínimo medido a 5,30:1 nas duas páginas. Teste de navegador local passou também contra a cor da linha sem transparência. [Evidência](evidence/final-integration/native-zoom-contrast.json). Próxima verificação pelo SHA exato na [fila do Actions](https://github.com/yuuriic/bioscale/actions/workflows/final-integration.yml?query=branch%3Acodex%2Ffinal-integration-01-09). Depois, consolidar os roteiros e a transição sem iniciar o Bloco 10.

## FI01–FI03 · baseline e isolamento

Worktree `C:/Users/yuri_/.codex/worktrees/final-integration-01-09/BioScale`, branch `codex/final-integration-01-09`, criada sobre `00bba6e`. Ambas as pontas verificadas com `git verify-commit`. A base comum é `81ef1c9` e main permanece em `7ca4fcf`. Worktrees Claude e consolidação limpas. Portas 3247 e 3248 estavam em uso. A porta 3251 fica reservada à candidata local.

A interseção real tem 22 arquivos entre 129 caminhos alterados no 09.2 e 179 na consolidação. A simulação do Git encontrou 13 conflitos textuais. Revisar também os nove caminhos com combinação automática e os contratos indiretos. Preservar o contrato visual de 00bba6e e incorporar pausa, continuidade, estados indisponíveis, comparações, 6KE9, correções científicas e portões do Codex. `conflicts` verifica reconciliação e testes, `science` investiga lacunas e `performance` revisa a pipeline. Coordenação é proprietária de todos os arquivos.

Próximas ações: integração sem commit e resolução por arquivo, instalação pelo lockfile, comparação de inventários, testes e revisão. Em caso de interrupção, ler este registro e executar `git status`, `git log -5 --show-signature`, `git diff --name-only --diff-filter=U`. O material de ensaio fica em `C:/Users/yuri_/.codex/visualizations/2026/12/11/01a2656d-7f72-7880-a0ba-48ccf049c3c9/bioscale-final-integration`. Nunca atuar nas duas worktrees de origem.

## FI04–FI07 · reconciliação funcional

Base assinada de progresso `ed2137a`. A revisão enumerou os 22 caminhos comuns e resolveu 13 conflitos textuais pelo contrato de cada arquivo. Adotados contrato visual, classes, créditos da aba Cenas, organização biológica e catálogo contextual do 09.2. Incorporados jornada, pausa, aliases, 6KE9, links de comparação fora da ficha, geometria/atribuições e escopos anatômicos do Codex. Comparativo de rato e dois GLBs de 1KX5 continuam testados como arquivos históricos, fora dos descritores de prévia ativos. O vínculo mitocondrial permanece no grafo e foi filtrado da navegação para o telômero nuclear nos dois pontos de entrada.

A escala da cena atual volta a limpar a seleção, com apenas um `aria-current`. O aviso de indisponibilidade da medula no candidato experimental conserva a etapa 2 e seu fragmento. O aviso do motoneurônio humano ficou sem controles de câmera inertes. A chegada da prévia é um evento independente da conclusão, para revelar a cena durante a carga e atualizar o rótulo. Ambiente `NEXT_PUBLIC_BIOSCALE_PREVIEWS=off` desativa a alternativa sem trocar a malha definitiva. Ondas verificadas por comparação de árvore.

`npm ci --offline` instalou 393 pacotes. Primeira suíte 1.263/1.264 detectou que o DNA telomérico isolado não tem camadas, ao contrário da cena antiga. Contrato atualizado para verificar o estado correto. Segunda suíte 1.265 em 88 arquivos, seguida de 57 testes focados, com 32 cenas, 1.019 nós, 112 descritores e 51 prévias ativas. `browserqa` usa a prévia 3251 para regressão e acessibilidade. Outros agentes entregaram revisão de conflitos, desempenho e fontes científicas. Próximo passo medir duas estratégias e executar portões do checkpoint. Para retomar, consultar a porta 3251, o log `dev.log` do diretório de ensaio e os JSONs gerados.

## FI06–FI09 · checkpoint da mescla e validação

`294924b` é o merge assinado, com os dois checkpoints como ancestrais. As 88 suítes incluem os arquivos de ambos os lados. Smoke de produção serviu 47 rotas e recursos, quatro respostas 404 previstas, 257 GLBs (54 prévias), 219.504.388 bytes idênticos ao disco. Duas auditorias npm sem vulnerabilidades. Build, tipos e lint verificados nos deltas já testados. Na rodada de navegação, QA confirmou as 14 etapas, os aliases, a pausa e os cinco controles anatômicos. Câmera das comparações migrou para o mesmo componente em modo embutido. Confirmar foco/reset no navegador após carregamento completo.

Medição ON em `perf-on.json` no servidor de produção 3252. O atlas frio a 10 Mbit/s ganhou cobertura inicial aos 6,8 s e completou em 25,8 s. Há ensaio específico `on-switch` com medição da opacidade do contêiner da cena. Comparar com `NEXT_PUBLIC_BIOSCALE_PREVIEWS=off` em build separado. Revisão `arch_review` verificou guardas das rotas e apontou que uma prévia oculta não deve liberar a cobertura. O driver agora recebe a disponibilidade só dos ativos visíveis. Novo portão após esse delta. O candidato experimental não faz parte da árvore pública da candidata.

Pesquisa nova: 4.3 possui FJ4426 (tecido neural medular) e FJ6595–FJ6612 (segmentos dos cinco lobos). Licença CC BY-SA 2.1 Japão no canal dessa versão, cobertura e registro espacial pendentes. Parótidas ausentes em metadados 4.0/4.3. Dois estudos Golgi de motoneurônios humanos confirmados sem traçado 3D redistribuível disponível. Manter as lacunas explícitas e os modelos HRA separados.

## FI07–FI10 · medição e descarte de prévias

`344475f` assinado. As comparações usam a câmera comum com cinco comandos. O ensaio de falha validou retry, falha isolada da prévia, recuperação WebGL e cancelamento de 71 downloads após trocar de cena. Em produção, o atlas frio a 10 Mbit/s mostrou a cobertura nominal em 6,8 s com prévias e 23,4 s sem elas. Arquivo integral em 25,8 s e 23,4 s, respectivamente. A primeira rodada também evidenciou 1.349 geometrias registradas no renderer após carga com prévias, contra 727 na estratégia direta. Foi implementada liberação dos buffers de GPU da prévia após a última desmontagem, preservando dados do loader e evitando liberar uma geometria compartilhada por instâncias em uso. Após o teste focado, repetir a medição na build definitiva e executar a suíte completa.

## 17/12 · retomada e GitHub Actions

Worktree isolada recuperada em `344475f` verificado. A correção de descarte, sua prova de arquitetura e o relatório já existiam como alterações locais. Build definitiva anterior passou. A matriz de GPU física confirmou 727 geometrias do atlas depois da substituição das prévias. As quatro abas passaram sem estouro horizontal no viewport de 320 × 225, DPR 4. Os resultados estão em `perf-final.json`, `zoom-fi08.json` e capturas no laboratório. Não repetir os ensaios físicos sem mudança de runtime.

| Área | Propriedade e limite |
| --- | --- |
| 09.2 e candidato BP3D | Claude. `feat/interface-consolidation` limpa em `00bba6e`; atual, preservada e somente leitura. As portas 3247 e 3248 pertencem à frente de origem. |
| Consolidação e recuperação | Worktrees de origem Codex, preservadas. `codex/full-consolidation` em `2f36039`. Os checkpoints são ancestrais do merge assinado `294924b`. |
| Activos, grafo, câmera, transições e renderização | Contratos usados pelas duas frentes. Este fechamento só registra o delta de limpeza de buffers já aprovado pelo teste focal, em `src/rendering/assets/` e no respectivo teste de arquitetura. Nenhuma alteração no candidato ou nas regras do grafo. |
| Validação remota | Integração Codex. `.github/workflows/final-integration.yml`, `scripts/testing/ci-browser.mjs`, dependências de teste, lockfile e registros. Isolados da lógica da aplicação. |

`origin` aponta para o repositório público `yuuriic/bioscale`. `main` remoto em `7ca4fcf`, sem branch isolada remota nem workflow prévio. GitHub CLI ausente. Git usa Git Credential Manager. Acompanhar a API pública e recorrer ao conector GitHub para leituras ou PR se necessário.

Workflow restrito ao push da branch isolada, credenciais de checkout não persistidas, token `contents: read`, dois runners padrão e artefatos de diagnóstico por cinco dias. O harness passou localmente em Chrome por software depois de ajustar as expectativas das URLs canônicas e dos aliases. Os 30 testes locais do delta de buffers e barreiras arquiteturais passaram. `22d8bef` inclui workflow, lockfile, descarte de geometrias e evidências.

Push da branch isolada efetuado após checar arquivos locais, licenças, segredos no índice e no histórico e integridade da assinatura. [Draft PR #1](https://github.com/yuuriic/bioscale/pull/1). [Execução 50062139933](https://github.com/yuuriic/bioscale/actions/runs/50062139933) disparada por push do SHA `22d8bef2b3d1b2f5eca3bac84ba93570466c9917`, em andamento. Acompanhar pelo endpoint `/repos/yuuriic/bioscale/actions/runs/50062139933`. Se houver falha, consultar o job específico e corrigir dentro da branch. A porta 3251 responde HTTP 200. A porta 4173 do smoke temporário foi encerrada pelo harness. As portas do Claude continuam intactas.

A execução 50062139933 terminou com o job de build, ativos, navegador e acessibilidade aprovado. O job Vitest teve 1.266 aprovações e uma falha na igualdade exata de props do `AssetModel`. O teste prévio ainda esperava o contrato anterior à distinção entre prévia e malha integral. Atualizamos o valor esperado para `preview: false` e adicionamos uma asserção de que somente o fallback recebe `preview: true`. O delta deste ciclo está em `src/rendering/scenes/scene-manager.test.ts` e nos dois relatórios. A aplicação e os contratos compartilhados permanecem no checkpoint anterior. Aguardam revalidação todos os jobs no novo SHA, incluindo etapas puladas após a primeira falha.

Para retomar o acompanhamento, consulte o SHA do HEAD na branch e o registro de execução `ci-<run_id>.json` no diretório de ensaio. O monitor escreve o ID, SHA, resultado dos jobs e artefatos. Vincule a conclusão ao SHA da execução. O [histórico no GitHub](https://github.com/yuuriic/bioscale/actions/workflows/final-integration.yml?query=branch%3Acodex%2Ffinal-integration-01-09) indica a nova execução automaticamente após o push.
