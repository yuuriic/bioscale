# Pacote D · Decisões do proprietário (Bloco 10)

Tudo o que só o proprietário pode decidir está aqui, num lugar só. Cada item traz a situação atual, as
opções e o que acontece se nada for decidido. Nenhuma decisão foi tomada em nome do proprietário.

Para responder: preencha a coluna "Decisão" (ou responda pelo código, por exemplo "D-02: opção B").

## Resumo

| Código | Assunto | Urgência | Bloqueia |
|---|---|---|---|
| D-01 | Avaliação visual da versão consolidada | antes da homologação | Marco C |
| D-02 | Prévias de carregamento | antes da homologação | Marco C |
| D-03 | Candidato BodyParts3D | sem pressa | nada; continua BLOCKED |
| D-04 | Critérios de aceite | antes dos testes | Marcos B e C |
| D-05 | Metas e amostragem | antes dos testes | Marco B |
| D-06 | Acesso de celulares e leitores de tela | antes dos testes | Marco B (acessibilidade) |
| D-07 | Lateralidade de dois músculos | depois do especialista | nada |
| D-08 | Convite a especialistas e participantes | antes dos testes | Marco B |
| D-09 | Amostra da revisão científica | junto com D-08 | Marco B (ciência) |
| D-10 | Enquadramento ético da avaliação educacional | antes de recrutar | Marco B (educação) |
| D-11 | Sugestões que mudariam decisões aprovadas | depois dos testes | nada |
| D-12 | Pull Request do Bloco 10 | agora | revisão do código |

## D-01 · Avaliação visual da versão consolidada

**Situação.** O Bloco 10 não mudou a aparência. As mudanças de interface foram de semântica (uma região
nomeada, um anúncio curto, a mensagem da câmera e o destino do foco), sem efeito visual. As 32 cenas estão em
[`A-revisao-cientifica/capturas/`](A-revisao-cientifica/capturas/).

| Verificar | Onde |
|---|---|
| Logo, identidade teal, fundo gelo, linhas onduladas originais | qualquer página |
| Camadas ligadas por padrão; controle de transparência da pele | `/explore/human` |
| Abas Sistemas, Regiões e Cenas; painel científico simplificado | qualquer cena |
| Escala de 7 níveis; barra inferior com 5 controles | qualquer cena |
| Jornada "Do corpo humano ao DNA", 14 etapas | `/guided/do-corpo-ao-dna` |

**Opções.** Aprovar · aprovar com ajustes (listar) · não aprovar.
**Sem decisão:** "Experiência visual" fica PENDING_REVIEW.

| Decisão | Data |
|---|---|
| | |

## D-02 · Prévias de carregamento

**Situação.** Eram 54 prévias. A avaliação geométrica ([`PREVIAS.md`](A-revisao-cientifica/PREVIAS.md))
mostrou que 4 esquemas celulares perdiam a forma que ensinam: poros do envelope nuclear sem abertura, fibra da
cromatina partida em tiras (núcleo e cromatina interfásica) e ribossomos do retículo rugoso sumindo. Essas 4
foram retiradas por **erro comprovado de representação**. As outras 47 prévias anatômicas ficaram como
estavam: em 95% das amostras, a superfície fica a menos de 2% da diagonal da estrutura. Hoje são 50 arquivos
de prévia, 47 em uso.

Medição herdada (10 Mbit/s, cache frio): primeira representação 1,24 s com prévias e 1,35 s sem; cobertura
das estruturas 6,75 s com e 23,36 s sem; carga completa 25,39 s com e 23,37 s sem. A retirada das 4 prévias
não foi medida de novo; a estimativa é de até ~0,4 s a mais em cada um desses esquemas.

**Opções.**
A. Manter as 47 e a retirada das 4 (situação atual).
B. Manter as 47, retirar as 4 e pedir ao especialista que confirme as 47 (QA4).
C. Retirar todas as prévias.
D. Restaurar as 4 (não recomendado: a forma fica errada durante o carregamento).

**Sem decisão:** fica a opção A, de forma provisória.

| Decisão | Data |
|---|---|
| | |

## D-03 · Candidato BodyParts3D

**Situação.** Continua **BLOCKED** e fora da aplicação. O Bloco 10 não trouxe evidência nova para promovê-lo.
O HRA segue como referência principal. A auditoria confirmou que nenhuma cena mistura HRA e BodyParts3D
([`AUDITORIA-ANATOMICA.md`](A-revisao-cientifica/AUDITORIA-ANATOMICA.md)).

