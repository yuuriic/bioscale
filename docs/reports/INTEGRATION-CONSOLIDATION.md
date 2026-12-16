# BioScale • Consolidação dos Blocos 01–09

**16 de dezembro de 2026 · APPROVED_WITH_LIMITATIONS para avaliação técnica na prévia.**

A versão candidata reúne a recuperação dos Blocos 06–08, a recuperação científica SM01–SM10 e o checkpoint estável 09.1. A jornada de 14 etapas e o Explore usam os mesmos contratos de cena. O atlas, a superfície humana, os esquemas celulares e as reconstruções experimentais apresentam suas próprias referências. Revisão estética pelo proprietário e revisão científica especializada seguem pendentes.

## Prévia e controle de versão

- [Abrir o BioScale](http://127.0.0.1:3190/) · [Jornada Do corpo humano ao DNA](http://127.0.0.1:3190/guided/do-corpo-ao-dna) · [Comparação HeLa](http://127.0.0.1:3190/scientific/hela).
- Branch `codex/full-consolidation`, worktree `C:/Users/yuri_/.codex/worktrees/full-consolidation/BioScale`.
- `npm run dev -- --hostname 127.0.0.1 --port 3190`. Para o encaminhamento privado do VS Code, informe o hostname exato em `BIOSCALE_DEV_TUNNEL_HOST` antes de iniciar o servidor. O Next aceita apenas esse host adicional em desenvolvimento.
- [Endereço HTTPS privado do VS Code](https://fksv0qmw-3190.brs.devtunnels.ms/). O painel confirmou a visibilidade Privado na sessão que criou o túnel. O endereço redireciona visitantes anônimos para o login GitHub na página inicial, na jornada e no GLB testado. Após a interrupção, a sessão de encaminhamento no VS Code ficou sem confirmação de restabelecimento. A aplicação e os modelos foram validados de ponta a ponta em localhost. O teste do Next com o hostname configurado retornou 200 para essa origem e 403 para uma origem externa de controle. A validação autenticada via HTTPS segue pendente.
- Baseline `34a79e9`. A integração assinada `7a93be9840ee1c848fe2463bb79921c29accab9a` reuniu `887d94a` e `81ef1c9` da frente estável do 09.1. `main` permanece em `7ca4fcf93ccffb1569d71d6dec40c39f89aa021d`.
- Veja o SHA integral do checkpoint deste relatório com `git log -1 --format="%H %G? %GF" -- docs/reports/INTEGRATION-CONSOLIDATION.md`. Os checkpoints foram verificados com `git verify-commit` e assinatura SSH Ed25519 `SHA256:RLt75BJkZF2KziftTsp3rvrlGFrW5yTaUcqVTcl5YCI`.

| Checkpoint | Conteúdo |
| --- | --- |
| `3d691ff` · `69bf225` | Recuperação 06–08 e validação anterior |
| `3dd8274` · `493caac` | Recuperação científica SM01–SM10 |
| `2b02641` · `fce707e` · `34a79e9` | Segmentação HeLa, exploração celular e evidências |
| `7a93be9` · `5a690dc` | Integração 09.1, ondas aprovadas e registro de retomada |
| `91a1f0c` | Jornada contínua, pausa, histórico e links antigos |
| `07e6fe9` | Integração do 6KE9, comparações separadas e salvaguardas anatômicas |
| `9bce798` | Atualização pontual de semver e tipos de PNG na instalação limpa |
| `6461051` | Seleção, contexto biológico das escalas e conclusão durante a pausa |

## Estado por bloco

| Bloco | Verificação integrada |
| --- | --- |
| 01–02 | Grafo, registro de cenas, engine compartilhado e continuidade entre rotas passaram pela suíte. As cenas indisponíveis têm estado explícito. |
| 03 | Busca, destaque, visibilidade, isolamento, opacidade, restauração e navegação contextual no Explore. |
| 04 | Uma jornada com as 14 etapas estabelecidas, rolagem automática, pausa, retomada, saída na cena ativa, links diretos e histórico reversível. A continuação consulta relações do catálogo e evita ciclos. |
| 05–06 | Soma e núcleo esquemáticos, cromatina e cromossomo contextualizados, nucleossomo e DNA experimentais na experiência principal. HeLa e rato têm rotas de comparação explícita. |
| 07A–07E | Cenas HRA e BodyParts3D acessíveis, incluindo o esqueleto e o sistema muscular. A ficha informa os limites de cobertura e as trocas de referência. |
| 07F | Cache por URL, carga física condicionada à abertura de camadas, renderização em repouso, acessibilidade, falha de rede e restauração WebGL. |
| 08A–08E | Identidade, fundo original de ondas e controles de câmera do 09.1. Destaques e enquadramentos reavaliados com os modelos integrados. O diff em relação a `81ef1c9` preserva os arquivos das ondas. |
| 09–09.1 | Sistemas disponíveis marcados por padrão. Regiões e Cenas, ficha contextual, opacidade gradual, ação global e escalas pelo contexto de seleção. |
| 09.2 | **BLOCKED para integração**. A frente anatômica continua em implementação na worktree do Claude. |

[Roadmap](../ROADMAP.md) · [Relatório 06–08](BLOCKS-06-08-RECOVERY.md) · [Relatório visual](../design/VISUAL-EXPERIENCE.md) · [Registro da execução IC01–IC10](INTEGRATION-CONSOLIDATION-PROGRESS.md).

## Pesquisa e representações

| Representação | Classificação documental | Fundamento e limite |
| --- | --- | --- |
| Corpo HRA e atlas BodyParts3D 4.0 | APPROVED_WITH_LIMITATIONS | Malhas de referência com proveniência e cobertura por cena. O atlas masculino HRA e as cenas BP3D mantêm referenciais separados. As regiões válidas da fonte continuam disponíveis. Níveis de núcleo pulposo com nomes incompatíveis com a coordenada ficaram agrupados como discos intervertebrais, com os 22 discos preservados. [Human Reference Atlas](https://humanatlas.io/) · [BodyParts3D 4.0 e CC BY 4.0](https://dbarchive.biosciencedbc.jp/update_histories/180). |
| Motoneurônio espinal humano | BLOCKED | A etapa textual e a rota informam que o modelo está indisponível. Nenhum GLB é solicitado. A nova triagem AxoNet leu 7.158 entradas e 1.036 humanas. Os filtros por região espinal e tipo celular motor retornaram zero candidatos. Esta busca cobre o manifesto e complementa as buscas documentadas nas missões anteriores. [AxoNet](https://huggingface.co/datasets/broadinstitute/axonet-neuromorpho-dataset/blob/main/data/curated_manifest.jsonl). |
| Motoneurônio NMO_32021 | APPROVED_WITH_LIMITATIONS para comparação e REJECTED como substituto humano | Motoneurônio lombar experimental de rato Wistar, com axônio parcial. Conversão anterior de µm para mm com crédito e unidade da fonte. Arquivo acessível pela comparação com rótulo de espécie. A reconstrução de Hu et al. é de camundongo e também foi descartada para a sequência humana. [NeuroMorpho.Org](https://neuromorpho.org/neuron_info.jsp?neuron_name=Alvarez-Control-Cell-1) · [Hu et al.](https://doi.org/10.1186/s13619-025-00231-3). |
| Soma, membrana, núcleo, nucléolo, cromatina e organelas do esquema | APPROVED_WITH_LIMITATIONS | Representações didáticas declaradas, sem continuidade espacial experimental. O núcleo e as camadas permitem seleção de estruturas. Ribossomos e retículo rugoso são ilustrativos. |
| Cromossomo condensado | APPROVED_WITH_LIMITATIONS como esquema de divisão, REJECTED como estado usual de neurônio maduro | A etapa contextualiza condensação e mantém o caminho de volta à cromatina. |
| Lisossomos, peroxissomos, retículo liso e citoesqueleto | BLOCKED para nova representação neste escopo | Os dados qualificados do campo experimental e o roadmap atual sustentam os recortes já entregues. Candidatos de outra amostra exigem contexto e qualificação próprios. |
| Comparação HeLa jrc_hela-2 | APPROVED_WITH_LIMITATIONS | Amostra humana de linhagem tumoral. FIB-SEM e segmentação automática COSEM, CC BY 4.0, quatro superfícies e 700 cortes de sete classes. Cortes e malhas compartilham a transformação de coordenadas. Limites de segmentação e escala em µm visíveis. [Coleção Janelia COSEM](https://registry.opendata.aws/janelia-cosem/). |
| Nucleossomo telomérico e DNA 6KE9 | APPROVED_WITH_LIMITATIONS | Difração de raios X, resolução de 2,22 Å, histonas humanas recombinantes e 145 pares de bases de DNA telomérico reconstituídos em laboratório. As duas vistas reutilizam a mesma geometria do DNA. Na etapa 14, ocultar as histonas mantém a conformação ligada. Arquivo versionado e hashes em [scripts/assets/6ke9.mjs](../../scripts/assets/6ke9.mjs). [PDB 6KE9](https://www.rcsb.org/structure/6KE9) · [Soman et al.](https://doi.org/10.1093/nar/gkaa289) · [Política CC0 do wwPDB](https://www.wwpdb.org/about/usage-policies). |
| 1KX5, 355D e reconstruções substituídas | REJECTED para a sequência atual | Os arquivos históricos ficam fora do catálogo principal. Rotas históricas ativas apontam para a representação vigente e foram verificadas em HTTP. |

O inventário registra 32 cenas Explore, 112 GLBs ativos no catálogo principal e 203 arquivos GLB versionados ao todo, incluindo variantes, arquivos históricos e comparações. [Inventário JSON](../anatomy/global-inventory.v1.json) · [Qualificação e transformações celulares](CELLULAR-SUBCELLULAR-RECOVERY.md) · [Proveniência molecular e candidatos descartados](SCIENTIFIC-MODEL-RECOVERY.md).

## Correções e portões

- A revisão encontrou histórico de busca que sugeria um sistema digestivo ao abrir um neurônio, seleção persistente ao voltar à escala da própria cena, relação inversa inadequada entre mitocôndria e telômero e conclusão visível ao rolar com a jornada pausada. Os dois testes de regressão científica e contextual reproduziram os defeitos antes da correção. O navegador confirmou a seleção e a pausa depois do checkpoint.
- Além do diagnóstico de lateralidade e dos discos, as verificações geométricas confirmaram 145 posições C4′ por fita do 6KE9, alinhamento de DNA e histonas, objetos selecionáveis e visibilidade do realce nas duas vistas. O comparativo animal ficou isolado. O motoneurônio indisponível deixou de oferecer câmera inerte.
- `npm ci` instalou 393 pacotes com Node 24.19.0 e npm 11.17.0 a partir do lockfile. `npm ls` passou. `npm audit` e `npm audit --omit=dev` passaram com zero vulnerabilidades após atualizar semver para 6.3.2 e 7.8.6. [Aviso GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6).
- 1.248 testes passaram em 84 arquivos. TypeScript da aplicação, do domínio e da prévia científica, ESLint e build de produção passaram. A compilação gerou 49 saídas. As 47 rotas e recursos públicos responderam conforme esperado, os quatro destinos inválidos retornaram 404 e os 203 GLBs corresponderam byte a byte aos arquivos e à política de cache.
- Navegador local, com GPU física, verificou as 14 etapas, os dois endereços históricos, a abertura das cenas musculares e esqueléticas, restauração da visualização, seleção da medula, avisos, os sete tipos de corte HeLa e recuperação após falha de download e perda do contexto WebGL. O teste axe-core 4.10.3 cobriu 15 combinações de página ou viewport e retornou zero violações nas regras WCAG 2.0 e 2.1 A/AA selecionadas. A inspeção visual cobriu larguras de 320 a 1440 px. Permanecem verificações manuais indicadas pelo axe, especialmente contraste e contexto dos links. Validação com leitores de tela e dispositivos físicos de outras classes segue pendente.
- Checkpoints assinados, árvore conferida, arquivos temporários fora do commit. A avaliação foi local e usou o cache de assets e os padrões do navegador. O aviso de descontinuação de `THREE.Clock` vem da pilha de renderização. ESLint 9 sinalizou fim do suporte no npm. Ambos ficam registrados para atualização coordenada.

## Desempenho e carregamento

Medição com a build de produção local em Windows e Chrome, ANGLE D3D11, RTX 3050 Laptop de 4 GiB. Três execuções com perfil isolado. Os dados brutos incluem uma execução de 32,14 s ao primeiro desenho que coincidiu com a inicialização do VS Code e o processamento em paralelo. Sem atribuição causal confirmada, o valor fica registrado. As duas execuções restantes ficaram em 0,94 e 0,99 s.

| Indicador | Entrega anterior 09D/09E | Candidata |
| --- | --- | --- |
| GLBs requisitados ao abrir o corpo | 28 | 1 GLB da superfície. Sistemas continuam visíveis na configuração. |
| Volume inicial | 12,17 MB | 2,12 MB, redução de cerca de 83% em relação à entrega anterior |
| GLBs e volume com pele transparente | Carga física já iniciada na abertura | 28 URLs únicas e 12,16 MB no total, incluindo a superfície |
| Resposta visual da pele | Sem amostra equivalente | 33–72 ms. Primeira estrutura interna aos 448–473 ms e conjunto aos 654–699 ms, após mudar a opacidade |
| Segundo acesso às estruturas na mesma página | Sem amostra equivalente | 21–24 ms, com cache e sem novas requisições GLB |
| Intervalo mediano entre desenhos em rotação, pele transparente | 22,3 ms | 31,3–31,7 ms, p95 33,7–45,6 ms, 95 intervalos por execução. O ensaio atual usa arraste automatizado e a comparação direta depende de condições reproduzíveis. |
| Desenhos em repouso | Sem amostra equivalente | Zero em janelas de 1,5 s com pele opaca e transparente |

A primeira abertura de camadas tem uma espera mensurável mesmo em localhost. A superfície responde antes e as estruturas entram à medida que ficam prontas. O ensaio atual documenta a possibilidade de atraso perceptível e não valida latência em rede lenta. O cache HTTP imutável protege arquivos versionados, e o loader evita requisições repetidas. O cancelamento libera downloads sem consumidores. A memória JS observada em um ensaio foi cerca de 55 MB. O consumo de RAM e VRAM por cena permanece sem aferição isolada, pois as amostras do sistema incluem outros processos. Pressão de memória, comportamento móvel e redes limitadas continuam critérios para o 09.2.

## Evidências

- [Corpo, camada opaca](evidence/integration-consolidation/screens/home.webp) · [Camadas internas](evidence/integration-consolidation/screens/internal.webp) · [Regiões](evidence/integration-consolidation/screens/regions.webp) · [Cenas](evidence/integration-consolidation/screens/scenes.webp) · [Medula selecionada](evidence/integration-consolidation/screens/medula.webp).
- [Esqueleto](evidence/integration-consolidation/screens/skeleton.webp) · [Músculos](evidence/integration-consolidation/screens/muscle.webp) · [Celular](evidence/integration-consolidation/screens/phone.webp).
- [Etapa 5](evidence/integration-consolidation/screens/step5.webp) · [Etapa 6](evidence/integration-consolidation/screens/step6.webp) · [Nucleossomo](evidence/integration-consolidation/screens/step13.webp) · [DNA](evidence/integration-consolidation/screens/step14.webp) · [HeLa](evidence/integration-consolidation/screens/hela-nucleus.webp).
- [Jornada](evidence/integration-consolidation/journey.json) · [Responsividade](evidence/integration-consolidation/responsive.json) · [Controles](evidence/integration-consolidation/controls.json) · [HTTP e assets](evidence/integration-consolidation/http.json) · [Recuperação WebGL](evidence/integration-consolidation/fault.json) · [Métricas 1](evidence/integration-consolidation/performance.json), [2](evidence/integration-consolidation/repeat.json) e [3](evidence/integration-consolidation/recheck.json).

## Coordenação, pendências e retomada

- `journey` recuperou fluxo e aliases. `audit` investigou anatomia, lateralidade, discos e integração. `molecular` iniciou a migração científica antes da interrupção. `geometry` confirmou as novas coordenadas e passou em 82 verificações focadas. `independent` revisou proveniência, risco mitocondrial e controles. `final_review` encontrou os quatro defeitos de contexto e jornada corrigidos. A coordenação conferiu os dados AxoNet, executou a validação integrada e revisou os checkpoints.
- Auditorias de leitura e testes focados rodaram em paralelo com atividades independentes. O build, a suíte e o navegador receberam limites conforme RAM e GPU. Perfis temporários de navegador e servidor de produção 3191 foram encerrados. Os registros brutos e scripts usados nos testes ficam no diretório de evidências da execução no workspace.
- O 09.2 seguia com 33 alterações locais no checkout do Claude, HEAD `81ef1c9`. O [inventário de sobreposição](evidence/integration-consolidation/overlap-09-2.txt) registra 11 caminhos comuns. Painéis, navegação de escala, conteúdo cromatina/nucleossomo e ensaios da jornada têm conflitos semânticos prováveis. O catálogo e o grafo são contratos compartilhados. [Inventário de arquivos em relação a main](evidence/integration-consolidation/files.tsv).
- O 09.1 ainda expõe créditos no bloco expansível da ficha e um percurso compacto dentro do painel. O [checkpoint visual](../design/VISUAL-EXPERIENCE.md) registra esses pontos para reconciliar com a frente 09.2, que trabalha no mesmo painel.
- Quando houver liberação do 09.2, confira a seleção final da superfície, direitos de redistribuição e contratos. Em seguida, reconcilie catálogo, relações de escala e fichas, preserve os links históricos e reprocesse evidências das 14 etapas. Reavalie disponibilidade das camadas em rede limitada e memória por cena antes de aprovar a nova anatomia.
- Motoneurônio experimental humano exige dados com espécie, tipo celular, escala, metodologia e licença verificáveis. A revisão científica especializada deve abranger relações, didática e limites documentados. O proprietário avalia a estética da candidata e eventual seleção da base anatômica. A entrega permanece na branch candidata, com o Bloco 10 fora deste checkpoint.
