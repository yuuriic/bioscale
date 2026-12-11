# ADR 0029 — Enquadramento pela área útil, decidido na aplicação

**Estado** Aceita (Bloco 08C.6).

## Contexto

As câmeras das cenas foram calibradas para o centro da janela, e a interface cobre parte dela. Em 1024×768,
14 cenas ficavam sob o painel; em 768×1024, até 98% do modelo. Não havia como enquadrar uma estrutura.

Só a aplicação conhece a interface e a cena. O `CameraController` (ADR 0003) guarda a pose e não deve
conhecer pixels; o rendering não deve conhecer a interface.

## Decisão

**A imagem se desloca, não o modelo.** `setViewOffset` leva o alvo ao meio da área útil.

**Um `CameraDirector` na aplicação** decide o enquadramento, com as operações que o runtime já expunha.
Nenhum contrato do Engine muda. Em Guided, não age.

**O preset da cena vira direção editorial**: de onde se olha. A distância e o alvo saem da conta, para cada
janela. Continua sendo a base de `reset` e dos limites.

**Os limites da abertura são números no código**, gerados dos GLBs e conferidos por teste. Os da seleção
são medidos quando se pede.

**Só ações explícitas movem a câmera.** Selecionar e mudar camadas, não. Redimensionar, só enquanto o
usuário não mexeu.

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| Mover o modelo | muda posições anatômicas; desloca o centro de rotação |
| Encolher o Canvas | um retângulo atrás do painel; redimensiona a cada mudança de modo |
| Presets por janela | 32 cenas × n janelas escritas à mão; nenhuma certa entre elas |
| Medir o modelo depois de carregar | a câmera saltaria; e, no atlas, só 2,5 s depois |
| Caixa no eixo do mundo | descentraliza cenas oblíquas em até 85 px |
| Esfera envolvente | o corpo, alto e estreito, ocuparia metade da altura |
| Biblioteca de câmera | os gestos e a interpolação já existem |
| Enquadrar ao selecionar | tira a câmera da mão do usuário; atrapalha comparar |

## Consequências

- Um modelo novo precisa de uma linha em `SCENE_BOUNDS`; sem ela, o teste falha.
- Mudar a largura do painel ou a altura do cabeçalho exige mudar `EXPLORE_INSETS`; um teste confere o painel.
- As capturas de antes deste bloco não são comparáveis pixel a pixel. O laboratório tem o enquadramento
  original, e a ponte o aceita no catálogo (`study.framing`).
- O clique sobre as mesmas coordenadas atinge outros pontos do modelo. A regra do clique não mudou.
