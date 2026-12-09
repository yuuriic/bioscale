# ADR 0013 — Composição integrada dos atlas BodyParts3D

Status **aceita**. [ADR 0010](./0010-fundacao-expansao-anatomica.md) · [ADR 0011](./0011-exploracao-esqueletica-duas-referencias.md) · [ADR 0012](./0012-atlas-muscular-bodyparts3d.md)

## Contexto

Os atlas esquelético e muscular usam a mesma distribuição BodyParts3D 4.0, em metros e com a mesma transformação. A composição reúne 198 ossos e 398 estruturas musculares. São 326 músculos contabilizados, 24 GLBs e 24 camadas. Os controles por sistema e região precisam preservar a configuração inicial, o cache e o carregamento sob demanda.

## Decisão

1. A cena `musculoskeletal-system` reutiliza as 24 entradas existentes de `SceneAsset` e seus bindings. O nó `UBERON:0002204` relaciona os sistemas muscular e esquelético por composição. O corpo HRA permanece em cena independente.
2. `SceneDefinition.layerGroups` declara grupos de apresentação. Cada camada da composição pertence a um sistema e a uma região. O `SceneRegistry` valida as associações e o `LayerController` concentra as operações atômicas. Cada ação efetiva publica um único snapshot.
3. A composição inicia com 20 camadas visíveis e opacas. Cabeça, parede torácica, dorso profundo e antebraço profundo permanecem sob demanda. **Mostrar** recupera as camadas padrão. **Mostrar todas as camadas** inclui as opcionais por decisão explícita. **Restaurar** recupera visibilidade e opacidade iniciais do grupo. A transparência coletiva também vale para membros ocultos quando forem revelados.
4. Isolar um grupo preserva a visibilidade e a opacidade de cada membro. O comando fica desabilitado quando todos estão ocultos. Em cenas agrupadas, ocultar o último membro visível encerra o isolamento na mesma operação. Restaurar todas as camadas também encerra o isolamento.
5. O picking atravessa camadas transparentes e para na primeira superfície opaca. O seletor textual, acessível por teclado e limitado a uma camada visível, permite consultar estruturas pequenas ou transparentes. A seleção e o destaque usam a mesma identidade do grafo e o mesmo controlador.
6. As trocas entre as três composições BodyParts3D preservam a referência anatômica. As trocas para o corpo indicam mudança de referência. Essas rotas usam as relações do grafo e a apresentação padrão do Experience Engine.

## Consequências

A composição reaproveita as geometrias cacheadas por URL. Cada montagem possui materiais próprios para preservar seu destaque e sua transparência. O seletor monta as opções quando solicitado. O atlas mantém as lacunas documentadas em [ASSETS](../ASSETS.md). As relações anatômicas vêm das fontes científicas. A revisão anatômica especializada segue pendente.
