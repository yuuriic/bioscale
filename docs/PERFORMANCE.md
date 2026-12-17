# Desempenho

Estado ao fim do Bloco 07F, em dezembro de 2026. "Antes" é a versão publicada do Bloco 07E
(`431ad29`); "agora" é a do Bloco 07F. As decisões estão nos ADRs
[0018](adr/0018-entrega-comprimida-meshopt.md) (entrega comprimida),
[0019](adr/0019-clique-e-materiais.md) (clique e materiais) e
[0020](adr/0020-carregamento-cancelavel.md) (carregamento cancelável).

As ondas e a luz do Bloco 08C vieram depois e são comparadas [à parte](#bloco-08c-ondas-e-luz). **Desde o Bloco 09.1,
os atlas abrem com todas as camadas**, e os tempos deles nas tabelas abaixo não valem mais: ver
[tudo ligado](#bloco-091-tudo-ligado).

**O que este documento não afirma.** Todos os números são de um só notebook com placa dedicada.
Celular aparece como emulação de tela, rede e processador, e não de um aparelho. Nada aqui promete
desempenho em equipamento não medido.

## Em resumo

| | Antes | Agora | |
| --- | ---: | ---: | ---: |
| Modelos baixados ao abrir as 32 cenas, uma a uma | 97,8 MB | 43,3 MB | −56% |
| Corpo humano pronto, a 10 Mbit/s | 5,7 s | 2,8 s | −52% |
| Atlas pronto, a 10 Mbit/s | 4,3 s | 2,4 s | −45% |
| Esqueleto e músculos prontos, a 10 Mbit/s | 27,2 s | 12,3 s | −55% |
| Corpo humano pronto, celular emulado a 4 Mbit/s | 14,1 s | 7,1 s | −49% |
| Processamento do clique no atlas completo (p95) | 142,1 ms | 11,5 ms | −92% |
| O mesmo, com processador 4 vezes mais lento (p95) | 811,4 ms | 106,7 ms | −87% |
| Espera pela cena nova ao sair de uma que ainda baixava | 9,4 s | 0,4 s | −96% |
| Buffers na memória após visitar as 32 cenas | 163,7 MB | 71,3 MB | −56% |

## Como foi medido

| Item | Valor |
| --- | --- |
| Máquina | Core i5-12500H, 15,7 GB, RTX 3050 Laptop, tela de 144 Hz, Windows 11 |
| Navegador | Chrome 158, com perfil novo a cada abertura (cache vazio, salvo indicação) |
| Site | compilação de produção, servida na própria máquina por `next start` |
| Janela | 1440 × 900, 1 pixel por ponto; celular emulado: 390 × 844, 3 pixels por ponto, toque |
| Rede comum | 10 Mbit/s com 40 ms de atraso, limitada pelo próprio navegador |
| Celular emulado | 4 Mbit/s e processador 4 vezes mais lento |
| Repetições | cinco por cena nas tabelas de abertura; três na das 32 cenas. Vale a mediana |

Regras seguidas: antes e agora com a mesma máquina, navegador, rede, cena, pose e operação;
desenvolvimento e produção nunca misturados; p99 não calculado, por falta de amostras; e o DNA,
que não mudou, como **controle**. Se o controle varia, a diferença das outras cenas vale até essa margem.

O que cada tempo quer dizer:

- **primeiro quadro**: algo do modelo apareceu;
- **pronta**: todos os modelos da abertura estão desenhados, e a tela parou;
- **CPU por quadro**: o tempo do desenho na thread principal; **GPU por quadro**: o da placa, pelo
  cronômetro dela;
- **do clique à pintura**: do evento real do mouse até o quadro com o resultado.

## Onde estava o custo

| Gargalo | Impacto | Quando | Risco científico | Custo de resolver | Ganho possível | Prioridade | O que foi feito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Transferência dos modelos | alto: até 27 s | toda abertura | baixo, se as posições não mudarem | médio | alto | 1 | Meshopt |
| Clique em cena densa | alto: até 271 ms | todo clique | nenhum | médio | alto | 2 | um raycast, por blocos |
| Downloads abandonados | alto: 9 s de espera | trocar de cena cedo | nenhum | baixo | alto | 3 | cancelamento |
| Cobertura na troca de cena | alto: até 27 s de tela branca | cena grande | nenhum | baixo | alto | 4 | espera limitada |
| Interface refeita a cada passo da câmera | médio | toda rolagem | nenhum | baixo | médio | 5 | `memo` |
| Materiais duplicados | médio: 727 no atlas | todo quadro | nenhum | baixo | médio | 6 | materiais compartilhados |
| Segunda cópia de cada arquivo na memória | médio: 92 MB | a sessão toda | nenhum | baixo | médio | 7 | leitor solto após a leitura |
| Draw calls e triângulos | baixo: 5 ms no pior caso | todo quadro | nenhum a médio | alto | baixo | — | não priorizado |
| Decodificação | baixo: 10 a 40 ms por arquivo | toda abertura | nenhum | médio | baixo | — | não priorizado |
| Transparência | baixo: não muda o quadro | com camadas transparentes | alto: muda o que se seleciona | — | nenhum | — | não mexer |
| Recompilação do programa da GPU | baixo: 7 ms por troca | toda troca | nenhum | médio | baixo | — | adiado |

O maior arquivo não era o maior problema: o disco intervertebral é o maior original, e a musculatura
demorava mais por ter onze arquivos.

## Orçamentos

Valem como portão para as próximas mudanças, nas condições acima. Passar do limite não proíbe a
mudança, mas exige explicação.

| Categoria | Cenas | Transferência | Pronta a 10 Mbit/s | Quadro (CPU, p95) | Clique até a pintura (p95) |
| --- | --- | ---: | ---: | ---: | ---: |
| Escalas e regiões | 26 cenas | até 1,0 MB | 2,0 s | 2 ms | 50 ms |
| Corpo, atlas e encéfalo | `human`, `anatomy`, `brain` | até 2,5 MB | 3,0 s | 2 ms | 50 ms |
| Esqueleto | `skeletal-system` | até 3,5 MB | 4,0 s | 3 ms | 50 ms |
| Musculatura | `muscular-system`, `musculoskeletal-system` | até 14 MB | 13 s | 4 ms | 100 ms |
| Tudo aberto | corpo e atlas com todas as camadas | — | — | 6,9 ms (144 Hz) | 100 ms |

Em todas: zero quadros em repouso, um Canvas, um contexto, nenhuma perda de contexto e, ao revisitar
as cenas, heap sem tendência de crescimento e até 25 MB, com até 120 MB de buffers.

As 32 cenas cabem no orçamento. As mais próximas do limite são `musculoskeletal-system` (13,85 de
14 MB; 12,3 de 13 s), `skeletal-system` (3,40 de 3,5 MB; 3,8 de 4 s) e `digestive-system` (1,00 de
1,0 MB; 1,87 de 2 s). O pior quadro medido gasta 4,3 ms de CPU (p95), e o pior clique leva 28 ms até
a pintura (p95).

As metas de partida do bloco:

| Meta | Resultado |
| --- | --- |
| 30% menos transferência nos modelos pesados | atingida: 65% menos bytes nos 79 arquivos, 56% menos na abertura das 32 cenas |
| 20% menos tempo de abertura nos fluxos prioritários | atingida: 45 a 55% menos no corpo, no atlas, no esqueleto e na musculatura; nas demais, de nada (as que já abriam em 1,1 s) a 43% |
| 30% menos custo de clique onde o raycast é o limite | atingida: 82 a 94% menos nas cenas densas (p95) |
| menos draw calls onde couber agrupamento | não perseguida: agrupar piorou o quadro total |
| nenhuma regressão funcional nem científica | nenhuma encontrada |

## As 32 cenas

A 10 Mbit/s, cache vazio, três aberturas por versão; mediana.

| Cena | Transferência antes (MB) | agora | Pronta antes (s) | agora | 1º quadro antes (s) | agora | Draw calls | Triângulos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `human` | 5,57 | 2,24 | 5,71 | 2,77 | 1,29 | 1,11 | 31 | 389.490 |
| `spinal-cord` | 0,24 | 0,11 | 1,09 | 1,10 | 1,08 | 1,10 | 30 | 16.358 |
| `nervous-tissue` | 0,16 | 0,16 | 1,12 | 1,12 | 1,11 | 1,12 | 4 | 15.860 |
| `neuron` | 1,17 | 0,56 | 1,87 | 1,33 | 1,86 | 1,33 | 3 | 106.596 |
| `neuronal-cell-body` | 0,87 | 0,44 | 1,71 | 1,37 | 1,08 | 1,10 | 10 | 62.478 |
| `nucleus` | 1,57 | 0,67 | 2,15 | 1,67 | 1,09 | 1,09 | 6 | 111.308 |
| `chromatin` | 0,47 | 0,20 | 1,26 | 1,11 | 1,26 | 1,11 | 5 | 33.660 |
| `chromosome` | 0,32 | 0,12 | 1,17 | 1,11 | 1,16 | 1,11 | 2 | 25.032 |
| `nucleosome` | 1,39 | 0,78 | 2,17 | 1,77 | 1,89 | 1,50 | 11 | 111.492 |
| `dna` | 0,18 | 0,18 | 1,08 | 1,10 | 1,07 | 1,10 | 12 | 19.496 |
| `skeletal-system` | 8,30 | 3,40 | 7,76 | 3,82 | 1,72 | 1,27 | 198 | 510.772 |
| `muscular-system` | 23,56 | 10,46 | 20,42 | 9,54 | 5,09 | 2,99 | 302 | 1.318.470 |
| `musculoskeletal-system` | 31,86 | 13,85 | 27,21 | 12,30 | 1,73 | 1,22 | 500 | 1.829.242 |
| `central-nervous-system` | 0,27 | 0,27 | 1,08 | 1,09 | 1,07 | 1,09 | 30 | 16.358 |
| `brain` | 2,94 | 1,21 | 3,32 | 2,07 | 3,29 | 1,81 | 12 | 182.392 |
| `peripheral-nervous-system` | 0,56 | 0,23 | 1,35 | 1,13 | 1,34 | 1,13 | 30 | 34.832 |
| `head-neuroanatomy` | 2,03 | 0,86 | 2,79 | 1,81 | 1,75 | 1,23 | 38 | 123.870 |
| `cardiovascular-system` | 1,99 | 0,70 | 2,58 | 1,46 | 2,58 | 1,46 | 5 | 127.178 |
| `great-vessels` | 0,38 | 0,22 | 1,36 | 1,15 | 1,08 | 1,15 | 10 | 23.894 |
| `respiratory-system` | 1,31 | 0,76 | 1,94 | 1,81 | 1,36 | 1,23 | 39 | 79.967 |
| `digestive-system` | 1,92 | 1,00 | 2,55 | 1,87 | 1,97 | 1,30 | 14 | 99.306 |
| `gastrointestinal-tract` | 0,70 | 0,41 | 1,69 | 1,37 | 1,10 | 1,10 | 17 | 41.856 |
| `salivary-glands` | 0,61 | 0,21 | 1,37 | 1,09 | 1,37 | 1,09 | 6 | 39.470 |
| `urinary-system` | 1,02 | 0,48 | 1,85 | 1,38 | 1,52 | 1,12 | 9 | 63.860 |
| `endocrine-system` | 0,97 | 0,63 | 1,71 | 1,39 | 1,70 | 1,39 | 5 | 38.930 |
| `adrenal-glands` | 0,10 | 0,10 | 1,10 | 1,09 | 1,10 | 1,09 | 2 | 6.290 |
| `cranial-endocrine-glands` | 0,03 | 0,03 | 1,09 | 1,11 | 1,09 | 1,11 | 2 | 1.744 |
| `lymphatic-system` | 0,78 | 0,30 | 1,67 | 1,40 | 1,08 | 1,12 | 9 | 49.060 |
| `male-reproductive-system` | 1,55 | 0,53 | 2,12 | 1,37 | 1,25 | 1,09 | 12 | 98.388 |
| `male-genital-organs` | 0,14 | 0,14 | 1,09 | 1,10 | 1,09 | 1,10 | 12 | 7.624 |
| `female-reproductive-system` | 0,77 | 0,29 | 1,71 | 1,38 | 1,13 | 1,10 | 13 | 48.799 |
| `anatomy` | 4,13 | 1,79 | 4,33 | 2,37 | 1,74 | 1,24 | 69 | 246.316 |
| **soma** | **97,84** | **43,31** | | | | | | |

Antes e agora desenham o mesmo número de triângulos: nenhuma geometria foi simplificada.

## Abertura

| A 10 Mbit/s | Transferência antes (MB) | agora | Pronta antes (s) | agora | |
| --- | ---: | ---: | ---: | ---: | ---: |
| Corpo humano | 5,57 | 2,24 | 5,60 | 2,75 | −51% |
| Atlas | 4,13 | 1,79 | 4,29 | 2,33 | −46% |
| Esqueleto e músculos | 31,86 | 13,85 | 27,26 | 12,30 | −55% |
| Cabeça | 2,03 | 0,86 | 2,80 | 1,82 | −35% |
| Grandes vasos | 0,38 | 0,22 | 1,36 | 1,08 | −21% |
| Respiratório | 1,31 | 0,76 | 1,98 | 1,78 | −10% |
| Reprodutor feminino | 0,77 | 0,29 | 1,69 | 1,38 | −19% |
| Neurônio | 1,17 | 0,56 | 1,85 | 1,33 | −28% |
| Nucleossomo | 1,39 | 0,78 | 2,16 | 1,78 | −18% |
| DNA (controle) | 0,18 | 0,18 | 1,08 | 1,09 | 0% |

| Celular emulado, 4 Mbit/s | Transferência antes (MB) | agora | Pronta antes (s) | agora | |
| --- | ---: | ---: | ---: | ---: | ---: |
| Corpo humano | 5,57 | 2,24 | 14,08 | 7,14 | −49% |
| Atlas | 4,13 | 1,79 | 10,95 | 6,20 | −43% |
| Cabeça | 2,03 | 0,86 | 6,64 | 4,47 | −33% |
| Grandes vasos | 0,38 | 0,22 | 3,25 | 3,01 | −7% |
| Reprodutor feminino | 0,77 | 0,29 | 4,10 | 3,33 | −19% |
| DNA (controle) | 0,18 | 0,18 | 2,96 | 3,19 | +8% |

A margem do ensaio é a variação do controle: menos de 1% na rede comum, 8% no celular emulado. Por
isso os 7% dos grandes vasos no celular não contam como ganho.

- **Interface pronta para uso:** igual, entre 0,74 e 0,77 s a 10 Mbit/s nas duas versões, apesar de 13,6 kB a mais de JavaScript.
- **Sem limite de rede:** de 0,92 a 1,31 s antes; de 0,90 a 0,97 s agora. Só a musculatura muda.
- **Revisita, com o cache do navegador:** 0,50 a 0,54 s nas duas versões.

O servidor já comprimia com gzip; o tamanho acima é o que passa pela rede, depois disso.

## Desenho

| Cena | Draw calls | Materiais antes | agora | CPU antes (mediana / p95, ms) | agora | GPU antes (mediana / p95, ms) | agora |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Corpo | 31 | 2 | 2 | 0,2 / 0,3 | 0,2 / 0,3 | 2,7 / 4,4 | 2,6 / 4,1 |
| Corpo, tudo aberto | 226 | 124 | 86 | 0,9 / 1,5 | 0,9 / 1,5 | 1,1 / 4,6 | 1,0 / 4,5 |
| Corpo, superfície transparente | 31 | 2 | 2 | 0,2 / 0,4 | 0,3 / 0,4 | 2,9 / 4,1 | 2,9 / 4,1 |
| Atlas | 69 | 69 | 7 | 0,4 / 0,6 | 0,3 / 0,5 | 2,7 / 4,2 | 3,0 / 4,7 |
| Atlas, tudo aberto | 727 | 727 | 95 | 2,3 / 4,1 | 2,7 / 3,5 | 3,5 / 6,1 | 3,9 / 6,0 |
| Atlas, tudo aberto e transparente | 727 | 727 | 95 | 3,2 / 5,0 | 3,1 / 4,3 | 3,9 / 6,2 | 4,0 / 6,1 |
| Esqueleto e músculos | 500 | 500 | 43 | 1,8 / 3,0 | 1,3 / 2,0 | 1,7 / 4,9 | 2,1 / 4,5 |
| Cabeça | 38 | 38 | 12 | 0,2 / 0,4 | 0,2 / 0,4 | 2,6 / 4,2 | 2,3 / 4,1 |
| Grandes vasos | 10 | 10 | 3 | 0,2 / 0,3 | 0,1 / 0,3 | 0,1 / 0,8 | 0,7 / 0,8 |
| Respiratório | 39 | 16 | 10 | 0,2 / 0,4 | 0,2 / 0,4 | 3,0 / 4,5 | 3,1 / 4,5 |
| Reprodutor feminino | 13 | 13 | 5 | 0,2 / 0,3 | 0,2 / 0,3 | 0,8 / 0,8 | 0,4 / 0,8 |
| Nucleossomo | 11 | 7 | 7 | 0,2 / 0,3 | 0,2 / 0,3 | 0,6 / 4,0 | 1,1 / 1,1 |
| Neurônio | 3 | 3 | 3 | 0,1 / 0,3 | 0,1 / 0,2 | 0,5 / 1,0 | 0,4 / 0,9 |
| Atlas, tudo aberto, CPU 4× mais lenta | 727 | 727 | 95 | 24,7 / 45,7 | 21,0 / 37,2 | 19,8 / 40,1 | 15,8 / 27,5 |
| Esqueleto e músculos, CPU 4× mais lenta | 500 | 500 | 43 | 12,0 / 29,8 | 7,6 / 20,0 | 8,7 / 23,3 | 5,7 / 14,7 |

O monitor pede um quadro a cada 6,9 ms, e todas as cenas cabem nisso. Uma medida só não decide quanto
custa um quadro à CPU, e por isso ela foi repetida seis vezes, alternando qual versão vem primeiro. No
atlas completo, o quadro típico custa o mesmo (mediana de 2,1 a 2,3 ms antes, de 2,0 a 2,5 agora), e os
piores ficam mais baratos (p95 de 4,0 a 4,4 ms antes, de 3,0 a 3,3 agora). No esqueleto com músculos
melhoram os dois: mediana de 2,0–2,2 para 1,1–1,5 ms, e p95 de 2,9–3,1 para 2,0–2,2.

### A variação da GPU

Com um desenho por quadro, o tempo de GPU do corpo variou de 0,4 a 3,3 ms nas duas versões: a placa
muda de velocidade conforme a carga, e nada se conclui daí (intervalo de −78% a +214%). O ensaio abaixo a mantém
ocupada, com oito desenhos por quadro; alterna as versões em seis rodadas com navegador novo; e acrescenta
dois controles: a versão atual com 1,05 e 1,10 vezes a densidade de pixels, isto é, com 10% e 21% a
mais de pixels. Eles mostram que diferença o ensaio consegue enxergar.

| Cena, com a placa ocupada | Antes (ms) | Agora (ms) | Diferença | Intervalo de 95% | Controle: +10% de pixels | Controle: +21% de pixels |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Corpo | 0,23 | 0,21 | −9% | −12% a +4% | +0% | +1% |
| Atlas completo | 3,08 | 2,04 | −34% | −38% a −21% | +4% | −2% |
| Musculoesquelética | 1,88 | 1,30 | −31% | −36% a −22% | +4% | −0% |
| Nucleossomo | 0,11 | 0,13 | +15% | +2% a +48% | −8% | −4% |

- **Atlas completo e musculoesquelética:** cerca de 30% mais rápidos. O intervalo inteiro é de melhora.
- **Corpo:** sem diferença detectável.
- **Nucleossomo:** 15% mais lento, ou 0,02 ms, que não se percebe. É o único resultado desfavorável deste ensaio.
- **O limite do ensaio:** os controles mudaram menos de 10%, ora para mais, ora para menos. O custo está nos vértices, não nos pixels, e diferenças abaixo de cerca de 10% não são visíveis aqui.

### Repouso

O Canvas só desenha quando algo muda. Zero quadros em repouso em todas as cenas, jornadas e operações
medidas, inclusive depois de transições, carregamentos, cancelamentos e redimensionamentos.

Uma seleção ou uma mudança de camada desenha um quadro; um passo da roda, dois; um arraste de 20
passos, 21. Mover o ponteiro sobre o modelo, ou rolar o painel, não desenha nada nem refaz a interface.
Os números são iguais nas duas versões.

## Clique

| Cena | Processamento antes (p95, ms) | agora | | Máximo antes (ms) | agora |
| --- | ---: | ---: | ---: | ---: | ---: |
| Atlas | 9,0 | 4,0 | −56% | 17,6 | 13,1 |
| Atlas, tudo aberto | 142,1 | 11,5 | −92% | 195,3 | 27,2 |
| Atlas, tórax de perto | 174,8 | 14,5 | −92% | 221,0 | 32,8 |
| Atlas, uma camada isolada | 45,7 | 6,7 | −85% | 58,3 | 8,4 |
| Atlas, tudo transparente | 145,5 | 0,6 | −99% | 160,1 | 10,7 |
| Musculatura, tudo aberto | 133,3 | 7,8 | −94% | 167,5 | 21,8 |
| Esqueleto e músculos | 40,6 | 7,3 | −82% | 59,7 | 11,2 |
| Corpo, tudo aberto sem a superfície | 15,2 | 7,7 | −49% | 27,5 | 8,7 |
| Cabeça | 15,4 | 4,1 | −73% | 18,1 | 7,5 |
| Grandes vasos | 6,6 | 4,7 | −29% | 8,5 | 7,2 |
| Ductos | 8,2 | 4,8 | −41% | 13,9 | 7,6 |
| Neurônio | 18,9 | 0,8 | −96% | 19,2 | 5,3 |
| Nucleossomo | 19,7 | 3,6 | −82% | 26,4 | 8,0 |
| Atlas, tudo aberto, CPU 4× mais lenta | 811,4 | 106,7 | −87% | 1.108,2 | 253,7 |
| Atlas, tórax de perto, CPU 4× mais lenta | 1.031,0 | 113,3 | −89% | 1.211,5 | 229,0 |

O processamento soma pressionar, soltar e clicar, com um ponto por vez em grade sobre o modelo.

**O primeiro clique numa região custa mais**, porque calcula as caixas das malhas alcançadas. Com a
CPU 4 vezes mais lenta, são até 0,25 s (antes, até 1,2 s em qualquer clique). Num ensaio menor, que
repete poucos pontos, isso aparece ao contrário: o p95 até a pintura subiu de 81 para 109 ms no atlas,
puxado pelos primeiros cliques, embora os repetidos tenham caído de 8,5 para 4,3 ms.

A estrutura selecionada é a mesma nos 952 pontos comparados entre as versões, e nos 184 com a CPU limitada. Nos alvos
difíceis (vasos, nervos e ductos finos, estruturas atrás de outras e superfícies transparentes), são
mais 934 cliques de mouse e 266 toques, também sem nenhuma diferença. Nenhuma estrutura oculta ou
transparente foi selecionada.

## Memória

Uma sessão longa: 2.112 trocas de cena, 66 por cena, e outra de 563 operações (seleção, camadas,
transparência, isolamento, restauração, câmera) em cinco cenas grandes. Só contam as operações que
de fato aconteceram; as 149 tentativas sem alvo, como clicar onde não há estrutura, ficam de fora.

| | Início | Aquecida | Pico | Fim |
| --- | ---: | ---: | ---: | ---: |
| Heap JavaScript, 2.112 trocas | 8,2 MB | 15,0 MB | 17,2 MB | 17,0 MB |
| Buffers, 2.112 trocas | — | 71,3 MB | 71,3 MB | 71,3 MB |
| Heap JavaScript, 563 operações | 8,8 MB | 15,1 MB | 17,0 MB | 17,0 MB |
| Buffers, 563 operações | 6,2 MB | 86,9 MB | 111,1 MB | 111,1 MB |

A mesma sequência de trocas, repetida na versão anterior:

| Ao fim de 2.112 trocas | Antes | Agora |
| --- | ---: | ---: |
| Heap JavaScript | 17,8 MB | 17,0 MB |
| Buffers | 163,7 MB | 71,3 MB |
| Memória privada do processo da página | 314 MB | 203 MB |

Nas trocas, constantes do começo ao fim: 4.746 nós do DOM, 547 ouvintes, 806 geometrias, 2 programas,
um Canvas e um contexto, sem perdas. Na segunda metade, o heap cresceu 175 bytes por troca; na
versão anterior, 85; em duas sessões com etapas intermediárias desta entrega, cresceu 107 e encolheu 159.
É a variação do ensaio, não uma diferença entre as versões.

**Classificação: estável nas condições medidas, com retenção esperada.** O que fica retido é decisão:
o `useLoader` guarda cada modelo aberto durante a sessão ([ARCHITECTURE §17.6](ARCHITECTURE.md)), para
que voltar a uma cena não custe novo download. Dois heap snapshots separados por 512 trocas
diferem em 2,25 MB, que são:

| Parte | Tamanho | Cresce sem limite? |
| --- | ---: | --- |
| código compilado pelo V8 | 1,58 MB | não |
| índices internos do Three.js por programa de GPU | 0,43 MB | não: o V8 os compacta, o que explica o pico e a queda |
| estruturas internas do V8 e listas de eventos do navegador | 0,24 MB | não: têm tamanho máximo |

Nenhum nó destacado do DOM, e nada da aplicação entre os objetos que crescem. Isso **não** prova a
ausência de vazamentos: só que nenhum apareceu nesses ensaios. Contagens do Three.js não são memória
de vídeo, que o navegador não informa.

O pico durante a abertura também caiu. Soma de heap e buffers, mediana de três aberturas:

| Cena | Pico antes | agora | Depois de aberta, antes | agora |
| --- | ---: | ---: | ---: | ---: |
| Corpo humano | 51,6 MB | 28,1 MB | 28,7 MB | 18,7 MB |
| Atlas | 34,3 MB | 19,4 MB | 21,2 MB | 15,0 MB |
| Esqueleto e músculos | 156,3 MB | 66,9 MB | 99,2 MB | 48,8 MB |

Sessões curtas, de 126 a 238 trocas ou operações, crescem de 0,9 a 2,0 MB: é o aquecimento que a
sessão longa mostra se estabilizar. Numa navegação rápida, com 256 trocas e 668 downloads
cancelados, o heap foi de 8,2 a 13,2 MB, cada vez mais devagar.

## Técnicas avaliadas

| Técnica | Decisão | Resultado medido | Por quê |
| --- | --- | --- | --- |
| Meshopt, com posições intactas | **adotada** | 137,4 → 47,6 MB nos 79 modelos; posições idênticas bit a bit; normais com desvio de até 0,06° | o maior ganho de todos, sem mover um vértice |
| Draco | rejeitada | transferência ainda 26 a 75% menor; decodificação 3 a 5 vezes mais lenta | quantiza as posições e exige workers próprios |
| Simplificação | rejeitada | 26% menos triângulos com 0,05 mm de erro | 301 malhas perdem partes, e o desenho não é o limite |
| LOD | rejeitada | — | o pior quadro custa 3 ms de CPU e 4 de GPU; mais arquivos para baixar e manter coerentes com o clique |
| Divisão regional dos arquivos | rejeitada | — | cada região já baixa só o que é dela |
| Um raycast por clique, por blocos | **adotada** | clique de 142 → 12 ms (p95) no atlas completo | mesmas interseções, sem dependência nova |
| `three-mesh-bvh` | rejeitada | 47 MB e 2 s para montar | o ganho além dos blocos não se percebe |
| Materiais compartilhados | **adotada** | 727 → 95 materiais; nos piores quadros (p95), CPU de 4,3 → 3,2 ms no atlas completo e 3,0 → 2,0 no esqueleto com músculos; a mediana do atlas não muda | mesmas imagens |
| Agrupar malhas (batching) | rejeitada | 702 → 50 draw calls, mas quadro 5,2 → 5,8 ms | pior, com 77 MB a mais |
| Instancing | rejeitada | 1.114 de 1.144 geometrias são únicas | não há o que repetir |
| Interface sem refazer a cada passo da câmera | **adotada** | 2,9 → 0,6 ms por passo da roda no atlas completo; com CPU 4 vezes mais lenta, 24,9 → 6,0 ms | `memo` no painel e na cena |
| Cancelar downloads | **adotada** | 9.420 → 359 ms de espera | a cena nova não disputa a rede |
| Espera limitada na troca | **adotada** | 27.087 → 1.325 ms | nunca mostra um quadro vazio |
| Soltar o leitor após a leitura | **adotada** | buffers de 163,7 → 71,3 MB, com o Meshopt | não guarda o arquivo duas vezes |
| Decodificar em workers | rejeitada | mesmo tempo total | sem tarefa longa a remover |
| Limitar downloads simultâneos | rejeitada | — | o navegador já limita; uma fila própria atrasaria as cenas leves |
| Pré-carregar cenas vizinhas | rejeitada | — | gasta a rede de quem não vai até lá |
| Esvaziar o cache por cena (LRU) | rejeitada | — | a memória já se estabiliza; a volta custaria novo download |
| Evitar recompilar o programa da GPU | adiada | 7 ms por troca, nas duas versões | não se percebe; exige mudar o dono dos materiais |
| Tirar os originais da publicação | adiada | devolveria 137,4 MB em `public/` | depende do proprietário (ADR 0018) |

## Bloco 08C: ondas e luz

"Antes" é a versão publicada dos Blocos 08A e 08B (`8c64b3a`); "agora" é a do 08C. Mesmas condições,
versões alternadas.

| | Antes | Agora |
| --- | ---: | ---: |
| Corpo pronto, a 10 Mbit/s | 2,78 s | 2,78 s |
| Atlas pronto, a 10 Mbit/s | 2,38 s | 2,38 s |
| Esqueleto e músculos prontos, a 10 Mbit/s | 12,34 s | 12,35 s |
| Soma das 32 cenas, a 10 Mbit/s | 68,4 s | 69,4 s (+1,5%) |
| Corpo, celular emulado a 4 Mbit/s | 7,33 s | 7,41 s |
| Corpo: a página aparece, sem limite de rede | 0,48 s | 0,58 s |
| Corpo pronto, sem limite de rede | 0,95 s | 0,99 s |
| Corpo pronto, já no cache | 0,49 s | 0,52 s |
| JavaScript da página | 493,4 KB | 499,4 KB |
| CSS e imagem da máscara | 4,9 KB | 7,0 KB |
| Modelos | — | os mesmos bytes |
| CPU por quadro, atlas completo (mediana / p95) | 2,5 / 3,0 ms | 2,5 / 3,1 ms |
| Processamento do clique, atlas completo (p95) | 13,9 ms | 12,8 ms |
| JavaScript na memória após 512 trocas de cena | 16,5 MB | 17,3 MB |
| Quadros 3D e de ondas em repouso | 0 | 0 |

A estrutura selecionada é a mesma nos 952 pontos de clique comparados. O custo das ondas e do modelo
juntos está em [BIOWAVE-INTEGRATION.md](design/BIOWAVE-INTEGRATION.md#desempenho); o da luz e das
técnicas rejeitadas, em [LIGHTING.md](rendering/LIGHTING.md#custo) e
[VISUAL-DEPTH.md](rendering/VISUAL-DEPTH.md#técnicas-rejeitadas).

**O que ficou mais lento.** Numa visita com o navegador vazio, tudo aparece uns 40 a 100 ms mais
tarde: a placa prepara a máscara das ondas e um programa de luz maior. Em cenas pesadas, isso some
dentro do download; nas leves, é quase toda a diferença. A primeira versão custava o dobro, por causa
de degradês em CSS ([BIOWAVE-INTEGRATION.md](design/BIOWAVE-INTEGRATION.md#máscara)).

**O que o ensaio de memória achou.** A cada cena visitada, o percurso do painel ganha um item: um
ouvinte e quatro nós, nas duas versões. Já era assim antes, e cresce com a sessão.

## Bloco 08C.5 e 08C.6: destaque e câmera

"Antes" é a versão publicada do 08C.3 e 08C.4 (`546337e`). Mesma máquina, Chrome 158, versões alternadas,
um ensaio por vez.

| | Antes | Agora |
| --- | ---: | ---: |
| Corpo pronto, a 10 Mbit/s | 2,80 s | 2,79 s |
| Atlas na abertura, a 10 Mbit/s | 2,39–2,41 s | 2,40–2,41 s |
| Esqueleto e músculos prontos, a 10 Mbit/s | 12,39 s | 12,36–12,40 s |
| JavaScript da página | 503,9 KB | 512,3 KB (+1,7%) |
| Modelos | — | os mesmos bytes |
| CPU por quadro, atlas completo, sem seleção (p95) | 2,5–2,8 ms | 2,6–2,9 ms |
| CPU por quadro, atlas completo, uma estrutura (p95) | 2,5–2,7 ms | 3,0–3,4 ms |
| CPU por quadro, atlas completo, com as ondas (p95) | 3,7 ms | 3,9 ms |
| Processamento do clique, atlas completo, mesma câmera (p95) | 16,0–19,9 ms | 15,7–18,2 ms |
| Desenhos do atlas com uma estrutura selecionada | 727 | 728 |
| Programas da GPU no atlas com seleção | 1 | 2 |
| JavaScript na memória após 512 trocas de cena | 19,8 MB | 20,4 MB |
| Quadros 3D em repouso | 0 | 0 |

Cada custo em separado, na versão atual:

| | Corpo | Atlas completo |
| --- | ---: | ---: |
| Seleção que não muda o desenho: desenhar (p95) | 0,4 ms | 2,3–3,0 ms |
| Destaque de uma estrutura: desenhar (p95) | 0,7–0,8 ms | 3,2–3,6 ms |
| Primeira seleção da visita: compila o contorno | não medida | 19–24 ms, uma vez |
| Enquadrar o modelo (p95) | 0,2–0,6 ms | 2,3–3,5 ms |
| Enquadrar a seleção: primeira vez, e depois (p95) | 3–5 ms; 1,2 ms | 7–33 ms; 4,8–9,8 ms |
| Transição de câmera: CPU por quadro (p95) | 0,4 ms | 3,1 ms |

Uma transição dura cerca de 0,8 s e desenha a 120 quadros por segundo nesta máquina. O maior intervalo,
perto de 95 ms, é a espera pelo primeiro quadro após a ação.

**O que ficou mais lento.** O atlas com uma estrutura selecionada custa meio milissegundo a mais por
quadro, e o contorno dele, um desenho por malha destacada: 54 malhas são 54 desenhos a mais. A primeira
seleção da visita demora um quadro a mais. Tudo dentro do limite de 6,9 ms.

**Memória.** Os ensaios fizeram 1.000 seleções, 300 enquadramentos, 100 interrupções, 100 alternâncias de
camada, 50 redimensionamentos e 512 trocas numa só página. Os objetos da GPU não crescem com seleções nem com
enquadramentos. A cada cena visitada, o percurso do painel continua a ganhar um item, como antes.

A estrutura selecionada é a mesma nos 952 pontos de clique, com a mesma câmera. O que foi medido e
rejeitado está em [ANATOMICAL-HIGHLIGHT.md](rendering/ANATOMICAL-HIGHLIGHT.md).

## Bloco 09: a bússola que repintava a página

Desde o 08C.6, mover o modelo custava ao processo da GPU duas vezes mais que antes. O relatório daquele
bloco atribuiu isso ao modelo maior na tela e ao estêncil. **Estava errado.** Tirar o estêncil e reduzir a
área não mudaram a medida. O trabalho do WebGL era o mesmo nas duas versões.

A causa era a bússola: um SVG que mudava a cada quadro, e o navegador repintava a página 144 vezes por
segundo. Refeita com elementos que só mudam `transform` e `opacity`, a repintura some.

Modelo girando sem parar, 1440×900, Chrome, versões de produção alternadas. No corpo, três ensaios de 3 s
por versão; no atlas completo, um.

| Processo da GPU, ms por segundo | Corpo: total | Corpo: repintura | Atlas: total | Atlas: repintura |
| --- | ---: | ---: | ---: | ---: |
| Antes do 08C.5 (`546337e`) | 67–73 | 0 | 376 | 0 |
| Publicada (`7ca4fcf`) | 162–167 | 92–94 | 461 | 73 |
| Bloco 09 | 39–47 | 0 | 378 | 0 |

No corpo, o custo ficou abaixo do de antes porque as estruturas sob a pele opaca deixaram de ser
desenhadas: de 34 desenhos por quadro para 4.

É tempo de CPU do processo de GPU, não tempo da placa. O tempo da placa por quadro, medido por
`EXT_disjoint_timer_query_webgl2`, ficou abaixo de 3 ms em todas as versões e variou mais entre ensaios
iguais do que entre versões: não serve para compará-las.

## Bloco 09.1: tudo ligado

A pedido do proprietário, cada cena abre com todas as camadas. "Antes" é a versão publicada (`7ca4fcf`). Rede de
10 Mbit/s, uma abertura por cena, Chrome, 1440×900.

| Cena | Pronta: antes | Pronta: agora | Modelos: antes | Modelos: agora | Desenhos: antes | Desenhos: agora |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Corpo | 2,8 s | 3,1 s | 2,2 MB | 2,1 MB | 34 | 4 |
| Atlas completo | 2,4 s | **22,7 s** | 1,8 MB | 26,3 MB | 69 | 727 |
| Esqueleto e músculos | 12,3 s | 19,9 s | 13,9 MB | 22,7 MB | 500 | 596 |
| Músculos | 9,7 s | 17,0 s | 10,5 MB | 19,3 MB | 302 | 398 |
| Cabeça | 1,9 s | 5,7 s | 0,9 MB | 5,7 MB | 38 | 138 |
| Grandes vasos | 1,2 s | 1,9 s | 0,2 MB | 0,8 MB | 10 | 34 |
| Encéfalo | 2,1 s | 2,6 s | 1,2 MB | 2,0 MB | 12 | 33 |
| Esqueleto | 3,9 s | 3,9 s | 3,4 MB | 3,4 MB | 198 | 198 |

**O atlas completo é o caso ruim**: vinte segundos a mais numa rede comum. A primeira parte do modelo aparece em
1,3 s, e as demais vão chegando; a interface já funciona. Girar o modelo continua na taxa da tela, 145 quadros por
segundo nesta máquina. Ocultar uma camada não cancela o download dela, porque ela continua montada; sair da cena
cancela.

Para encurtar sem desligar nada: pedir primeiro as camadas de fora, ou entregar malhas mais leves. As duas
dependem de decisão ([ROADMAP.md](ROADMAP.md), bloco 13).

Modelo girando sem parar, processo da GPU, ms por segundo, em 11/12/2026, sem as ondas nas duas versões:

| | Corpo | Atlas, como abre | Atlas, todas as camadas |
| --- | ---: | ---: | ---: |
| Publicada (`7ca4fcf`) | 152–171 | 177 | 472 |
| Bloco 09.1 | 43–49 | 396 | 396 |

O ganho da bússola foi preservado. O atlas, como abre, custa mais que antes porque mostra dez vezes mais
estruturas; com as mesmas camadas, custa menos.

Memória: 18,1 MB de JavaScript na abertura e 51,6 MB com o interior; depois de 200 alternâncias de camada e 30
idas e voltas entre cenas, 55,3 MB, sem crescimento de geometrias.

### As ondas, de volta

As ondas saíram e voltaram dentro do próprio 09.1 ([ADR 0033](adr/0033-interface-consolidada.md#correção)). Com
elas, medido em 14/12/2026, na mesma sessão (os valores absolutos variam de um dia para outro nesta máquina):

| Situação | Com ondas | Sem ondas |
| --- | ---: | ---: |
| Corpo girando, processo da GPU, ms por segundo | 25–29 | 26 |
| Atlas girando, idem | 182–183 | 182–184 |
| Cursor passeando 4 s sobre o corpo, script ms por segundo | 51–53 | 10 |
| Quadros 3D pedidos pelo cursor | 0 | 0 |

Girar o modelo custa o mesmo com e sem ondas. O cursor custa o mesmo que na versão publicada (52–54 ms/s), e
não pede quadros ao modelo. Em repouso, nenhum quadro pendente. Na mesma sessão, a versão publicada gasta
97–103 ms/s com o corpo girando: o ganho da bússola continua.

## Bloco 09.2: o atlas que levava 23 s

**Causa.** A abertura do atlas não ficou mais lenta por código: o atlas ficou 14 vezes maior. Na versão
publicada (`7ca4fcf`) ele baixava 1,8 MB e ficava pronto em 2,4 s a 10 Mbit/s; desde o 09.1, com o esqueleto
e a musculatura do BodyParts3D, baixa 26,3 MB e ficava pronto em 22,8 s. A 10 Mbit/s, 26 MB levam pelo menos
21 s. Desligar camadas para abrir mais rápido foi descartado: o proprietário quer tudo ligado.

**Mudança.** Prévias de carregamento ([ADR 0034](adr/0034-exploracao-contextual.md)): os arquivos maiores
chegam primeiro numa versão com cerca de 8% dos triângulos, com prioridade alta, e o arquivo completo vem
depois, com prioridade baixa, e a substitui. O painel diz "Carregando…" na linha de cada sistema que ainda
chega.

**Medida.** Chrome 159, RTX 3050, 1440×900, sem cache, 10 Mbit/s e 40 ms de latência, mediana de 3 aberturas
(`.bioscale-work/block-08c12/tools/load.mjs`, fora do Git). "Tudo à vista" é o primeiro quadro em que todas as
malhas da cena estão desenhadas, prévia ou completa.

| Cena | Antes: primeiro quadro | Antes: pronta | Agora: primeiro quadro | Agora: tudo à vista | Agora: pronta | Bytes |
| --- | --- | --- | --- | --- | --- | --- |
| Atlas (`anatomy`) | 1,4 s | 22,8 s | 1,3 s | **6,9 s** | 25,3 s | 26,3 → 28,9 MB |
| Sistema muscular | — | — | 1,5 s | 4,7 s | 18,9 s | 21,2 MB |
| Sistema esquelético | — | — | 1,3 s | 2,4 s | 4,3 s | 3,8 MB |
| Corpo (`human`) | 2,8 s | 2,8 s | 1,3 s | 1,3 s | 3,0 s | 2,1 → 2,3 MB |

"Antes" é a mesma árvore sem prévias, medida no início do bloco com a mesma ferramenta. O custo: o modelo
completo do atlas chega 2,5 s mais tarde, porque as prévias somam 2,6 MB. O primeiro quadro e a interação
(0,9 s) não mudaram.

## Custos aceitos

- O repositório cresce 47,6 MB na árvore de trabalho e 41,2 MB comprimidos: as variantes e os originais convivem.
- Cada original novo ou alterado exige gerar de novo a sua variante; um teste cobra.
- O JavaScript da página cresce 13,6 kB (2,8%), na maior parte do decodificador Meshopt.
- As normais perdem até 0,06° de direção, o que muda a cor de um pixel em no máximo 20 níveis de 255, e em poucos pixels.
- O primeiro clique numa malha calcula as caixas dela: milissegundos, uma vez.
- Voltar a uma cena cancelada recomeça o download.

## Limites conhecidos

- A musculatura leva cerca de 19 s para ficar completa a 10 Mbit/s; desde o 09.2 ela toda aparece, em prévia, em menos de 5 s. Reduzir o modelo completo exige perder precisão (Draco) ou carregá-lo só sob demanda.
- Só há medida de uma máquina com placa dedicada. Em GPU integrada e por software, ver [ACCESSIBILITY.md](ACCESSIBILITY.md).
- Sem medida em Firefox, Safari ou aparelho físico.
- A memória de vídeo não é mensurável pelo navegador.

## Como medir de novo

O site não coleta nada: não há telemetria, e nenhum instrumento fica ligado em produção.

| O que | Como |
| --- | --- |
| Abertura, transferência, desenho, repouso e contexto, por cena | `npm run build && npm start`, depois `node scripts/performance/measure-scenes.mjs --url=http://127.0.0.1:3000 --mbps=10` |
| O mesmo, como celular | acrescentar `--size=390x844 --cpu=4 --mbps=4` |
| Comparar com outra versão | servir a outra em outra porta e repetir com `--json` em cada uma |
| Integridade das variantes | `node scripts/assets/prepare-meshopt-variants.mjs --check`, `node scripts/assets/prepare-preview-variants.mjs --check` e `npm test` |
| Clique | `src/rendering/selection/block-raycast.test.ts` compara cada interseção com a do Three.js; `src/rendering/canvas/pointer-events.test.ts` conta os raycasts |
| Cancelamento e falhas | `src/rendering/assets/gltf-loading.test.ts`; à mão, DevTools → Network → Offline |
| Memória | DevTools → Memory, um snapshot depois de visitar as 32 cenas e outro depois de visitá-las de novo: a comparação deve mostrar só código e listas internas |
| Um modelo que não abre | o aviso na tela, "Tentar novamente", e o erro com o endereço no console |

`measure-scenes.mjs` sai com erro se uma cena não fica pronta, desenha em repouso, perde o contexto ou
recebe uma resposta de erro, e por isso serve também de verificação rápida das 32 cenas.

## Rastreabilidade

| Problema | Evidência | Alteração | Teste | Resultado | Documento |
| --- | --- | --- | --- | --- | --- |
| abertura lenta | [abertura](#abertura) | variantes `*.meshopt.vN.glb`, `src/app/delivery-variants.ts` | `delivery-variants.test.ts`, `--check` | [as 32 cenas](#as-32-cenas) | ADR 0018 |
| o arquivo ficava duas vezes na memória | heap e buffers | `src/rendering/assets/gltf-loading.ts` | `gltf-loading.test.ts` | [memória](#memória) | ADR 0018, ARCHITECTURE §17.6 |
| clique lento | 271 ms no atlas | `pointer-events.ts`, `block-raycast.ts`, `resolve-pick.ts` | `pointer-events.test.ts`, `block-raycast.test.ts`, `resolve-pick.test.ts` | [clique](#clique) | ADR 0019, ARCHITECTURE §17.7 |
| material por estrutura | 727 materiais | `src/rendering/assets/asset-instance.ts` | `asset-instance.test.ts` | [desenho](#desenho) | ADR 0019 |
| download abandonado | 9,4 s de espera | `gltf-loading.ts`, `asset-model.tsx` | `gltf-loading.test.ts` | 359 ms | ADR 0020 |
| tela branca na troca | 27 s | `src/rendering/transitions/presentation-machine.ts` | `presentation-machine.test.ts` | 1,3 s | ADR 0020 |
| página inteira perdida sem WebGL | Chrome sem WebGL | `src/rendering/canvas/webgl-boundary.tsx` | `webgl-boundary.test.ts` | o resto da página funciona | ARCHITECTURE §17.6 |
| tela em branco após uma queda da GPU | queda provocada do processo de vídeo | `src/rendering/canvas/context-recovery.ts` | `context-recovery.test.ts` | o modelo volta sozinho | ARCHITECTURE §17.6 |
| câmera só por gesto | auditoria | `src/rendering/camera/move-camera.ts`, painel | `move-camera.test.ts` | botões e teclado | [ACCESSIBILITY.md](ACCESSIBILITY.md) |
| cabeçalho cobria o modelo no celular | matriz visual | `experience-canvas.module.css` | inspeção em 360 e 390 px | modelo inteiro à vista | [ACCESSIBILITY.md](ACCESSIBILITY.md) |

## Acabamentos anatômicos

O 08C.3 aplicou a rugosidade às cópias de materiais da instância. Os ensaios usaram a iluminação e os GLBs do 08C.2 nas duas árvores, Chrome 158 com perfil frio, 1440 × 900 e RTX 3050 Laptop. Três repetições por abertura. Medianas da cena pronta em rede emulada de 10 Mbit/s:

| Cena | 08C.2 | 08C.3 | Draw calls |
| --- | ---: | ---: | ---: |
| Corpo | 2,80 s | 2,86 s | 34 |
| Atlas na abertura | 2,40 s | 2,48 s | 69 |
| Musculoesquelético | 12,40 s | 12,37 s | 500 |

O atlas com todas as camadas fez 727 draw calls e 3,0 ms de CPU de submissão no p95. As rotas transferiram 631 bytes a mais de JavaScript, com o mesmo tráfego de GLBs. A primeira pintura do corpo sem limite de rede ficou em 964,8 e 966,5 ms no protocolo pareado. A bateria prolongada registrou 512 trocas válidas, um Canvas, zero perdas espontâneas de contexto WebGL e zero quadros em repouso. O crescimento de heap ao longo do percurso do painel segue observável, com recursos gráficos estáveis na amostra. [Perfis biológicos](./rendering/BIOLOGICAL-MATERIAL-PROFILES.md)
