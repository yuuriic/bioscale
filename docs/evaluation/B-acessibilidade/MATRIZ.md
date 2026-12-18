# Matriz de combinações · Pacote B

Cada linha é uma combinação de sistema, navegador, tecnologia assistiva (TA) e aparelho.
Uma sessão de teste cobre **uma linha**. A mesma matriz está em [matriz.csv](matriz.csv), para planilha.

Nenhuma linha foi executada. As colunas de resultado estão em branco.

## Prioridade

- **Alta:** sem esta linha, não dá para afirmar nada sobre o público principal, ou ela já está disponível e custa pouco.
- **Média:** amplia a cobertura; fazer depois das altas.
- **Baixa:** fazer se houver equipamento e tempo.

## Disponibilidade conhecida (17/12/2026)

- No computador do projeto: Windows 11, Chrome, Edge, Narrador. **Não instalados:** NVDA, Firefox.
- iPhone 15 do proprietário: disponível no futuro. Depende da decisão P1 (como o celular alcança o build).
- macOS e Android: **sem garantia** de equipamento (decisão P3).

## Combinações

| ID | Sistema | Navegador | Tecnologia assistiva | Aparelho | Prioridade | Por quê | Disponibilidade | Roteiro |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M01 | Windows 11 | Firefox | NVDA | Computador | Média | NVDA é um leitor gratuito e muito usado no Windows. O Firefox nunca foi verificado no BioScale. | Indisponível: NVDA e Firefox não instalados (P2) | TA: T01 a T16 |
| M02 | Windows 11 | Chrome ou Edge (anote qual) | NVDA | Computador | Alta | Mesmo leitor, nos navegadores em que teclado, foco e zoom já foram verificados. Separa problema do leitor de problema do navegador. | Indisponível: NVDA não instalado (P2) | TA: T01 a T16 |
| M03 | Windows 11 | Edge | Narrador | Computador | Alta | Único leitor de tela já disponível na máquina. Vem com o Windows, sem instalar nada. | Disponível | TA: T01 a T16 |
| M04 | iOS | Safari | VoiceOver | iPhone 15 | Alta | Aparelho disponível. Leitor e navegador padrão do iPhone. Toque e leitor ao mesmo tempo. | Depende de P1 | TA: T01 a T16 (e sessão única do iPhone) |
| M05 | macOS | Safari | VoiceOver | Mac | Baixa | O Safari no computador nunca foi verificado. Sem equipamento. | Indisponível (P3) | TA: T01 a T16 |
| M06 | Android | Chrome | TalkBack | Celular Android | Alta | Celulares Android são comuns entre estudantes. Toque e leitor ao mesmo tempo. | Sem garantia (P1, P3) | TA: T01 a T16 |
| M07 | Windows 11 | Chrome | Só teclado (sem leitor) | Computador | Alta | Base para todos os leitores de computador. Mostra foco visível e ordem do foco. | Disponível | TA: T01 a T16, modo "só teclado" |
| M08 | Windows 11 | Edge | Só teclado (sem leitor) | Computador | Média | Confirma no Edge o que M07 achar. Pode ser sessão curta. | Disponível | TA: sessão curta |
| M09 | Windows 11 | Chrome | Zoom do navegador em 200% | Computador | Alta | Texto ampliado sem perder conteúdo nem função (WCAG 1.4.4). | Disponível | Dispositivos: D16, nível 200% |
| M10 | Windows 11 | Chrome | Zoom do navegador em 400% | Computador | Alta | Conteúdo em uma coluna, sem rolagem lateral (WCAG 1.4.10). Já houve medição automática; falta uma pessoa usar. | Disponível | Dispositivos: D16, nível 400% |
| M11 | Windows 11 | Edge | Lupa do Windows em 200% | Computador | Média | A pessoa vê só parte da tela. Mensagens fora da área ampliada podem passar despercebidas. | Disponível (vem com o Windows) | Dispositivos: D16, Lupa |
| M12 | Windows 11 | Chrome | Movimento reduzido (Efeitos de animação desligados) | Computador | Média | O projeto promete trocas imediatas e ondas paradas. Na WCAG 2.2, o critério 2.3.3 é nível AAA: fora da meta AA, mas é compromisso do projeto. | Disponível | Dispositivos: D15 |
| M13 | iOS | Safari | Reduzir Movimento, Texto Maior e zoom do Safari | iPhone 15 | Média | Ajustes comuns no celular, sem leitor de tela. | Depende de P1 | Sessão única do iPhone, parte 4 |
| M14 | iOS | Safari | Nenhuma (toque) | iPhone 15 | Alta | Uso comum do público. Desempenho, retrato e paisagem, falha de rede. | Depende de P1 | Dispositivos: D01 a D17 (ou sessão única) |
| M15 | Android | Chrome | Nenhuma (toque) | Celular Android, de preferência de entrada (3 ou 4 GB de memória) | Alta | Aparelhos mais simples mostram limites de memória e de desempenho. | Sem garantia (P1, P3) | Dispositivos: D01 a D17 |
| M16 | iPadOS ou Android | Safari ou Chrome | Nenhuma (toque) | Tablet | Média | Tela média: o painel "Explorar" fica atrás de um botão. | Sem garantia | Dispositivos: D01 a D17 |
| M17 | Windows 11 | Chrome | Nenhuma (mouse e touchpad) | Notebook | Média | Gestos de touchpad e tela menor. | Disponível (computador do projeto) | Dispositivos: D01 a D17 |

