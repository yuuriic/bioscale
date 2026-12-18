# Acessibilidade e compatibilidade

O histórico de verificações abaixo cobre versões até 09.1. Para a candidata integrada de 17/12/2026, use a seção 09.2, os roteiros atualizados e o [relatório final](reports/FINAL-INTEGRATION-01-09.md). O Bloco 10.2 tem seção própria e um [pacote de testes reais](evaluation/B-acessibilidade/README.md). A referência é a WCAG 2.2, nível AA.

**O que este documento não afirma.** Não há conformidade integral com a WCAG: a auditoria foi
automática, com inspeção visual, e nenhum teste foi feito com leitor de tela nem com pessoas com
deficiência. Também não há compatibilidade comprovada com aparelhos físicos, Firefox ou Safari.

## O que foi verificado

| Critério | Como | Resultado |
| --- | --- | --- |
| Teclado (2.1.1, 2.1.2) | teclas reais em todas as listas de estruturas de todas as cenas | 178 listas, em desktop, celular emulado e Edge |
| Alternativa ao gesto (2.5.1, 2.5.7) | botões de girar, aproximar e mover | todos movem a câmera, por teclado e toque |
| Ordem e permanência do foco (2.4.3) | cada comando que remove o próprio controle | o foco vai ao vizinho ou ao título |
| Foco visível e não encoberto (2.4.7, 2.4.11) | 36 páginas em cinco condições, com zoom de 400% | nenhum foco encoberto |
| Contraste (1.4.3) | axe e medida de pixels na imagem da tela | nenhum texto abaixo de 4,5:1, com o modelo atrás |
| Alvo (2.5.8) | todo controle de 36 páginas | nenhum abaixo de 24 px sem exceção prevista |
| Nome, função e valor (4.1.2, 2.5.3) | axe e nome calculado | todos com nome, que começa pelo texto visível |
| Reflow e espaçamento de texto (1.4.10, 1.4.12) | 320 px de largura e espaçamento da norma | sem rolagem horizontal nem corte |
| Mensagens de estado (4.1.3) | `role="status"` e `aria-live` | carregamento, falha, etapa e estrutura |
| Movimento (2.3.3) | `prefers-reduced-motion` | trocas imediatas e ondas paradas |
| Conteúdo sem o modelo (1.1.1) | WebGL desligado | painel, textos e jornadas funcionam |

Até o Bloco 09.2, o axe apontava em todas as páginas só `region`, que é recomendação e não critério da
WCAG. Desde o Bloco 10.2, a vista 3D é uma região nomeada e o axe não aponta nada (seção 10.2).

### Corrigido no Bloco 07F

Alvos pequenos; nomes acessíveis que não continham o texto do botão; cabeçalho ilegível sobre o
modelo no celular; foco perdido em Voltar, Ocultar, Mostrar, Limpar seleção e Explorar; câmera
acessível só por gesto; cartão rolável sem foco; Canvas sem nome; página inteira perdida sem WebGL;
listas que passavam da borda do painel com texto espaçado; topo do modelo escondido pelo cabeçalho no
celular em pé; modelo que sumia depois de uma falha da placa de vídeo, até a próxima interação; e, na
página 404, texto desatualizado e ilegível sobre o modelo.

### Design System e BioWave (Bloco 08B)

O produto recebeu novas cores, letra e botões, com os mesmos textos, nomes acessíveis e ordem de foco.
Os ensaios da tabela acima foram refeitos.

O catálogo foi verificado à parte, nos dois temas: axe, alvos, foco e reflow em dez tamanhos, de 320 a
1920 px, com zoom de 400%, celular deitado e espaçamento de texto; e o teclado de cada componente no
Chrome e no Edge. No alto contraste do Windows, controles, estados e foco continuam visíveis, e o
BioWave some.

| | Claro | Escuro | Mínimo |
| --- | ---: | ---: | ---: |
| Texto, no pior fundo | 7,8 | 6,5 | 4,5 |
| Texto secundário | 5,3 | 6,7 | 4,5 |
| Texto sobre a ação principal | 6,0 | 8,0 | 4,5 |
| Borda de campo e de botão | 3,5 | 4,0 | 3 |
| Anel de foco | 4,6 | 7,5 | 3 |

