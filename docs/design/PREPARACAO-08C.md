# Preparação do Bloco 08C

O 08C trata do visualizador 3D: luz, materiais, fundo e enquadramento. Nada dele foi iniciado. No
fim há recomendações para os blocos 08D a 08H, com a mesma ressalva.

> **Situação.** As seções 1 (fundo) e 2 (luz) foram feitas nos Blocos 08C.1 e 08C.2:
> [BIOWAVE-INTEGRATION.md](BIOWAVE-INTEGRATION.md), [LIGHTING.md](../rendering/LIGHTING.md) e
> [VISUAL-DEPTH.md](../rendering/VISUAL-DEPTH.md). O restante passou para
> [PREPARACAO-08C3.md](../rendering/PREPARACAO-08C3.md). O texto abaixo fica como foi escrito.

## Ponto de partida

| | Situação |
| --- | --- |
| Identidade | branco gelo, Bio Teal nas ações, Geist, marca Onda. **Provisória**, à espera do proprietário |
| Produto | usa tokens, botões e marca. Disposição e textos não mudaram |
| Fundo | branco gelo em toda a tela; o Canvas é transparente e mostra o `<body>` |
| Tema escuro e BioWave | prontos, só no catálogo |
| Modelos, luzes, câmera, materiais | iguais aos do 07F |

## O que o 08C precisa decidir

### 1. Fundo e BioWave

O Canvas já é transparente: pôr as linhas atrás dele não mexe no renderer. O que falta resolver:

| Problema | Opções | Recomendação |
| --- | --- | --- |
| A cobertura da troca de cena é opaca e esconderia as linhas a cada vez | linhas acima da cobertura; ou cobertura só sobre o modelo | esmaecer o próprio Canvas (`opacity`), sem cobertura |
| Camadas transparentes (30%) mostrariam as linhas através dos órgãos | desfazer as linhas no centro; ou linhas mais fracas | máscara radial que segue o enquadramento |
| Neurônio e mielina são finos e claros | idem | a mesma máscara, mais larga nessas cenas |
| Quem observa o cursor | o ancestral comum ao Canvas e ao BioWave | o contêiner da rota; já ignora arrastes |

**Aceite:** zero quadros do Canvas 3D causados pelas linhas; CPU por quadro dos dois somados até 3 ms
no atlas completo; contraste conferido em neurônio, mielina e transparências; tudo parado com
movimento reduzido e no celular.

### 2. Luz

Hoje há uma ambiente (0,4) e uma direcional (1,2). Recomenda-se, nesta ordem, medindo a cada passo:

1. direcional principal, direcional fraca de contorno e hemisférica no lugar da ambiente;
2. sombra de contato simples sob o corpo: um disco suave, sem mapa de sombra;
3. mapa de ambiente pequeno, gerado em código, sem arquivo de terceiros;
4. oclusão de ambiente, só se couber no orçamento do atlas completo.

Cada passo que exija redesenhar a tela inteira (oclusão, desfoque) pesa mais no atlas, com 727 malhas.

### 3. Materiais

- Reduzir a saturação de músculos e órgãos é decisão **científica e** estética: as cores são
  convenções documentadas. Mudá-las muda legendas e [ASSETS.md](../ASSETS.md).
- Ajustar na cena, e não nos GLBs, que são imutáveis e têm hash registrado.
- A pele: tom mais neutro e rugosidade alta ajudam, mas não a tornam convincente. O arquivo não tem
  coordenadas de textura.

### 4. Destaque da seleção

Hoje é uma emissão azul (`#2F6BFF`, 55%), que não é da identidade. Propostas: teal no claro e teal
claro no escuro, vindos dos tokens; e um segundo sinal além da cor, como contorno ou esmaecer o
resto, porque teal sobre vasos azuis ou músculos pode não bastar. Conferir nas 178 listas.

### 5. Enquadramento

