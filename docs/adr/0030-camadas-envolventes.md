# ADR 0030 — Camadas envolventes, sem novo estado

**Estado** Aceita (Bloco 09).

## Contexto

Tornar a pele transparente mostrava um corpo vazio: as estruturas internas começavam ocultas, uma a uma.
O pedido: abrir com a pele opaca, revelar o interior na primeira transparência, respeitar o que o usuário
ocultou e voltar ao início ao restaurar.

## Decisão

**A cena declara o que envolve o quê** (`VisualLayer.enclosedBy`). As internas começam visíveis. O rendering
não desenha nem carrega uma camada enquanto a que a envolve aparece opaca.

**A opacidade é um grau opcional da camada** (`LayerState.opacity`), presente só quando o usuário o escolhe.

O estado continua sendo só a intenção do usuário. Não há "já revelou", nem efeitos que mudam camadas.

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| Mostrar as internas ao mudar a pele | um efeito que escreve no estado; confunde-se com a escolha do usuário |
| Lembrar a primeira revelação | mais um estado a restaurar; erra quando a cena é refeita |
| Carregar as internas já na abertura | +11 MB para quem só vê a pele |

## Consequências

- A abertura continua a baixar só a pele.
- Estar visível no estado não é mais o mesmo que estar desenhado: quem precisa do segundo usa
  `isLayerRendered`.

Detalhes em [LAYERS.md](../rendering/LAYERS.md).
