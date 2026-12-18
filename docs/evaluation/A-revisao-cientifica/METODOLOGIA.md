# Metodologia da revisão científica · Bloco 10.1

## Objetivo

Levar ao especialista primeiro o que tem mais risco científico e mais impacto no ensino, sem pedir que revise
1.019 itens um a um. A cobertura efetiva de cada revisão fica registrada no formulário.

## Fontes de evidência usadas antes do especialista

| Etapa | O que faz | Saída |
|---|---|---|
| Inventário automatizado | Lê os 1.019 nós, as 32 cenas e os 112 ativos da aplicação. Marca conteúdo sem fonte, sem identificador de ontologia, nomes repetidos, nós sem relação e generalizações ("todos", "sempre"). | [`inventario-nos.csv`](inventario-nos.csv), [`auditoria-automatizada.json`](auditoria-automatizada.json) |
| Verificação de fontes | Confere, nas bases oficiais (RCSB, UniProt, UBERON, CL, GO, FMA, OpenStax), os 26 itens de prioridade 1 e uma amostra de 30 itens do atlas. | [`VERIFICACAO-FONTES.md`](VERIFICACAO-FONTES.md) |
| Auditoria anatômica | Lateralidade, fontes por cena e integridade geométrica, por script. | [`AUDITORIA-ANATOMICA.md`](AUDITORIA-ANATOMICA.md) |
| Avaliação das prévias | Compara cada prévia com o modelo completo por distância de superfície, área e partes conexas. | [`PREVIAS.md`](PREVIAS.md) |

Nenhuma dessas etapas substitui o parecer de especialista. Elas só escolhem o que mostrar e preparam a evidência.

## Prioridade

A regra está no script `scripts/science/scientific-content.audit.ts` e é aplicada a todos os nós:

| Prioridade | Regra | Itens | Por quê |
|---|---|---|---|
| 1 | Está na jornada guiada, ou aparece numa cena que não é modelo de referência (esquema, estrutura molecular) | 26 | A jornada é o caminho principal de ensino. Esquemas e estruturas experimentais dependem de escolhas do BioScale, não de um atlas. |
| 2 | Órgão, sistema ou corpo, com geometria | 36 | Estruturas de nível alto, que o estudante encontra primeiro numa cena. |
| 3 | Outro item com geometria | 874 | Estruturas do atlas (músculos, ossos, vasos, nervos), na maioria vindas direto do HRA ou do BodyParts3D com o identificador FMA. |
| 4 | Só conceito, sem geometria | 83 | Aparecem como texto. Risco menor. |

## O que cada especialista revisa

| Prioridade | Como | Cobertura |
|---|---|---|
| 1 | Item a item, com o formulário completo | 26 de 26 |
| 2 | Item a item, com o formulário curto | 36 de 36 |
| 3 | Por cena: percorrer cada cena e apontar o que estiver errado. Mais uma amostra item a item. | 19 cenas; amostra de 66 itens ([`amostra-prioridade-3.csv`](amostra-prioridade-3.csv)) |
| 4 | Não revisado nesta rodada, salvo se o especialista quiser | 0 |
| Questões específicas | As perguntas QA, QC e QM do roteiro | todas |

**A amostra de prioridade 3** é estratificada pela cena, proporcional ao tamanho de cada cena, com ao menos
um item por cena e semente fixa (`scripts/science/expert-sample.audit.ts`). O total de cerca de 60 é uma
**proposta** para o proprietário, não um cálculo estatístico (D-09 em
[`../D-decisoes-proprietario.md`](../D-decisoes-proprietario.md)). Uma amostra sem erros não prova que o
restante está certo; um erro encontrado nela indica revisar a cena inteira.

## Classificações

| Classificação | Quando usar |
|---|---|
| Erro comprovado | Uma fonte primária contradiz o conteúdo e não há leitura que o salve. |
| Inconsistência documental | O conteúdo, as fontes citadas e o modelo não dizem o mesmo. |
| Limitação | O conteúdo é correto, mas parcial, simplificado ou de uma fonte específica. |
| Hipótese | Um possível problema, ainda sem evidência suficiente. |
| Ausência de evidência | A afirmação não tem fonte vinculada que a sustente. |
| Avaliação especializada | Só um especialista pode decidir. |

## Gravidade

| Gravidade | Significado |
|---|---|
| Crítica | Ensina algo errado sobre a estrutura principal da cena. Pede bloqueio até corrigir. |
| Alta | Erro que muda a compreensão do estudante. |
| Média | Impreciso ou ambíguo; pode confundir. |
| Baixa | Redação, rastreabilidade ou detalhe. |

## Limites

- Os nós estão todos em `pending_review`. Nenhum foi marcado como aprovado, e nenhum será sem parecer.
- Não há especialista convidado. O convite é decisão do proprietário (D-08).
- A edição brasileira da Terminologia Anatômica não foi consultada (obra impressa).
