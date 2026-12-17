# BioScale • Transição dos Blocos 01–09.2 para Claude

17/12/2026 · Candidata técnica **APPROVED_WITH_LIMITATIONS** · Bloco 10 **não iniciado**.

## Versão de referência

A [PR #1 em rascunho](https://github.com/yuuriic/bioscale/pull/1) reúne a candidata em `codex/final-integration-01-09`. O código de aplicação termina em `34120a7bedb876a28e62dca556cfb7bdb872ce6a`. A ponta documental inclui esta transição. Confira o SHA da ponta e o [Actions dessa branch](https://github.com/yuuriic/bioscale/actions/workflows/final-integration.yml?query=branch%3Acodex%2Ffinal-integration-01-09) antes de usar a candidata. Para identificar a revisão que introduziu este documento em um clone, use `git log --diff-filter=A -1 --format=%H -- docs/reports/TRANSICAO-CLAUDE-01-09-2.md`.

[Prévia local](http://127.0.0.1:3251/) · [Jornada](http://127.0.0.1:3251/guided/do-corpo-ao-dna) · [Relatório técnico e telas](FINAL-INTEGRATION-01-09.md) · [Histórico da integração](FINAL-INTEGRATION-PROGRESS.md).

A prévia atende apenas no computador do projeto. Se precisar restabelecê-la, use a worktree da integração, verifique se a porta está livre e execute `npm run dev -- --hostname 127.0.0.1 --port 3251`. Os endereços 3190, 3247 e 3248 registrados nos relatórios de origem não identificam a versão integrada.

## O que já chegou à candidata

| Frente | Estado e contrato a preservar |
| --- | --- |
| 01–04 | Domínio, grafo, Engine, seleção, câmera, histórico e navegação entre escalas. A composição declara 32 cenas e 1.019 nós. A contagem inclui conceitos sem geometria e um estado indisponível. |
| 05–06 e recuperação científica | Soma, núcleo e cromatina esquemáticos. O cromossomo condensado representa outro estado. Etapas 13 e 14 usam o mesmo DNA telomérico de laboratório de 145 pb do PDB 6KE9, com e sem histonas. Não reativar 1KX5 ou 355D por URL antiga. |
| 07 | HRA continua como corpo de referência. Atlas esquelético e muscular usam seu próprio referencial. Disponibilidade lógica por padrão e carregamento físico sob demanda coexistem. |
| 08–09.2 | Identidade, ondas, luz, foco e enquadramento preservados. Sistemas, Regiões e Cenas, busca, opacidade, isolamento, restauração, escalas contextuais e cinco ações de câmera. Ficha científica sem navegação redundante. Créditos em seção própria. |
| Jornada | Uma única jornada de 14 etapas. A rolagem sincroniza as cenas, com pausa, retomada, saída, retorno e links históricos. A etapa 5 informa a indisponibilidade. O identificador histórico da etapa 6 leva ao esquema. |
| Desempenho | Prévia de baixa resolução substituída pela geometria final. Buffers temporários liberados após o último uso. A opção `NEXT_PUBLIC_BIOSCALE_PREVIEWS=off` permite comparação. Manter o carregamento integral atual até decisão do proprietário. |

A integração `294924b` já contém `00bba6e` do Claude e `2f36039` do Codex. Não reaplicar esses commits. A [tabela de reconciliação](FINAL-INTEGRATION-01-09.md#checkpoints-e-reconciliação) explica as 22 interseções. Os antigos relatórios refletem os respectivos cortes históricos.

## Limites e propriedade

- **Claude** mantém a frente original `feat/interface-consolidation` e os candidatos anatômicos locais. O corpo candidato BodyParts3D está fora desta distribuição. Os atlas registrados continuam disponíveis. Os dados 4.3 citados no relatório exigem qualificação de licença, alinhamento e cobertura antes de qualquer uso.
- **Codex** mantém a candidata integrada, a recuperação experimental, os diagnósticos e o CI da branch. Preservar os arquivos locais do outro agente. Antes de qualquer trabalho futuro autorizado, conferir worktrees e alterações e definir responsáveis pelos caminhos compartilhados.
- **Contratos compartilhados** incluem `src/app/experience-config.ts`, registros de cena e de ativos, grafo, transições, câmera, camadas, componentes de exploração e testes de composição. A [ADR 0034](../adr/0034-exploracao-contextual.md) e o [inventário de ativos](../ASSETS.md) orientam a interpretação.
- **Bloqueios científicos** incluem o traçado 3D humano do motoneurônio espinal e, no candidato 4.0, parótidas, pulmões, medula, tonsilas, cóccix, tireoide e paratireoides. Não sobrepor doadores, preencher com anatomia animal ou inferir continuidade experimental. [HeLa](http://127.0.0.1:3251/scientific/hela) e [rato](http://127.0.0.1:3251/scientific/comparativo-rato) são comparações distintas.

## Bloco 10 • escopo documentado e aceite

O [roadmap do repositório](../ROADMAP.md#adiante) define três frentes pendentes. Numeração e ordem são propostas sujeitas ao proprietário. As duas primeiras colunas reproduzem o escopo e as dependências documentados. A última operacionaliza o aceite **proposto** para revisão. Não há plano de amostragem, limiar de sucesso ou aceite especializado já homologado.

| Frente do roadmap | Dependências | Evidência proposta para aceite |
| --- | --- | --- |
| 10.1 · Revisão do conteúdo anatômico | Especialista em anatomia e versão identificada | Parecer por conteúdo revisado, com escopo, referências, incongruências, gravidade e limites da revisão. Corrigir e submeter novamente erros científicos bloqueadores. Registrar lacunas sem cobertura especializada. |
| 10.2 · Leitores de tela e aparelhos físicos | Pessoas, dispositivos e tecnologias assistivas dos [roteiros](../ACCESSIBILITY.md#roteiros-de-teste-manual) | Registrar sistema, navegador, leitor, dispositivo e resultados por tarefa. Verificar busca, estado das camadas, retorno, câmera, jornada, anúncios, foco e recuperação. Identificar combinações sem ensaio. Corrigir e retestar impedimentos em ambiente real. |
| 10.3 · Testes com estudantes e professores | Participantes de ambos os perfis e tarefas didáticas acordadas | Evidenciar execução e compreensão do percurso, incluindo mudanças de escala, espécie e tipo de representação. Consolidar dificuldades por perfil sem expor participantes. Tratar e reavaliar obstáculos críticos. |

**Parecer de entrada.** A candidata permite iniciar avaliações após autorização do proprietário e disponibilidade dos respectivos recursos humanos e físicos. O início segue sem autorização. A aprovação visual e de uso do 09.1–09.2 e a manutenção das prévias continuam em aberto. A decisão sobre o corpo definitivo, a publicação, a biblioteca, os sistemas faltantes e uma nova política de carregamento são itens separados do roadmap.

**Parecer de saída proposto.** Vincular cada resultado ao SHA avaliado, distinguir testes executados dos pendentes, registrar a decisão dos responsáveis e não emitir aprovação plena com bloqueadores abertos. O CI e a GPU local não substituem as três avaliações. Não há autorização para iniciar o Bloco 10, publicar ou integrar em main.
