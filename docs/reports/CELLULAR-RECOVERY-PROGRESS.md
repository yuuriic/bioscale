# Registro de retomada · recuperação celular e subcelular

## 14/12/2026 · marco 1 · isolamento e pesquisa

- Worktree vinculada em `C:/Users/yuri_/.codex/worktrees/cellular-subcellular-recovery/BioScale`, branch `codex/cellular-subcellular-recovery`. Base científica assinada 493caac sobre 3dd8274, 69bf225 e 3d691ff. Quatro assinaturas verificadas. A porta 3181 pertence à prévia original. Reservar 3182 para esta frente.
- Concluídos inventário e instalação de 393 pacotes com npm ci offline e lockfile intacto. Claude em 81ef1c9, sem pendências visíveis. Bloco 09.2 reservado ao Claude. Não editar o produto global, câmera, BioWave, anatomia, registro ou motor.
- Subagente roadmap confirmou 9 esquemas de soma/núcleo e 2 de cromatina/cromossomo. Ribossomos existem no RER. REL, lisossomos, peroxissomos e citoesqueleto não têm cena prevista. Evitar salto de DNA mitocondrial para telômero nuclear.
- Subagente neuronal levantou Pennsieve 520, ESRF e Schoenen. Sem traçado humano 3D elegível até aqui. Subagente microscopia encontrou EMPIAR-11746 e Janelia jrc_hela-2. Ambos os agentes de pesquisa tiveram o processamento interrompido por limite depois dos retornos parciais. Verificações primárias continuam com o responsável.
- Confirmados metadados de EMPIAR-11746 e TIFF 0500, índices das segmentações N5 e atributos do núcleo/nucléolo. Allen Cell possui restrições comerciais. Cache de pesquisa no diretório `bioscale-cellular` ao lado de `bioscale-scientific` nas visualizações da sessão, fora do Git.
- Em andamento, verificar licença e qualificar volume humano HeLa como comparação independente. Pendentes aquisição reproduzível, validação geométrica, integração na prévia científica, testes, evidências, relatório e assinaturas. Preservar bloqueio neuronal, duas vistas do 6KE9 e comparação de rato.

## Marco 2 · dados qualificados e derivados

- Selecionado jrc_hela-2, célula HeLa humana em intérfase, aquisição FIB-SEM 10.25378/janelia.13114211.v2, segmentações automáticas Janelia COSEM CC BY 4.0. Recorte s4, x 384–575, y 0–99, z 128–255. É um campo comparativo de outra linhagem. EMPIAR-11746 não acrescentaria o nucléolo e exigiria misturar amostras.
- Pennsieve 520, ESRF e Europe PMC conferidos diretamente. Permanecem sem uma arborização individual elegível. Motoneurônio humano bloqueado.
- Cache de origem em `C:/Users/yuri_/.codex/visualizations/2026/12/11/01a2656d-7f72-7880-a0ba-48ccf049c3c9/bioscale-cellular`. Regenerar ou verificar com `node scripts/assets/prepare-cellular.mjs <cache> --download --check`. Duas aquisições, 66 blocos presentes e 18 vazios no índice, 7 máscaras e 4 malhas. Leitura independente Python/Numpy/Pillow confirmou todos os 700 cortes. A segunda execução detectou caminho temporário nos metadados Meshopt em Windows. Corrigida a passagem de nome de arquivo ao compressor, sem alterar o compressor compartilhado.
- Preservar os 19.906 voxels de sobreposição RE/núcleo e demais interseções. As máscaras são por classe e perdem os identificadores de instância. Não inferir contato nem contagem. O recorte intercepta as superfícies e não deve ser fechado artificialmente.
- Próximo marco, adaptador da prévia na porta 3182, navegação entre esquemas, comparação lateral, testes e documentação.

## Marco 3 · adaptador da prévia

- Checkpoint de dados `2b026416337bc0f41e41812233a2048f04b8f340`, SSH ED25519 G. O revisor independente conferiu os pontos médios, orientação e bordas. Todos os 46.782 voxels de nucléolo e os 143.048 de cromatina pertencem à máscara de núcleo.
- Adaptador local reutiliza quatro cenas da aplicação e o conjunto de 11 descritores resolvidos pelo catálogo. HeLa e cromossomo condensado são links de comparação. O produto principal não foi alterado. Somente as duas aproximações entre esquemas reutilizam o foco original. As duas vistas do 6KE9 continuam compartilhando referencial.
- Build da prévia passou com 31 saídas. Servidor de bancada 3182, script CDP em `bioscale-cellular/checks.mjs`, cache N5 e capturas na mesma pasta. Oito testes científicos e TypeScript do projeto passaram. A inspeção da GPU confirmou uma passagem adicional de contorno na seleção.
- Em validação, navegação, largura reduzida, teclado, recuperação de falhas e métricas. Próximas ações, concluir esses testes, repetir portões completos, assinar a implementação e consolidar evidências.

