# Pacote B · Acessibilidade real (Bloco 10.2)

Este pacote serve para testar o BioScale com **pessoas reais**, **leitores de tela reais** e **aparelhos reais**.
Ele não traz resultados. Traz roteiros, uma matriz de combinações e um formulário. Quem executa preenche.

Os testes automáticos e as verificações com teclado já feitas estão em
[docs/ACCESSIBILITY.md](../../ACCESSIBILITY.md). Eles não substituem este pacote: nenhum leitor de tela
foi ouvido até agora, e nenhum aparelho físico foi usado.

Referência técnica proposta: **WCAG 2.2, nível AA** ([texto oficial do W3C](https://www.w3.org/TR/WCAG22/)).
Este pacote não declara conformidade. Ele junta evidências para a decisão do proprietário.

## Arquivos

| Arquivo | Para que serve |
| --- | --- |
| [README.md](README.md) | Este guia: ordem de uso, versão, quem executa, tempo, devolução |
| [MATRIZ.md](MATRIZ.md) | As combinações a testar (sistema, navegador, tecnologia assistiva, aparelho), com prioridade e disponibilidade |
| [matriz.csv](matriz.csv) | A mesma matriz em planilha, com as colunas de resultado em branco |
| [ROTEIROS-TECNOLOGIA-ASSISTIVA.md](ROTEIROS-TECNOLOGIA-ASSISTIVA.md) | Comandos de cada leitor de tela e 16 tarefas passo a passo (T01 a T16) |
| [ROTEIROS-DISPOSITIVOS.md](ROTEIROS-DISPOSITIVOS.md) | Roteiro para computador, notebook, tablet e celular, para quem não é técnico (D01 a D17), e a sessão única do iPhone 15 |
| [REGISTRO-RESULTADOS.md](REGISTRO-RESULTADOS.md) | Formulário de registro por tarefa, escala de gravidade e decisões do proprietário |

## Ordem de uso

1. **Proprietário:** decide o que está em aberto (seção "Antes de começar" abaixo).
2. **Responsável técnico:** prepara o build, anota a versão (SHA) e confere o endereço.
3. **Executor:** escolhe uma linha da [MATRIZ.md](MATRIZ.md) (ex.: `M03`).
4. **Executor:** anota as versões do sistema, do navegador e da tecnologia assistiva.
5. **Executor:** segue o roteiro indicado na matriz.
   - Tecnologia assistiva: [ROTEIROS-TECNOLOGIA-ASSISTIVA.md](ROTEIROS-TECNOLOGIA-ASSISTIVA.md).
   - Aparelhos: [ROTEIROS-DISPOSITIVOS.md](ROTEIROS-DISPOSITIVOS.md).
6. **Executor:** registra cada problema em [REGISTRO-RESULTADOS.md](REGISTRO-RESULTADOS.md), na hora, não depois.
7. **Executor:** preenche a linha da matriz (resultado geral e limitações).
8. **Responsável técnico:** junta os registros, classifica a gravidade e indica o reteste.
9. **Proprietário:** decide o que for decisão dele (lista no fim do registro).

Comece pelas linhas de prioridade **Alta** que já estão **disponíveis** (Narrador com Edge, só teclado, zoom).
Depois, o iPhone 15. As demais dependem de decisão ou de equipamento.

## Antes de começar: decisões do proprietário

Nada abaixo foi executado. Cada item precisa de decisão antes do teste correspondente.

| # | Assunto | Por que importa | Opções |
| --- | --- | --- | --- |
| P1 | **Acesso do iPhone e do Android ao build local** | O build roda em `http://127.0.0.1:3260`. Esse endereço só existe dentro do computador do projeto. O celular não o alcança. | Ver a tabela "Como o celular alcança o computador", abaixo. |
| P2 | **Instalar NVDA e Firefox** | As linhas M01 e M02 da matriz exigem os dois. Hoje não estão instalados. Este pacote não instala nada. | Instalar só para o teste, usar outro computador com eles, ou registrar as linhas como "não testado". |
| P3 | **macOS e Android** | Não há equipamento garantido. | Emprestar um aparelho, convidar alguém que já tenha um, ou registrar "não testado". |
| P4 | **Gravação** | Vídeo e áudio ajudam a entender o problema, mas são dados sensíveis. | Sem gravação (padrão), ou gravação só da tela, com consentimento específico por escrito. Nunca o rosto. |
| P5 | **Participantes** | Pessoas que usam leitor de tela no dia a dia dão o resultado mais confiável. | Só a equipe, ou convidar usuários experientes. Em qualquer caso: participação voluntária e identificação só por código. |

### Como o celular alcança o computador (P1)

Para a opção privada, use o [guia operacional](../INICIAR-AVALIACAO.md). O celular precisa de um endereço que ele consiga abrir. Hoje o servidor só escuta dentro do computador.
Este pacote **não executa** nenhuma destas opções. Também não propõe publicar o site.

| Opção | Como funciona | Cuidados |
| --- | --- | --- |
| A. Rede local da casa ou do escritório | A ponte temporária na porta 3261 encaminha as conexões do IPv4 do iPhone ao build local em 3260. | O script vincula a porta ao IPv4 privado escolhido e restringe a origem ao endereço do telefone. Use só rede privada de confiança. Desligue o acesso ao terminar. Prefira o build de produção: o modo de desenvolvimento do Next.js pode recusar pedidos vindos de outro endereço. |
| B. Ponto de acesso do próprio iPhone | O computador se conecta ao "Acesso Pessoal" do iPhone. Os dois ficam numa rede só deles. O resto é igual à opção A. | Rede menor e mais isolada. O teste "modo avião" (D14) desliga também essa rede: o computador precisa se reconectar depois. Pode haver consumo de dados se o computador usar a internet por ela. |
| C. Túnel para um endereço externo | Um serviço de túnel cria um endereço na internet que leva ao computador. O projeto já prevê, só em desenvolvimento, o túnel privado do VS Code (`BIOSCALE_DEV_TUNNEL_HOST` em `next.config.ts`). | O tráfego passa por servidores de terceiros. Pode exigir login no celular. Um túnel público expõe o site na internet e equivale a uma publicação: **não recomendado** sem decisão específica. |

Sem cabo: no Windows, não há forma simples de o iPhone abrir o endereço do computador por USB.

Qualquer opção muda o endereço. Anote no registro o endereço **sem** expor dados pessoais (basta "rede local, opção A").

## Versão a registrar

Todo resultado vale para **uma versão exata**. Sem o SHA, o resultado não pode ser usado.

- Para a aplicação na porta 3260, o código de avaliação é `63113e0726c7e4ab4cc1773a1b32a7d567b3dafe` (commits posteriores na branch, se houver, só mudam documentação). O checkpoint `a1383db` corresponde à consolidação anterior na porta 3251. **Registre a versão do build que você testar.**
- Como obter (responsável técnico, na pasta do projeto):
  - `git rev-parse HEAD` → o SHA completo.
  - `git status --short` → vazio significa sem alterações locais. Se houver alterações em `src/` ou `public/`, anote.
- Anote também: endereço usado, data do build e se as prévias estavam ligadas (padrão) ou desligadas
  (`NEXT_PUBLIC_BIOSCALE_PREVIEWS=off`).
- Se o código mudar entre duas sessões, é outra versão. Comece outra linha na matriz.

## Quem pode executar

| Perfil | O que pode executar | Observação |
| --- | --- | --- |
| Pessoa que usa leitor de tela no dia a dia | Roteiros de tecnologia assistiva | Resultado mais confiável. Pergunte antes quais comandos ela prefere. Ela não precisa seguir os atalhos do roteiro. |
| Pessoa da equipe que aprendeu o leitor de tela | Roteiros de tecnologia assistiva | Anote o nível de prática (iniciante, intermediário, experiente). Uma falha pode ser do método, não do site. Se houver dúvida, marque "inconclusivo". |
| Qualquer pessoa, sem conhecimento técnico | Roteiros de dispositivos, só teclado, zoom, movimento reduzido | Basta ler o passo e anotar o que viu. |
| Responsável técnico | Preparação, versão, falha de rede no computador, consolidação | Não precisa estar junto durante o teste, exceto em D14 e T12 no computador. |

Uma pessoa observadora pode acompanhar e anotar, para quem executa não perder o ritmo.

## Tempo estimado

| Roteiro | Tempo |
| --- | --- |
| Preparação (versões, endereço, janela limpa) | 15 min |
| Tecnologia assistiva, roteiro completo (T01 a T16) | 90 a 120 min. Divida em duas sessões: A (T01 a T09) e B (T10 a T16) |
| Tecnologia assistiva, sessão curta (T01, T02, T03, T05, T08, T10, T12) | 50 min |
| Só teclado (T01 a T16, sem leitor) | 45 min |
| Zoom de 200% e 400% | 30 min |
| Movimento reduzido | 15 min |
| Dispositivos, roteiro completo por aparelho (D01 a D17) | 60 min |
| iPhone 15, sessão única | 78 a 83 min |
| Preenchimento final do registro | 15 min por sessão |

Faça pausas. Uma sessão de leitor de tela com mais de uma hora cansa e piora o resultado.

## Como devolver os resultados

- Copie o [REGISTRO-RESULTADOS.md](REGISTRO-RESULTADOS.md) para um arquivo novo, por sessão. Sugestão de nome:
  `resultados/AAAA-MM-DD_M03_P01.md` (data, linha da matriz, código do executor).
- Preencha a linha correspondente em [matriz.csv](matriz.csv) ou em uma cópia dela.
- Evidências (imagens, transcrições de fala) com o mesmo prefixo: `AAAA-MM-DD_M03_P01_T05.png`.
- Entregue as cópias em armazenamento privado ao responsável técnico. O repositório público contém os modelos em branco.

### Dados pessoais: regras

- Identifique pessoas **só por código**: P01, P02... Nunca nome, e-mail, idade exata, escola ou foto.
- A lista que liga código e pessoa, se existir, fica **fora do repositório**, com o proprietário.
- Informação de deficiência ou de uso de tecnologia assistiva é dado sensível. Registre só o necessário
  para o teste (ex.: "usa leitor de tela diariamente há mais de 5 anos").
- Capturas de tela: só a janela do navegador. Esconda notificações, abas pessoais e favoritos.
- **Sem gravação**, a não ser com consentimento específico (ver P4). O consentimento diz o que é gravado,
  para quê, onde fica guardado e quando é apagado. A pessoa pode desistir a qualquer momento.
- A fala do leitor de tela pode ser transcrita à mão. No NVDA, o Visualizador de fala (menu do NVDA,
  Ferramentas) mostra o texto falado: copie o trecho, sem dados pessoais.

## O que este pacote não faz

- Não executa testes e não traz resultados.
- Não corrige o código. Problemas vão para o registro, com gravidade.
- Não muda decisões aprovadas: logotipo, identidade teal, fundo branco gelo, linhas onduladas; camadas ligadas
  por padrão; controle de transparência da pele; abas Sistemas, Regiões e Cenas; painel científico simplificado;
  barra de 7 escalas; barra inferior única com 5 controles de câmera; mouse, teclado e toque; jornada única de
  14 etapas com avanço automático, pausa e retomada. Se um teste mostrar que uma delas cria uma barreira,
  isso vai para "Decisões do proprietário", no registro.