## Resultados (preencher)

Valores de **Resultado**: `passou`, `passou com ressalvas`, `falhou`, `inconclusivo`, `não testado`.
Use `falhou` se houver pelo menos um problema **bloqueador** ou **grave** (definições no
[REGISTRO-RESULTADOS.md](REGISTRO-RESULTADOS.md)).

**Evidência:** nomes dos arquivos ou números dos registros (ex.: `R03, R07`). **Limitação:** o que impediu
ou limitou o teste (ex.: "executor iniciante no Narrador", "rede local instável", "só sessão A").

| ID | Versão do sistema | Versão do navegador | Versão da TA | SHA testado | Data | Executor (código) | Resultado | Evidência | Limitação |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M01 | | | | | | | | | |
| M02 | | | | | | | | | |
| M03 | | | | | | | | | |
| M04 | | | | | | | | | |
| M05 | | | | | | | | | |
| M06 | | | | | | | | | |
| M07 | | | | | | | | | |
| M08 | | | | | | | | | |
| M09 | | | | | | | | | |
| M10 | | | | | | | | | |
| M11 | | | | | | | | | |
| M12 | | | | | | | | | |
| M13 | | | | | | | | | |
| M14 | | | | | | | | | |
| M15 | | | | | | | | | |
| M16 | | | | | | | | | |
| M17 | | | | | | | | | |

## Como achar cada versão

Anote o número que aparece na tela. Não copie de outro lugar, nem de memória.

| O quê | Onde ver |
| --- | --- |
| Windows | Tecla Windows, digite `winver`, Enter |
| Chrome | Endereço `chrome://version` |
| Edge | Endereço `edge://version` |
| Firefox | Menu, Ajuda, Sobre o Firefox |
| NVDA | Menu do NVDA (NVDA+N), Ajuda, Sobre |
| Narrador | Acompanha a versão do Windows |
| iPhone (iOS, Safari e VoiceOver) | Ajustes, Geral, Sobre, Versão do iOS. Safari e VoiceOver acompanham o iOS. |
| Mac (macOS, Safari e VoiceOver) | Menu Apple, Sobre Este Mac. Safari: menu Safari, Sobre o Safari. |
| Android | Configurações, Sobre o telefone, Versão do Android |
| Chrome no Android | Chrome, menu, Configurações, Sobre o Chrome |
| TalkBack | Configurações, Apps, "Android Accessibility Suite" (o nome pode variar com o fabricante) |

Se não achar, escreva "não encontrado". Não invente.

## Combinações sem ensaio

Ao fim do Bloco 10.2, toda linha sem resultado fica como `não testado`, com o motivo na coluna Limitação.
Isso também é informação para o proprietário.
