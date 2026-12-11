# O que uma seleção mostra

A seleção é de uma **estrutura** (um nó do grafo). A cena pode ter um objeto para ela, vários ou nenhum.
A aparência do destaque está em [ANATOMICAL-HIGHLIGHT.md](ANATOMICAL-HIGHLIGHT.md).

## Cobertura

`selectionCoverage` (`src/app/selection-coverage.ts`) reúne a estrutura e as suas partes, seguindo só as
relações de parte e todo do grafo, e fica com as que a cena desenha.

| Tipo | Quando | O que se vê | O que a interface diz |
| --- | --- | --- | --- |
| `direct` | a cena tem objetos declarados como a estrutura | ela destacada | — |
| `aggregated` | a cena tem todas as partes | todas, com um contorno só | quantas partes são |
| `partial` | a cena tem só algumas partes | as que existem | que é só uma parte |
| `scene` | a cena inteira mostra a estrutura, ou parte dela | nada destacado | que nada se destaca em separado |
| `none` | nenhuma geometria | nada destacado | que não há geometria aqui |

Nenhuma relação é inferida. Uma estrutura que se conecta a outra, se associa a ela ou a contém não é
parte dela, e nenhuma relação foi criada para preencher lacunas.

Contagem em 32 cenas × 1.019 estruturas:

| `direct` | `aggregated` | `partial` | `scene` | `none` |
| ---: | ---: | ---: | ---: | ---: |
| 2.434 | 266 | 58 | 87 | 29.763 |

`none` é o normal: cada cena mostra um recorte do grafo, e a interface só lista as estruturas dela.

## Duas correções

**Pelve óssea.** Selecionar a pelve no corpo humano não destacava nada: a cena tem os ossos, e nenhum
objeto chamado "pelve". Agora destaca os cinco: sacro, cóccix, ílio, ísquio e púbis. A cena
declara cada um dos três últimos como um objeto só, dos dois lados: eles entram quando os dois ossos do
quadril estão na seleção, e não quando só um está.

**Discos intervertebrais.** O mesmo, com os 22 discos do modelo. As camadas dos dois começam ocultas; a interface
diz que a estrutura não está à vista e qual camada a mostra.

## Lacunas conhecidas

São dos modelos ou do catálogo, e continuam:

| Onde | O que |
| --- | --- |
| Joelho HRA | só os meniscos: a seleção é parcial |
| Discos HRA | o que fica entre L5 e o sacro não está no modelo |
| Osso do quadril, no corpo humano | um lado só não se destaca: o arquivo os separa, mas o catálogo os declara juntos |
| Núcleos pulposos HRA | nomes deslocados de um nível na fonte; o grafo não os identifica um a um |
| Constritor médio da faringe e flexor curto do polegar | esquerdo e direito trocados no BodyParts3D 4.0; a seleção destaca o lado que a fonte declara |
| Lobo esquerdo do timo HRA | o centro da malha fica do lado direito |

## Texto

A seção "Estrutura selecionada" do painel traz o nome, o que é, o que é destacado (tabela acima) e, se a
camada está oculta, qual. É uma região viva: um leitor de tela a anuncia. As listas de estruturas mostram
a selecionada, e o clique no modelo, a lista e as relações dão no mesmo estado.

"Sem cena própria" não é "sem geometria": uma estrutura que a cena mostra em parte, como o coração no
corpo humano, recebe as duas informações, e o painel não a diz indisponível.

Selecionar **não move a câmera**. "Enquadrar seleção" o faz, e só então; ver
[INTELLIGENT-FRAMING.md](INTELLIGENT-FRAMING.md).
