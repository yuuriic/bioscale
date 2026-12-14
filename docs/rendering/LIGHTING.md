# Iluminação

Como os modelos são iluminados desde o Bloco 08C.2, e por quê. Decisão:
[ADR 0025](../adr/0025-luz-presa-a-camera.md). Sombras, oclusão e leitura de volume:
[VISUAL-DEPTH.md](VISUAL-DEPTH.md).

**O que a imagem não afirma.** A luz mostra a cor declarada no modelo, que é uma convenção. Ela não
reproduz a aparência de tecidos reais.

## A configuração

| | Valor |
| --- | --- |
| Principal | direcional branca, 1,95; alta, à esquerda de quem olha (−0,8; 0,9; 0,8) |
| Preenchimento | direcional branca, 0,6; quase de frente (0,3; −0,1; 1) |
| Ambiente | hemisférica, branca em cima e cinza embaixo, 0,32; fixa na cena |
| Curva de tons | Khronos PBR Neutral, exposição 1 |
| Saída | sRGB |
| Sombras, mapa de ambiente, pós-processamento | nenhum |

A principal faz o volume. O preenchimento abre as sombras e, por vir de frente, escurece as bordas, que
assim se separam do fundo claro. A hemisférica impede que algo fique preto.

Principal e preenchimento **acompanham a câmera**. É o arranjo do ChimeraX, programa de referência em
visualização molecular: ao girar, é o modelo que se move sob a luz.

## No código

```text
src/rendering/lighting/
├── lighting-profile.ts           LightingProfile e SCIENTIFIC_LIGHTING: só números
├── light-rig.tsx                 LightRig: as luzes, montadas uma vez
├── contact-shadow.tsx            a sombra sob os pés
└── contact-shadow-geometry.ts    o disco
```

- **Um perfil, 32 cenas.** Nada nas cenas, no grafo ou no Engine fala de luz.
- **Montadas uma vez.** As luzes são irmãs da cena dentro do Canvas: trocar de cena não as recria.
- **Sem quadros próprios.** O `LightRig` copia a orientação da câmera num quadro que já ia ser
  desenhado, depois que ela foi posicionada. Parado, nada acontece.
- **Sem recursos da placa.** Nenhuma textura, nenhum alvo de renderização. Depois de uma perda de
  contexto, não há o que refazer.

Para mudar a luz, mude `SCIENTIFIC_LIGHTING` e compare no laboratório: `/design-system/environment`.

O laboratório tem também a luz "Estúdio anatômico", **candidata**: contraluz mais forte, menos preenchimento
e reflexos largos de um mapa de ambiente gerado (`LightingProfile.environment`, `studio-environment.tsx`).
O produto não a usa; só o corpo candidato ([BODY-CANDIDATES.md](../anatomy/BODY-CANDIDATES.md)).

## O que havia

Uma ambiente (0,4) e uma direcional (1,2), em (3; 5; 4), paradas na cena: "luzes técnicas", herdadas de um
cubo de teste. A curva era a ACES, padrão do React Three Fiber.

| Problema | É da luz? |
| --- | --- |
| De costas, o corpo era uma silhueta: quase toda a área visível com a mesma luminosidade (L\* 25,6 do percentil 5 à mediana) | **sim** |
| Cores 13% a 31% menos saturadas que as declaradas | **sim**, da curva ACES |
| O corpo parecia flutuar | **sim**: faltava sombra |
| Pele sem textura, aparência de argila | não: material e malha |
| Emenda atrás dos joelhos e nas costas do corpo | não: malha. A luz antiga a escondia no escuro |
| Neurônio claro sobre fundo claro | não: cor do material |

## Comparação

Oito cenas, mesma câmera, mesmos estados, 1440×900. Cada cena foi fotografada também com luz plana, que
dá a cor-base; as medidas comparam as duas.

