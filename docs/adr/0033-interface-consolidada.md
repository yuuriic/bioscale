# ADR 0033 — Interface consolidada: só o que serve ao modelo

**Estado** Aceita (Bloco 09.1), a pedido do proprietário. A aprovação visual é dele.

## Contexto

A interface do Bloco 09 trazia três jornadas que se repetiam, dois botões de enquadrar, textos sobre arquivos e atlas na descrição das estruturas e camadas que começavam
desligadas. O proprietário pediu menos: só o que ajuda a compreender, explorar e conectar.

## Decisão

| Antes | Agora |
| --- | --- |
| Ondas atrás do modelo, com um interruptor para desligá-las | as mesmas ondas, sempre à vista. O interruptor saiu |
| Três jornadas | uma, "Do corpo humano ao DNA", com 14 etapas. Os endereços antigos abrem na etapa em que começavam |
| "Enquadrar modelo" e "Enquadrar seleção" | um "Enquadrar": a seleção, a região isolada ou o modelo |
| "Vistas" e "Girar e mover" | um quadro, "Vistas e movimento" |
| Camadas desligadas nos atlas | tudo ligado. `initiallyHidden` fica no contrato, sem uso no produto |
| Três seções de origem, cena e créditos | uma, "Fontes, modelo e licença" |
| Achar uma estrutura rolando as listas | busca no painel de sistemas, em todas as cenas |
| "Tentar novamente" recarregava a cena | recarrega só o arquivo que falhou |

**A ficha tem uma ordem fixa:** nome, nível e sistema, descrição, função; o resto abre por seções. A descrição
fala da estrutura. O que é do modelo fica em "Mais informações" e "Fontes, modelo e licença".

**Uma limitação fica onde importa:** "Parcial" ao lado do sistema, e a explicação ao abrir a linha.

**Uma camada de contexto pode começar transparente** (`VisualLayer.initiallyTransparent`): o encéfalo, na cena
da hipófise e da pineal, para não escondê-las.

## Alternativas

| Alternativa | Motivo da rejeição |
| --- | --- |
| Tirar as ondas | foi feito e desfeito no próprio 09.1: o proprietário corrigiu o pedido, e as ondas são identidade aprovada |
| Apagar as rotas antigas das jornadas | quebraria links já distribuídos |
| Apagar `initiallyHidden` e `continuation` do engine | são contratos testados, sem custo; um modelo novo pode precisar |
| Busca por biblioteca | a lista tem cerca de mil nomes; um filtro por texto basta |
| Juntar a interface do ramo `feat/visual-experience` | parte da versão antiga e de outro desenho; só as ideias foram aproveitadas |

## Consequências

- Abrir um atlas com tudo ligado custa mais: de 1,8 para 26,3 MB no atlas completo
  ([PERFORMANCE.md](../PERFORMANCE.md#bloco-091-tudo-ligado)).
- Substitui, nas jornadas, os ADRs [0007](0007-representacao-intracelular-esquematica.md) e
  [0009](0009-jornada-completa-e-cabecalhos.md), e, nas camadas sob demanda, o
  [0012](0012-atlas-muscular-bodyparts3d.md) e o [0013](0013-composicao-musculoesqueletica.md).
- O fundo continua o do [ADR 0024](0024-fundo-atras-do-canvas.md), recuperado do histórico sem mudança no
  desenho. Só a máscara acompanha a nova posição do modelo, pelas mesmas faixas da câmera.

## Correção

O primeiro pedido do 09.1 incluía tirar as linhas onduladas, e elas saíram. O proprietário corrigiu: o fundo é
parte da identidade visual aprovada. Ele voltou do commit `7ca4fcf`, com as mesmas linhas, cores, opacidade,
espaçamento e máscaras.
