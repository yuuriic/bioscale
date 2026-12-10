# ADR 0020 — Carregamento cancelável e espera limitada na troca de cena

**Estado** Aceita (Bloco 07F).

## Contexto

Cada cena baixa os seus assets ao ser montada, todos de uma vez. Dois problemas apareciam em redes comuns. Sair de uma cena pesada não interrompia os downloads dela, que continuavam a disputar a rede com a cena seguinte: a 10 Mbit/s, o DNA esperava 9,4 s atrás da musculatura. E a troca animada só se abria com o último asset pronto, o que deixava a musculatura 27 s atrás da cobertura.

## Decisão

**Cancelar o que ninguém espera.** O `AssetLoader` baixa com `fetch` e um `AbortController` por arquivo. Quando o último asset montado que espera por um arquivo sai de cena, o download é cancelado e esquecido no cache. A decisão aguarda o fim do commit do React: um arquivo que as duas cenas usam continua.

**Abrir com o que já chegou.** Depois de 600 ms, a cobertura se abre se algum asset da cena chegou; os demais aparecem ao chegar, com o aviso de carregamento no ar. Se nenhum chegou, continua fechada: a troca nunca mostra um quadro vazio. Se todos chegaram antes, nada muda.

## Medidas

A 10 Mbit/s, com cache frio.

| | Antes | Depois |
| --- | ---: | ---: |
| DNA, saindo da musculatura no meio do carregamento | 9.420 ms | 359 ms |
| Grandes vasos, idem | 9.703 ms | 359 ms |
| Cabeça, idem | 10.633 ms | 1.106 ms |
| Abertura da musculoesquelética na troca animada | 27.087 ms | 1.325 ms |

Parte do ganho da última linha vem das variantes comprimidas ([ADR 0018](./0018-entrega-comprimida-meshopt.md)): a cena inteira fica pronta em 11,8 s, contra 27,3 s.

## Alternativas

| Alternativa | Motivo |
| --- | --- |
| Limitar os downloads simultâneos | o navegador já faz isso (seis por servidor em HTTP/1.1), e uma fila própria atrasaria as cenas leves |
| Decodificar em workers | sem tarefa longa a remover com CPU normal; com CPU 4 vezes mais lenta, 114 ms a menos na thread principal, no mesmo tempo total |
| Carregar cenas vizinhas antes | gasta a rede de quem não vai até lá |
| Esvaziar o cache ao sair da cena | a volta à cena custaria novo download; a memória se estabiliza sem isso |

## Consequências

- Voltar a uma cena cancelada recomeça o download. O que terminou fica no cache HTTP e no do `useLoader`.
- Um cancelamento não é uma falha: não aparece aviso nem "Tentar novamente".
- O progresso de um arquivo não é mais informado pelo loader. Nada na interface o usava.