- **Claro**: L\* mediano. **Escuro**: área quase preta (L\* < 20).
- **Cor**: saturação que sobra da cor-base. 1 é fiel.
- **Volume**: variação da luz sobre a superfície. Mais nem sempre é melhor.
- **Borda**: fração do contorno com 3:1 ou mais contra o fundo. [O que isso vale](VISUAL-DEPTH.md#contorno).
- **Seleção**: diferença de cor (ΔE) entre a estrutura selecionada e ela mesma sem seleção.

| Cena | Configuração | Claro | Escuro | Cor | Volume | Borda | Seleção |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Corpo | original | 49 | 0% | 0,82 | 0,45 | 74% | — |
| | **científica neutra** | 55 | 0% | **0,88** | 0,43 | 72% | — |
| | estúdio suave | 55 | 0% | 0,89 | 0,29 | 67% | — |
| | profundidade acentuada | 47 | 15% | 0,87 | 0,64 | 65% | — |
| Esqueleto | original | 60 | 0% | 0,73 | 0,46 | 43% | 27 |
| | **científica neutra** | 64 | 1% | **0,86** | 0,46 | 39% | **38** |
| | estúdio suave | 64 | 0% | 0,87 | 0,34 | 30% | 37 |
| | profundidade acentuada | 58 | 6% | 0,83 | 0,64 | 46% | 38 |
| Músculos | original | 37 | 8% | 0,86 | 0,49 | 82% | 46 |
| | **científica neutra** | 42 | 6% | **0,93** | 0,44 | 80% | **49** |
| | estúdio suave | 43 | 0% | 0,94 | 0,32 | 78% | 50 |
| | profundidade acentuada | 36 | 21% | 0,90 | 0,65 | 78% | 50 |
| Encéfalo | original | 50 | 1% | 0,87 | 0,34 | 85% | 25 |
| | **científica neutra** | 47 | 4% | **0,90** | **0,52** | 86% | **38** |
| | estúdio suave | 50 | 1% | 0,92 | 0,38 | 83% | 36 |
| | profundidade acentuada | 40 | 26% | 0,89 | 0,77 | 82% | 42 |
| Neurônio | original | 81 | 0% | 0,69 | 0,24 | 15% | 11 |
| | **científica neutra** | 80 | 0% | **0,77** | 0,25 | 16% | **13** |
| | estúdio suave | 83 | 0% | 0,82 | 0,19 | 8% | 11 |
| | profundidade acentuada | 80 | 0% | 0,74 | 0,28 | 19% | 12 |
| Núcleo | original | 56 | 1% | 0,76 | 0,37 | 27% | 22 |
| | **científica neutra** | 53 | 4% | **0,84** | **0,54** | 29% | **33** |
| | estúdio suave | 59 | 0% | 0,86 | 0,39 | 17% | 31 |
| | profundidade acentuada | 52 | 14% | 0,81 | 0,68 | 27% | 36 |
| DNA | original | 58 | 0% | 0,75 | 0,44 | 54% | 33 |
| | **científica neutra** | 60 | 1% | **0,86** | 0,47 | 49% | **42** |
| | estúdio suave | 64 | 0% | 0,89 | 0,39 | 39% | 39 |
| | profundidade acentuada | 57 | 9% | 0,83 | 0,67 | 48% | 50 |
| Linfático | original | 43 | 10% | 0,83 | 0,53 | 81% | 59 |
| | **científica neutra** | 51 | 1% | **0,92** | 0,36 | 74% | 52 |
| | estúdio suave | 51 | 0% | 0,92 | 0,28 | 71% | 54 |
| | profundidade acentuada | 48 | 7% | 0,89 | 0,52 | 72% | 51 |

A científica neutra foi escolhida por conservar a cor e o volume sem zonas pretas. A suave chega à
mesma cor, mas apaga volume e borda. A acentuada é a mais dramática e perde informação no escuro.

**Onde ela é pior que a original:** a borda, de 2 a 7 pontos, em corpo, ossos, músculos, DNA e
linfático, porque está mais clara ([nas 32 cenas](VISUAL-DEPTH.md#contorno), 78% para 73%); e o destaque no
linfático (52 contra 59), que continua o mais forte de todos.

## De onde vem a luz

Com a mesma luz, o modelo girado:

| | Parada na cena (original) | Nova, parada na cena | **Nova, presa à câmera** |
| --- | ---: | ---: | ---: |
| Corpo de lado: área quase preta | 0% | 49% | **0%** |
| Corpo de costas: L\* mediano | 26, sem variação | 10 | **55** |
| Encéfalo de lado: área quase preta | 2% | 82% | **3%** |
| Encéfalo de costas: L\* mediano | 21 | 21 | **47** |

A hemisférica fica parada na cena: presa à câmera, o resultado é quase igual (diferença de até 1 em L\*), e
parada ela dá uma pista fixa do que é cima.

## Curva de tons

Mesma luz, só a curva muda:

| | Saturação que sobra | Problema |
| --- | ---: | --- |
| **Khronos PBR Neutral** | 0,76 a 0,90 | |
| ACES (a anterior) | 0,65 a 0,83 | esfria e lava as cores |
| Nenhuma | 0,64 a 0,76 | estoura cada canal por conta própria |
| AgX | 0,46 a 0,55 | feita para fotografia; aqui, desbota |

## Contorno

Uma terceira luz, por trás, foi testada. Ela faz o que se espera sobre fundo escuro: um fio claro na
silhueta. Sobre branco gelo, o fio claro **funde** a borda com o fundo: a fração do contorno com 3:1 cai
de 87% para 85% no encéfalo, de 43% para 41% nos ossos e de 17% para 14% no neurônio. Ficou de fora. Quem
separa o modelo do fundo é o preenchimento frontal, que deixa as bordas mais escuras.

## Um perfil basta?

Sim. Nas moléculas e células, a mesma luz dá o maior ganho de cor e de destaque (tabela acima), porque
são formas arredondadas e foscas, como as anatômicas. O neurônio segue difícil de ver com qualquer uma
das quatro: é claro, e a solução é de material ou de contorno. A única diferença entre cenas é a sombra
de contato do corpo.

## Custo

| | Original | Agora |
| --- | ---: | ---: |
| CPU por quadro, atlas completo, mediana | 2,7 a 3,0 ms | 2,3 a 3,0 ms |
| CPU por quadro, corpo, mediana | 0,2 a 0,3 ms | 0,3 ms |
| Primeira compilação do programa da placa | 28 ms | 40 ms |
| Maior quadro ao abrir o corpo, mediana | 73 ms | 102 ms |
| Maior quadro ao abrir o encéfalo, mediana | 40 ms | 51 ms |
| Primeira vez que o corpo fica transparente | 58 ms | 80 ms |

O programa da placa tem mais uma luz e outra curva, e o Windows leva mais 12 ms para compilá-lo. Acontece
uma vez por programa; a segunda transparência leva 1 ms. Com a tela já parada, ninguém vê; ao abrir a
cena, soma 30 ms aos 2,8 s do corpo.

## Limites

- Medido numa máquina, no Chrome. A cor depende da tela de cada um.
- "Volume" e "borda" são estatísticas de imagem. Não medem compreensão nem substituem uma pessoa.
- O tema escuro precisará de outro perfil.

## Fontes

Consultadas em 10/12/2026.

| Assunto | Fonte |
| --- | --- |
| Luz-chave e preenchimento em coordenadas da tela | [ChimeraX, *lighting*](https://www.cgl.ucsf.edu/chimerax/docs/user/commands/lighting.html) |
| Curva PBR Neutral | [Khronos, comparação de curvas](https://modelviewer.dev/examples/tone-mapping) e [anúncio](https://www.jonpeddie.com/news/khronos-releases-tone-mapper-specifications/) |
| Luzes do Three.js | [manual](https://threejs.org/manual/en/lights.html), [DirectionalLight](https://threejs.org/docs/pages/DirectionalLight.html), [HemisphereLight](https://threejs.org/docs/pages/HemisphereLight.html) |
| Diferenças entre curvas no Three.js | [fórum](https://discourse.threejs.org/t/tone-mapping-overview/75204) |
| Oclusão com a curva Neutral | [fórum](https://discourse.threejs.org/t/ambient-occlusion-wrong-with-khronos-neutral-tone-mapper/68192) |
| Mapa de ambiente gerado em código | [fórum](https://discourse.threejs.org/t/generating-an-environment-map-from-scratch/37857) |
| Renderização sob demanda | [React Three Fiber](https://r3f.docs.pmnd.rs/advanced/scaling-performance) |
