# ADR 0025 — Luz neutra, presa à câmera

**Estado** Aceita (Bloco 08C.2).

## Contexto

As luzes eram duas, técnicas, trazidas de um cubo de teste: uma ambiente e uma direcional parada na
cena. Quem girava o corpo via as costas como uma silhueta, sem nenhum sombreado. A curva de tons
padrão, ACES, tirava de 13% a 31% da saturação das cores, que são convenções científicas documentadas.

## Decisão

**A luz principal e a de preenchimento acompanham a câmera.** O volume se lê igual de qualquer lado.
Uma hemisférica fraca, fixa na cena, impede o preto.

**Curva Khronos PBR Neutral**, feita para reproduzir a cor do material.

**Um perfil só**, declarado em `src/rendering/lighting/lighting-profile.ts`, sem objetos do Three.js. As
32 cenas usam o mesmo.

**A luz não pede quadros.** Um grupo copia a orientação da câmera no quadro que já ia ser desenhado.

## Alternativas

Medidas em [LIGHTING.md](../rendering/LIGHTING.md).

| Alternativa | Motivo da rejeição |
| --- | --- |
| Manter a original | costas sem volume; cor alterada |
| Luz boa, mas parada na cena | 49% do corpo quase preto de lado, 88% de costas |
| Estúdio suave | apaga o volume e a borda dos ossos e do neurônio |
| Profundidade acentuada | 15% do corpo e 26% do encéfalo quase pretos |
| Luz de contorno | sobre fundo claro, clareia a borda e a funde com ele |
| ACES, AgX, sem curva | menos fiéis à cor; AgX perde metade da saturação |
| Um perfil por categoria | nenhuma medida justificou |

## Consequências

- A sombra muda quando se gira o modelo. É o comportamento de segurar um objeto sob uma luminária, e o
  mesmo do ChimeraX.
- A cor na tela fica mais próxima da declarada no modelo. As cores dos materiais não mudaram.
- O programa da placa é mais longo: compilá-lo, uma vez por material, leva cerca de 12 ms a mais.
- O tema escuro precisará de outro perfil. O contrato já o permite.
