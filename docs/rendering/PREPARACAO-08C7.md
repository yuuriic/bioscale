# Preparação do 08C.7 — validação visual global

Ponto de partida para validar, de uma vez, o que os Blocos 08C.1 a 08C.6 construíram. Nada aqui foi
iniciado.

## Onde está cada coisa

| Parte | Estado | Documento |
| --- | --- | --- |
| Ondas (BioWave) | no produto, com interruptor e movimento reduzido | [BIOWAVE-INTEGRATION.md](../design/BIOWAVE-INTEGRATION.md) |
| Iluminação | um perfil para as 32 cenas, preso à câmera | [LIGHTING.md](LIGHTING.md) |
| Profundidade | sombra de contato só no corpo; sem mapas | [VISUAL-DEPTH.md](VISUAL-DEPTH.md) |
| Materiais | Scientific Surface em assets declarados | [MATERIALS.md](MATERIALS.md) |
| Superfície humana | HRA v3, inalterada | [candidatos](../anatomy/HUMAN-SURFACE-CANDIDATES.md) |
| Destaque | cor e contorno | [ANATOMICAL-HIGHLIGHT.md](ANATOMICAL-HIGHLIGHT.md) |
| Cobertura da seleção | partes pelo grafo | [SELECTION-VISUALIZATION.md](SELECTION-VISUALIZATION.md) |
| Câmera e enquadramento | pela área útil | [CAMERA.md](CAMERA.md), [INTELLIGENT-FRAMING.md](INTELLIGENT-FRAMING.md) |

## O que falta resolver

**Qualidade visual**

- A superfície humana tem vincos na axila, na virilha e entre os dedos. É da malha, e nenhum material os
  esconde. Ver 08C.4R, abaixo.
- No atlas completo, peças próximas não têm separação por sombra: a oclusão ambiental foi medida e custa
  o dobro.
- Em vistas oblíquas, o enquadramento deixa mais margem do que precisa.
- Estruturas de um pixel de largura, quando selecionadas, são quase só contorno.
- A bússola e as vistas não foram avaliadas por usuários.

**Dados de origem**

- Esquerdo e direito trocados em dois músculos do BodyParts3D, e um lobo do timo do HRA.
- Núcleos pulposos HRA com nomes deslocados; joelho HRA só com meniscos.

**Verificação que depende de equipamento ou de gente**

- Firefox e Safari; celular e tablet físicos; leitores de tela.
- Anatomista: lateralidade, nomes das vistas e textos de cobertura.
- O proprietário: aprovação estética.

## Requisitos da validação

1. **Matriz.** 32 cenas e três jornadas, a 1440×900, 1920×1080, 390×844 e 360×800, com e sem ondas.
   Contra o commit publicado, com a **mesma câmera** quando a comparação for de cor ou de luz. O
   laboratório de câmera tem o enquadramento original.
2. **Estados.** Seleção (clara, escura, fina, conjunto), transparência, isolamento, oclusão, vistas,
   movimento reduzido, carregamento, falha e recuperação do contexto.
3. **Uma órbita completa** em cada família de cena, para luz, contorno e cintilação.
4. **Números**, e não só imagens: ocupação da área útil, contraste do contorno, distância de cor do
   destaque, vértices cortados. As medidas deste bloco dão a referência.
5. **Uma pessoa olha.** Registrar o que foi visto e o que só foi gerado.

## Orçamento

Limites de [PERFORMANCE.md](../PERFORMANCE.md): corpo em cerca de 3 s a 10 Mbit/s; atlas completo em até
6,9 ms de CPU por quadro; um contexto WebGL; zero quadros em repouso. A diferença entre o medido e o limite
não é espaço para efeitos novos: é a folga de máquinas mais lentas do que a de teste.

## Acessibilidade

Ao mudar qualquer coisa visual, refazer: as 178 listas por teclado, os botões de câmera, reflow a 320 px e
o contraste do cabeçalho sobre o modelo. A seleção precisa continuar legível sem cor.

## 08C.4R — Human Surface Reconstruction (possibilidade futura)

Separado do 08C.7, e **não iniciado**. O que precisaria estar decidido antes:

| Pergunta | Por quê |
| --- | --- |
| Reconstruir a malha HRA ou adotar outra? | reconstruir conserva o referencial dos órgãos; trocar exige realinhar todas as camadas |
| A licença permite derivar e distribuir? | CC BY 4.0 permite; a superfície local bloqueada não pode ser usada |
| O que é vinco de malha e o que é anatomia? | suavizar sem evidência altera a forma do indivíduo digitalizado |
| Quem confere? | revisão anatômica antes e depois, por região |
| Como medir? | distância entre a malha nova e a v3, por vértice, e a contenção dos órgãos |
| Quanto pesa? | a v3 tem 373 mil triângulos, e o corpo abre em 3 s |

Até lá, a v3 continua, e nenhum efeito deve disfarçá-la.
