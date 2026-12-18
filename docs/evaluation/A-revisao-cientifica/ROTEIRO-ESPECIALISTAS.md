# Roteiro para especialistas · Bloco 10.1

Este roteiro não exige ler código. Cada pergunta diz onde olhar e o que responder. As respostas vão no
[formulário de parecer](FORMULARIO-PARECER.md).

## Antes de começar

1. **Versão.** Anote o código da versão que a equipe informar (por exemplo `0b90f9b`). Ele aparece no
   formulário.
2. **Acesso.** A equipe abre o BioScale para você, num computador do projeto ou por um endereço combinado. Não
   há versão publicada. As páginas são:
   - cenas: `/explore/<cena>`, por exemplo `/explore/spinal-cord`;
   - jornada guiada: `/guided/do-corpo-ao-dna`;
   - comparações: `/scientific/hela` e `/scientific/comparativo-rato`.
3. **Capturas.** Se não puder usar o BioScale, as 32 cenas estão em [`capturas/`](capturas/), na vista
   inicial.
4. **Como ler uma cena.** Clique numa estrutura (ou escolha no painel "Explorar") para ver a ficha à direita:
   nome, classificação, descrição, função, características. Consulte os créditos na aba Cenas. Para verificar as fontes e a representação, use [inventário de nós](inventario-nos.csv), [fontes por cena](fontes-por-cena.json) e [inventário de cenas](inventario-cenas.csv).
5. **Consentimento.** Seu nome e sua instituição só entram no registro se você autorizar, no campo próprio do
   formulário. Sem autorização, usamos um código (E1, E2…).

Tempo estimado: anatomia, 2 a 3 horas; biologia celular, 1 hora; biologia molecular, 1 hora. Pode ser
dividido em sessões.

## Perfil 1 · Anatomia

**Itens:** corpo humano (`human`) e medula espinal (`spinal-cord`) com ficha completa de prioridade 1, prioridade 2 (36 itens) e as 19 cenas de prioridade 3, mais a amostra de 66 itens
([`amostra-prioridade-3.csv`](amostra-prioridade-3.csv)). Inventário completo em
[`inventario-nos.csv`](inventario-nos.csv).

| # | Pergunta | Onde olhar | Evidência preparada |
|---|---|---|---|
| QA1 | A frase nova da medula espinal está correta? "A medula espinal faz parte do sistema nervoso central e fica no canal vertebral. Na altura do forame magno, ela continua com o tronco encefálico, a parte do encéfalo mais próxima dela." | `/explore/spinal-cord`, ficha | [`VERIFICACAO-FONTES.md`](VERIFICACAO-FONTES.md), F03 |
| QA2 | Flexor curto do polegar e constritor médio da faringe: a malha que a fonte chama de "esquerda" está do lado direito. Devemos trocar o vínculo entre nome e malha, ou manter o aviso "Lateralidade não confirmada"? | `/explore/muscular-system`, mãos; `/explore/head-neuroanatomy` ou `/explore/anatomy`, faringe | [`AUDITORIA-ANATOMICA.md`](AUDITORIA-ANATOMICA.md), AN03 |
| QA3 | Reto anterior da cabeça direito: uma das partes da malha está longe do resto. É parte do músculo ou um fragmento indevido? | `/explore/muscular-system`, buscar "Reto anterior da cabeça direito" | AN09 |
| QA4 | As prévias de carregamento (versões simplificadas mostradas por alguns segundos) alteram algo que um estudante poderia aprender errado? | capturas lado a lado em [`previas/`](previas/) | [`PREVIAS.md`](PREVIAS.md), três perguntas ao fim |
| QA5 | "Em corte transversal, a substância cinzenta tem um contorno semelhante à letra H." Manter, ou trocar pela redação proposta? | ficha da medula | F04 (sem fonte vinculada) |
| QA6 | O nome "Tronco da artéria mesentérica superior" descreve bem a malha? | `/explore/great-vessels`, buscar "mesentérica" | F12 |
| QA7 | A ficha do nucleossomo lista "Sistema nervoso periférico e Sistema nervoso central". Isso induz a pensar que nucleossomos são próprios do tecido nervoso? | `/explore/nucleosome` | AN15 |
| QA8 | Em cada cena de prioridade 3, há estrutura com nome, lado ou posição errados? | percorrer as 19 cenas | lista por cena no inventário |

## Perfil 2 · Biologia celular

**Itens:** prioridade 1 celulares (axônio, dendrito, neurônio, células da glia, tecido nervoso, corpo celular,
núcleo, envelope nuclear, poro nuclear, nucléolo, mitocôndria, Golgi, retículo rugoso, membrana, cromatina,
cromossomo). Cenas: `nervous-tissue`, `neuronal-cell-body`, `nucleus`, `chromatin`, `chromosome`.

| # | Pergunta | Onde olhar | Evidência |
|---|---|---|---|
| QC1 | A descrição do neurônio está correta e geral o bastante? "Neurônios multipolares, como os motoneurônios do corno anterior da medula espinal, têm um axônio e dois ou mais dendritos." | ficha do neurônio | F05 |
| QC2 | Na jornada, a etapa 12 mostra um cromossomo condensado no percurso de um motoneurônio. O texto diz que a forma surge "quando a célula se prepara para se dividir", mas não diz que um motoneurônio maduro normalmente não se divide. Isso precisa ser dito? | `/guided/do-corpo-ao-dna`, etapa 12 | [Pacote C](../C-avaliacao-educacional/AUDITORIA-DIDATICA.md), D15 |
| QC3 | "Mitocôndrias são organelas ovais…": manter, ou usar "de forma variável, muitas vezes oval ou alongada"? | ficha da mitocôndria | F08 |
| QC4 | No esquema do tecido nervoso, a substância cinzenta fica em cima e a branca embaixo. Isso pode ensinar uma posição errada? | `/explore/nervous-tissue` | Pacote C, D05 |
| QC5 | Os esquemas (poros, ribossomos no retículo rugoso, Golgi, cromatina em territórios) estão adequados para graduação, com as notas de "ilustrativo"? | as cinco cenas | notas das cenas; [`inventario-cenas.csv`](inventario-cenas.csv) |

## Perfil 3 · Biologia molecular

**Itens:** nucleossomo, DNA, histonas H2A, H2B, H3 e H4, bases nitrogenadas, esqueleto açúcar-fosfato. Cenas:
`nucleosome`, `dna`. Estrutura: PDB 6KE9 (raios X, 2,22 Å; DNA telomérico humano, 145 pb).

| # | Pergunta | Onde olhar | Evidência |
|---|---|---|---|
| QM1 | O aviso de que as sequências depositadas não incluem a maior parte das caudas amino-terminais está correto e claro? | fichas das histonas; nota da cena do nucleossomo | F01, F02 |
| QM2 | Devemos dizer as variantes do 6KE9 (H3.1, H2A tipo 1-B/E, H2B tipo 1-K) em vez de "H3", "H2A", "H2B"? | fichas das histonas | F07; Pacote C, D20 |
| QM3 | "Núcleo" para o octâmero de histonas pode confundir com o núcleo da célula? | ficha do nucleossomo | Pacote C, D17 |
| QM4 | Falta definir "telomérico" para o estudante? | `/explore/dna` | Pacote C, D18 |
| QM5 | Vale adicionar identificadores CHEBI ao DNA e às bases? | — | F09 |

## Como registrar

Use o [formulário](FORMULARIO-PARECER.md): uma ficha por item revisado e uma resposta por pergunta. Diga
também o que **não** revisou: isso define a cobertura real.
