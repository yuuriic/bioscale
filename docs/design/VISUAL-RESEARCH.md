# Auditoria e pesquisa visual

Bloco 08A, 10/12/2026. O que havia de errado na interface do BioScale, o que produtos parecidos
fazem e o que disso serve a um produto que vai do corpo à molécula.

## 1. Auditoria da interface publicada

Versão avaliada: `4d52503`, em produção local, no Chrome 158. Capturas em 1440×900, 768×1024 e
390×844 (celular emulado): corpo humano, atlas integrado, esqueleto, músculos, neuroanatomia,
órgãos, neurônio, núcleo, nucleossomo, DNA, jornada guiada, carregamento, falha, sem WebGL e 404.

Severidade: **alta**, atrapalha o uso; **média**, confunde ou cansa; **baixa**, é só aparência.
Frequência: em quantas das 32 cenas aparece. "08B" na última coluna quer dizer resolvido nesta entrega.

### Interface

| # | Problema | Severidade | Frequência | Onde se resolve |
| --- | --- | --- | --- | --- |
| 1 | Entre 641 e 1024 px, o painel de 360 px cobre metade do modelo; na jornada, o cartão de entrada cobre o corpo | alta | todas | 08D, 08E |
| 2 | Nenhuma marca: o nome do produto era texto de 15 px | média | todas | 08B |
| 3 | O nome da estrutura se repete de três a quatro vezes na mesma tela | média | todas | 08D |
| 4 | O painel abre com um parágrafo de ressalvas, antes de qualquer ação; no celular, é só o que se vê | alta | quase todas | 08D |
| 5 | Os botões tinham todos a mesma forma e o mesmo peso, e rótulos quebrados em duas linhas | média | todas | 08B; hierarquia no 08D |
| 6 | "Esta estrutura tem como parte…" repetido em cada linha das relações | baixa | anatomia | 08D |
| 7 | Os sistemas ficam num recolhível pequeno, e as camadas, abaixo da dobra | alta | anatomia | 08D |
| 8 | Sem cor de identidade: dois azuis para a mesma função, valores soltos em quatro arquivos CSS | média | todas | 08B |
| 9 | Letra do sistema: a aparência mudava de um computador para outro | baixa | todas | 08B |
| 10 | Barra de rolagem preta na jornada, com o sistema em modo escuro | baixa | jornadas | 08B |
| 11 | Carregamento pequeno, no alto, sem relação com o lugar do modelo | média | todas | 08D |
| 12 | Falha sem hierarquia: a mensagem e o botão eram pequenos, e nada dizia o que ainda funciona | média | rara | 08B em parte |
| 13 | 404 com link azul padrão e o painel do corpo ao lado | média | rara | 08B em parte |
| 14 | Anterior e Próxima eram links pequenos; o progresso, só texto | média | jornadas | 08E |
| 15 | Branco puro, sem profundidade entre fundo, painel e modelo | baixa | todas | 08B |

### Conteúdo e navegação

| # | Problema | Severidade | Frequência | Onde se resolve |
| --- | --- | --- | --- | --- |
| 16 | A primeira tela não diz o que é o BioScale nem por onde começar | alta | início | 08F |
| 17 | A escala, que é a ideia do produto, aparece só como palavra | alta | todas | 08D |
| 18 | Não há busca: chegar a uma de 727 estruturas depende de saber em que sistema ela está | alta | anatomia | 08F |
| 19 | Fontes e créditos no fim de um painel longo | média | todas | 08D |

### Modelos e renderização

A direção dos modelos está em [ART-DIRECTION.md](ART-DIRECTION.md) §5.

| # | Problema | Severidade | Frequência | Natureza |
| --- | --- | --- | --- | --- |
| 20 | Corpo humano marrom uniforme, sem textura nem sombra de contato | alta | corpo e cenas com a pele | modelo |
| 21 | O neurônio quase não se vê: linhas claras e finas | alta | neurônio | modelo e apresentação |
| 22 | Cores saturadas e chapadas em músculos e órgãos | média | atlas | materiais |
| 23 | Transparência lava o contraste do que fica atrás | média | camadas | renderização |
| 24 | Modelo pequeno ou descentrado em algumas aberturas | média | várias | enquadramento |

