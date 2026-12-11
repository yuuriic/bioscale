# ADR 0028 — Destaque por cor e contorno na malha

**Estado** Aceita (Bloco 08C.5).

## Contexto

O destaque somava uma luz azul ao material da estrutura. Em osso claro quase sumia, em vaso azul se
confundia, apagava o relevo, e dependia só da cor. Selecionar um conjunto (a pelve, os discos) não
destacava nada. O atlas completo tem 727 malhas e 6,9 ms de CPU por quadro de limite.

## Decisão

**Cor e contorno.** A cor-base da estrutura vai 85% até o teal do BioScale, e um contorno fino a envolve.
O material de origem não é alterado: a seleção usa uma cópia, descartada com a montagem.

**O contorno é a própria malha**, afastada na tela e recortada por estêncil. Um material e um programa
para o produto todo.

**A cor alternativa é declarada pelo recurso**, não calculada: azul nas duas cenas em que o teal se
confunde. Um teste mede a distância em todas.

**O conjunto vem do grafo**, só pelas relações de parte e todo. A seleção lógica continua sendo de uma
estrutura; quais objetos a mostram é decidido na aplicação (`selectionCoverage`).

**Sem hover, sem transição e sem raio-X.**

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| Luz própria (a anterior) | some em claro; apaga o relevo; só cor |
| `OutlinePass` | dobra os desenhos (727 → 1.462), nove alvos, oito programas, 0,17 a 0,19 s no primeiro quadro |
| `EdgesGeometry` | mostra vincos, não a silhueta; 46 a 50 ms por seleção |
| Brilho | vaza sobre o fundo claro; sugere atividade |
| Cor escolhida em tempo real | muda com a vista; não é verificável |
| Hover | 10 a 17 ms por movimento no atlas; quadros em repouso deixam de ser zero |
| Relações inferidas para lacunas | inventaria anatomia |

## Consequências

- O Canvas passa a ter estêncil.
- Cada malha selecionada custa um desenho a mais, e só enquanto está selecionada.
- Um modelo novo com cores próximas do teal faz o teste falhar, e precisa declarar a alternativa.
- As cores do modelo mudam enquanto a estrutura está selecionada: a legenda vale para o resto.
