# ADR 0010 — Integração incremental da anatomia por referencial

- **Status:** aceita
- **Data:** 2026-12-08
- **Relacionados:** [ADR 0001](./0001-referencial-espacial-hra.md), [ADR 0002](./0002-picking-anatomico.md), [ADR 0004](./0004-encefalo-bloqueado-por-licenca.md) e [Fundação anatômica](../anatomy/FOUNDATION.md)

## Contexto

O corpo e a medula compartilham o referencial nativo do HRA Visible Human Male. A expansão precisa lidar com modelos compostos, dois corpos de referência e proveniências que variam entre objetos. Um catálogo de aquisição, um asset publicado e uma entidade biológica têm funções distintas.

## Decisão

Usar objetos individuais do HRA como primeira fonte de composição no corpo masculino. Exigir que versão, licença de origem, referência, transformação, limites e nomes semânticos possam ser verificados juntos. Um conjunto feminino, BodyParts3D ou outra referência geométrica terá composição própria até existir registro reproduzível adequado à representação pretendida. O inventário mantém esses conjuntos como candidatos, separados do AssetCatalog.

Validar os grupos e suas geometrias pelo pipeline HRA atual. O manifesto suporta vários nomes de mapeamento e fixa os hashes dos insumos do novo candidato. Exportações locais exigem destino explícito e não substituem bytes diferentes. Os nomes de arquivos publicados permanecem imutáveis.

Usar bindings explícitos da cena e o ancestral semântico mais próximo para picking e destaque. As layers representam unidades que podem ser manipuladas juntas. A seleção de um osso em um grupo composto já usa os contratos existentes. Novos nós e distinções laterais entram no grafo quando há conteúdo e identidade verificados. Partições por sistema ou região devem ser testadas antes de acrescentar estados, carregadores ou políticas de visibilidade.

## Alternativas avaliadas

- **Conjunto agregado HRA.** Os crosswalks incluem componentes Allen cuja cadeia de direitos permanece pendente. Objetos unitários permitem validação individual, menor transferência inicial e evolução incremental.
- **Atlas BodyParts3D sobre a pele HRA.** Tem cobertura ampla, mas deriva de outra referência. Proporções ou coordenadas visuais semelhantes não fornecem um registro.
- **Navegador paralelo ou classe de cena anatômica nova.** A prova local da pelve demonstrou combinação, seleção, oclusão, transparência e isolamento de camada com o Canvas e o Engine existentes.

## Consequências

A pelve óssea masculina v1.3 está tecnicamente validada como prova local, com cinco grupos selecionados e 14 primitivas. A inclusão numa experiência pública pertence ao Bloco 07B. O encéfalo segue o ADR 0004. O custo de múltiplas camadas, carregamento e picking deve ser reavaliado com conjuntos maiores antes de alterar o runtime.