## 2. Referências consultadas

Consulta em 10/12/2026, sem conta nem assinatura. **Observado** quer dizer que abrimos a página
ou a ferramenta pública e vimos a tela inicial, sem ensaiar as funções. **Documentação** quer
dizer que lemos a página oficial ou um artigo. Nada foi copiado, e as capturas de terceiros não
fazem parte do repositório.

| Referência | Como | O que observamos |
| --- | --- | --- |
| [Mol\* Viewer](https://molstar.org/viewer/?pdb=1kx5) ([guia](https://molstar.org/viewer-docs/)) | observado | A mesma estrutura 1KX5 do nosso nucleossomo. Fundo claro e quente, árvore de estado à esquerda, controles densos à direita: completo, mas para quem já sabe. |
| [RCSB Mol\*](https://www2.rcsb.org/docs/3d-viewers/mol*/managing-the-display) | documentação | Alternar painéis, ocultar a sequência e ampliar o viewport como ajustes da pessoa. |
| [HRA EUI](https://apps.humanatlas.io/eui/) ([artigo](https://pmc.ncbi.nlm.nih.gov/articles/PMC9747802)) | observado | Três colunas: filtros com contagens, modelo, resultados. A fonte dos nossos órgãos HRA. Viewport preto, letra pequena. |
| [Zygote Body](https://www.zygotebody.com/) ([guia](https://lrnfast.zygotebody.com/)) | observado | Fundo branco; uma régua atravessa as camadas do corpo, da pele ao osso. |
| [Allen Brain Explorer](https://connectivity.brain-map.org/3d-viewer?v=1) ([guia](https://brain-map.org/support/documentation/allen-brain-explorer-beta-user-guide), [ABC Atlas](https://community.brain-map.org/t/abc-atlas-user-guide-navigation-modes/2448)) | observado | Ontologia com busca ligada ao modelo. Fundo preto: ótimo contraste, aparência de instrumento. |
| [Cell Size and Scale](https://learn.genetics.utah.edu/content/cells/scale/) | observado | Um único controle deslizante, do grão de café ao átomo: a escala se entende sem texto. |
| [The Scale of the Universe](https://www.wikipedia.org/wiki/The_Scale_of_the_Universe) | documentação | A mesma ideia em escala cósmica; rolar é mudar de escala. |
| [Visible Body](https://www.visiblebody.com/) ([loja](https://apps.apple.com/app/id1117998129), [revisão](https://pmc.ncbi.nlm.nih.gov/articles/PMC8554937/), [ajuda](https://comsupport.fau.edu/kb/articles/visible-body-getting-started)) | documentação | Entrada por sistemas e regiões; a revisão registra dificuldade para voltar à tela inicial. |
| [Complete Anatomy](https://3d4medical.com/) ([camadas e sistemas](https://3d4medical.com/support/complete-heart/layers-and-systems), [guia](https://tech.medicine.wsu.edu/technology/complete-anatomy/complete-anatomy-basics/)) | documentação | Sistemas por ícones; isolar, esmaecer e ocultar os outros como três ações distintas. |
| BioDigital Human ([ajuda](https://support.biodigital.com/hc/en-us/articles/360038311874-November-2019)) | documentação | Árvore anatômica e restauração da cena. O site recusou acesso automático e não insistimos. |
| [Smithsonian Voyager](https://smithsonian.github.io/dpo-voyager/) | documentação | Anotações e percursos presos ao modelo. O visualizador recusou acesso automático. |
| [Flow Fields, Tyler Hobbs](https://tylerxhobbs.com/words/flow-fields) | documentação | Linhas que seguem um campo: continuidade e densidade variável são o que as faz parecer orgânicas. |
| [Wavy Lines](https://www.framer.com/community/marketplace/components/wavy-lines/) e [linhas interativas](https://www.framer.com/marketplace/components/interaction-lines-bg/), no Framer; [estudo no CodePen](https://codepen.io/pimskie/pen/PbYxXJ) | documentação | Fundos de linhas são comuns, e quase todos se movem sozinhos. Código não lido nem usado. |
| [Complexidade visual](https://www.nngroup.com/videos/managing-visual-complexity/) e [divulgação progressiva](https://uxtigers.com/post/progressive-disclosure) | documentação | Mostrar primeiro o essencial; o avançado, a pedido. |
| [Visualização de dados, IBM](https://www.ibm.com/design/language/data-visualization/design/basics/) | documentação | Cor com função, e pouca. |
| WCAG 2.2: [2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) e [2.3.3](https://w3c.github.io/wcag/understanding/animation-from-interactions) | documentação | Movimento automático precisa de pausa; movimento por interação precisa poder ser desligado. |

## 3. Comparação

Só o que pudemos ver ou ler. Um traço significa que não sabemos, e não que falta.

| | Mol\* | HRA EUI | Zygote | Allen | Visible Body | Complete Anatomy | BioScale hoje |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fundo | claro | preto | branco | preto | — | — | branco gelo |
| Lugar do modelo | centro | centro | tela toda | centro | centro | centro | tela toda |
| Navegação | árvore | filtros com contagem | busca e hierarquia | ontologia | sistemas e regiões | ícones de sistemas | lista no painel |
| Busca | sim | sim | sim | sim | sim | sim | não |
| Isolar e esmaecer | sim | — | opacidade | — | sim | sim | sim |
| Do organismo à molécula | só molécula | do corpo à célula | só corpo | só encéfalo | só corpo | só corpo | sim |
| Narrativa guiada | — | — | — | — | sim | sim | sim |
| Fonte de cada modelo à vista | sim | sim | — | sim | — | — | sim |
| Controles densos | muito | muito | médio | muito | médio | muito | médio |

A comparação descreve intenções de projeto. Não mede qualidade, e os produtos comerciais têm muito
mais conteúdo e anos de refinamento: igualá-los não é a meta.

### Padrões

| | Padrão | Para o BioScale |
| --- | --- | --- |
| **Eficaz** | Sistemas como primeiro nível, sempre à vista | adotar no 08D |
| | Um controle único para atravessar camadas (Zygote) ou escalas (Cell Size and Scale) | adotar: a barra de escalas dos wireframes |
| | Busca ligada ao modelo (Allen) | adotar no 08F |
| | Isolar, esmaecer e ocultar como ações distintas (Complete Anatomy) | já temos; falta hierarquia |
| | Fonte junto do modelo (HRA, Mol\*) | já temos; falta estar à mão |
| **Inadequado** | Dezenas de controles abertos ao mesmo tempo | recolher o avançado |
| | Perder o caminho de volta | manter o percurso sempre visível |
| | Viewport preto | escurece a leitura e afasta quem está começando |
| | Fundos que se movem sozinhos | o BioWave só reage |
| **Incompatível** | Navegação só por anatomia regional | não serve para célula e molécula |
| | Ontologia completa como menu | mostraria o que o acervo não tem |
| | Representações moleculares à escolha (fita, superfície, esferas) | nossos modelos têm uma só |

**Problemas recorrentes.** Letra pequena, painéis que competem com o modelo e nada que explique a
passagem de uma escala a outra. **Oportunidade.** Nenhuma das que consultamos vai do organismo à
molécula com fonte e limites de cada modelo à vista. É o que o BioScale já faz e ainda não mostra
bem.

## 4. Públicos: hipóteses

Não houve pesquisa com usuários. São suposições para orientar o projeto, a confirmar.

| Público suposto | O que precisaria fazer | O que isso pede da interface |
| --- | --- | --- |
| Estudantes de Ciências Biológicas | ligar estruturas a processos; passar de uma escala a outra | barra de escalas, relações legíveis |
| Estudantes da saúde | achar e nomear estruturas | busca, isolamento, nomes precisos |
| Educadores | mostrar numa aula, num projetor, em minutos | jornadas, texto grande, links estáveis |
| Pessoas curiosas | entender sem vocabulário prévio | um começo óbvio, uma ideia por tela |
| Usuários de ferramentas científicas | conferir a origem e os limites do que veem | fontes, licença, escala e revisão à mão |

## 5. Limites desta pesquisa

- Sem usuários, entrevistas nem dados de mercado.
- Ferramentas pagas só por documentação; recursos podem ter mudado.
- Celulares e tablets emulados; nenhum aparelho físico.
- Severidade e frequência são julgamento de projeto, não medida de uso.