## Marco 4 · validações e retomada

- Recuperados o índice Git, os três resultados de agentes, os processos e o cache da execução anterior. O build de produção gerou 40 páginas. Lint, TypeScript da aplicação e da prévia, 1.150 testes em 74 arquivos, npm ls, auditoria total e de produção passaram. Zero vulnerabilidades relatadas pelo npm.
- As 35 respostas HTTP corresponderam ao esperado, incluindo arquivos fora da lista autorizada e 18 GLBs conferidos em disco. Os testes CDP verificaram 37 condições e mais duas em execução complementar. O navegador repetia o pedido da imagem. A simulação agora mantém o bloqueio até o clique de recuperação. Não se alterou o produto para simular a falha.
- GPU física RTX 3050 confirmada. Sem violações automáticas nas quatro execuções axe. Contraste incompleto e uso com leitor de tela real ainda exigem avaliação. Larguras 320, 390 e 844 px sem transbordamento.
- Em andamento, aferição comparativa com Chrome em série e última revisão do adaptador. Depois, consolidar evidências, conferir o diff e assinar código e relatório. Preservar a prévia original em 3181 e a desta branch em 3182.
- A revisão final de roadmap identificou que o núcleo opaco podia cobrir o nucléolo selecionado. Reproduzido na GPU e documentado em imagens antes/depois. Selecionar o nucléolo oculta o núcleo, inclusive ao sair do isolamento. Mostrar o núcleo remove a seleção ocluída. Acrescentada a citação específica de Cremer e Cremer sobre territórios cromossômicos.
- Após a correção, 44 verificações de navegador passaram juntas, 35 verificações HTTP e 1.150 testes passaram de novo, assim como os dois TypeScript, lint e build da prévia. Em curso, nova aferição de intervalos com 60 movimentos agendados por segundo, sem esperar o retorno de cada comando do navegador.

## Marco 5 · implementação assinada e desempenho

- Checkpoint de experiência `fce707ecd14c192cee5b4f43e65e721e8b937ffe`, árvore `4c8330946b2ac38a597b910423d9d7797656cc39`. Assinatura ED25519 válida. Servidor final de revisão em http://127.0.0.1:3182/scientific/hela. Os servidores anteriores da tentativa foram encerrados e a prévia SM em 3181 foi preservada.
- Medições em 30 perfis frios. Na segunda série, com a cadência do ponteiro controlada, o intervalo mediano do DNA foi 15,7 ms nas duas versões. O campo HeLa mostrou a primeira geometria em 1.687 ms e as três superfícies iniciais em 2.267 ms. Zero redesenhos em 500 ms em repouso nas 30 amostras. Build raiz final concluído, 40 saídas. Verificação final dos 11 derivados com o segundo cache aprovada.
- Evidência de Abdel-Maguid et al. (PMID 447884) acrescentada ao levantamento de tecido humano. A descrição das árvores dendríticas em Golgi não oferece um traçado 3D redistribuível validado. Não remover o bloqueio.
- Próxima ação, anexar resultados JSON e imagens ao relatório, conferir referências e dependências e assinar o checkpoint documental.

## Marco 6 · encerramento técnico

- Compilação, testes e evidências completos. Mais oito verificações de teclado, foco, preferência de movimento e cor passaram. A série controlada, a série exploratória e a inspeção visual foram registradas, incluindo a regressão corrigida. A comparação de contratos não encontrou interseção de arquivos entre o delta celular e o checkout do Claude em 81ef1c9.
- [Relatório consolidado](CELLULAR-SUBCELLULAR-RECOVERY.md) e [evidências](evidence/cellular-recovery/) com 14 capturas e sete resultados JSON. Para localizar o checkpoint documental assinado após a gravação, executar `git log -1 --diff-filter=A --format="%H %T %G? %GF" -- docs/reports/CELLULAR-SUBCELLULAR-RECOVERY.md`. A série esperada é 493caac → 2b02641 → fce707e → relatório.
- Estado final previsto para retomada, APPROVED_WITH_LIMITATIONS na prévia. Nenhuma implementação celular em curso. Não repetir aquisição, testes ou conversão sem mudança de fonte ou código. Se interrompido antes da assinatura do relatório, verificar o diff de documentação e as assinaturas primeiro. Os comandos de reprodução constam do relatório.
- Dependências externas restantes, morfologia humana elegível, validação especializada, aprovação estética e futura coordenação com o Bloco 09.2. Ressalvas de acessibilidade e perfil de dispositivos no relatório. Não promover a sequência histórica nem integrar anatomia. Não avançar ao Bloco 10.
