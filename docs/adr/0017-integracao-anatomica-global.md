# ADR 0017 — Composição global por referencial

**Estado** Aceita.

O catálogo BodyParts3D tem um referencial comum às geometrias esqueléticas, musculares, encefálicas, orbitárias e aos órgãos publicados dessa origem. As composições HRA masculina e feminina têm referências próprias. O grafo biológico pode representar um órgão em múltiplos sistemas enquanto cada composição mantém apenas uma geometria para aquele asset.

A cena `anatomy` reutiliza os mapeamentos das cenas existentes. O registro de cenas continua responsável por validar grupos, presets e referências a camadas. Um grupo pode declarar quais de suas camadas ficam visíveis na ativação padrão. Propriedades de foco ficam nos grupos regionais e são executadas pelo controlador de câmera existente mediante ação explícita.

Dois grupos de sistema podem compartilhar uma camada quando a cena a identifica em `sharedSystemLayerIds`. O registro preserva a exclusividade de grupos regionais. O `LayerController` compartilha o estado por camada e aplica cada operação coletiva em uma atualização. A última operação explícita determina a visibilidade ou transparência de cada camada afetada. Isolamento é um filtro de visibilidade efetiva. Limpar o filtro preserva a configuração de base e restaurar devolve os padrões iniciais.

O máximo do atlas é ativado progressivamente. A rota dedica sete GLBs à abertura e reserva as outras geometrias para controles de sistema, região ou camada. Cenas anteriores, malhas, materiais de origem e crédito preservam seus contratos. A associação entre referências é um link de exploração, sem transição de aproximação. [Inventário e limites](../anatomy/GLOBAL-ANATOMY.md)
