# ADR 0024 — Ondas atrás do Canvas, e o Canvas que esmaece

**Estado** Substituída nas ondas pelo [ADR 0033](0033-interface-consolidada.md). O Canvas que esmaece
continua em vigor. (Bloco 08C.1)

## Contexto

O BioWave existia só no catálogo. Levá-lo ao produto esbarrava em três coisas: a cobertura opaca das
trocas de cena o esconderia, as linhas apareceriam através de camadas transparentes, e o Canvas 3D
ocupa a tela toda e recebe o cursor. O Canvas 3D não desenha em repouso, e isso não podia mudar.

## Decisão

**O fundo é um irmão do Canvas, no layout raiz.** Um Canvas 2D atrás de um Canvas WebGL transparente.
Um não conhece o outro.

**A troca de cena esmaece o Canvas**, em vez de cobri-lo. A máquina de apresentação é a mesma; muda só
o elemento em que a opacidade é aplicada.

**Uma máscara CSS fixa, com dois perfis.** `quiet` para cinco cenas de estruturas finas e para
qualquer camada transparente; `standard` para o resto. A regra é uma função pura. A máscara é uma
imagem de 1 KB.

**O cursor é observado na página inteira**, com ouvintes passivos.

**Um interruptor** desliga as ondas e guarda a escolha, com o mesmo mecanismo do tema.

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| Ondas dentro da cena 3D | cada movimento do cursor redesenharia o modelo; um segundo algoritmo |
| Ondas acima da cobertura | passariam por cima do modelo, ou exigiriam duas superfícies |
| Cobertura transparente | mostraria o modelo incompleto, que é o que ela esconde |
| Máscara que segue a câmera | um cálculo por quadro para um ganho que não se percebe |
| Máscara de degradês | 0,18 s a mais na primeira visita, enquanto a placa os prepara |
| Véu da cor do fundo sobre as ondas | de sombra, tinge o fundo; de degradê, demora como a máscara |
| Um perfil por cena | 32 configurações para manter; dois bastam |
| Parar as ondas em toda troca | elas já ficam imóveis sem o cursor |

## Consequências

- O fundo persiste entre páginas e não é redesenhado nas trocas.
- O cursor sobre o modelo custa 0,4 ms por quadro de ondas e zero quadros 3D.
- Quem criar uma cena de filamentos deve incluí-la em `FINE_STRUCTURE_SCENES`.
- A página tem dois `<canvas>`. O do modelo é o que está dentro de `role="img"`.
