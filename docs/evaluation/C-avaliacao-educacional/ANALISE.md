# BioScale · 10.3 · Plano de análise e modelo de relatório

Proposta para revisão do proprietário. Descreve como consolidar os dados do [protocolo](PROTOCOLO.md), o que se pode concluir e como relatar sem dados pessoais.

## 1. Preparação dos dados

1. Confira se cada folha tem código, data e SHA. Separe as sessões feitas em SHAs diferentes.
2. Digite os dados em planilhas **fora do repositório**. No Git entra só o relatório agregado.
3. Corrija o SUS pelo método de Brooke (1996): itens ímpares, nota − 1; itens pares, 5 − nota; soma × 2,5.
4. Corrija as partes A e B pelo gabarito de [AVALIACAO-COMPREENSAO.md](AVALIACAO-COMPREENSAO.md). Dois corretores pontuam C17 sem ver a nota um do outro.
5. Transcreva as falas literais das fichas. Use gravações só se autorizadas, e apague-as no prazo do termo.

## 2. Planilhas de consolidação

### 2.1 Tarefas (uma linha por participante e tarefa)

| Código | Perfil (curso, faixa) | Dispositivo | Tarefa | Resultado | Tempo (s) | Ajuda máx. (0–3) | Facilidade (1–7) | Erros N/I/L/C/R/T |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

**Resumo por tarefa:** número concluído sem ajuda, com ajuda, parcial e não concluído; mediana e intervalo do tempo (só das concluídas); mediana da facilidade. Com menos de 20 participantes, informe **contagens** ("7 de 10"), não só porcentagens.

### 2.2 Problemas (uma linha por problema distinto)

| ID | Descrição | Tipo (usabilidade / compreensão) | Tarefa ou etapa | Participantes afetados (códigos) | Nº | Evidência (folha, trecho) | Achado da auditoria | Severidade 0–4 (média de 3 avaliadores) | Severidade C0–C3 | Obstáculo crítico? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Regras:

- Junte ocorrências que descrevem o **mesmo** problema. Mantenha separadas causas diferentes com o mesmo sintoma.
- A severidade de usabilidade usa a escala 0–4 de Nielsen (1994), dada por três avaliadores depois das sessões, com a lista completa de problemas. Registre a média e a amplitude.
- A severidade de compreensão (C0–C3) é dada por pelo menos um avaliador com formação na área e um com formação em ensino. Divergências são discutidas e registradas.
- **Obstáculo crítico (proposta):** severidade média ≥ 3, ou C3 observado em dois ou mais participantes.

### 2.3 Hipóteses da auditoria

| Achado | Hipótese | Evidência a favor (códigos) | Evidência contra (códigos) | Situação: confirmada / não observada / inconclusiva |
| --- | --- | --- | --- | --- |
| D01 | O estudante espera uma escala por etapa e não percebe o nível Sistema. | | | |
| D02 | O texto "torne a pele transparente" confunde nas etapas 1–2. | | | |
| D04 | "Sistema nervoso = medula". | | | |
| D05 | O esquema do tecido é lido como disposição real na medula. | | | |
| D09 | O soma esquemático é visto como o soma do motoneurônio. | | | |
| D11 | Os avisos repetidos deixam de ser lidos. | | | |
| D14 | A cromatina é vista como do tamanho de uma molécula. | | | |
| D15 | O estudante acha que o neurônio do percurso se divide. | | | |
| D16 | A aproximação sugere que o nucleossomo saiu da fibra esquemática. | | | |
| D17 | "Núcleo" do nucleossomo é confundido com o núcleo celular. | | | |
| D18 | O DNA mostrado é visto como "do neurônio", "um gene" ou "o genoma". | | | |
| D21 | A carga de texto nas etapas 11–14 atrapalha a leitura. | | | |
| D22 | O estudante não percebe o salto de µm para nm. | | | |
| D23 | A comparação com rato ou HeLa é confundida com a jornada humana. | | | |

"Não observada" com amostra pequena **não** prova que o problema não existe.

### 2.4 Pré, pós e pós tardio

| Código | Forma pré | Pré (0–10) | Pós (0–10) | g | Pós tardio (0–10) | Estudou no intervalo? | Parte B (0–9 ou 0–10) | C17 (0–3) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

- g = (pós − pré) / (10 − pré) (Hake, 1998). Não calcule quando o pré for 10.
- Por item: proporção de acertos no pré, no pós e no tardio, e a segurança média nos erros.
- Compare forma A e forma B no pré. Se forem diferentes, analise item a item.
- Relacione a parte B à tarefa T8: quem acerta na tela e erra no papel, e o contrário.

### 2.5 SUS e esforço

