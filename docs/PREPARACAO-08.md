# Preparação do Bloco 08 · Identidade visual e experiência de produto

> **Documento histórico.** Descreve o produto antes do Bloco 08. Os Blocos 08A e 08B já estabeleceram a
> identidade e o Design System ([DESIGN-SYSTEM.md](design/DESIGN-SYSTEM.md)); o próximo passo está em
> [PREPARACAO-08C.md](design/PREPARACAO-08C.md). Os limites e as oportunidades abaixo continuam valendo.

Este documento descreve o ponto de partida do Bloco 08.

A interface atual se declara provisória no próprio código ("não é o design visual definitivo").
Foi feita para provar a arquitetura, e é isso que o Bloco 08 substitui.

## O que existe

| Área | Arquivo | O que faz |
| --- | --- | --- |
| Canvas | `src/rendering/canvas/experience-canvas.tsx` | o modelo 3D, único e permanente em toda a navegação |
| Estado de carga | `src/rendering/canvas/asset-load-status.tsx` | "Carregando…", falha e "Tentar novamente" |
| Sem WebGL | `src/rendering/canvas/webgl-boundary.tsx` | mensagem no lugar do modelo |
| Falha da placa de vídeo | `src/rendering/canvas/context-recovery.ts` | o modelo volta sozinho, sem mensagem |
| Cabeçalho | `src/app/site-header.tsx` | marca, título e jornadas que passam pela cena |
| Painel de exploração | `src/components/experience/exploration-panel.tsx` | percurso, estrutura, camadas, visualização e créditos |
| Jornada guiada | `src/app/guided-journey.tsx` | abertura, etapas roladas, encerramento e créditos |
| 404 | `src/app/not-found.tsx` | aviso e caminhos de volta |

Os textos e estados que esses componentes mostram vêm prontos de
`src/app/exploration-view-model.ts`, com os tipos em
`src/components/experience/exploration-views.ts`. **É a costura do Bloco 08:** dá para refazer toda
a apresentação sem tocar no Engine, no rendering nem no conteúdo.

Não há design tokens, biblioteca de componentes, tema escuro, logotipo, ícones nem fonte própria.
Os valores estão escritos em quatro arquivos CSS e em estilos inline:

- fonte do sistema, em 12, 13, 14, 15, 16, 20, 22 e 26 px;
- texto `#1f2933`, texto secundário `#52606d` e dois azuis para a mesma função (`#1f4fd8`, `#1d4ed8`);
- branco a 90%, 92% e 95% sobre o modelo;
- cantos de 12 px e 999 px, uma sombra;
- quebras em 640 e 1280 px.

### Controles

Selecionar (toque, clique ou lista), girar, aproximar e mover (gesto, rolagem, teclado ou botões),
restaurar a visualização, enquadrar uma região, mostrar, ocultar, isolar e tornar transparente
(por camada, sistema ou região), restaurar camadas, entrar numa escala, voltar pelo percurso,
mudar de modelo e abrir fontes e créditos.

### Conteúdo

32 cenas, 3 jornadas e 3 referências anatômicas independentes. No atlas há até 50 camadas e 727
estruturas. Cada estrutura pode ter resumo, escala, relações, fontes e estado de revisão. Hoje todo
conteúdo publicado diz "Fundamentado em fontes, aguardando revisão por especialista".

## Limites que o desenho precisa respeitar

**Arquitetura.** Um Canvas só, que não é remontado. Componentes em `src/components` não importam
Three.js nem `src/rendering`. O Canvas não conhece a interface: recebe oito props. Animação por
quadro não passa pelo React.

**Desempenho** ([PERFORMANCE.md](PERFORMANCE.md)). O Canvas só desenha quando algo muda, então um
fundo animado ou um modelo que gira sozinho acabaria com o repouso, que hoje é de zero quadros.
A abertura do corpo baixa 2,2 MB de modelos; fontes, imagens e vídeos da identidade entram
nessa conta. Cada efeito que redesenha a tela inteira (desfoque, sombra, pós-processamento) pesa no atlas,
que já desenha até 727 malhas. O painel é HTML comum: animá-lo é barato se usar só `transform` e `opacity`.

**Dispositivos.** Só um notebook com placa NVIDIA foi medido de verdade; celular, só
emulado ([ACCESSIBILITY.md](ACCESSIBILITY.md)). O Canvas desenha a no máximo 2× a densidade da tela.

**Ciência.** As cores dos modelos são ilustrativas e as três referências não se misturam. A
interface precisa continuar dizendo quando muda o modelo, o organismo ou o tipo de representação
(em escala ou esquemática), e mostrar atribuição e licença de cada modelo. Escala, posição,
orientação e lateralidade não são matéria de estilo.