O painel cobre a direita no computador e a parte de baixo no celular, e várias cenas abrem
centradas na tela toda. O enquadramento deve descontar o painel, sem mudar os limites de câmera de
cada cena.

### 6. Tema escuro

O que falta está em [THEMING.md](THEMING.md#o-que-o-08c-precisa-entregar). Pode ser adiado sem
prejuízo: o claro é o padrão.

### 7. A superfície humana

| Caminho | Ganho | Custo e risco |
| --- | --- | --- |
| Só luz e material | médio: volume e assentamento, ainda um manequim | baixo |
| Textura gerada por código (variação de tom, sem UV) | médio | shader próprio; sem verdade anatômica |
| Outro modelo, com licença | alto | licença, peso, e o alinhamento com a medula e o esqueleto, que hoje é exato |

Recomendação: luz e material no 08C; decidir sobre outro modelo à parte, com a licença na mão.

**Licença.** Qualquer modelo novo precisa permitir publicação e uso comercial, com atribuição possível
(CC0, CC BY ou licença comprada). ShareAlike precisa de análise jurídica: ver o encéfalo
([ADR 0004](../adr/0004-encefalo-bloqueado-por-licenca.md)) e a pele Z-Anatomy
([ASSETS.md](../ASSETS.md)). O modelo local bloqueado continua fora.

### Limites geométricos que nenhuma luz resolve

Pele sem textura, sem cabelo nem olhos; encéfalo ausente no corpo; músculos sem fibras; três
referências anatômicas de corpos diferentes; neurônio com espessura aproximada; célula e núcleo
esquemáticos.

## Critérios de qualidade visual

Para aprovar o 08C, nas 32 cenas, em 1440×900 e 390×844:

1. O volume se lê numa captura em tons de cinza.
2. Nenhuma estrutura selecionável some contra o fundo (3:1 no contorno).
3. O destaque se vê em qualquer estrutura e não depende só de cor.
4. O modelo abre inteiro, centrado no espaço livre.
5. Duas cenas vizinhas parecem do mesmo produto.
6. Nada sugere medida, textura ou cor que a fonte não tenha.

## Limites de desempenho

Os de [PERFORMANCE.md](../PERFORMANCE.md): zero quadros em repouso, um contexto WebGL, até 6,9 ms de CPU
por quadro com tudo aberto, e a abertura do corpo em até 3 s a 10 Mbit/s. O custo do desenho está nos
vértices, então efeitos por pixel têm folga no computador, mas **não foram medidos em celular
físico**.

## Recomendações para os blocos seguintes

Os desenhos estão em [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md).

**08D · Explore.** Começar pela faixa de 641 a 1024 px, onde o painel cobre metade do modelo. Nome, uma
frase e uma ação no alto; ressalvas a um clique, com os avisos curtos à vista. Usar `StructureLabel`,
`ScaleIndicator`, `RepresentationIndicator` e `ReviewStatus`. Os 178 seletores continuam nativos, e
mudar um nome acessível muda o teste e o harness de teclado junto.

**08E · Guided.** Todas as etapas à vista, a próxima como ação principal, e o que mudou entre uma etapa e
outra (organismo, escala, tipo de representação) dito com clareza.

**08F · Início, descoberta e busca.** Uma tela que diga o que é o BioScale. É o melhor lugar para
estrear o BioWave. A busca precisa de um índice gerado do grafo e não deve listar o que não tem cena.

**08G · Responsividade e microinterações.** Celular deitado, folha inferior em três alturas com botão
além do gesto, e um controle para desligar o BioWave. Aparelhos reais.

**08H · Validação visual global.** A matriz, as listas por teclado, contraste e desempenho, como nesta
entrega, mais leitores de tela, Firefox e Safari, e revisão científica das cores.

## Decisões do proprietário

1. A marca: Onda ou outro estudo.
2. Busca de anterioridade do nome e do símbolo.
3. BioWave: variação e intensidade, no laboratório.
4. Tema escuro no produto: sim ou não.
5. Modelo de pele: manter ou procurar outro.