**Opções.** Manter bloqueado · pedir avaliação anatômica específica do candidato · descartar.
**Sem decisão:** segue bloqueado.

| Decisão | Data |
|---|---|
| | |

## D-04 · Critérios de aceite (proposta)

Proposta, para aceitar, mudar ou recusar item a item.

| Área | Critério proposto |
|---|---|
| Ciência | Nenhum achado **crítico** ou **alto** em aberto nos itens de prioridade 1 e 2. Todos os itens de prioridade 1 com parecer de especialista da área. Achados médios com correção ou com limitação declarada na interface. |
| Ciência | Cobertura registrada: perguntas QA, QC e QM respondidas; 19 cenas percorridas; amostra de prioridade 3 conferida. |
| Acessibilidade | Nenhuma barreira **crítica** ou **alta** em aberto nas tarefas T01 a T16 do [Pacote B](B-acessibilidade/README.md), com NVDA ou Narrator no Windows e VoiceOver no iPhone. Linhas da matriz não testadas declaradas como "não testado", sem contar como aprovação. |
| Acessibilidade | Axe sem violações WCAG 2.2 A/AA nas páginas verificadas pelo CI (situação atual: zero). |
| Educação | Nenhum obstáculo **crítico** na jornada na rodada 1, ou corrigido e verificado na rodada 2. Professores sem achado de conteúdo alto em aberto. |
| Educação | Resultados pré/pós relatados só como descrição, sem conclusão sobre aprendizagem. |

| Decisão | Data |
|---|---|
| | |

## D-05 · Metas e amostragem (proposta)

| Avaliação | Proposta | Base | Onde |
|---|---|---|---|
| Estudantes, rodada 1 | 8 a 12 sessões | estudos de descoberta de problemas de usabilidade; não é cálculo estatístico | [Pacote C](C-avaliacao-educacional/PROTOCOLO.md), seção 9 |
| Estudantes, rodada 2 | 5 a 8 sessões, depois das correções | verificar correções | idem |
| Professores | 5 a 8, com as áreas da jornada cobertas | cobertura de conteúdo | idem |
| Leitores de tela | ao menos 1 pessoa por combinação prioritária da matriz; usuários experientes, se possível | qualidade do resultado | [Pacote B](B-acessibilidade/MATRIZ.md) |
| Revisão científica | 1 especialista por área (anatomia, celular, molecular), no mínimo | áreas do conteúdo | [Pacote A](A-revisao-cientifica/METODOLOGIA.md) |

**Sem decisão:** não há testes nem recrutamento.

| Decisão | Data |
|---|---|
| | |

## D-06 · Acesso de celulares e leitores de tela

