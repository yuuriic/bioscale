# Pacote A · Revisão científica (Bloco 10.1)

Material para especialistas em anatomia, biologia celular e biologia molecular. Pode ser usado sem ler código.
**Nenhum parecer foi dado ainda.** Todos os 1.019 nós continuam em `pending_review`.

## Por onde começar

| Ordem | Arquivo | Para quê |
|---|---|---|
| 1 | [`ROTEIRO-ESPECIALISTAS.md`](ROTEIRO-ESPECIALISTAS.md) | Perguntas por área (QA, QC, QM), onde olhar e acesso |
| 2 | [`FORMULARIO-PARECER.md`](FORMULARIO-PARECER.md) | Onde responder: identificação, cobertura, perguntas, fichas por item, parecer |
| 3 | [`METODOLOGIA.md`](METODOLOGIA.md) | Por que estes itens, em que ordem, e o que fica de fora |
| — | [`capturas/`](capturas/) | Vista inicial das 32 cenas (1280 × 800) |

## Evidência preparada

| Arquivo | Conteúdo |
|---|---|
| [`VERIFICACAO-FONTES.md`](VERIFICACAO-FONTES.md), [`verificacao-fontes.json`](verificacao-fontes.json) | Fontes conferidas nas bases oficiais. Achados F01 a F12, com afirmação original, problema, fonte, identificador, evidência, correção e necessidade de especialista. |
| [`AUDITORIA-ANATOMICA.md`](AUDITORIA-ANATOMICA.md) | Lateralidade de 707 estruturas, fontes por cena, integridade, tipos de representação (AN01 a AN15) |
| [`PREVIAS.md`](PREVIAS.md), [`previas/`](previas/), [`previas-geometria.csv`](previas-geometria.csv) | Prévias de carregamento comparadas aos modelos completos, com 40 capturas lado a lado |
| [`inventario-nos.csv`](inventario-nos.csv), [`inventario-cenas.csv`](inventario-cenas.csv), [`inventario-ativos.csv`](inventario-ativos.csv) | Inventário com prioridade, fontes, identificadores e procedência (separador `;`) |
| [`amostra-prioridade-3.csv`](amostra-prioridade-3.csv) | Amostra de 66 itens do atlas para conferência item a item |
| [`lateralidade.csv`](lateralidade.csv), [`fontes-por-cena.json`](fontes-por-cena.json), [`auditoria-automatizada.json`](auditoria-automatizada.json) | Saídas dos scripts |

## Correções já feitas neste bloco

| Código | O quê | Classificação |
|---|---|---|
| Prévias | 4 prévias de esquemas celulares retiradas: desfaziam a forma que o esquema ensina | erro comprovado de representação |
| F01, F02 | Histonas do 6KE9: aviso de que as caudas amino-terminais não estão no modelo | inconsistência documental |
| F03 | Medula espinal: o tronco encefálico é parte do encéfalo | inconsistência documental; redação ao especialista (QA1) |
| F05 | Neurônio: texto genérico, sem "desta jornada", com fonte para o exemplo | inconsistência documental |
| F10 | Osso trapézio × músculo trapézio: nomes distintos | inconsistência documental |
| F12 | "Tronco da artéria mesentérica superior" (FMA:66358) | inconsistência documental |

Cada correção tem teste de regressão. As demais propostas (F04, F07, F08, F09) esperam o especialista.

## Classificações preservadas

| Conteúdo | Estado |
|---|---|
| Corpo humano HRA | APPROVED_WITH_LIMITATIONS |
| Esqueleto e musculatura | APPROVED_WITH_LIMITATIONS |
| Estruturas celulares esquemáticas | APPROVED_WITH_LIMITATIONS |
| Nucleossomo 6KE9 | APPROVED_WITH_LIMITATIONS |
| DNA telomérico | APPROVED_WITH_LIMITATIONS |
| Comparação HeLa | APPROVED_WITH_LIMITATIONS |
| Comparação de motoneurônio de rato | APPROVED_WITH_LIMITATIONS |
| Reconstrução 3D do motoneurônio humano | BLOCKED |
| Promoção do candidato BodyParts3D | BLOCKED |

"APPROVED_WITH_LIMITATIONS" é a classificação técnica e documental herdada dos blocos anteriores. Não é
parecer de especialista.

## Como reproduzir

```
npx vitest run --config scripts/science/vitest.audit.config.mts
```

Roda todos os scripts de `scripts/science/` e regrava as saídas desta pasta.
