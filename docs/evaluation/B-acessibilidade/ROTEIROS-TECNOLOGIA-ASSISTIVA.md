# Roteiros com tecnologia assistiva · Pacote B

Tarefas para testar o BioScale com leitor de tela e com teclado. Cada tarefa tem passos, o resultado
**esperado** (o que o projeto diz que deve acontecer) e uma tabela em branco para o que foi **observado**.

- O esperado vem do código e de [docs/ACCESSIBILITY.md](../../ACCESSIBILITY.md). Não é resultado de teste.
- Os textos entre aspas são os do site. Se o site disser outra coisa, anote o que ouviu, palavra por palavra.
- Problemas vão para o [REGISTRO-RESULTADOS.md](REGISTRO-RESULTADOS.md). Na tabela da tarefa, anote o número do registro.

Este roteiro **amplia** o roteiro "Leitor de tela" de [ACCESSIBILITY.md](../../ACCESSIBILITY.md#leitor-de-tela).
Correspondência: passo 1 → T01; 2 → T02 e T07; 3 → T04; 4 → T05 e T06; 5 → T05; 6 → T03 e T07;
7 → T08 e T09; 8 → T10; 9 → T11 e T16; 10 → T12.

## Sumário

- [Preparação de cada sessão](#preparação-de-cada-sessão)
- [Comandos de referência](#comandos-de-referência)
- [Pontos a observar com atenção](#pontos-a-observar-com-atenção)
- Tarefas: [T01](#t01--abrir-o-corpo-humano) · [T02](#t02--achar-e-selecionar-uma-estrutura-pela-busca) ·
  [T03](#t03--saber-qual-estrutura-está-selecionada) · [T04](#t04--abas-sistemas-regiões-e-cenas) ·
  [T05](#t05--ocultar-mostrar-e-isolar-um-sistema) · [T06](#t06--transparência-da-pele) ·
  [T07](#t07--barra-de-escalas) · [T08](#t08--os-5-controles-de-câmera) ·
  [T09](#t09--teclado-e-gestos-no-modelo-3d) · [T10](#t10--jornada-do-corpo-humano-ao-dna) ·
  [T11](#t11--carregamento-e-indisponível) · [T12](#t12--erro-de-rede-e-tentar-novamente) ·
  [T13](#t13--página-404) · [T14](#t14--anúncios-excessivos-ou-ausentes) ·
  [T15](#t15--ordem-do-foco-e-foco-visível) · [T16](#t16--comparações-hela-e-rato)

## Preparação de cada sessão

1. Anote a linha da [MATRIZ.md](MATRIZ.md) (ex.: `M03`), as versões e o SHA testado.
2. Abra uma **janela limpa**, sem histórico. Os modelos 3D ficam guardados no navegador por muito tempo.
   Sem janela limpa, carregamento e erro (T11, T12) não aparecem.
   - Edge e Chrome: Ctrl+Shift+N (InPrivate ou anônima).
   - Safari no iPhone: botão de abas, "Privada".
   - Chrome no Android: menu, "Nova guia anônima".
3. No computador, maximize a janela. Anote a resolução da tela, se souber.
4. Abra o endereço base (no computador do projeto: `http://127.0.0.1:3260`). No celular, use o endereço
   combinado na decisão P1 do [README.md](README.md).
5. Combine um sinal de pausa com quem observa. Pare quando quiser.
6. Anote o nível de prática com a tecnologia assistiva: iniciante, intermediário ou experiente.

Rotas usadas:

| Rota | O que é |
| --- | --- |
| `/explore/human` | Corpo humano (o mesmo que a página inicial `/`) |
| `/explore/anatomy` | Atlas dos sistemas anatômicos (muitas camadas, carregamento longo) |
| `/explore/skeletal-system` | Sistema esquelético |
| `/explore/neuron` | Neurônio: representação indisponível |
| `/guided/do-corpo-ao-dna` | Jornada "Do corpo humano ao DNA", 14 etapas |
| `/scientific/hela` | Comparação experimental: célula HeLa |
| `/scientific/comparativo-rato` | Comparação experimental: neurônio de rato |
| `/explore/nao-existe` | Endereço inexistente (página 404) |

## Comandos de referência

Comandos conferidos na documentação oficial em 17/12/2026. Quem já usa o leitor pode usar os próprios
comandos. Anote no registro qual comando usou quando algo falhar.

### NVDA (Windows) · [Guia do usuário oficial](https://download.nvaccess.org/documentation/userGuide.html)

| Ação | Tecla |
| --- | --- |
| Iniciar o NVDA | Ctrl+Alt+N |
| Tecla NVDA | Insert (padrão) |
| Alternar modo de navegação e modo de foco | NVDA+Espaço |
| Sair do modo de foco que entrou sozinho | Esc |
| Próximo título / anterior | H / Shift+H |
| Próximo marco (região) | D |
| Próximo campo de formulário | F |
| Próximo botão | B |
| Próximo link | K |
| Próxima caixa de combinação (lista de seleção) | C |
| Lista de elementos (títulos, links, marcos) | NVDA+F7 |
| Ler tudo a partir daqui | NVDA+Seta para baixo |
| Ler o item em foco | NVDA+Tab |
| Ler o título da janela | NVDA+T |
| Calar | Ctrl |
| Ver o texto falado | Menu do NVDA (NVDA+N), Ferramentas, Visualizador de fala |

### Narrador (Windows) · [Guia completo do Narrador](https://support.microsoft.com/pt-br/windows/guia-completo-do-narrador-e4397a0d-ef4f-b386-d8ae-c172f109bdb1)

| Ação | Tecla |
| --- | --- |
| Ligar e desligar | Tecla Windows+Ctrl+Enter |
| Tecla Narrador | Caps Lock ou Insert (padrão) |
| Ligar e desligar o modo de varredura | Narrador+Barra de espaços |
| Lista de marcos | Narrador+F5 |
| Lista de títulos | Narrador+F6 |
| Lista de links | Narrador+F7 |
| Ler o item atual | Narrador+Tab |
| Ler a partir do cursor | Narrador+R |
| Ler o título da janela | Narrador+T |
| Ação principal (ativar) | Enter ou Espaço |
| Calar | Ctrl |

As teclas de uma letra no modo de varredura (por exemplo, para títulos) estão no capítulo 3 do guia oficial,
"Usando o modo de varredura". Confira lá antes da sessão.

### VoiceOver no iPhone · [Gestos do VoiceOver (Apple)](https://support.apple.com/pt-br/guide/iphone/iph3e2e2281/ios)

Ligar: Ajustes, Acessibilidade, VoiceOver. Ou peça à Siri. Ou use o Atalho de Acessibilidade
(clique triplo no botão lateral), se estiver configurado.

| Ação | Gesto |
| --- | --- |
| Próximo item / anterior | Deslizar um dedo para a direita / esquerda |
| Ativar | Toque duplo |
| Ler tudo do topo | Deslizar dois dedos para cima |
| Ler a partir do item atual | Deslizar dois dedos para baixo |
| Pausar e continuar a fala | Toque com dois dedos |
| Rolar uma página | Deslizar três dedos para cima ou para baixo |
| Rotor (escolher títulos, links, controles...) | Girar dois dedos na tela |
| Ir pelo item do rotor | Deslizar um dedo para cima ou para baixo |
| Ajustar controle deslizante | Selecionar e deslizar um dedo para cima ou para baixo |
| Gesto direto no app (passar o gesto adiante) | Toque duplo e segure até ouvir três tons; depois faça o gesto |
| Voltar ou fechar | "Esfregar" dois dedos (vai e volta três vezes, rápido) |
| Cortina de tela | Toque triplo com três dedos |
| Silenciar a fala | Toque duplo com três dedos |

### VoiceOver no Mac · [Guia do VoiceOver para Mac](https://support.apple.com/pt-br/guide/voiceover/welcome/mac)

| Ação | Tecla |
| --- | --- |
| Ligar e desligar | Command+F5 |
| Tecla VO | Control+Option (ou Caps Lock) |
| Próximo item / anterior | VO+Seta para a direita / esquerda |
| Ativar | VO+Espaço |
| Ler a partir daqui | VO+A |
| Rotor | VO+U |
| Entrar em um grupo / sair | VO+Shift+Seta para baixo / para cima |
| Navegação rápida com uma tecla / com setas | VO+Q / VO+Shift+Q |
| Calar | Control |

### TalkBack (Android) · [Gestos do TalkBack (Google)](https://support.google.com/accessibility/android/answer/6151827?hl=pt-BR)

Ligar: Configurações, Acessibilidade, TalkBack, "Usar o TalkBack". Ou o atalho das teclas de volume
(segurar as duas por alguns segundos), se estiver configurado. Ou pelo Google Assistente.

| Ação | Gesto |
| --- | --- |
| Próximo item / anterior | Deslizar um dedo para a direita / esquerda |
| Ativar | Toque duplo |
| Rolar | Deslizar dois dedos |
| Pausar e retomar a fala (TalkBack 9.1 ou mais novo) | Toque com dois dedos |
| Ir pelo controle de leitura escolhido (títulos, links, controles) | Deslizar para baixo / para cima |
| Voltar | Deslizar para baixo e depois para a esquerda, num só movimento |

Os gestos para trocar o controle de leitura e para ajustar um controle deslizante mudam com a versão do
TalkBack. Confira na página oficial e anote qual usou.

### Só teclado (sem leitor)

| Ação | Tecla |
| --- | --- |
| Próximo controle / anterior | Tab / Shift+Tab |
| Ativar botão | Enter ou Espaço |
| Ativar link | Enter |
| Trocar opção num grupo de opções (abas) | Setas |
| Mudar controle deslizante | Setas; Home e End vão ao mínimo e ao máximo |
| Abrir e fechar "Mais informações", grupos de cenas, créditos | Enter ou Espaço no título do grupo |
| Fechar a lista de cenas de uma escala; limpar a busca | Esc |

### Atenção: setas no modelo 3D com leitor de tela

O modelo 3D usa as setas para girar. No NVDA e no Narrador, o **modo de navegação** (NVDA) ou o **modo de varredura** (Narrador)
pode "pegar" as setas antes do site. Se as setas não girarem o modelo:

1. Anote isso (é informação importante, mesmo que haja contorno).
2. Tente o modo de foco: NVDA+Espaço no NVDA; desligue o modo de varredura com Narrador+Barra de espaços no Narrador.
3. Anote se o leitor avisou alguma coisa ao entrar no modelo.

No celular, o leitor de tela muda o sentido dos gestos. Para girar o modelo com o VoiceOver ligado,
use o gesto "toque duplo e segure, depois arraste". Com o TalkBack, tente arrastar com dois dedos e anote o que acontece.

## Pontos a observar com atenção

Na leitura do código surgiram hipóteses. **Não são resultados.** Confirme ou descarte cada uma.

| # | Hipótese | Tarefa |
| --- | --- | --- |
| H1 | A ficha da estrutura é uma região viva inteira. A cada seleção, o leitor pode ler nome, classificação, descrição e função de uma vez. **Corrigido no código (commit 0ca1aa4):** a ficha deixou de ser região viva; um status curto anuncia nome e classificação. Confirmar com o leitor. | T03, T14 |
| H2 | Numa lista "Selecionar estrutura em ...", cada seta pode selecionar outra estrutura e disparar a leitura da ficha. **Mitigado (0ca1aa4):** cada seta ainda seleciona, mas só o status curto é anunciado. Confirmar se isso basta. | T03, T14 |
| H3 | Depois de escolher um resultado da busca, o foco pode ir ao título "Explorar" (ou se perder, em tela estreita), e não à ficha, como diz a documentação. **Corrigido (commits 0ca1aa4 e seguinte):** o foco vai ao título da ficha, a 1440 e a 320 px. Medido no Chrome por automação, que não é teste real. Confirmar com o leitor. | T02 |
| H4 | O modelo 3D vem antes do cabeçalho na ordem do Tab: a primeira parada pode ser o modelo, e não o logotipo. Os painéis ficam fora do marco principal. **Medido no Chrome:** a primeira parada é o modelo; depois vêm o logotipo e o link da jornada, dentro de `main`; o painel vem depois, fora de `main`. Não foi mudado: é a ordem do layout. Julgar o impacto com o leitor. | T01, T15 |
| H5 | O modelo pode ser anunciado duas vezes com o mesmo nome ("Visualização 3D: ..."). **Comprovado na árvore de acessibilidade e corrigido (commit 63113e0):** havia um grupo e uma imagem com o mesmo nome; agora só o grupo. Confirmar o anúncio com o leitor. | T01, T09 |
| H6 | Durante a troca de cena, o modelo deixa de ser focável por um instante. Se o foco estiver nele, pode se perder. **Comprovado e corrigido (commit efdb26f):** o foco caía no corpo da página; agora fica na vista, que muda de nome. Medido no Chrome por automação. Confirmar o que o leitor anuncia. | T09 |
| H7 | O botão de olho de um sistema parcialmente visível pode mostrar o ícone "visível" e dizer "Mostrar ...". **Medido:** com um subgrupo oculto, o botão de Esquelético mostra o olho aberto e diz "Mostrar Esquelético". O ícone indica o estado e o nome indica a ação. Não foi mudado. Julgar se confunde. | T05 |
| H8 | Escalas indisponíveis não recebem foco. Quem usa teclado sem leitor vê a escala apagada, mas a razão só aparece ao passar o mouse. | T07, T15 |
| H9 | "Restaurar câmera" e "Restaurar visualização" dão a mesma mensagem, "Visualização restaurada.", embora façam coisas diferentes. **Corrigido (0ca1aa4):** "Restaurar câmera" anuncia "Câmera restaurada.". | T08 |
| H10 | Na jornada, "Etapa N de 14" é anunciado a cada troca de etapa. Isso pode interromper a leitura. E ler com o leitor, sem rolar, pode não trocar a cena. | T10, T14 |
| H11 | Na página 404, os painéis de exploração podem continuar na tela, junto da mensagem. **Comprovado e corrigido (commit 24fadd2):** o painel cobria a mensagem e o link de retorno; agora a 404 mostra só a mensagem sobre o modelo. | T13 |
| H12 | Nas comparações, a mensagem "Camada isolada · ..." aparece junto com a região viva que a anuncia. Pode não ser falada. | T16 |
| H13 | Sem arrastar e sem pinça, só com toques simples, talvez não dê para aproximar nem girar livremente. Os 5 botões oferecem só vistas fixas e enquadrar. | T09 |
| H14 | A dica "Vista anterior" (e as outras) só aparece ao passar o mouse sobre os botões de câmera. **Medido:** as dicas são atributos `title` ("Vista anterior", "Vista posterior", "Vista lateral esquerda"). Pelo teclado não aparecem. O nome visível do botão ("De frente" etc.) é o nome acessível. | T08 |

---

## T01 · Abrir o corpo humano

**Objetivo:** chegar ao corpo humano e entender o que há na página.
**Onde:** `/explore/human`. **WCAG:** 1.3.1, 2.4.1, 2.4.2, 2.4.6, 4.1.3. **Tempo:** 8 min.

**Passos**

1. Abra `/explore/human` na janela limpa. Não toque em nada por 10 segundos. Escute.
2. Leia o título da janela (NVDA+T, Narrador+T; no celular, o primeiro item do topo).
3. Percorra os títulos (H no NVDA; lista de títulos no Narrador; rotor "Títulos" no VoiceOver; controle "Títulos" no TalkBack).
4. Percorra os marcos (D no NVDA; Narrador+F5; rotor "Pontos de referência" no VoiceOver).
5. Em tela estreita (celular), procure o grupo "Painel" com Estrutura, Sistemas, Regiões e Cenas.

**Esperado**

- Título da janela: "Corpo humano — BioScale".
- Título de nível 1: "Corpo humano". Títulos de nível 2: "Explorar" (em telas largas) e o nome da cena na ficha.
- Marcos: principal; navegação "Escalas"; complementares "Explorar" e "Estrutura"; região "Controles da câmera"; pesquisa "Estruturas".
  Versões posteriores a `a1383db` podem ter também a região "Modelo 3D", em volta do modelo. Anote se ela existe na versão testada.
- Enquanto carrega: "Carregando modelo 3D…" é anunciado. Ao terminar, a mensagem some.
- Link "BioScale" (logotipo) e link "Jornada: Do corpo humano ao DNA".
- O modelo é um grupo chamado "Visualização 3D: Corpo humano", com a descrição das teclas.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T02 · Achar e selecionar uma estrutura pela busca

**Objetivo:** encontrar "Medula espinal" e abrir a ficha dela.
**Onde:** `/explore/human`, painel "Explorar" (no celular, aba Sistemas). **WCAG:** 1.3.1, 2.4.3, 3.3.2, 4.1.2, 4.1.3. **Tempo:** 8 min.

**Passos**

1. Vá ao campo "Buscar estrutura" (F no NVDA; rotor "Campos de formulário" no VoiceOver).
2. Digite `medula`. Pare e escute.
3. Vá aos resultados. Escute o nome e o lugar de cada um.
4. Escolha "Medula espinal". Note onde o foco ficou: o que o leitor disse logo depois?
5. Volte ao campo. Digite `xyzw`. Escute.
6. Aperte Esc no campo (no celular, use o botão "Limpar busca").
7. Busque uma estrutura que esteja "Em outra cena" e escolha. Note se a cena mudou e se você soube disso.

**Esperado**

- O campo se chama "Buscar estrutura" e fica numa região de pesquisa "Estruturas".
- Com 2 letras ou mais, o total é anunciado: "N resultados". Sem resultado: "Nenhuma estrutura encontrada."
- Cada resultado é um botão: nome e lugar ("Nesta cena", "Em outra cena" ou "Só informações"). Mais de 8: botão "Mostrar mais".
- Escolher um resultado leva o foco à ficha (título com o nome da estrutura). No celular, a aba Estrutura abre.
- Esc limpa a busca. "Limpar busca" devolve o foco ao campo.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T03 · Saber qual estrutura está selecionada

**Objetivo:** saber o nome e a classificação da estrutura selecionada, e limpar a seleção.
**Onde:** `/explore/human` ou `/explore/skeletal-system`. **WCAG:** 1.3.1, 1.4.1, 4.1.2, 4.1.3. **Tempo:** 8 min.

**Passos**

1. Selecione uma estrutura por um destes caminhos: busca (T02); lista "Selecionar estrutura em ..." dentro de um sistema aberto; ou toque/clique no modelo.
2. Vá à ficha (marco "Estrutura"). Escute nome, classificação, descrição e "Função".
3. Abra "Mais informações", se houver.
4. Procure no modelo o rótulo "Estrutura selecionada, no modelo". Se houver "Ver de perto: ...", anote.
5. Numa lista "Selecionar estrutura em ...", use as setas para mudar de estrutura, uma vez por segundo, três vezes. Anote o quanto o leitor fala a cada seta (H1, H2).
6. Use "Limpar seleção". Anote para onde o foco foi.

**Esperado**

- Título de nível 2 com o nome. Abaixo, a classificação: nível e sistemas (ex.: "nível · sistema").
- A seleção não depende só da cor: o nome está na ficha e no rótulo.
- A mudança da ficha é anunciada.
- "Limpar seleção" some depois de usado. O foco vai a um botão vizinho ou ao título da ficha, nunca ao topo da página.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T04 · Abas Sistemas, Regiões e Cenas

**Objetivo:** trocar de aba e usar Regiões e Cenas.
**Onde:** `/explore/human`. **WCAG:** 1.3.1, 2.1.1, 3.2.2, 4.1.2. **Tempo:** 10 min.

**Passos**

1. Vá ao grupo "Explorar por". Use as setas para passar por Sistemas, Regiões e Cenas.
2. No celular: o grupo "Painel" tem Estrutura, Sistemas, Regiões e Cenas.
3. Em Regiões, escolha "Cabeça e pescoço". Escute. Depois, abra a lista dessa região pelo botão separado ("Abrir ...").
4. Encontre o aviso "Em foco: ..." e use "Sair do foco". Anote para onde o foco foi.
5. Em Cenas, percorra: cenas do contexto, "Comparações experimentais", "Todas as cenas" (grupos que abrem e fecham) e "Créditos dos modelos 3D".
6. Abra "Neuroanatomia da cabeça". Depois volte com "Voltar para Corpo humano" (na barra de escalas). Compare com o botão Voltar do navegador.

**Esperado**

- "Explorar por" é um grupo de opções. A opção marcada é anunciada. As setas trocam de aba.
- Escolher uma região é um botão de dois estados (pressionado). "Região em foco: Cabeça e pescoço." é anunciado. Aparece "Em foco: Cabeça e pescoço." com "Sair do foco".
- "Sair do foco" leva o foco ao campo de busca.
- Em Cenas, a cena atual aparece como "Cena atual" e não pode ser ativada.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T05 · Ocultar, mostrar e isolar um sistema

**Objetivo:** esconder e mostrar um sistema, isolar um sistema e saber o estado de cada um.
**Onde:** `/explore/anatomy` (aba Sistemas). **WCAG:** 1.3.1, 2.4.3, 4.1.2, 4.1.3. **Tempo:** 10 min.

**Passos**

1. Na aba Sistemas, escolha um sistema que não diga "Carregando…".
2. Use "Ocultar <sistema>". Escute o que o leitor diz e o nome do botão depois.
3. Use "Mostrar <sistema>". Escute de novo.
4. Use "Isolar <sistema>". Escute o estado (pressionado ou não). Procure o aviso "Só ... aparece." e o botão "Sair do isolamento".
5. Use "Sair do isolamento". Anote para onde o foco foi.
6. No grupo "Todas as camadas": use "Ocultar todos". Escute. Depois "Mostrar todos" e "Restaurar visualização".
7. Abra a linha de um sistema (botão com o nome). Encontre "Opacidade", "Restaurar ..." e a lista de estruturas.

**Esperado**

- "Ocultar X" vira "Mostrar X" (e o contrário). O foco continua no mesmo botão.
- "Isolar X" é um botão de dois estados. Quando ligado, aparece "Só X aparece." e "Sair do isolamento".
- "Sair do isolamento" leva o foco ao campo de busca.
- Com tudo oculto: "Nada está à vista. Mostre um sistema para continuar." é anunciado.
- Botões que não se aplicam ficam desabilitados (ex.: "Mostrar todos" com tudo à vista).
- Limitação já conhecida: registrar como cada leitor anuncia o estado de "Isolar" e a troca de nome entre "Ocultar" e "Mostrar".

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T06 · Transparência da pele

**Objetivo:** deixar a pele transparente, oculta e opaca, e mudar o grau.
**Onde:** `/explore/human`, aba Sistemas, seção "Pele". **WCAG:** 1.3.1, 2.1.1, 4.1.2. **Tempo:** 6 min.

**Passos**

1. Encontre a seção "Pele". Anote o estado inicial.
2. No grupo "Pele", escolha "Transparente". Depois "Oculta". Depois "Opaca".
3. Vá ao controle "Opacidade da pele". Mude o valor com setas (teclado) ou com o gesto de ajuste (celular).
4. Escute se o valor é falado em porcentagem a cada passo.

**Esperado**

- Grupo de opções "Pele": Opaca, Transparente, Oculta.
- Controle deslizante "Opacidade da pele", de 0 a 100, em passos de 5. O valor é falado como "N%".
- Com a pele opaca, aparece: "O que está dentro aparece quando a pele fica transparente ou oculta."

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T07 · Barra de escalas

**Objetivo:** mudar de escala pela barra e entender as escalas indisponíveis.
**Onde:** `/explore/human`, com "Medula espinal" selecionada (T02). **WCAG:** 1.3.1, 2.1.1, 2.4.4, 4.1.2. **Tempo:** 8 min.

**Passos**

1. Vá à navegação "Escalas". Percorra os 7 passos: Organismo, Sistema, Órgão, Tecido, Célula, Organela, Molécula.
2. Para cada um, anote: é botão ou texto? Qual o estado (atual, disponível, indisponível)?
3. Ative uma escala disponível. Escute para onde foi.
4. Se uma escala disser "escolher entre N cenas", ative. Percorra a lista. Feche com Esc. Anote para onde o foco voltou.
5. Use "Voltar para ..." (aparece quando há cena anterior).
6. Sem leitor (só teclado): passe o Tab pela barra. Você consegue saber por que uma escala está apagada? (H8)

**Esperado**

- Navegação "Escalas", com uma lista de 7 itens.
- A escala atual é marcada como atual ("etapa atual" ou equivalente).
- Escala com uma cena: botão "Órgão: ir para ...". Com várias: "Órgão: escolher entre N cenas", que abre o quadro "Cenas: Órgão". Esc fecha e devolve o foco ao botão.
- Escala sem cena: texto, não botão, que diz ": sem cena ligada a esta estrutura".

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T08 · Os 5 controles de câmera

**Objetivo:** usar De frente, De trás, De um lado, Enquadrar e Restaurar câmera, e saber o que aconteceu.
**Onde:** `/explore/human`; depois `/explore/nucleus` (modelo esquemático). **WCAG:** 1.3.1, 2.5.3, 4.1.2, 4.1.3. **Tempo:** 6 min.

**Passos**

1. Vá ao grupo "Câmera" (na região "Controles da câmera"). Conte os botões.
2. Ative cada um, na ordem. Depois de cada um, escute a mensagem.
3. Selecione uma estrutura e use "Enquadrar". Escute.
4. Oculte a camada dessa estrutura (T05) e use "Enquadrar" de novo. Escute.
5. Em `/explore/nucleus`, repita "De frente" e "De um lado". Anote se os nomes mudam.
6. Com o mouse, pare sobre "De frente" e veja a dica (H14).

**Esperado**

- Exatamente 5 botões, nesta ordem: "De frente", "De trás", "De um lado", "Enquadrar", "Restaurar câmera". Sem menus.
- Cada ação dá uma mensagem curta, anunciada: por exemplo "Vista: anterior.", "Modelo enquadrado.", "Estrutura enquadrada.", "Visualização restaurada.".
- Se a estrutura não está à vista, a mensagem diz por quê e que a vista não mudou.
- Nos modelos anatômicos, a dica diz a vista anatômica ("Vista anterior"). Nos esquemáticos, só a direção.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T09 · Teclado e gestos no modelo 3D

**Objetivo:** girar, mover e aproximar o modelo sem mouse; sair do modelo com Tab.
**Onde:** `/explore/human`. **WCAG:** 2.1.1, 2.1.2, 2.4.7, 2.5.1, 2.5.7, 4.1.2. **Tempo:** 10 min.

**Passos (computador)**

1. Use Tab até o modelo. Escute o nome e a descrição.
2. Aperte Seta para a direita 5 vezes. O modelo girou? (Leitor: veja "Atenção: setas no modelo 3D".)
3. Shift+Seta para cima 3 vezes. O modelo se moveu?
4. Tecla `+` 3 vezes e `-` 3 vezes. Aproximou e afastou?
5. Aperte Tab. O foco saiu do modelo? Shift+Tab volta a ele?
6. Com o foco no modelo, use "Ver de perto" no rótulo da seleção (se houver) ou mude de cena. O foco continua num lugar que faz sentido? (H6)

**Passos (celular com leitor)**

7. Com o VoiceOver: toque duplo e segure no modelo, depois arraste. Girou?
8. Com o TalkBack: tente arrastar com dois dedos. Anote o que aconteceu.
9. Sem arrastar e sem pinça, só com toques simples, dá para aproximar ou ver o modelo de outro ângulo? Liste o que conseguiu (H13).

**Esperado**

- O modelo recebe foco com Tab. Nome: "Visualização 3D: Corpo humano". Descrição: "Setas giram o modelo; Shift e setas o movem. Mais e menos aproximam e afastam."
- O contorno de foco aparece no modelo.
- Setas giram; Shift e setas movem; `+` e `-` aproximam e afastam. Nada acontece com Alt, Ctrl ou Command apertados.
- Tab sai do modelo. Não há armadilha de teclado.
- Não há anúncio a cada giro (o projeto não prevê). Anote se você sentiu falta.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T10 · Jornada "Do corpo humano ao DNA"

**Objetivo:** percorrer a jornada: avançar, voltar, pausar, retomar e encerrar.
**Onde:** `/guided/do-corpo-ao-dna`. **WCAG:** 1.3.1, 2.2.2, 2.4.3, 2.4.4, 3.2.1, 4.1.3. **Tempo:** 15 min.

A cena muda sozinha conforme a etapa que está no meio da tela (avanço automático pela rolagem).

**Passos**

1. Abra a rota. Escute o início. Ache o título "Do corpo humano ao DNA".
2. Ache a lista "Etapas da jornada". Conte as etapas.
3. Leia a etapa 1 com o comando de "ler tudo". Deixe ler até a etapa 3. A cena mudou junto? O anúncio "Etapa N de 14" interrompeu a leitura? (H10)
4. Use "Próxima" até a etapa 3. Depois "Anterior" uma vez. Escute "Etapa 2 de 14" e o título.
5. Use "Pausar jornada". Role a página (ou avance a leitura) duas etapas. A cena deve ficar parada.
6. Use "Retomar jornada". A cena vai à etapa visível? O que foi anunciado?
7. Na lista de etapas, escolha a etapa 5. Escute o aviso sobre o motoneurônio indisponível.
8. Use "Encerrar jornada". Para onde foi? O que o leitor disse?
9. Volte à jornada. Vá ao fim. Escute "Jornada concluída" e ache os créditos.

**Esperado**

- Título de nível 1 com o nome da jornada. Lista com 14 etapas; a atual é marcada como atual.
- Grupo "Controles da jornada": botão "Pausar jornada" (vira "Retomar jornada") e link "Encerrar jornada".
- Cada etapa: "Etapa N de 14", título de nível 2, texto e links "Anterior" e "Próxima", com nome completo ("Próxima etapa, ...").
- Na troca de etapa, é anunciado "Etapa N de 14." e o título. Pausada, acrescenta "Jornada pausada.".
- Pausada, a cena não muda com a rolagem. Escolher uma etapa na lista retoma a jornada.
- "Encerrar jornada" leva à exploração da cena atual (`/explore/...`).
- A etapa 5 informa que a representação está indisponível.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T11 · Carregamento e "indisponível"

**Objetivo:** saber quando algo carrega e quando algo não existe.
**Onde:** janela limpa; `/explore/anatomy` e `/explore/neuron`. **WCAG:** 1.3.1, 4.1.3. **Tempo:** 6 min.

**Passos**

1. Em janela limpa, abra `/explore/anatomy`. Escute a mensagem de carregamento.
2. Na aba Sistemas, percorra as linhas enquanto carregam. Escute "Carregando…".
3. Espere terminar. Anote se o fim foi percebido.
4. Abra `/explore/neuron`. Escute o aviso. Procure os controles de câmera.
5. Em `/explore/human`, aba Sistemas, procure linhas "Em outra cena" e o botão "Abrir ...".

**Esperado**

- "Carregando modelo 3D…" é anunciado. Some ao terminar.
- Uma linha que carrega diz "Carregando…" em texto. Nunca aparece como indisponível.
- Em `/explore/neuron`: aviso de que a reconstrução do motoneurônio humano está indisponível. Sem controles de câmera inertes.
- Um sistema que só existe em outro modelo aparece com "Em outra cena" e um botão para abri-la.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T12 · Erro de rede e "Tentar novamente"

**Objetivo:** perceber a falha do modelo e se recuperar.
**Onde:** janela limpa; uma cena ainda não aberta nessa janela. **WCAG:** 2.4.3, 3.3.1, 4.1.3. **Tempo:** 10 min.

**Como provocar a falha**

- **Celular:** modo avião durante o carregamento (ver D14 em [ROTEIROS-DISPOSITIVOS.md](ROTEIROS-DISPOSITIVOS.md)).
- **Computador do projeto:** o servidor está na mesma máquina. Desligar o Wi-Fi **não** causa falha.
  Uma pessoa auxiliar faz isto, antes de entregar o teclado:
  1. Abre as ferramentas do desenvolvedor (F12), aba Rede.
  2. Em "Bloqueio de solicitações de rede" (Network request blocking), adiciona o padrão `*.glb` e liga o bloqueio.
  3. Mantém as ferramentas abertas. Depois do passo 3 abaixo, desliga o bloqueio.

**Passos**

1. Com a falha preparada, abra `/explore/anatomy`.
2. Escute a mensagem de falha. Ache o botão "Tentar novamente".
3. Restaure a rede (desligue o bloqueio ou o modo avião).
4. Use "Tentar novamente". Anote para onde o foco foi e o que foi anunciado.
5. Espere o modelo aparecer. O resto da página continuou utilizável durante a falha?

**Esperado**

- "Não foi possível carregar o modelo 3D." é anunciado. Aparece o botão "Tentar novamente".
- O painel, os textos e a navegação continuam funcionando durante a falha.
- Ao usar "Tentar novamente", o botão some e o foco vai à mensagem de carregamento. Depois, "Carregando modelo 3D…".

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T13 · Página 404

**Objetivo:** entender que o endereço não existe e voltar.
**Onde:** `/explore/nao-existe` e `/qualquer-coisa`. **WCAG:** 2.4.2, 2.4.4, 3.1.1. **Tempo:** 4 min.

**Passos**

1. Abra `/explore/nao-existe`. Escute o título da janela e o primeiro título.
2. Percorra a página. Anote se aparecem também os painéis "Explorar" e "Estrutura" (H11), e se isso confunde.
3. Use "Voltar ao corpo humano".
4. Repita com `/qualquer-coisa`.

**Esperado**

- Título da janela: "Estrutura não encontrada — BioScale". Título de nível 1: "Estrutura não encontrada".
- Texto explicando que o endereço não corresponde a uma estrutura nem a uma jornada.
- Link "Voltar ao corpo humano". Tudo em português.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## T14 · Anúncios excessivos ou ausentes

**Objetivo:** juntar, num só lugar, o que o leitor fala demais ou de menos.
**Onde:** durante T02, T03, T05, T08, T10 e T11. **WCAG:** 4.1.3. **Tempo:** junto das outras tarefas.

Marque uma coluna por linha: **adequado**, **excessivo** (fala demais, repete, interrompe) ou **ausente** (nada foi dito).

| Situação | Anúncio esperado | Ouviu (palavras) | Adequado / excessivo / ausente | Registro nº |
| --- | --- | --- | --- | --- |
| Digitar na busca, letra a letra | Total de resultados | | | |
| Selecionar pela busca | Ficha da estrutura | | | |
| Selecionar pela lista, com setas (H1, H2) | Ficha da estrutura | | | |
| Selecionar tocando ou clicando no modelo | Ficha da estrutura | | | |
| Ocultar / Mostrar um sistema | Novo nome do botão | | | |
| Isolar / Sair do isolamento | Estado do botão; aviso "Só ... aparece." | | | |
| Ocultar todos | "Nada está à vista..." | | | |
| Escolher uma região | "Região em foco: ..." | | | |
| Cada botão de câmera | Mensagem curta da câmera | | | |
| Girar com as setas | Nada previsto | | | |
| Início e fim do carregamento | "Carregando modelo 3D…" e silêncio ao fim | | | |
| Falha e nova tentativa | "Não foi possível carregar..." | | | |
| Troca de etapa na jornada (H10) | "Etapa N de 14. Título" | | | |
| Pausar / Retomar a jornada | "Jornada pausada." / etapa visível | | | |

---

## T15 · Ordem do foco e foco visível

**Objetivo:** ver se o Tab segue uma ordem que faz sentido e se o foco sempre aparece.
**Onde:** `/explore/human` em tela larga; depois em janela estreita (ou zoom de 400%). **WCAG:** 2.4.3, 2.4.7, 2.4.11, 1.4.11. **Tempo:** 10 min.

Feito **sem leitor** (M07, M08) ou com leitor e uma pessoa que enxerga ao lado.

**Passos**

1. Clique na barra de endereço. Aperte Tab uma vez por vez. Anote as 20 primeiras paradas na tabela abaixo.
2. Em cada parada: o contorno de foco aparece? Fica escondido atrás do cabeçalho, de um painel ou da barra da câmera?
3. Compare com a posição na tela: escalas no alto, "Explorar" à esquerda, modelo no centro, ficha à direita, câmera embaixo (H4).
4. Volte com Shift+Tab. O caminho é o mesmo, ao contrário?
5. Abra "Mais informações", um grupo de cenas e o quadro de uma escala. O foco entra e sai sem se perder?

**Esperado**

- O foco é sempre visível e não fica inteiramente coberto por outro elemento.
- A ordem segue o sentido da tela e da leitura. Nenhuma parada é invisível ou inútil.
- Não há armadilha: Tab e Shift+Tab sempre saem.

| Parada | O que recebeu o foco | Contorno visível? | Coberto? | Faz sentido nessa ordem? |
| --- | --- | --- | --- | --- |
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |
| 11 | | | | |
| 12 | | | | |
| 13 | | | | |
| 14 | | | | |
| 15 | | | | |
| 16 | | | | |
| 17 | | | | |
| 18 | | | | |
| 19 | | | | |
| 20 | | | | |

**Observado (resumo)**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| Só teclado (M07 / M08) | | | |
| Leitor com pessoa que enxerga ao lado | | | |

---

## T16 · Comparações HeLa e rato

**Objetivo:** usar uma comparação e entender que ela não faz parte do percurso humano.
**Onde:** `/scientific/hela` e `/scientific/comparativo-rato`. **WCAG:** 1.3.1, 2.4.2, 4.1.2, 4.1.3. **Tempo:** 10 min.

**Passos**

1. Abra `/scientific/hela`. Escute o título da janela e o título de nível 1.
2. Leia o texto. Você entende que é uma célula HeLa, de laboratório, e não o corpo humano da jornada?
3. No grupo "Selecionar componentes", ative um componente. Escute a descrição.
4. Use "Isolar camada" e escute (H12). Use "Sair do isolamento".
5. Marque e desmarque "Mostrar núcleo".
6. Use os botões de câmera. Escute as mensagens.
7. Abra "Fontes científicas e créditos".
8. Abra `/scientific/comparativo-rato`. Você entende que é um neurônio de rato?
9. Use "Voltar ao corpo humano".

**Esperado**

- Título de nível 1 com o nome da comparação. Texto de contexto e limites do modelo.
- "Selecionar componentes": botões de dois estados (pressionado). A descrição do componente é anunciada.
- "Camada isolada · ..." aparece quando a camada é isolada.
- Barra de câmera com os mesmos 5 botões. Mensagens como "Modelo enquadrado." e "Câmera restaurada.".
- Link "Voltar ao corpo humano" no cabeçalho.

**Observado**

| Leitor ou modo (linha da matriz) | Resultado | O que ouviu ou viu | Registro nº |
| --- | --- | --- | --- |
| NVDA (M01 / M02) | | | |
| Narrador (M03) | | | |
| VoiceOver iPhone (M04) | | | |
| VoiceOver Mac (M05) | | | |
| TalkBack (M06) | | | |
| Só teclado (M07 / M08) | | | |

---

## Sessão curta (50 min)

Quando não houver tempo para tudo: T01, T02, T03, T05, T08, T10 e T12. Anote "sessão curta" na coluna
Limitação da matriz.