| Código | Assunto | Opções | Sem decisão |
|---|---|---|---|
| D-06a | Como o iPhone e o Android abrem o BioScale de teste (hoje só em `127.0.0.1:3260`, dentro do computador) | A. rede local privada, com a porta liberada só nela, durante o teste · B. ponto de acesso do próprio iPhone · C. túnel externo (não recomendado: equivale a publicar). Detalhes no [Pacote B](B-acessibilidade/README.md#como-o-celular-alcança-o-computador-p1). | celulares não testados |
| D-06b | Instalar NVDA e Firefox neste computador | instalar só para o teste · usar outro computador · registrar "não testado" | NVDA não testado; Narrator e Edge existem |
| D-06c | macOS e Android | emprestar · convidar quem tem · "não testado" | não testados |
| D-06d | Gravação de tela ou áudio | sem gravação (padrão) · só tela, com consentimento escrito | sem gravação |

Há uma sessão única, de 60 a 75 minutos com uma pausa, no iPhone 15 do proprietário. Ela reúne os testes do
aparelho ([`ROTEIROS-DISPOSITIVOS.md`](B-acessibilidade/ROTEIROS-DISPOSITIVOS.md)).

| Decisão | Data |
|---|---|
| | |

## D-07 · Lateralidade do flexor curto do polegar e do constritor médio da faringe

**Situação.** Nos arquivos originais do BodyParts3D, a malha que os metadados chamam de "esquerda" fica toda
do lado direito, e vice-versa. Os outros 313 pares da mesma fonte seguem a convenção. Hoje a interface mostra
"Lateralidade não confirmada" nos dois pares e mantém os identificadores da fonte (decisão do Bloco 08).

**Opções.** Manter o aviso · depois do parecer (QA2), trocar o vínculo entre nome e malha, citando a evidência.
**Sem decisão:** fica o aviso.

| Decisão | Data |
|---|---|
| | |

## D-08 · Convite a especialistas e participantes

Nenhum contato externo foi feito. Convidar especialistas, estudantes, professores ou usuários de leitor de
tela depende de autorização.

| Decisão | Data |
|---|---|
| | |

## D-09 · Amostra da revisão científica

Proposta: prioridade 1 e 2 completas (62 itens), 19 cenas percorridas e 66 itens de prioridade 3 sorteados
com semente fixa ([`METODOLOGIA.md`](A-revisao-cientifica/METODOLOGIA.md)).
**Opções.** Aceitar · ampliar a amostra · revisar o atlas inteiro.

| Decisão | Data |
|---|---|
| | |

## D-10 · Enquadramento ético da avaliação educacional

**Situação.** Não há protocolo submetido, aprovação ética nem dispensa declarada. Se houver intenção de
publicar, apresentar em evento, usar em TCC ou generalizar, a atividade é pesquisa com seres humanos e deve
passar pelo sistema CEP/Conep **antes** da coleta (CNS 466/2012 e 510/2016). Se for só avaliação interna de
produto, ainda valem consentimento, minimização de dados e a LGPD. O enquadramento deve ser confirmado com o
CEP da instituição ([`PROTOCOLO.md`](C-avaliacao-educacional/PROTOCOLO.md), seção 10).

**Opções.** Avaliação interna, com consulta ao CEP · pesquisa, com submissão · adiar.

| Decisão | Data |
|---|---|
| | |

## D-11 · Sugestões que mudariam decisões aprovadas

Registradas, não implementadas. A recomendação é esperar os testes.

| Ref. | Decisão vigente | Sugestão | Origem |
|---|---|---|---|
| S1 | Barra inferior única, 5 controles | Oferecer aproximar e girar por botão, para quem não arrasta, não pinça e não usa teclado (WCAG 2.5.1 e 2.5.7) | Pacote B, DP1 |
| S2 | Ordem atual: modelo antes do cabeçalho; painéis fora de `main` | Reordenar o documento (pode mudar a disposição visual) | Pacote B, H4 |
| S3 | Desvio do cromossomo condensado na jornada | Só acrescentar ao texto que um motoneurônio maduro normalmente não se divide; ou retirar o desvio | Pacote C, D15; especialista (QC2) |
| S4 | ID `corpo-celular-reconstruido` preservado | Trocar o ID, com redirecionamento | Pacote C, D10 |
| S5 | Cromatina no nível molecular | Mudar o nível ou o rótulo da escala | Pacote C, D14 |
| S6 | Título "Do corpo humano ao DNA" | Indicar que o DNA vem de outra estrutura; ou definir telômero no texto | Pacote C, D18 |
| S7 | Camadas do corpo ocultas nas etapas 1 e 2 | Mostrar as camadas, ou ajustar o texto "Torne a pele transparente para vê-los" | Pacote C, D02 |
| S8 | Esquema do tecido com geometria fixa | Mudar a disposição da substância cinzenta e branca, ou só o texto | Pacote C, D05; especialista (QC4) |
| S9 | Ficha lista os sistemas do percurso | Não listar sistemas para estruturas presentes em todas as células (nucleossomo, DNA) | Auditoria anatômica, AN15 |

| Decisão | Data |
|---|---|
| | |

## D-12 · Pull Request do Bloco 10

**Situação.** A branch `claude/block-10-validation` está publicada, com commits assinados e CI verde. A Pull
Request em rascunho (base `codex/final-integration-01-09`) não foi aberta: o navegador de trabalho não tem
sessão no GitHub e a ferramenta `gh` não está instalada. Endereço para abrir:
<https://github.com/yuuriic/bioscale/compare/codex/final-integration-01-09...claude/block-10-validation?expand=1>

**Opções.** Abrir você mesmo pelo endereço · entrar no GitHub no navegador do aplicativo para que a PR seja
aberta em rascunho. Não há deploy automático configurado para essa branch.

| Decisão | Data |
|---|---|
| | |
