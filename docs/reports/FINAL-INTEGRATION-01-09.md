# BioScale • Integração final dos Blocos 01–09.2

**17 de dezembro de 2026 · APPROVED_WITH_LIMITATIONS.** Engenharia, arquitetura e funcionalidade consolidadas até o 09.2. [Transição para Claude, dependências e critérios propostos para o Bloco 10](TRANSICAO-CLAUDE-01-09-2.md). O Bloco 10 permanece sem autorização de início.

A worktree de integração usa a branch `codex/final-integration-01-09`. O envio da branch isolada serve à validação por CI. `main` continua em `7ca4fcf93ccffb1569d71d6dec40c39f89aa021d` e a versão em produção permanece intacta. O trabalho inclui as entregas 09.1 e 09.2. A prévia consolidada roda com `npm run dev` em [127.0.0.1:3251](http://127.0.0.1:3251/).

| Dimensão | Parecer | Base |
| --- | --- | --- |
| Engenharia | APPROVED | Lockfile reproduzido, portões automatizados, assinaturas e integridade verificadas |
| Arquitetura | APPROVED | Contratos do Engine, seleção, câmera e carregamento preservados. Grafo e experiência não dependem do rendering. |
| Funcionalidade | APPROVED | 32 cenas, 1.019 nós registrados, jornada única de 14 etapas e comparações contextuais |
| Desempenho | APPROVED_WITH_LIMITATIONS | Prévias aceleram cobertura em rede lenta com custo adicional de transferência e memória. Configuração reversível. |
| Acessibilidade | APPROVED_WITH_LIMITATIONS | Teclado e reflow verificados. Axe sem violações nos cenários testados. O contraste nas comparações foi corrigido. Permanecem casos inconclusivos no axe e testes com leitores de tela e aparelhos físicos. |
| Integridade científica | APPROVED_WITH_LIMITATIONS | Proveniência, espécies, referencial e licenças rastreados. Lacunas explícitas e revisão especializada pendente. |
| Experiência visual | PENDING_REVIEW | Identidade e decisões aprovadas verificadas. A aprovação das prévias simplificadas ainda requer o proprietário. |
| Prontidão educacional | PENDING_REVIEW | A jornada está utilizável na candidata. Revisão didática com educadores e especialistas segue pendente. |

## Checkpoints e reconciliação

- Claude entregou `00bba6e` assinado na branch `feat/interface-consolidation`. O relatório local `.bioscale-work/block-092-report.md` registra 1.238 testes, 30 verificações de navegador, 143 telas de acessibilidade, 54 prévias e as portas 3247 e 3248. Os servidores estavam em execução no início. As contagens históricas foram consultadas como evidência da entrega anterior.
- Codex entregou `2f36039d55453b970bdbd8b6885a7471536e606d` assinado na branch `codex/full-consolidation`. O relatório de origem registra 1.248 testes e 203 GLBs. A porta 3190 estava livre na abertura desta missão. [Relatório anterior](INTEGRATION-CONSOLIDATION.md).
- A base comum é `81ef1c9`. Criada uma worktree exclusiva sobre `00bba6e`. O commit de mescla `294924b97d5e9b5773e9fe66f037816d54fdbe7a` tem as duas entregas como ancestrais. Checkpoints incrementais `ed2137a` para retomada e `344475f` para câmera e transição. Assinaturas SSH Ed25519 verificadas com a chave `SHA256:RLt75BJkZF2KziftTsp3rvrlGFrW5yTaUcqVTcl5YCI`. O código final está em `34120a7bedb876a28e62dca556cfb7bdb872ce6a`. Para o SHA documental de entrega, consulte o primeiro commit do arquivo de transição indicado acima.
- O Git identificou 22 arquivos em comum, 13 conflitos textuais e nove mesclas automáticas revisadas. A tabela cobre os 22 caminhos. As branches e worktrees de origem foram preservadas.

| Caminhos em comum | Decisão |
| --- | --- |
| `docs/ARCHITECTURE.md`, `docs/ASSETS.md` | Preservadas as duas descrições de proveniência e os contratos de prévias, diagnóstico e renderização |
| `src/app/experience-config.ts`, `experience-composition.test.ts`, `experience-rendering-bridge.tsx` | Combinação do registro de carregamento do 09.2 com HRA, proteção de cenas vazias, anatomia corrigida, 6KE9 e composição guiada. Ensaio explícito do catálogo. |
| `src/app/exploration-interface.tsx`, `exploration-interface.test.ts`, `exploration-interface-markup.test.ts` | Ações, teclado, contexto regional e painéis do 09.2. Confirmação do esquema após cena indisponível e créditos do catálogo em uso. |
| `src/app/exploration-view-model.ts`, `exploration-view-model.test.ts` | Ficha científica simplificada sem reinserir relações, créditos ou navegação redundante. Representação indisponível explícita. |
| `src/app/scale-navigation.ts`, `scale-navigation.test.ts` | Organização biológica do 09.2 e histórico restrito. Escalas indisponíveis explícitas e exclusão do telômero nuclear em contexto de DNA mitocondrial. |
| `src/app/guided-journey.tsx` | Continuidade genérica, aliases, pausa, retomada e conclusão coerente. Créditos usam o componente separado. |
| `src/components/experience/exploration-panel.module.css`, `exploration-panel.tsx`, `exploration-views.ts`, `systems-panel.tsx` | Layout e abas do 09.2. Comparações na aba Cenas e foco do teclado preservado ao sair de isolamento ou do foco regional. |
| `src/content/nodes/cellular/chromatin.ts`, `src/content/nodes/molecular/nucleosome.ts`, `src/content/nodes/mvp-nodes.test.ts` | Preservados nível de organização, ressalvas sobre cromatina e distinção entre H1 e a partícula experimental. 6KE9 substitui 1KX5 na experiência vigente. |
| `src/app/design-system/page.catalog.tsx` | Leituras e legenda da estrutura 6KE9 em 2,22 Å |
| `src/rendering/assets/asset-model.tsx` | Prévias, cancelamento e falha do 09.2. Efeitos independentes de opacidade, realce e interação da consolidação. Evento separado para o aparecimento da prévia. |

## Requisitos funcionais

- As linhas onduladas originais, a marca e os tokens foram preservados. Os sistemas e órgãos do modelo ficam logicamente ativos por padrão. A pele opaca delimita o que é inicialmente desenhado e o que requer carregamento após abertura.
- Esqueleto e musculatura são acessíveis por Cenas e pelo contexto de Sistemas. HRA é o corpo padrão, com os limites do dataset. Cenas do BodyParts3D abrem em referencial próprio. A navegação regional e a barra de escalas acompanham o contexto. O botão de retorno fica na barra e a ficha permanece científica.
- A câmera usa um componente com **De frente, De trás, De um lado, Enquadrar e Restaurar câmera**. As comparações compartilham a barra em linha. Teclado e gestos continuam no Canvas. O motoneurônio indisponível não oferece controles inertes.
- Uma etapa do candidato BodyParts3D declara a ausência da medula e transita à cena HRA separada. O ID histórico foi preservado, mantendo as 14 etapas. Os créditos ficam em seção própria na aba Cenas, na jornada e nas comparações.
- Os 1.019 nós incluem conceitos sem geometria própria. Os 32 IDs de cena permanecem registrados, com disponibilidade explícita por representação. Estão ativos 112 descritores no catálogo principal e 51 prévias associadas. O acervo público versionado tem 257 GLBs, incluindo 54 prévias e variantes históricas fora do catálogo.

## Auditoria científica

| Alvo | Parecer e evidência |
| --- | --- |
| Motoneurônio espinal humano | BLOCKED. AxoNet e as buscas anteriores não produziram traçado 3D humano qualificado. Os estudos de Golgi adicionais documentam morfologia humana sem fornecer um traçado tridimensional redistribuível localizado. Um estado indisponível e um esquema rotulado substituem a aproximação indevida no percurso principal. [Schoenen](https://pubmed.ncbi.nlm.nih.gov/7174892/) · [Abdel-Maguid e Bowsher](https://pubmed.ncbi.nlm.nih.gov/447884/). |
| Parótidas no candidato BP3D | BLOCKED. FMA59796–8 ausentes no mapeamento direto inspecionado. As parótidas HRA existem no referencial do doador VHM. Usá-las no BP3D exige validação de registro e de limites anatômicos. [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) · [HRA boca masculina](https://doi.org/10.48539/HBM568.RFGM.978). |
| Pulmões no candidato BP3D | BLOCKED no 4.0. O manifesto oficial 4.3 contém 18 segmentos FJ6595–FJ6612 nas composições PART-OF dos cinco lobos. Há uma opção anatômica para nova qualificação. HRA tem pulmões próprios. [Manifesto 4.3](https://lifesciencedb.jp/bp3d/get-info.cgi?version=4.3&cmd=concept-objfiles-list) · [HRA pulmões](https://doi.org/10.48539/HBM532.KLZD.394). |
| Medula no candidato BP3D | BLOCKED no 4.0. FJ1737 corresponde ao canal central. O manifesto 4.3 associa também FJ4426 a FMA7647. A inspeção do OBJ oficial encontrou 8.581 vértices e 9.952 faces de tecido neural. Origem, alinhamento e cobertura precisariam de qualificação para adoção. [Manifesto 4.3](https://lifesciencedb.jp/bp3d/get-info.cgi?version=4.3&cmd=concept-objfiles-list) · [HRA medula](https://doi.org/10.48539/HBM575.VDJW.494). |
| Licenciamento BP3D | Os modelos 4.0 servidos trazem CC BY 4.0 do canal NBDC. O canal oficial consultado para os candidatos 4.3 declara CC BY-SA 2.1 Japão. A licença deve ser qualificada por canal e versão antes de incorporar derivados. [Licença 4.3](https://lifesciencedb.jp/bp3d/info_en/license/index.html) · [Aviso NBDC](https://dbarchive.biosciencedbc.jp/update_histories/180). |
| Nucleossomo e DNA | APPROVED_WITH_LIMITATIONS para a representação experimental. PDB 6KE9, difração a 2,22 Å, histonas humanas recombinantes e duplex telomérico reconstituído de 145 pb. Os mesmos pontos do DNA servem às duas etapas. Em 14 as histonas são retiradas visualmente e a conformação medida é preservada. [RCSB PDB](https://www.rcsb.org/structure/6KE9) · [Política wwPDB](https://www.wwpdb.org/about/usage-policies). |
| HeLa e rato | APPROVED_WITH_LIMITATIONS para comparação. A HeLa humana tem quatro superfícies segmentadas e sete tipos de corte FIB-SEM na escala do volume, em micrômetros. O traçado NMO_32021 é de rato Wistar, com axônio parcial, e fica fora do percurso humano. [COSEM](https://registry.opendata.aws/janelia-cosem/) · [NeuroMorpho](https://neuromorpho.org/neuron_info.jsp?neuron_name=Alvarez-Control-Cell-1). |

Continuam explícitos os limites do 4.0 para tonsilas, cóccix, tireoide e paratireoides no candidato. Os modelos de referência HRA não foram sobrepostos. A prévia HRA é empacotada de worktree limpa, sem binários locais ignorados de `public/assets/models/anatomy/candidates/`. A flag de um catálogo controla uso do modelo, enquanto um arquivo sob `public/` continua servível no checkout onde existir. [Candidatos anatômicos](../anatomy/BODY-CANDIDATES.md) · [Recuperação celular](CELLULAR-SUBCELLULAR-RECOVERY.md) · [Recuperação científica](SCIENTIFIC-MODEL-RECOVERY.md).

## Controle de qualidade

- Instalação limpa pelo lockfile com Node 24.19.0, npm 11.17.0 e 393 pacotes. Auditorias de dependências completas e de produção com zero vulnerabilidades relatadas. Auditoria defensiva dos parâmetros de rota e dos arquivos públicos sem falha acionável encontrada. Conectividade das árvores e assinaturas verificadas.
- A rodada local original validou 1.266 testes em 88 arquivos. O 09.2 tinha 83 suites e a consolidação tinha 84. A união mantém cinco suites exclusivas do Codex (discos, continuação, lateralidade, recuperação celular e metadados) e quatro do Claude (prévia, catálogo de cenas, organização biológica e teclado). Os contratos obsoletos de 1KX5, retorno sem seleção e ficha antiga foram reconciliados com a norma vigente. As verificações geométricas, hashes e materiais das três prévias históricas continuam executadas. A cena só de DNA renderiza a opção sem camadas e há teste para esse estado.
- TypeScript da aplicação, domínio e prévia científica, lint e build de produção passaram. Smoke de 47 rotas e recursos, quatro 404 previstos, e verificação byte a byte de 257 GLBs com cabeçalho GLB e cache esperado.
- 19 execuções axe sem violações nas regras selecionadas e cinco tamanhos ou modos compactos sem rolagem horizontal. O reflow a 320 px cobre a área útil de uma tela de 1280 px a 400%. O ensaio de zoom nativo está documentado abaixo. Painéis translúcidos ficaram parcialmente inconclusivos no axe. [Evidência de acessibilidade](evidence/final-integration/qa-final.json).
- A jornada percorreu as 14 etapas, pausa e retomada, saída, conclusão e dois aliases. Verificados navegação regional, câmera, busca, opacidade, isolamento, seleção, restauração, cinco controles nas comparações e o estado indisponível. Comparações, fragmentos e catálogo histórico foram inspecionados com GPU física. [Jornada](evidence/final-integration/qa-journey.json) · [Enquadramento HeLa](evidence/final-integration/qa-hela-frame.json).
- O ensaio de falha verificou retry de GLB, fallback para o modelo integral quando a prévia falha, perda e recuperação WebGL e cancelamento de 71 requisições obsoletas numa navegação de atlas a neurônio. [Recuperação e cancelamento](evidence/final-integration/fault-fi08.json).

### Complemento FI08 • zoom nativo e contraste

Chrome 159, Windows, ANGLE D3D11 na RTX 3050 Laptop, movimento reduzido e janela de 1280 × 1024. O perfil do navegador usou zoom real de 400%, sem sobrepor a métrica do viewport. A área útil resultou em 316 × 232 CSS px, DPR 4 e escala visual 1. A abertura, a jornada, DNA e as duas comparações desenharam em WebGL sem estouro horizontal da página. As quatro abas da abertura também passaram. Em 170 paradas com Tab, nenhuma caixa de foco amostrada ficou inteiramente fora do viewport. Este teste não demonstra ausência de oclusão em todas as situações.

Em zoom normal, medimos o fundo composto sob as letras. Duas capturas com preenchimento branco e preto identificaram os pixels dos glifos visíveis. Uma terceira, com texto transparente, forneceu o fundo para comparar com a cor computada do texto. Isso elimina da amostra os rótulos ocultos por recorte. Nas duas comparações o link de retorno chegou a 4,004:1 e o nome a 4,009:1 sobre as linhas. A mudança local de dois papéis de cor do cabeçalho elevou o mínimo da amostra a **5,30:1** em ambas. O CI compara também o texto com a cor integral da linha, independentemente da fase da animação. O símbolo, a paleta global, as ondas e a geometria não mudaram. [Medições e limites da amostra](evidence/final-integration/native-zoom-contrast.json).

## Evidências e retomada

- [Exploração desktop](evidence/final-integration/screens/desktop.webp) · [Tablet](evidence/final-integration/screens/tablet.webp) · [Celular](evidence/final-integration/screens/phone.webp) · [Reflow a 320 px](evidence/final-integration/screens/reflow-400.webp).
- [Contexto de cabeça e pescoço](evidence/final-integration/screens/region-scenes.webp) · [Esqueleto](evidence/final-integration/screens/skeleton.webp) · [Músculos](evidence/final-integration/screens/muscular.webp).
- [Motoneurônio humano indisponível](evidence/final-integration/screens/step5.webp) · [Soma](evidence/final-integration/screens/step6.webp) · [Nucleossomo](evidence/final-integration/screens/step13.webp) · [DNA](evidence/final-integration/screens/step14.webp) · [Comparação HeLa](evidence/final-integration/screens/hela-focus.webp) · [Comparação rato](evidence/final-integration/screens/rato-camera.webp).
- [Caminhos em comum](evidence/final-integration/shared-files.txt) · [Smoke HTTP e integridade](evidence/final-integration/http-fi08.json) · [Registro de retomada](FINAL-INTEGRATION-PROGRESS.md).

`conflicts` revisou conflitos e contrato. `science` investigou índices oficiais do BodyParts3D e estudos Golgi. `performance` auditou a pipeline e encontrou o bloqueio da primeira prévia durante transições. `browserqa` executou E2E, acessibilidade e revisões de câmera. `arch_review` conferiu guardas, distribuição e o caso de prévias carregadas fora da visibilidade. A coordenação verificou a interseção real, o índice oficial 4.3, implementou as correções e reexecutou os portões. As revisões de leitura rodaram em paralelo. Os navegadores WebGL foram executados individualmente para reduzir disputa por GPU.

Para uma nova aprovação, os responsáveis avaliam a estética das prévias, o uso didático e as lacunas científicas acima. Os novos dados 4.3 são alvos de qualificação para a frente anatômica. A candidata segue com o corpo HRA. Nenhum dado foi incorporado ao candidato BodyParts3D a partir de outro referencial.

## Desempenho local em GPU física

Build de produção em Windows, Chromium com ANGLE D3D11 na RTX 3050 Laptop. Uma rodada por combinação, rede rápida local ou limitada a 10 Mbit/s, perfis frios e cache aquecido no mesmo perfil. O tempo começa na navegação ou na solicitação de troca animada. A primeira representação exige que o contêiner tenha saído da cobertura. A cobertura exige todos os nomes de objetos declarados no cenário, quando aplicável. A conclusão exige os GLBs integrais e a ausência de pendências. Os tempos são amostras destas condições, sem extrapolação para outras máquinas.

| Cena, rede e cache | Prévias | Primeira representação | Cobertura | Completo | Requisições GLB e transferência |
| --- | --- | --- | --- | --- | --- |
| Atlas, rápida, frio | Com | 1,16 s | 1,16 s | 1,65 s | 79 · 28,85 MB |
| Atlas, rápida, frio | Sem | 1,19 s | 1,40 s | 1,40 s | 50 · 26,29 MB |
| Atlas, rápida, quente | Com | 0,94 s | 0,94 s | 1,15 s | 79 · zero da rede |
| Atlas, rápida, quente | Sem | 0,83 s | 1,11 s | 1,11 s | 50 · zero da rede |
| Atlas, 10 Mbit/s, frio | Com | 1,24 s | 6,75 s | 25,39 s | 79 · 28,85 MB |
| Atlas, 10 Mbit/s, frio | Sem | 1,35 s | 23,36 s | 23,37 s | 50 · 26,29 MB |
| Atlas, 10 Mbit/s, quente | Com | 0,74 s | 1,10 s | 1,42 s | 79 · zero da rede |
| Atlas, 10 Mbit/s, quente | Sem | 0,94 s | 1,15 s | 1,15 s | 50 · zero da rede |
| Corpo HRA, 10 Mbit/s, frio | Com | 1,33 s | 2,97 s | 2,97 s | 2 · 2,31 MB |
| Corpo HRA, 10 Mbit/s, frio | Sem | 3,06 s | 3,06 s | 3,16 s | 1 · 2,12 MB |
| Troca animada para músculos, 10 Mbit/s, frio | Com | 1,27 s | 4,35 s | 18,51 s | 30 · 21,15 MB |
| Troca animada para músculos, 10 Mbit/s, frio | Sem | 5,27 s | 17,06 s | 17,07 s | 15 · 19,26 MB |

A cobertura do atlas frio a 10 Mbit/s chegou 3,46 vezes mais cedo com prévias, com cerca de 2,56 MB adicionais e 2,02 s a mais até o modelo completo. Após liberar os buffers das prévias, o atlas terminou com 727 geometrias ativas no renderer, contra 1.349 antes da correção e 727 com o carregamento direto. Isso mede geometrias, não bytes da VRAM. O heap JS amostrado nessa condição foi 112,8 MB com prévias e 93,9 MB sem prévias. Os dados de CPU das variantes podem permanecer no cache durante a sessão. A VRAM total da máquina inclui outros processos e não pode ser atribuída ao BioScale.

O atlas completo desenhou 3.415.252 triângulos nas duas estratégias. As medianas do arraste ficaram entre 30,7 e 31,5 ms nos ensaios do atlas. Não houve desenhos nos intervalos de repouso de 1,2 s. Para as 54 prévias, o manifesto compara 409.771 triângulos com 5.019.895 nos originais e os testes confirmam nomes, posição, materiais e envelope. Essa preservação sustenta a identificação inicial. A geometria final continua sendo o referencial para examinar detalhes. A avaliação estética da troca permanece aberta e a opção `NEXT_PUBLIC_BIOSCALE_PREVIEWS=off` permite comparar a mesma aplicação sem simplificação.

[Medição definitiva com prévias](evidence/final-integration/perf-final.json) · [Medição sem prévias](evidence/final-integration/perf-off.json) · [Reflow a 320 × 225](evidence/final-integration/zoom-fi08.json).

## Validação remota pelo GitHub Actions

O [CI de 7f2d0a6](https://github.com/yuuriic/bioscale/actions/runs/50062781445) encerrou a falha inicial descrita abaixo. O [CI de 34120a7](https://github.com/yuuriic/bioscale/actions/runs/50074827878) aprovou também a correção de contraste. Ambos os commits têm assinatura SSH verificada localmente e no GitHub.

- [Qualidade](https://github.com/yuuriic/bioscale/actions/runs/50074827878/job/154379595121) aprovou 1.268 testes em 89 suítes, TypeScript, ESLint e auditoria com zero vulnerabilidades reportadas.
- [Build e navegador](https://github.com/yuuriic/bioscale/actions/runs/50074827878/job/154379595942) aprovou 47 rotas e recursos, 257 GLBs com 219.504.388 bytes conferidos e cinco cenários axe sem violações detectadas. Houve verificações inconclusivas de contraste e de link inserido em texto na jornada. Os ensaios locais complementam a automação por amostragem.
- A ponta documental tem execução própria. Confirmar o SHA do [PR](https://github.com/yuuriic/bioscale/pull/1) com o [histórico da branch](https://github.com/yuuriic/bioscale/actions/workflows/final-integration.yml?query=branch%3Acodex%2Ffinal-integration-01-09). As contagens acima estão vinculadas aos commits identificados.

A branch isolada dispara [BioScale final integration](https://github.com/yuuriic/bioscale/actions/workflows/final-integration.yml?query=branch%3Acodex%2Ffinal-integration-01-09) por push. As duas filas usam runners Linux padrão, Node fixado e cache npm por lockfile. O primeiro job roda tipos, lint, suítes Vitest e auditoria. O segundo compila, serve 257 GLBs com checagem byte a byte, usa Chromium com WebGL por software e verifica navegação, jornada, reflow e axe. Artefatos ficam disponíveis por cinco dias. O runner automatizado verifica comportamento e integridade. A validação gráfica e as medições acima vêm da GPU física local.

O [Draft PR #1](https://github.com/yuuriic/bioscale/pull/1) reúne os checks da branch. No primeiro push, `22d8bef`, o [job de navegador e build](https://github.com/yuuriic/bioscale/actions/runs/50062139933/job/154335406564) passou. Vitest reportou uma expectativa de props desatualizada na fronteira de renderização. O teste agora exige `preview: false` no modelo definitivo e verifica `preview: true` no fallback. A [execução inicial](https://github.com/yuuriic/bioscale/actions/runs/50062139933) segue como histórico de regressão, e os checks da ponta devem ser consultados pelo SHA do commit no PR.