O BioWave é decorativo: está fora da árvore de acessibilidade, não recebe foco nem eventos, e fica
imóvel com movimento reduzido, em telas de toque e com a aba em segundo plano.

### Ondas e iluminação na experiência (Bloco 08C)

As ondas passaram a ficar atrás do modelo. Continuam decorativas: fora da árvore de acessibilidade, sem
foco e sem eventos. Para quem usa teclado ou leitor de tela:

- **Movimento reduzido** deixa as ondas paradas, e a mudança da preferência vale na hora.
- **O cabeçalho e os textos das jornadas** ganharam um fundo próprio, que se desfaz nas bordas, para
  não depender do que passa atrás.
- Do 08C.1 ao 09, um interruptor "Ondas no fundo" as desligava. Saiu no 09.1: as ondas são parte da
  identidade e não informam nada.

O contraste foi medido na imagem final da tela, já com o modelo e as ondas, na abertura, com todas as
camadas e de perto. O método anterior lia só o desenho do modelo e não enxergaria as ondas.

A iluminação nova não muda nenhum texto. No modelo, ela deixa mais claro o contorno em quase todas as
cenas: a fração da borda com 3:1 contra o fundo caiu de 78% para 73%. Nenhuma informação depende só
desse contorno, e os nomes estão sempre no painel. Detalhes em
[VISUAL-DEPTH.md](rendering/VISUAL-DEPTH.md).

### Destaque, câmera e enquadramento (Bloco 08C.5 e 08C.6)

- **A seleção não depende só da cor.** Cor e contorno no modelo; nome, resumo e o que foi destacado no
  painel, numa região viva.
- **Todo enquadramento tem botão.** "Enquadrar", seis vistas, "Voltar à vista de antes" e "Restaurar câmera":
  botões nativos, com nome.
- **A câmera diz o que fez** (`role="status"`): "Estrutura enquadrada, mas coberta por outras. Torne
  transparente ou oculte uma camada para vê-la."
- **A vista em palavras.** "Vista anterior e lateral esquerda", para quem não vê a bússola. Uma nota
  explica que esquerda e direita são as do corpo mostrado.
- **A bússola** é uma imagem com nome, sem foco e sem cliques.
- **Os quadros de vistas, movimentos e escalas** abrem por Enter, fecham por Esc e devolvem o foco ao botão.
- **"Ver de perto"**, no rótulo da seleção, leva o foco ao título da estrutura: o rótulo some com a troca.
- **Movimento reduzido:** todo enquadramento é imediato.
- **Selecionar não move a câmera**, e mudar camadas também não.
- **Histórico esgotado:** "Voltar à vista de antes" se desabilita, e o foco vai ao botão vizinho.

Os controles novos foram percorridos com teclas reais no Chrome, em desktop e celular emulado, e no Edge.
O **zoom real de 400%** do navegador, numa janela de 1280 px, foi verificado em quatro páginas, no Chrome
e no Edge: sem rolagem horizontal, com o foco à vista, e a vista posterior acionada por teclado. Com 316 por
232 px úteis, o modelo aparece inteiro entre o cabeçalho e o painel, que dividem a tela (Bloco 09). A bússola não aparece ali: a vista fica em palavras, em "Vistas e
movimento".

### Interface consolidada (Bloco 09.1)

- **Busca de estruturas**, uma região `search` com campo rotulado. O total de resultados é anunciado
  (`role="status"`), Esc limpa, e cada resultado é um botão que diz se a estrutura está em outra cena.
- **Escolher um resultado** leva o foco à ficha; no celular, também à aba dela.
- **A ficha** tem títulos na ordem certa, e as seções são `details` nativos.
- **"Tentar novamente"** tira o próprio botão da tela: o foco passa à mensagem de carregamento.
- **"Ocultar" e "Isolar"** mantêm o foco no mesmo controle.
- **Nada se move sozinho** em repouso: as ondas só respondem ao cursor.

### Exploração contextual (Bloco 09.2)

