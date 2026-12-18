# Registro de resultados · Pacote B

Copie este arquivo para cada sessão (sugestão: `resultados/AAAA-MM-DD_M03_P01.md`).
Preencha durante o teste, não depois. Deixe em branco o que não foi testado e diga por quê.

**Sem dados pessoais.** Pessoas só por código (P01). Nada de nome, e-mail, rosto, escola ou idade exata.

## 1. Dados da sessão

| Campo | Valor |
| --- | --- |
| Data | |
| SHA testado | |
| Alterações locais no build (`git status --short` vazio?) | |
| Prévias ligadas ou desligadas | |
| Linha da matriz (ex.: M03) | |
| Sistema e versão | |
| Navegador e versão | |
| Tecnologia assistiva e versão | |
| Aparelho | |
| Tipo de acesso (local no computador; rede local, opção A; Acesso Pessoal, opção B; túnel, opção C) | |
| Janela limpa (privada ou anônima)? | |
| Executor (código) | |
| Prática com a tecnologia assistiva (iniciante / intermediário / experiente) | |
| Observador (código), se houver | |
| Gravação (não / sim: só tela / sim: tela e áudio). Se sim, consentimento específico assinado? | |
| Roteiro usado (completo / sessão A / sessão B / sessão curta / sessão única do iPhone) | |
| Tarefas puladas e motivo | |

## 2. Escala de gravidade

Escolha **uma** gravidade por problema. Na dúvida entre duas, escolha a mais grave e explique.

| Gravidade | Definição | Exemplos do tipo de situação |
| --- | --- | --- |
| **Bloqueador** | A pessoa **não consegue** concluir a tarefa com esta combinação, nem por outro caminho do próprio site. Ou o site trava, prende o foco, recarrega sem parar ou some sem saída. | Não há como chegar à busca com o leitor; o foco fica preso no modelo; a jornada não avança de jeito nenhum. |
| **Grave** | A pessoa conclui só com ajuda de outra pessoa, com um contorno que ela não descobriria sozinha, ou recebe uma informação **errada** sobre o estado. | O leitor diz "Ocultar" quando o sistema já está oculto; a cena muda e nada é anunciado, e a pessoa não sabe onde está. |
| **Moderado** | A pessoa conclui sozinha, mas com confusão, demora ou repetição. Há um contorno razoável. | Anúncio longo demais a cada seleção; foco vai para um lugar inesperado, mas próximo; texto cortado em 400% que se lê rolando. |
| **Leve** | Incômodo ou inconsistência que não atrapalha concluir. | Mesma mensagem para duas ações diferentes; nome repetido duas vezes; dica que só aparece com o mouse. |
| **Observação** | Não é falha. Sugestão, dúvida ou comportamento que vale registrar. | "Senti falta de saber quanto o modelo girou." |

Regra para a matriz: um problema **bloqueador** ou **grave** na sessão → resultado `falhou`. Só moderados e
leves → `passou com ressalvas`. Se você não tem certeza se a falha foi do site ou do método → `inconclusivo`.

## 3. Critérios WCAG 2.2 mais prováveis

