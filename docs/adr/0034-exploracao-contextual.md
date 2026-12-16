# ADR 0034 — Exploração contextual e prévias de carregamento

**Estado** Aceita (Bloco 09.2), a pedido do proprietário. A aprovação visual e de uso é dele.

## Contexto

Depois do 09.1, o proprietário apontou quatro problemas: os sistemas do atlas ficavam escondidos atrás de
"Outras cenas"; a ficha da estrutura misturava ciência com relações, escalas, fontes e licença; a câmera tinha
menus, botões de girar, mover e aproximar e um "desfazer"; e o atlas, que abria em 2,4 s a 10 Mbit/s na versão
publicada, passou a levar cerca de 23 s.

A auditoria mostrou que nada foi removido: as 32 cenas e os 1.019 nós são os mesmos desde a versão publicada.
O que mudou foi o acesso, e o tamanho do atlas, que passou de 1,8 MB para 26,3 MB quando o esqueleto e a
musculatura do BodyParts3D entraram nele (Bloco 09.1).

## Decisão

### Painel esquerdo: Sistemas · Regiões · Cenas

| Antes | Agora |
| --- | --- |
| Sistemas e regiões numa lista; o resto em "Outras cenas" | três abas, com a busca acima delas |
| Um sistema que só existe noutro modelo não aparecia | aparece com "Em outra cena" e um botão para abri-la (`ELSEWHERE` em `system-presentation.ts`) |
| Abrir uma região trocava de cena | escolher a região a põe em foco: a câmera vai até ela, a aba Sistemas mostra só o que está nela e a aba Cenas parte dela |
| Lista plana de cenas | Cenas parte do contexto (a seleção, a região em foco ou a cena atual) e lista as demais por grupo: corpo inteiro, cada sistema, regiões do corpo, tecidos, células e moléculas (`scene-catalog.ts`) |

Uma linha que ainda carrega diz "Carregando…"; nunca aparece como indisponível. O estado de carregamento
vem do Canvas por um store da composição (`asset-load-store.ts`), sem estado no Provider nem na interface.

O foco de região é estado da câmera (`CameraDirector.focusRegion`): a `ExplorationInterface` continua sem
estado próprio.

### Painel direito: só a ciência

Nome, nível e sistemas, o que a representação é, descrição, função e "Mais informações". Saíram relações,
outras escalas, fontes, modelo, licença, navegação e botões repetidos. As relações continuam no grafo e
alimentam as abas e a barra de escalas.

**Atribuição.** A CC BY 4.0 exige crédito. Os créditos saíram da ficha e ficam ao fim da aba Cenas e na
jornada (`CreditsSection`), com título, autores, fonte, licença e modificações de cada arquivo da cena.

### Barra de escalas que acompanha a seleção

O contexto é a estrutura selecionada, se houver, senão a cena. Cada escala está em um de quatro estados:
atual, contexto (o nível da seleção), disponível ou indisponível. Uma escala com vários destinos abre um
seletor; uma sem cena ligada à estrutura fica indisponível, com a razão no título. O nível de cada nó vem do
grafo (`organizationLevel`): o corpo celular é célula, não organela.

No celular, quando os rótulos somem, o nome da escala atual aparece numa legenda abaixo dos círculos, sem
encostar neles.

### Câmera: cinco botões

`De frente · De trás · De um lado · Enquadrar · Restaurar câmera`, numa barra no centro, embaixo. Só nos
modelos com referencial anatômico os três primeiros dizem "vista anterior", "posterior" e "lateral esquerda";
nos esquemáticos, são só direções. Girar, mover e aproximar continuam no gesto e no teclado: com o modelo em
foco, as setas giram, Shift e setas movem, mais e menos aproximam.

### Prévias de carregamento

Os 54 arquivos com entrega de 150 kB ou mais ganham uma prévia (`*.preview.vN.glb`): as mesmas malhas,
nomes, materiais e transformações, com cerca de 8% dos triângulos e erro geométrico limitado a 2% do tamanho
de cada malha (`scripts/assets/prepare-preview-variants.mjs`, reproduzível byte a byte). A prévia chega
primeiro, com prioridade alta; o arquivo completo vem com prioridade baixa e a substitui assim que chega.

A prévia nunca é o modelo final, nunca fica no lugar de um arquivo que falhou (a falha remove os dois) e é
declarada no crédito como modificação. Nenhuma camada é desligada para abrir mais rápido.

## Consequências

- No atlas, a 10 Mbit/s e sem cache: todas as estruturas à vista em 6,9 s, antes 22,8 s; o modelo completo
  em 25,3 s, antes 22,8 s, porque as prévias somam 2,6 MB à cena. Ver [PERFORMANCE.md](../PERFORMANCE.md).
- O repositório cresce 5,2 MB com as prévias.
- A ficha não mostra mais as fontes. Quem precisa delas abre a aba Cenas.
- Testes que fixavam o contrato antigo foram reescritos, cada um com o motivo no comentário.
