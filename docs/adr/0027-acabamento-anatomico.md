# ADR 0027 — Acabamento anatômico da instância e superfície HRA

**Estado** Aceita.

O material original é compartilhado pelo cache de GLTF e as composições usam variantes da mesma identidade de asset. A aplicação declara o acabamento escalar por ID e o renderer escreve somente na cópia pertencente à instância, antes de criar o destaque. Camadas e estruturas de fontes incertas conservam o material de origem. O domínio e o Experience Engine permanecem independentes do renderer.

O acabamento modifica rugosidade da classe dielétrica opaca compatível em `MeshStandardMaterial`. A escolha reduz a variedade de variantes de compilação que uma família física ou shader próprio adicionaria e mantém o pipeline Meshopt, o compartilhamento e o descarte descritos no [ADR 0019](./0019-clique-e-materiais.md). Os estudos ficam nas rotas do catálogo de desenvolvimento.

Manter a superfície HRA v3. A compatibilidade das estruturas internas e a cadeia de direitos permanecem verificáveis, e a comparação com a v2 não indica soldagem de fendas como correção para os vincos observados. A avaliação de candidatos consta do [inventário de superfícies](../anatomy/HUMAN-SURFACE-CANDIDATES.md). A troca futura depende de qualificação jurídica, correspondência anatômica, ganhos visuais e custo medido.
