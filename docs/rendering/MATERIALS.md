# Materiais anatômicos

O produto aplica o acabamento Scientific Surface a um conjunto explícito de assets de anatomia macroscópica. A política modifica a rugosidade escalar e conserva cores, metalness, opacidade, emissividade, normais e atributos da malha. A iluminação científica e o BioWave mantêm sua configuração. O acabamento é uma escolha de visualização.

## Inventário e estudos

Execute `node scripts/assets/audit-materials.mjs` na raiz do checkout. O inventário separa origem, variante Meshopt, arquivo usado na entrega e versão histórica. As 450 definições nos 195 arquivos incluem cópias de entrega e versões históricas. São definições no disco. O número de materiais do renderer depende da composição ativa e varia durante carregamento e seleção. A auditoria também registra atributos, extensões, propriedades PBR e bytes por arquivo.

O laboratório de desenvolvimento em `/design-system/materials` usa o mesmo Canvas e montagem de modelos do catálogo. Original mantém os parâmetros da fonte. Scientific Surface busca reduzir reflexos concentrados e Natural Tissue testa rugosidades menores. Compare com câmera e iluminação fixas. Os controles permitem alterar rugosidade dos modelos elegíveis, intensidade da luz, transparência, seleção e BioWave.

A resposta dielétrica de `MeshStandardMaterial` é suficiente para o estudo. Estudos com `MeshPhysicalMaterial`, índice de refração, mapas e espalhamento subsuperficial demandariam caracterização de fonte, avaliação do custo e nova validação. Rugosidade é um parâmetro do BRDF. Valores desta política são escolhas de apresentação. [Especificação glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)

## Aplicação e descarte

A composição associa descritores de assets e acabamentos por ID. O renderer aplica o acabamento nas cópias de materiais pertencentes à instância, antes de criar o material de destaque. Uma cópia de material normal atende as malhas que compartilham a mesma origem. O cache GLTF mantém o material-fonte intacto. O descarte segue a propriedade existente e a transparência continua usando o material de renderização da instância.

O acabamento vale para os materiais opacos, dielétricos, sem cor por vértice ou mapa de rugosidade em `MeshStandardMaterial`. Materiais físicos, transparentes de origem, metálicos ou sem classificação mantêm os parâmetros de origem. A política preserva os shaders existentes e a identidade semântica.

## Superfícies sem UV

Cores por vértice são úteis quando a fonte fornece o atributo e sua interpretação. Projeção triplanar e variações procedurais podem mudar a leitura de regiões sem evidência morfológica e consomem tempo de shader. Mapas de rugosidade e microvariações exigem proveniência e mapeamento reproduzível. A oclusão pré-calculada entre peças compromete o isolamento e a transparência. Uma eventual oclusão calculada dentro de uma única malha ainda precisaria passar por medição e comparação de legibilidade. O acabamento aplicado neste bloco usa apenas parâmetros escalares.