- **Abas "Explorar por"** (Sistemas, Regiões, Cenas) são um grupo de rádios nativo, com legenda; as setas
  trocam de aba. No celular, uma fileira só (Estrutura, Sistemas, Regiões, Cenas) faz o mesmo.
- **Escolher uma região** é um botão com `aria-pressed`; abrir a lista dela é outro botão, separado. O aviso
  "Em foco" traz "Sair do foco", e a mudança é anunciada pela região de status da câmera.
- **"Carregando…"** aparece na linha do sistema que ainda chega, em texto, e não só por cor.
- **Barra de escalas:** cada passo diz o nome e o estado no título; os indisponíveis são texto, não botões, e
  dizem por quê. Quando há vários destinos, o botão diz quantos ("Órgão: escolher entre 8 cenas").
- **Câmera:** um grupo rotulado "Câmera" com cinco botões, todos com nome acessível e dica. Sem menus.
- **Modelo pelo teclado:** a vista 3D é focável (`role="group"`, contorno visível no foco) e descreve as
  teclas por `aria-describedby`: setas giram, Shift e setas movem, mais e menos aproximam. As teclas só agem
  com a própria vista em foco, sem Alt, Ctrl ou Cmd.

### Candidata consolidada 01–09.2

Na [medição de fechamento](reports/evidence/final-integration/native-zoom-contrast.json), o zoom nativo de 400% e o reflow emulado foram ensaios separados. O nome do produto e o link de retorno das duas comparações ganharam contraste sobre as ondas. A câmera tem cinco ações de enquadramento e orientação. Os comandos incrementais usam o teclado na vista 3D ou gestos. Os resultados dos antigos botões de movimento na tabela histórica não demonstram a cobertura atual de alternativas de gesto.

### Bloco 10.2 · auditoria e correções

Feito por automação (Chrome com Playwright, axe-core 4.14.1) e medida de pixels. **Não é teste com
tecnologia assistiva nem com pessoas**: esses testes estão preparados no
[Pacote B](evaluation/B-acessibilidade/README.md) e ainda não foram feitos.

| Verificação | Resultado |
| --- | --- |
| axe, regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas, 8 páginas × 2 larguras (1440 e 390 px) | 0 violações |
| Itens "incompletos" do axe (contraste sobre o modelo e as ondas) | resolvidos por medida de pixels: 1.768 medidas em 7 páginas × 3 larguras, nenhuma abaixo de 4,5:1, a menor 4,94:1 |
| CI | o axe do CI passou a incluir as regras WCAG 2.2 AA (`wcag22aa`) e confere o foco depois da busca |

| Problema encontrado | Critério | Correção |
| --- | --- | --- |
| A 320 px, escolher um resultado de busca deixava o foco no corpo da página, porque o título do painel estava oculto | 2.4.3 | O foco só vai a um elemento visível |
| Escolher um resultado levava o foco ao título "Explorar", não à ficha, como este documento dizia | 2.4.3 | O foco vai ao título da ficha, a 1440 e a 320 px |
| A ficha inteira era região viva: a cada seleção, e a cada seta numa lista de estruturas, o leitor podia reler tudo | 4.1.3 | Um status curto anuncia nome e classificação; a ficha fica logo abaixo |
| A vista 3D e a bússola ficavam fora de qualquer região da página | boa prática (`region`) | A vista é a região "Modelo 3D", sem efeito visual |
| "Restaurar câmera" anunciava "Visualização restaurada." | 4.1.3 | Anuncia "Câmera restaurada." |
| Na troca de cena com o foco no modelo (por exemplo, no voltar do navegador), a vista perdia `tabindex` e o foco caía no corpo da página | 2.4.3 | A vista segue focável e nomeada durante a troca; só as teclas esperam a cena assentar |
| O modelo focável era anunciado duas vezes: grupo e imagem com o mesmo nome "Visualização 3D: ..." | 1.3.1 | Com o grupo, a imagem sai da árvore de acessibilidade; sem ele (jornada), a imagem nomeada fica |
| Na página 404, o painel "Explorar" cobria a mensagem e o link "Voltar ao corpo humano", e a ficha falava do corpo humano | 2.4.11, 1.3.1 | A 404 esconde a interface de exploração e mantém o modelo ao fundo |

