# Avaliação do proprietário · Bloco 10

**Versão da aplicação** `63113e0726c7e4ab4cc1773a1b32a7d567b3dafe` (branch `claude/block-10-validation`). Build de avaliação em [3260](http://127.0.0.1:3260/). A porta 3251 serve o checkpoint anterior dos blocos 01–09.2. A continuidade acrescenta instrumentos, CI e uma ponte local opcional para o iPhone. [Relatório](../reports/BLOCK-10-REPORT.md) · [Decisões D-01 a D-12](D-decisoes-proprietario.md).

## Primeira passagem no computador

1. Abra a página inicial em 3260. Observe as ondas e o logotipo, busque medula espinal e confira a ficha. Em Sistemas, reduza a opacidade da pele, isole uma estrutura e restaure a visualização. Confira as abas Regiões e Cenas, a escala selecionada e as cinco ações de câmera em uma cena disponível.
2. Percorra a [jornada](http://127.0.0.1:3260/guided/do-corpo-ao-dna). Pause, role, retome e encerre. Confira a identificação do motoneurônio humano indisponível, dos esquemas e da mudança para o modelo 6KE9 nas últimas etapas.
3. Para D-01, anote a cena, a ação e o ajuste desejado. Para D-02, recomendo a opção B. As quatro prévias retiradas distorciam detalhes celulares, e a revisão das 47 em uso pode se concentrar nas estruturas que perderam detalhes finos.
4. Guarde suas anotações localmente. Use as fichas em branco e identificação por código para sessões autorizadas com participantes.

## Leitor de tela no Windows

Narrador e Edge estão instalados. Abra a prévia em Edge e use Windows+Ctrl+Enter para ligar o Narrador. Percorra títulos e marcos, busque “medula”, escolha o resultado e ouça o anúncio e o foco na ficha. Teste o nome e o estado de Isolar, os cinco controles da câmera e a pausa da jornada. Use o mesmo atalho para sair. Para uma avaliação formal, registre SHA, versões, experiência do executor e fala observada na linha M03. O roteiro completo abrange T01 a T16 e admite duas sessões. [Tarefas por leitor](B-acessibilidade/ROTEIROS-TECNOLOGIA-ASSISTIVA.md) · [Formulário](B-acessibilidade/REGISTRO-RESULTADOS.md).

## iPhone no Safari com acesso privado

A porta 3260 atende dentro do computador. A ponte temporária usa a porta 3261. A preparação encontrou o perfil Ethernet **Public**. Para D-06a, prefira uma rede privada de confiança ou o Acesso Pessoal do seu iPhone. Confirme a rede antes de selecionar o perfil Privado no Windows. Mantenha o build 3260 em execução.

1. Conecte os dois aparelhos à mesma rede. No Windows, consulte `Get-NetConnectionProfile` e `Get-NetIPConfiguration` para identificar o IPv4 da interface **Private**. No iPhone, consulte Ajustes → Wi-Fi → ⓘ → Endereço IP. Em Acesso Pessoal, use o endereço do iPhone nessa conexão, indicado como gateway no computador.
2. Abra o PowerShell como administrador; ele é necessário para criar a regra temporária do firewall. Ele abre em `C:\Windows\System32`, por isso o comando entra antes na pasta do projeto (branch `claude/block-10-validation`). Informe os dois endereços quando forem pedidos.

   ```powershell
   Set-Location 'C:\Dev\Projeto - BioScale'; .\scripts\testing\Start-BioScalePhonePreview.ps1
   ```

3. Abra no Safari o endereço exibido, `http://<IPv4-do-computador>:3261/`. Confirme a abertura, a seleção de uma estrutura e a jornada. Em caso de falha, confira endereços, perfil e isolamento entre clientes do Wi-Fi. O teste físico depende dessa confirmação no telefone.
4. Na sessão de toque registre M14. Para ampliação e Reduzir Movimento use M13. Para M04, habilite VoiceOver em Ajustes → Acessibilidade e configure o atalho de saída. Deslize para mudar de item, dê dois toques para ativar, confira o anúncio após a busca e desative ao concluir. A triagem deixa tarefas para o roteiro integral. [Sessão do iPhone](B-acessibilidade/ROTEIROS-DISPOSITIVOS.md#sessão-única-do-iphone-15).
5. Ctrl+C no PowerShell encerra a ponte. Ela também expira após duas horas. O script remove a regra criada ao retornar do processo. Em caso de interrupção abrupta da máquina, confira a regra pelo nome exato exibido e remova-a com `Remove-NetFirewallRule -Name '<nome-exato>'`. Os servidores 3260 e 3251 têm ciclos de vida independentes.

## Decisões antes de avaliações com participantes

| Decisões | Recomendação para o proprietário |
|---|---|
| D-04 e D-05 | Examine critérios e esforço separadamente por público. Trate as amostras como formativas e registre combinações que puder testar. |
| D-06 | Comece com Narrador/Edge e iPhone/VoiceOver. Prefira equipamento já equipado para NVDA/Firefox. Use registro escrito como padrão. |
| D-08, D-09 e D-10 | Defina a finalidade e confirme o enquadramento com a instituição antes de autorizar convites. Avalie a cobertura proposta de 26 itens prioritários, 36 na segunda prioridade, 19 cenas e amostra de 66. |
| D-03, D-07 e D-11 | Mantenha HRA provisoriamente, leve os dois pares de músculos ao especialista e priorize mudanças de interface conforme barreiras observadas. |
| D-12 | Revisão aberta pelo [rascunho #2](https://github.com/yuuriic/bioscale/pull/2). |

O Marco A está concluído. O Marco B aguarda as decisões aplicáveis e as sessões humanas. O Marco C depende dos resultados, correções, retestes e homologação.