Média, mediana, mínimo e máximo do SUS e do esforço mental. Separe estudantes e professores. Bangor, Kortum e Miller (2008) e Lewis (2018) dão referências de interpretação. Com amostra pequena, não converta o escore em "nota" ou "aprovação".

### 2.6 Qualitativo

1. Leia todas as fichas e transcrições.
2. Codifique trechos com os códigos iniciais (D01–D25, tipos de erro N/I/L/C/R/T) e crie códigos novos quando preciso.
3. Agrupe os códigos em temas (Braun e Clarke, 2006). Exemplos: "leitura dos avisos", "origem dos modelos", "orientação no 3D", "uso em aula".
4. Para cada tema, registre quantos participantes contribuíram e uma ou duas citações curtas, sem dados que identifiquem a pessoa.
5. Professores: resuma por área (anatomia, histologia, celular, molecular, ensino), sem identificar a pessoa quando a área tiver só uma.

## 3. O que pode e o que não pode ser concluído

| Pode concluir | Não pode concluir |
| --- | --- |
| Que certos problemas existem e afetaram participantes desta amostra | Com que frequência esses problemas ocorrem entre estudantes em geral |
| Quais tarefas foram difíceis nesta versão (SHA) | Que a próxima versão está livre de problemas sem novo teste |
| Que houve, ou não, mudança de respostas entre pré e pós nesta amostra | Que o BioScale **causou** aprendizagem. Não há grupo controle |
| Como os participantes perceberam a usabilidade (SUS) | Que a plataforma ensina bem porque o SUS é alto |
| Que concepções incorretas apareceram e onde | Que uma concepção não existe porque não apareceu |
| A opinião dos professores entrevistados | Que o conteúdo está cientificamente aprovado. Isso cabe à frente 10.1 |
| Que a retenção em 7–14 dias foi tal nesta amostra | Retenção de longo prazo ou em uso real em aula |

## 4. Modelo de relatório (sem dados pessoais)

```markdown
# BioScale · 10.3 · Relatório da avaliação educacional · rodada N

Data da coleta: __/__/____ a __/__/____ · SHA avaliado: ________ · Configuração: ________
Situação ética: ( ) avaliação interna de produto ( ) pesquisa com parecer CEP nº ______ (só se existir)

## 1. Resumo
3 a 5 frases: o que foi avaliado, com quem (números por perfil), principais resultados e obstáculos críticos.

## 2. Participantes (agregado)
Estudantes: n = __ (por faixa de semestre e por dispositivo, só contagens).
Professores: n = __ (por área; agrupar áreas com uma pessoa só).
Exclusões e desistências: __ (motivo geral).

## 3. Desempenho nas tarefas
Tabela por tarefa: concluída sem ajuda / com ajuda / parcial / não concluída (contagens), tempo mediano, facilidade mediana.

## 4. Problemas encontrados
Tabela 2.2, ordenada por severidade. Cada linha com evidência por código (P03, P07), nunca por nome.

## 5. Compreensão das escalas e representações
Resultados da tarefa T8, da parte B, das sondagens e das hipóteses D01–D25 (tabela 2.3).

## 6. Pré, pós e pós tardio
Médias e dispersão, g médio, itens com maior e menor mudança, comparação das formas A e B.
Frase obrigatória: "Sem grupo controle, estes resultados não demonstram efeito causal da plataforma."

## 7. Percepção de usabilidade e esforço
SUS e esforço mental (descritivo), por perfil.

## 8. Parecer dos professores
Temas por bloco do roteiro, com contagens e citações curtas não identificáveis.

## 9. Limitações desta rodada
Amostra, contexto de laboratório, versão, formas não calibradas, conteúdo pendente de revisão.

## 10. Decisões pedidas ao proprietário
Lista numerada: problema, severidade, opções (sem implementar), quem decide.

## 11. Pendências
Testes não feitos, perfis não alcançados, combinações não ensaiadas.
```

## 5. Regras de privacidade no relatório

- Use só códigos (P01, D01). Nunca nome, matrícula, e-mail, instituição de professor nem data de nascimento.
- Não cruze no relatório atributos que, juntos, identificam alguém (por exemplo, única docente de histologia da cidade X).
- Em grupos com menos de 3 pessoas, agregue ou omita o detalhe.
- Citações literais curtas, sem nomes, sem descrição de voz ou aparência.
- Não publique gravações, capturas com o participante, termos ou fichas preenchidas.
- O relatório deve dizer em que SHA a avaliação foi feita, quais testes foram feitos e quais ficaram pendentes, sem declarar aprovação plena com obstáculos críticos abertos (`TRANSICAO-CLAUDE-01-09-2.md:45`).