Hipóteses levantadas pela leitura do código, a confirmar com tecnologia assistiva real: H4 a H8 e H10 a H14
em [`ROTEIROS-TECNOLOGIA-ASSISTIVA.md`](evaluation/B-acessibilidade/ROTEIROS-TECNOLOGIA-ASSISTIVA.md). Uma
delas pode tocar numa decisão aprovada: quem não arrasta, não pinça e não usa teclado talvez não consiga
aproximar nem girar livremente com os cinco botões da câmera (2.5.1, 2.5.7). Está em
[D-11](evaluation/D-decisoes-proprietario.md#d-11--sugestões-que-mudariam-decisões-aprovadas), S1.

### Limitações conhecidas

- Registrar como cada leitor anuncia o estado de Isolar (`aria-pressed`) e a mudança de nome entre Ocultar e Mostrar.
- Um erro inesperado fora do Canvas cai na página padrão do Next.js, em inglês.
- O modelo 3D não tem descrição por imagem: o equivalente é o texto da estrutura e da cena.
- No celular, o painel ocupa 42% da altura, e o conteúdo longo exige rolar bastante.

## Navegadores e ambientes

| Ambiente | Situação |
| --- | --- |
| Chrome 158, Windows 11, RTX 3050 Laptop | verificado em tudo o que este documento descreve |
| Edge 158, mesma máquina | fluxos, listas e cenas verificados |
| Firefox | **não verificado**: não está instalado na máquina |
| Safari (macOS e iOS) | **não verificado**: não há equipamento Apple |
| Chrome em Android | **não verificado** em aparelho; só emulação de tela, toque e CPU |
| NVDA, VoiceOver, TalkBack | **não verificados** |
| Narrador do Windows | instalado, **não verificado**: exige ouvir a fala, o que a automação não faz |

Nada no site depende de um navegador específico: usa WebGL 2, WebAssembly e módulos, presentes em
todos os atuais. Isso é expectativa, não resultado de teste.

### Ambientes restritos

Emulados na mesma máquina, com o Chrome. Servem para achar falhas, não para prever o tempo num
aparelho real. Em todos, o modelo abriu, e onde foi testada, a seleção funcionou.

| Rede, corpo humano | Painel e texto | Controles | Primeiro modelo | Completo |
| --- | ---: | ---: | ---: | ---: |
| 1,6 Mbit/s, 300 ms | 0,4 s | 3,5 s | 5,1 s | 15,3 s |
| 400 kbit/s, 400 ms | 0,5 s | 11,3 s | 16,3 s | 56,5 s |
| 10 Mbit/s, 1.000 ms | 1,1 s | 3,7 s | 5,0 s | 6,7 s |

Durante a carga, a mensagem aparece e o teclado funciona. Sair de uma cena no meio da carga, na rede
de 400 kbit/s, leva 4,4 s até a seguinte.

| Equipamento, atlas | Resultado |
| --- | --- |
| CPU 6 vezes mais lenta | pronto em 3,2 s; abrir as 50 camadas leva 4,7 s |
| CPU 10 vezes mais lenta | pronto em 8,4 s; abrir as 50 camadas leva 7,0 s |
| GPU integrada (Iris Xe) | 4,4 ms por quadro |
| Sem GPU, por software (WARP e SwiftShader) | 19 e 70 ms por quadro |
| Heap do JavaScript limitado a 134 MB | oito cenas pesadas em sequência, sem falha |
| Aviso de pouca memória do sistema | nada se perde |
| Queda do processo de vídeo | o modelo volta sozinho em cerca de um segundo |

## Roteiros de teste manual

Cada roteiro leva cerca de 20 minutos. Registre aparelho, sistema, navegador, versão, data, o
que aconteceu em cada passo e, se possível, um vídeo. O resultado é "passou", "passou com
ressalva" ou "falhou"; "não testado" também é resposta.

### Leitor de tela

NVDA com Firefox ou Chrome; Narrador com Edge; VoiceOver com Safari; TalkBack com Chrome.

1. Abra `/` em tela larga. Percorra os títulos e identifique Explorar, Estrutura e a navegação Escalas. Em tela estreita, localize a aba Estrutura.
2. Busque “Medula espinal”. Confira o anúncio dos resultados, escolha com o teclado e confirme se a ficha recebe foco. Volte a Organismo pela barra de escalas.
3. Percorra Sistemas, Regiões e Cenas com as setas. Em Regiões, escolha Cabeça e pescoço. Em Cenas, abra a neuroanatomia da cabeça e use “Voltar para Corpo humano”. Compare com Voltar e Avançar do navegador.
4. Em Sistemas, use Ocultar e Mostrar em um grupo disponível. Confira o nome do grupo e o estado. Abra uma linha com Opacidade e altere o valor com setas. O leitor informa o percentual?
5. Isole um sistema, desfaça e restaure a visualização. Confira o estado pressionado, a seleção e o destino do foco.
6. Selecione uma estrutura. Confira se a escala atual é distinguível das indisponíveis e se é possível localizar os créditos em Cenas.
7. No grupo Câmera, confirme De frente, De trás, De um lado, Enquadrar e Restaurar câmera. Foque a vista 3D e use setas, Shift com setas, mais e menos. Tab deve sair da vista.
8. Abra `/guided/do-corpo-ao-dna`. Avance à terceira etapa e volte uma. Confira “Etapa 2 de 14” e o título. Pause, role e confirme que a cena permaneceu. Retome e confira o anúncio da etapa visível. Teste Encerrar jornada.
9. Em `/explore/neuron`, confirme o aviso do motoneurônio humano indisponível e a ausência de câmera inerte. Diferencie as comparações HeLa e rato da jornada humana.
10. Interrompa a transferência de um modelo completo ainda sem cache e confira o anúncio de erro. Restaure a rede e use “Tentar novamente”. O foco continua acessível?

### Celular e tablet

iPhone com Safari, Android com Chrome, e um tablet, se houver. Se possível, um aparelho de entrada, com 3 ou 4 GB de memória.

1. Abra `/` em 4G. Anote o tempo até o corpo aparecer e se a tela responde nesse meio-tempo.
2. Gire com um dedo, aproxime com dois, mova com dois. O modelo segue o dedo sem atraso nem salto?
3. Toque numa estrutura. Ela é destacada? O painel mostra o nome certo?
4. Role o painel até o fim. A página atrás fica parada?
5. Gire o aparelho e volte. A cena continua, sem corte nem espaço vazio?
6. Em `/explore/anatomy`, abra todas as camadas. O aparelho aguenta? Anote travamento, aquecimento ou recarga da página.
7. Passe por dez cenas seguidas. Alguma deixa de abrir?
8. Saia para outro aplicativo por dois minutos e volte. O modelo ainda está lá?
9. Bloqueie a tela e desbloqueie.
10. Faça a jornada "Do corpo humano ao DNA" inteira por rolagem. As etapas trocam na hora certa?
11. Aumente a fonte do sistema ao máximo e repita 3 e 4.
12. Ative o modo de economia de energia e repita 2.

### Firefox e Safari no computador

1. Verifique os 32 IDs de cena do [inventário](anatomy/global-inventory.v1.json) contra a composição vigente. Em `neuron`, o resultado esperado é o aviso de indisponibilidade, sem GLB. Nas cenas ativas confira a renderização e a identificação do modelo.
2. Clique, arraste, roda, gesto do touchpad e teclado funcionam no corpo, no atlas e no DNA?
3. Transparência, isolamento e restauração têm a mesma aparência do Chrome?
4. O histórico do navegador (voltar e avançar) e a recarga mantêm a cena?
5. O console fica sem erros?

## Controles no catálogo de renderização

Os laboratórios de materiais, superfícies, destaque e câmera ficam no catálogo de desenvolvimento e reutilizam os botões, seletores e controles de escolha do Design System. A mudança de vista e de acabamento pode ser feita pelo teclado. O laboratório do ambiente compara as ondas, e a preferência de movimento reduzido vale ali também.
