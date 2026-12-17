# Arquitetura de informação

Proposta do Bloco 08A. Explorar, a barra de escalas e a busca foram implementados nos Blocos 09 e 09.1
([ADR 0031](../adr/0031-interface-em-volta-do-modelo.md), [ADR 0033](../adr/0033-interface-consolidada.md)); a página
inicial e a biblioteca, não.

## 1. Organização

```
BioScale
├── Início              o que é, por onde começar
├── Explorar            uma estrutura por vez, em qualquer escala
│   ├── sistemas        o corpo por sistema
│   └── escalas         corpo › sistema › órgão › tecido › célula › organela › molécula
├── Jornada             do corpo humano ao DNA
├── Biblioteca          todas as estruturas do acervo, por sistema e por escala
└── Busca               de estruturas, em Explorar
```

Fontes, créditos e estado de revisão não são uma página: acompanham cada estrutura.

| Área | Pergunta que responde | Hoje |
| --- | --- | --- |
| Início | O que é isto? Por onde começo? | a cena do corpo, sem apresentação |
| Explorar | O que é esta estrutura? O que há dentro? Onde ela fica? | existe |
| Jornada | Como se vai do corpo ao DNA? | existe |
| Biblioteca | O que há no acervo? | não existe |
| Busca | Onde está X? | existe, no painel de sistemas |

## 2. Divulgação progressiva

Três níveis, sempre na mesma ordem:

1. **À vista:** nome, nível, uma frase, uma ação principal e os avisos curtos (escala, revisão).
2. **A um clique:** camadas, fontes, relações, ressalvas por extenso.
3. **Sob demanda:** controles avançados, isolar por região, listas de estruturas.

Regra de corte: se a maioria das pessoas não precisa daquilo para entender a tela, não é do nível 1.
A exceção são os avisos científicos. Que um modelo está fora de escala ou sem revisão se diz sempre
no nível 1; o porquê, no 2.

## 3. Distribuição

| | Celular | Tablet | Computador |
| --- | --- | --- | --- |
| Modelo | metade de cima | centro | centro |
| Sistemas | tela cheia, por um botão | gaveta à esquerda | coluna à esquerda |
| Estrutura | folha inferior | folha inferior ou gaveta à direita | coluna à direita |
| Câmera | barra vertical, quatro ações | barra horizontal | barra horizontal |
| Escalas | setas de subir e descer | barra | barra |

No produto, desde o Bloco 09: sistemas à esquerda e estrutura à direita, a partir de 1180 px; sistemas atrás
de um botão, entre 641 e 1179; folha com abas, até 640. A câmera é uma barra horizontal e as escalas, uma
barra, em todas ([ADR 0031](../adr/0031-interface-em-volta-do-modelo.md)).

## 4. Navegação entre escalas

A barra de escalas é a peça própria do BioScale: sete paradas, do corpo à molécula, com a atual
marcada. Regras:

- só leva a cenas que existem; parada sem cena fica visível e desligada, com a explicação;
- uma estrutura que não tem nível menor diz isso, em vez de mostrar um botão morto;
- usa as relações do grafo, sem inventar passagem entre estruturas que não se contêm;
- é uma lista comum para teclado e leitores de tela.

Os níveis "sistema", "organela" e os demais rótulos da barra são propostos. Os quatro domínios do
grafo (anatomia, histologia, célula e molécula) não mudam.

## 5. Wireframes

Doze telas em [wireframes/](wireframes), geradas por `node scripts/design/wireframes.mjs`. Todas
trazem no rodapé "Proposta conceitual. Ainda não implementada". O modelo é uma silhueta, e o
BioWave, um desenho parado do efeito.

| Tela | O que propõe | Bloco |
| --- | --- | --- |
| [Página inicial](wireframes/01-home.svg) | apresentação à esquerda, modelo à direita, entrada por escala | 08F |
| [Explore, computador](wireframes/02-explore-desktop.svg) | sistemas, modelo e estrutura em três colunas | 08D |
| [Explore, celular](wireframes/03-explore-mobile.svg) | modelo em cima, folha inferior, quatro ações de câmera | 08D |
| [Guided, computador](wireframes/04-guided-desktop.svg) | todas as etapas à vista, uma próxima etapa clara | 08E |
| [Guided, celular](wireframes/05-guided-mobile.svg) | progresso em cima, navegação ao alcance do polegar | 08E |
| [Painel de estrutura](wireframes/06-structure-panel.svg) | nome, frase, ação, abas, avisos | 08D |
| [Painel de sistemas](wireframes/07-systems-panel.svg) | lista com filtro | 08D |
| [Painel de camadas](wireframes/08-layers-panel.svg) | dois níveis, dois botões por linha, seletor nativo | 08D |
| [Busca](wireframes/09-search.svg) | resultados por tipo, com o lugar de cada um | 08F |
| [Carregamento](wireframes/10-loading.svg) | interface já utilizável, contagem real de arquivos | 08D |
| [Erro](wireframes/11-error.svg) | o que falhou, o que ainda funciona, o que fazer | 08D |
| [Sem WebGL](wireframes/12-without-webgl.svg) | o conteúdo completo, em texto | 08D |

### O que já existe por trás de cada tela

Serve para o 08D não prometer o que o acervo não tem.

| Elemento desenhado | Existe? |
| --- | --- |
| Cenas, relações, fontes, revisão, escala declarada | sim |
| Girar, aproximar, enquadrar, isolar, tornar transparente, restaurar | sim |
| Lista nativa de estruturas (178 no produto) | sim, e deve continuar nativa |
| Contagem de modelos carregados | os dados existem; a tela, não |
| Dez sistemas, com cena própria | sim; nervoso e reprodutor têm duas cada. O tegumentar não tem cena e ficou de fora |
| Barra de escalas | sim, desde o Bloco 09 |
| Busca | sim, desde o Bloco 09.1 |
| Biblioteca, página inicial | não |
| Conteúdo em texto sem WebGL | em parte: o painel funciona, sem o aviso nem a ordem propostos |

## 6. Limites

- Hipótese de projeto, sem teste com usuários.
- Os nomes das áreas são provisórios.
- Wireframes não definem quebras exatas nem estados intermediários.
