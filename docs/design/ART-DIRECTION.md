# Direção artística: Scientific Immersion

Bloco 08A. Como o BioScale deve parecer e se comportar, do organismo à molécula.

## 1. A ideia

Uma bancada clara onde só o espécime tem cor. A pessoa olha para a vida, e não para a interface.

Contemporânea, sofisticada, científica, tecnológica, educacional, objetiva, acolhedora e
minimalista. Na prática:

| É | Não é |
| --- | --- |
| espaço claro, com ar | painel de controle cheio de cartões e números |
| uma ação principal por vez | dez botões com o mesmo peso |
| linhas orgânicas em repouso | fundo animado, partículas, neon |
| precisão dita em palavras | aparência de hospital ou de jogo |
| superfícies opacas e nítidas | vidro, brilho e gradientes decorativos |

## 2. Princípios

Valem em qualquer escala, do corpo ao DNA.

1. **O modelo é o protagonista.** Ele ocupa o centro e é o único elemento com cor forte. Painel
   nenhum o cobre sem que a pessoa peça.
2. **O lugar na escala está sempre claro.** Em toda tela se sabe de onde se veio, onde se está e o
   que há dentro.
3. **O que se vê diz o que é.** Modelo medido, reconstrução ou esquema: a diferença aparece sem
   procurar. Em escala ou fora dela, revisado ou não.
4. **Primeiro o essencial.** Nome, uma frase, uma ação. O resto, a pedido.
5. **Nada se move sozinho.** Todo movimento responde a alguém e acaba.
6. **A mesma gramática em todas as escalas.** Um osso e um nucleossomo se selecionam, se isolam e
   se creditam do mesmo jeito.

## 3. Interação

| Estado | Como aparece |
| --- | --- |
| Apontado | o fundo do controle muda de tom; nada cresce nem se desloca |
| Foco | contorno de 2 px em teal, afastado 2 px, só com teclado |
| Pressionado | um tom mais escuro, imediato |
| Ligado | fundo teal claro e `aria-pressed` |
| Selecionado | fundo teal claro, peso maior e atributo (`aria-current`, `aria-selected`) |
| Desabilitado | metade da opacidade; o motivo precisa estar claro em volta |
| Carregando | o controle mantém o lugar e o nome; o modelo, um texto com a contagem |
| Erro | ícone, palavra e o que fazer; nunca só vermelho |
| Sucesso | ícone e palavra; some quando deixa de importar |
| Aberto e recolhido | seta que gira; o conteúdo aparece no lugar, sem empurrar o modelo |
| Navegação | link para outra tela, botão para agir nesta |

### Movimento

| Duração | Para quê |
| --- | --- |
| 80 ms | resposta ao toque |
| 140 ms | cor e fundo de controles |
| 220 ms | abrir e recolher |
| 360 ms | painéis e entradas |

- Saída rápida, chegada suave: `cubic-bezier(0.2, 0, 0, 1)`.
- Só `transform`, `opacity` e cor. O que muda tamanho muda de uma vez.
- Qualquer transição pode ser interrompida e parte de onde está.
- O que reage ao cursor usa mola amortecida; o resto, curva de tempo.
- **Movimento reduzido:** as durações vão a zero, e o BioWave fica parado.
- Movimento nunca é o único sinal de que algo mudou.
- O que é grande se move menos que o que é pequeno.

## 4. Composição

- **Fundo:** branco gelo, com o BioWave discreto ([como ficou](BIOWAVE-INTEGRATION.md)).
- **Modelo:** centro, com margem; o fundo é mais liso ao redor dele.
- **Painéis:** brancos, opacos a 95%, uma sombra leve, presos às bordas.
- **Texto:** alinhado à esquerda, curto, uma ideia por parágrafo.

Wireframes em [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md).

## 5. Os modelos hoje

Avaliação das capturas da auditoria. **Nada foi alterado neste bloco**: materiais, luzes, câmera e
GLBs são os do 07F.

| Aspecto | Estado |
| --- | --- |
| Superfície humana | 373 mil triângulos e uma só cor marrom, sem textura, poros nem variação de tom. A forma é real, do Visible Human, mas se lê como argila |
| Iluminação | uniforme; volume fraco no tronco e nos membros; sem sombra de contato, o corpo flutua |
| Materiais | cor chapada por estrutura. Músculos e órgãos saturados, ossos bons, vasos e nervos por convenção |
| Enquadramento | bom no corpo inteiro; em algumas regiões o modelo abre pequeno ou deslocado pelo painel |
| Contraste | bom em ossos e músculos; fraco no neurônio, na mielina e nas camadas transparentes |
| Profundidade | pouca: falta oclusão entre peças próximas, sobretudo no atlas completo |
| Consistência | três referências anatômicas com paletas próprias, e esquemas com outra; a passagem do modelo medido ao esquema não se percebe |
| Realismo | baixo na pele, médio nos órgãos, alto no esqueleto e nas moléculas, que vêm de dados experimentais |

### O que se resolve com apresentação, no 08C

| Oportunidade | Como |
| --- | --- |
| Volume e assentamento | luz principal e de contorno, sombra de contato simples |
| Profundidade do atlas | oclusão aproximada, se couber no orçamento de quadro |
| Saturação dos órgãos | ajuste de materiais na cena, com revisão científica da convenção |
| Contraste do neurônio | fundo, espessura mínima aparente, contorno |
| Destaque da seleção | cor de seleção ligada ao tema, com contorno |
| Abertura das cenas | enquadramento que desconta o painel |
| Nucleossomo e DNA | oclusão e contorno, para ler a superfície das moléculas |
| Célula e núcleo | translucidez que mostre o interior sem lavar |

### O que exige outro modelo

| Limite | Por quê |
| --- | --- |
| Pele convincente | o arquivo não tem coordenadas de textura nem imagens: cor, poros e variação não têm onde entrar |
| Cabelo, olhos, unhas | não existem no arquivo |
| Encéfalo em dobras | aguarda licença ([ADR 0004](../adr/0004-encefalo-bloqueado-por-licenca.md)) |
| Músculos com fibras | o atlas não as tem; uma textura genérica seria invenção |

O modelo de corpo humano guardado só no computador do proprietário continua fora de uso e de
publicação, por licença ([ASSETS.md](../ASSETS.md)).

## 6. Limites

- A avaliação é visual, de uma pessoa, em uma tela.
- Nenhuma mudança de material foi medida; custos e ganhos são do 08C.