**Acessibilidade.** O que já foi conquistado e não pode regredir:

- tudo funciona por teclado, inclusive as 178 listas de estruturas e a câmera;
- nenhum comando perde o foco;
- alvos de pelo menos 24 px e contraste de 4,5:1, inclusive sobre o modelo;
- o nome de cada controle começa pelo texto visível;
- reflow a 320 px e zoom de 400% sem perder conteúdo;
- movimento reduzido respeitado em câmera e transições;
- estado nunca só por cor.

Os testes em `src/app/exploration-interface-markup.test.ts` e o harness de teclado dependem dos
nomes acessíveis. Mudar um rótulo é permitido, mas muda teste e harness junto.

## Oportunidades

| Onde | Hoje | Por quê vale mexer |
| --- | --- | --- |
| Início | abre direto no corpo, com uma frase | não diz o que dá para fazer nem por onde começar |
| Descoberta | lista fechada "Explorar sistemas anatômicos" | as 32 cenas não aparecem num só lugar, e não há busca |
| Percurso | migalhas que acumulam cada visita | crescem sem limite; a escala em que se está não aparece |
| Camadas | até 50 linhas, cinco controles cada | é a tela mais longa do produto; falta hierarquia e filtro |
| Botão de isolar | muda de nome e também marca `aria-pressed` | o leitor de tela anuncia o estado duas vezes |
| Estrutura | resumo, relações e fontes com o mesmo peso | falta ordem de leitura para quem está aprendendo |
| Celular | painel fixo em 42% da altura | não dá para ver o modelo inteiro nem ler confortavelmente |
| Celular deitado | mesmo desenho do retrato | sobra uma faixa estreita para o modelo |
| Carregando | texto num balão | a cena grande demora segundos em rede comum, sem indicar progresso |
| Erro inesperado | página padrão do Next, em inglês | é a única tela fora do idioma e da identidade |
| Troca de escala | cobertura branca de até 600 ms | é o momento de mostrar a mudança de escala, que é a ideia do produto |

## Recomendações

1. **Design system.** Começar por tokens (cor, texto, espaço, raio, sombra, duração) em variáveis
   CSS, com os quatro módulos atuais migrados antes de qualquer desenho novo. Botão, marcador,
   lista de camadas, cartão e painel são os componentes que se repetem. [STRUCTURE.md](STRUCTURE.md) reserva `src/components/ui` para eles.
2. **Cor.** Poucas, para que as do modelo sejam as protagonistas. Uma cor de ação, não duas.
   Decidir cedo se haverá tema escuro: ele muda o fundo do Canvas e o destaque da seleção, que hoje
   são pensados para fundo claro.
3. **Tipografia.** Reduzir os oito tamanhos a quatro ou cinco. Se houver fonte própria, servir do
   próprio site (`next/font`) e medir o peso.
4. **Hierarquia.** Modelo primeiro, estrutura selecionada depois, controles por último, créditos sempre ao alcance.
5. **Responsividade.** Painel ajustável no celular (recolhido, meio, cheio), com alternativa por botão
   ao gesto de arrastar, e um desenho próprio para a tela deitada.
6. **Microinterações e transições.** Curtas, com versão sem movimento e sem quadro em repouso.
7. **Navegação.** Um mapa das escalas e dos sistemas, busca por estrutura e o lugar atual sempre visível.
8. **Guided Mode.** Mostrar em que ponto da viagem de escala a pessoa está e destacar o que mudou de
   uma etapa para a outra: representação, organismo ou tamanho.
9. **Explore Mode.** Revelar os controles aos poucos: primeiro ver e tocar, depois sistemas, depois camadas.
10. **Apresentação científica.** Um formato único para "o que é", "em que escala", "de onde vem" e "o que
    não sabemos", com o estado de revisão à vista.
11. **Carga e erro.** Progresso nas cenas grandes e página de erro própria (`error.tsx`) em português.

## Como validar

Antes de publicar qualquer tela nova: testes, lint e build em clone limpo; as 178 listas por
teclado; axe nas 36 páginas e contraste sobre o modelo; matriz visual nas quatro larguras; abertura
do corpo e do atlas a 10 Mbit/s comparada com a tabela de [PERFORMANCE.md](PERFORMANCE.md); e zero
quadros em repouso.

## Decisões que são do proprietário

- nome, marca, público principal e tom;
- tema escuro;
- tirar ou não da publicação os modelos originais que o navegador já não baixa ([ADR 0018](adr/0018-entrega-comprimida-meshopt.md));
- revisão científica por especialista, antes de o produto se apresentar como material de ensino;
- testes em aparelhos reais e com pessoas que usam leitor de tela.
