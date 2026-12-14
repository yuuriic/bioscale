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