Nomes oficiais em inglês, como no [texto do W3C](https://www.w3.org/TR/WCAG22/). Só cite um critério quando
houver relação clara. Na dúvida, deixe em branco: quem consolida completa.

| Número | Nome oficial | Nível | Quando pensar nele aqui |
| --- | --- | --- | --- |
| 1.1.1 | Non-text Content | A | Modelo 3D, bússola, ícones sem nome |
| 1.3.1 | Info and Relationships | A | Títulos, grupos, listas, estado só visual |
| 1.3.2 | Meaningful Sequence | A | Ordem de leitura diferente do sentido |
| 1.3.4 | Orientation | AA | Algo só funciona em pé ou deitado |
| 1.4.1 | Use of Color | A | Seleção ou estado indicado só por cor |
| 1.4.3 | Contrast (Minimum) | AA | Texto difícil de ler sobre o fundo ou as ondas |
| 1.4.4 | Resize Text | AA | Zoom de 200% |
| 1.4.10 | Reflow | AA | Zoom de 400%, rolagem para os lados |
| 1.4.11 | Non-text Contrast | AA | Contorno de foco, bordas de controles pouco visíveis |
| 1.4.13 | Content on Hover or Focus | AA | Dicas que somem ou cobrem conteúdo |
| 2.1.1 | Keyboard | A | Algo que não se faz pelo teclado |
| 2.1.2 | No Keyboard Trap | A | Foco preso |
| 2.2.2 | Pause, Stop, Hide | A | Movimento automático sem pausa (jornada, ondas) |
| 2.4.1 | Bypass Blocks | A | Sem forma de pular blocos repetidos |
| 2.4.2 | Page Titled | A | Título da janela ausente ou errado |
| 2.4.3 | Focus Order | A | Ordem do Tab sem sentido; foco perdido |
| 2.4.4 | Link Purpose (In Context) | A | Link sem destino claro |
| 2.4.6 | Headings and Labels | AA | Título ou rótulo que não descreve |
| 2.4.7 | Focus Visible | AA | Foco invisível |
| 2.4.11 | Focus Not Obscured (Minimum) | AA | Foco escondido atrás de painel ou barra |
| 2.5.1 | Pointer Gestures | A | Pinça ou gesto de dois dedos sem alternativa de um toque |
| 2.5.3 | Label in Name | A | Nome falado diferente do texto visível |
| 2.5.7 | Dragging Movements | AA | Arrastar sem alternativa de toque simples |
| 2.5.8 | Target Size (Minimum) | AA | Botão pequeno demais para tocar |
| 3.1.1 | Language of Page | A | Leitor fala português com voz de outro idioma |
| 3.2.1 | On Focus | A | Mudança de contexto só por receber foco |
| 3.2.2 | On Input | A | Mudança de contexto inesperada ao escolher uma opção |
| 3.3.1 | Error Identification | A | Erro não informado em texto |
| 3.3.2 | Labels or Instructions | A | Campo sem rótulo ou instrução |
| 4.1.2 | Name, Role, Value | A | Controle sem nome, sem função ou sem estado |
| 4.1.3 | Status Messages | AA | Mensagem de estado não anunciada |

Fora da meta AA, mas compromisso do projeto: 2.3.3 Animation from Interactions (AAA), para movimento reduzido.

## 4. Evidências

- Capturas: só a janela do navegador. Sem notificações, contas, abas pessoais ou rosto.
- Nome do arquivo: `AAAA-MM-DD_M03_P01_R05.png` (data, linha, executor, registro).
- Fala do leitor: copie as palavras exatas. No NVDA, o Visualizador de fala (menu do NVDA, Ferramentas) ajuda.
- Vídeo ou áudio: só com consentimento específico, assinado antes (decisão P4 do [README.md](README.md)).
- Nunca inclua endereço IP, nome de rede, senha ou dados da conta do aparelho.

## 5. Registros de problemas

Um bloco por problema. Copie o bloco quantas vezes precisar. Numere em sequência: R01, R02...

### R01

| Campo | Preencher |
| --- | --- |
| Tarefa (ex.: T05, D09) | |
| Cenário: rota, aparelho, leitor ou modo, estado antes (ex.: "pele transparente, Medula espinal selecionada") | |
| Passos para repetir (curtos, numerados) | |
| Esperado (copie do roteiro) | |
| Observado (o que viu ou ouviu, palavras exatas) | |
| Aconteceu quantas vezes? (sempre / às vezes / uma vez) | |
| Contorno encontrado (se houver) | |
| Evidência (arquivo ou "sem evidência") | |
| Gravidade (bloqueador / grave / moderado / leve / observação) | |
| Por que essa gravidade | |
| Critério WCAG relacionado (número, ou em branco) | |
| Hipótese do roteiro relacionada (H1 a H14, se houver) | |
| Envolve uma decisão aprovada? (sim → seção 7) | |
| Reteste necessário? (sim / não) | |
| Condição para o reteste (ex.: "depois da correção, mesma linha da matriz") | |
| Reteste: SHA, data, executor (código), resultado | |

### R02

| Campo | Preencher |
| --- | --- |
| Tarefa (ex.: T05, D09) | |
| Cenário: rota, aparelho, leitor ou modo, estado antes | |
| Passos para repetir (curtos, numerados) | |
| Esperado (copie do roteiro) | |
| Observado (o que viu ou ouviu, palavras exatas) | |
| Aconteceu quantas vezes? (sempre / às vezes / uma vez) | |
| Contorno encontrado (se houver) | |
| Evidência (arquivo ou "sem evidência") | |
| Gravidade (bloqueador / grave / moderado / leve / observação) | |
| Por que essa gravidade | |
| Critério WCAG relacionado (número, ou em branco) | |
| Hipótese do roteiro relacionada (H1 a H14, se houver) | |
| Envolve uma decisão aprovada? (sim → seção 7) | |
| Reteste necessário? (sim / não) | |
| Condição para o reteste | |
| Reteste: SHA, data, executor (código), resultado | |

### R03

| Campo | Preencher |
| --- | --- |
| Tarefa (ex.: T05, D09) | |
| Cenário: rota, aparelho, leitor ou modo, estado antes | |
| Passos para repetir (curtos, numerados) | |
| Esperado (copie do roteiro) | |
| Observado (o que viu ou ouviu, palavras exatas) | |
| Aconteceu quantas vezes? (sempre / às vezes / uma vez) | |
| Contorno encontrado (se houver) | |
| Evidência (arquivo ou "sem evidência") | |
| Gravidade (bloqueador / grave / moderado / leve / observação) | |
| Por que essa gravidade | |
| Critério WCAG relacionado (número, ou em branco) | |
| Hipótese do roteiro relacionada (H1 a H14, se houver) | |
| Envolve uma decisão aprovada? (sim → seção 7) | |
| Reteste necessário? (sim / não) | |
| Condição para o reteste | |
| Reteste: SHA, data, executor (código), resultado | |

## 6. Resumo por tarefa

Uma linha por tarefa feita. Resultado: `passou`, `passou com ressalvas`, `falhou`, `inconclusivo`, `não testado`.

| Tarefa | Resultado | Registros (R..) | Comentário curto |
| --- | --- | --- | --- |
| T01 | | | |
| T02 | | | |
| T03 | | | |
| T04 | | | |
| T05 | | | |
| T06 | | | |
| T07 | | | |
| T08 | | | |
| T09 | | | |
| T10 | | | |
| T11 | | | |
| T12 | | | |
| T13 | | | |
| T14 | | | |
| T15 | | | |
| T16 | | | |
| D01 | | | |
| D02 | | | |
| D03 | | | |
| D04 | | | |
| D05 | | | |
| D06 | | | |
| D07 | | | |
| D08 | | | |
| D09 | | | |
| D10 | | | |
| D11 | | | |
| D12 | | | |
| D13 | | | |
| D14 | | | |
| D15 | | | |
| D16 | | | |
| D17 | | | |

## 7. Decisões do proprietário

Use esta seção quando um problema só se resolve mudando uma **decisão aprovada** (lista no
[README.md](README.md#o-que-este-pacote-não-faz)). Aqui não se propõe redesign: descreve-se a barreira e as
opções, e o proprietário decide.

### Itens que já precisam de decisão antes dos testes

| # | Assunto | Situação | Decisão | Data |
| --- | --- | --- | --- | --- |
| P1 | Como o celular alcança o build local (opções A, B, C no README) | Pendente | | |
| P2 | Instalar NVDA e Firefox para M01 e M02 | Pendente | | |
| P3 | Equipamento macOS e Android | Pendente | | |
| P4 | Gravação com consentimento específico | Pendente (padrão: sem gravação) | | |
| P5 | Participantes que usam leitor de tela no dia a dia | Pendente | | |

### Ponto a acompanhar (hipótese, ainda não observada)

| # | Decisão aprovada envolvida | Hipótese | Tarefas que verificam | Observado nos testes (R..) | Decisão | Data |
| --- | --- | --- | --- | --- | --- | --- |
| DP1 | Barra inferior única com 5 controles de câmera; girar, mover e aproximar ficam no gesto e no teclado | Quem não consegue arrastar nem pinçar, e não usa teclado, pode não ter como aproximar ou girar livremente (WCAG 2.5.1 e 2.5.7) | T09 itens 7 a 9; D05 item 4 | | | |

### Novos itens vindos dos testes

| # | Registro (R..) | Decisão aprovada envolvida | Barreira observada | Quem é afetado | Opções levantadas | Decisão | Data |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DP2 | | | | | | | |
| DP3 | | | | | | | |

## 8. Consolidação (responsável técnico)

| Linha da matriz | SHA | Bloqueadores | Graves | Moderados | Leves | Resultado | Reteste pendente? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |

Combinações sem ensaio ao fim do bloco (com motivo):

| Linha | Motivo |
| --- | --- |
| | |
