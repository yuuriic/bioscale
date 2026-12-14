# Fundação estrutural

Este documento descreve a organização implementada nesta etapa. A fonte de
verdade arquitetural permanece [ARCHITECTURE.md](./ARCHITECTURE.md), especialmente
as seções 5, 34 e 35.

| Diretório | Responsabilidade |
| --- | --- |
| `src/app` | Rotas, layout e composição da aplicação Next.js, incluindo o `ExperienceRuntimeProvider`. |
| `src/app/design-system` | Catálogo do Design System, laboratório do BioWave e laboratórios sobre o Canvas (ambiente, materiais, superfície, destaque e câmera). São páginas só em desenvolvimento, ou numa build com `BIOSCALE_CATALOG=1`. |
| `src/app/fonts` | Geist, a fonte da interface, com a licença. |
| `src/components/ui` | Design System: tokens, tema, marca, ícones, botões, campos, avisos, organização e BioWave. Não importa nada do produto ([ADR 0021](adr/0021-design-system-proprio.md)). |
| `src/components/science` | Apresentação do que o grafo declara: estrutura, escala, representação, revisão e fontes. |
| `src/components/experience` | Apresentação da interface de exploração, sem acesso ao runtime: `ExplorationPanel`, `SystemsPanel`, `StructureSearch`, `CameraBar`, `ScaleNavigator`, `SelectionTag` e as medidas comuns (`explore-layout.css`). |
| `src/experience/engine` | Composição (`createExperience`), coordenação (`ExperienceController`) e leitura (`getExperienceSnapshot`) da experiência. |
| `src/experience/camera` | Estado lógico da câmera (`CameraController`), centralizado nesta camada. |
| `src/experience/navigation` | Navegação, histórico, caminhos e integração de deep links. |
| `src/experience/selection` | Estado lógico da seleção (`SelectionController`). |
| `src/experience/interaction` | Associação futura de interações a identificadores biológicos. |
| `src/experience/transitions` | Declaração, validação e resolução de pares de cenas e seus focos. |
| `src/experience/guided` | Etapas narrativas declarativas, validação e aplicação discreta ao runtime. |
| `src/experience/layers` | Estado lógico das camadas visuais (`LayerController`). |
| `src/experience/scenes` | Catálogo de cenas e contratos de composição, objetos interativos, câmera e representação. |
| `src/biology/graph` | Contratos, validação estrutural e consulta do grafo científico. |
| `src/biology/anatomy`, `histology`, `cellular`, `molecular` | Regras específicas dos quatro domínios, quando necessárias. |
| `src/assets/registry` | Catálogo somente leitura de assets (`asset-catalog.ts`): `assetId → AssetDescriptor`. |
| `src/assets/loaders` | Reservado; o carregamento dos recursos é feito pelo rendering (`src/rendering/assets`). |
| `src/rendering/canvas` | Canvas React Three Fiber persistente (`ExperienceCanvas`) e o estado de carregamento no DOM. |
| `src/rendering/camera` | Camera Adapter (aplica o `CameraState` lógico à câmera do Canvas) e controles de exploração (OrbitControls, limites da cena) e a conta do enquadramento ([INTELLIGENT-FRAMING.md](rendering/INTELLIGENT-FRAMING.md)). |
| `src/rendering/transitions` | Máquina pura de apresentação e driver de esmaecimento, troca, carregamento e câmera. |
| `src/rendering/lighting` | Perfil de iluminação, as luzes do Canvas e a sombra de contato ([LIGHTING.md](rendering/LIGHTING.md)). |
| `src/rendering/selection` | Picking anatômico (marcas nas montagens, política de seleção, oclusão), política visual do destaque ([ANATOMICAL-HIGHLIGHT.md](rendering/ANATOMICAL-HIGHLIGHT.md)) e medição do que está visível. |
| `src/rendering/assets` | Carregamento, instância própria, transparência, destaque, falha e descarte de um `AssetDescriptor` (`AssetModel`, GLB). |
| `public/assets/models` | Arquivos de modelo servidos pela aplicação, com nome versionado e cache HTTP imutável; proveniência em `docs/ASSETS.md`. Cópias locais sem autorização de distribuição ficam no `.gitignore`. |
| `scripts/assets` | Preparação dos assets HRA, simplificação versionada da pele, geração dos esquemas do tecido e intracelulares (corpo celular, núcleo, cromatina e cromossomo), conversão SWC, preparação das estruturas moleculares do PDB (mmCIF) e conversão dos atlas esquelético e muscular BodyParts3D (OBJ → GLB por região, um manifesto por atlas). |
| `scripts/design` | Geração dos estudos de marca, dos estudos do BioWave, dos wireframes e das máscaras do fundo ([design](design/DESIGN-SYSTEM.md)). |
| `scripts/performance` | Medição reproduzível da abertura das cenas, sem dependências ([PERFORMANCE.md](PERFORMANCE.md)). |
| `src/content/nodes` | Instâncias de `BiologicalNode` (dataset), organizadas por domínio, e a composição do MVP. |
| `src/content/references` | Instâncias de `ScientificReference` usadas pelo dataset, inclusive os termos UBERON (`uberon.ts`), CL e GO (`ontology-terms.ts`) o Neuroscience Online (`neuroscience-online.ts`) e literatura revisada com DOI (`literature.ts`). |
| `src/store` | Estado da aplicação, separado do conhecimento científico. |
| `src/hooks` | Adaptação de comportamento para componentes React. |
| `src/types` | Contratos compartilhados independentes de plataforma, como `AssetReference`. |
| `src/utils` | Utilitários independentes de plataforma, apenas quando houver uso concreto. |

## Limites desta etapa

Os diretórios ainda sem implementação são preservados por `.gitkeep`. Esses
arquivos não introduzem módulos, APIs vazias ou dependências. Não há barrels.
Os contratos científicos existentes permanecem em `biology/graph`; os dados
concretos deverão ficar em `content`, separados de React.

A referência visual no domínio contém somente `assetId`. Resolução, carregamento
e renderização pertencem a outras camadas. As relações do grafo são explícitas;
consultar relações de entrada não cria relações inversas nem uma árvore rígida.

Os controladores implementados são o `NavigationController`
(`src/experience/navigation`), o `CameraController` (`src/experience/camera`), o
`SelectionController` (`src/experience/selection`) e o `LayerController`
(`src/experience/layers`), coordenados pelo `ExperienceController`
(`src/experience/engine`).
As cenas concretas, declaradas em `src/app/experience-config.ts`, são
`human`, `spinal-cord`, `nervous-tissue`, `neuron`, `neuronal-cell-body`,
`nucleus`, `chromatin`, `chromosome`, `nucleosome`, `dna`, `skeletal-system` e `muscular-system` (atlas BodyParts3D, só em exploração, declarados em `src/app/skeletal-scenes.ts` e `src/app/muscular-scenes.ts`). A composição declara também os pares de transição e a jornada
guiada, `do-corpo-ao-dna`. O progresso visual
fica no rendering, e rolagem e URLs entram na experiência pela camada `app`.
As fixtures de `biology/graph` são estruturais.

## Dataset científico inicial

`src/content/nodes` contém 709 nós: os 29 da jornada multiescala (ARCHITECTURE.md §29)
`human`, `nervous-system`, `central-nervous-system`, `brain`, `spinal-cord`,
`nervous-tissue`, `neuron`, `neuroglia`, `neuronal-cell-body`, `dendrite`,
`axon`, `plasma-membrane`, `mitochondrion`, `rough-endoplasmic-reticulum`,
`golgi-apparatus`, `nucleus`, `nuclear-envelope`, `nuclear-pore-complex`,
`nucleolus`, `chromatin`, `chromosome`, `dna`, `nucleosome`, `histone-h2a`,
`histone-h2b`, `histone-h3`, `histone-h4`, `sugar-phosphate-backbone` e
`nucleobase`, e 239 nós esqueléticos do Bloco 07B.1 (`anatomy/skeletal.ts`: sistema esquelético, esqueletos axial e apendicular, 9 regiões do atlas, 198 ossos de `anatomy/atlas-bones.ts`, cóccix, ílio, púbis e ísquio do HRA, 2 joelhos, discos intervertebrais e 22 discos de `anatomy/hra-discs.ts`) e 441 nós musculares do Bloco 07B.2 (`anatomy/muscular.ts`: sistema muscular, 11 regiões, 31 músculos representados só por cabeças ou porções e 398 estruturas de `anatomy/atlas-muscles.ts`, gerado do manifesto), em subdiretórios por domínio. `mvp-nodes.ts` os compõe explicitamente em
`mvpBiologicalNodes`, pronto para `createBiologicalGraph`. A ordem da jornada
pertence à experiência, não ao dataset.

- Os identificadores externos UBERON, Cell Ontology e Gene Ontology foram
  conferidos no OLS4 do EMBL-EBI. Cada termo aponta para a respectiva fonte.
  As histonas e as partes do DNA não têm termo externo. O Bloco 07B.1 aceitou
  também FMA (`FMA:<inteiro>`): os ossos do atlas recebem o termo do índice
  BodyParts3D, e as estruturas HRA o do crosswalk oficial; a fonte de cada
  termo é o conjunto que o atribui (manifesto `docs/anatomy/bodyparts3d-skeleton.v1.json`).

- `brain` é o encéfalo inteiro, não o cerebrum ("cérebro").
- Todo texto científico está em `educationalContent`, com referências verificadas
  e `accessedOn` para fontes web; o nó não possui texto científico próprio.
- Todo o conteúdo está em `pending_review`: fundamentado em fontes, ainda sem
  revisão por especialista (ARCHITECTURE.md §23).
- Apenas `dna` (diâmetro de 2 nm) e `nucleosome` (diâmetro de 11 nm, medido
  na estrutura 1KX5 e explicado no conteúdo) possuem `scale`; os demais não
  têm valor sustentado por fonte verificada. O intervalo de 3 a 18 µm do núcleo de
  neurônios é texto com contexto no conteúdo de `nucleus`, não `scale`.
- O grafo é parcial por decisão: subtipos gliais, histona H1, octâmero como nó, regiões do encéfalo e outras
  estruturas não estão modeladas. Ausência de relação não significa ausência na
  biologia. Não há cardinalidade nem i18n (ARCHITECTURE.md §7–8).

## NavigationController

`src/experience/navigation` contém o `NavigationState` e o `NavigationController`
(ARCHITECTURE.md §11.1), em TypeScript puro. O controller recebe o
`BiologicalGraph` e o nó padrão por injeção; não conhece o dataset do MVP. Os
testes de integração com `mvpBiologicalNodes` ficam em
`navigation-controller.mvp.test.ts`, fora do código do controller.

## SceneDefinition

`src/experience/scenes` contém o contrato `SceneDefinition` (ARCHITECTURE.md §19)
e `createSceneRegistry`, que compõe explicitamente um conjunto de cenas e o
valida contra um `BiologicalGraph` recebido: nó existente, uma cena por nó,
assets, camadas e capacidades sem repetição, objetos selecionáveis com nome e
nó válidos, e câmera coerente. As cenas são copiadas e congeladas no registro.
As cenas da aplicação são declaradas em `src/app/experience-config.ts`; os
testes do registro usam fixtures neutras. As invariantes de câmera ficam em
`validate-camera-preset.ts`, compartilhadas com o `CameraController`.

## CameraController

`src/experience/camera` contém o `CameraState` e o `CameraController`
(ARCHITECTURE.md §11.2): estado lógico da câmera em Scene Units, iniciado a
partir de um `CameraPreset` recebido externamente. Não conhece o
`SceneRegistry`, o grafo nem o dataset, e não controla uma câmera real.

## SelectionController

`src/experience/selection` contém o `SelectionState` e o `SelectionController`
(ARCHITECTURE.md §11.3): o ID do BiologicalNode selecionado, validado contra o
`BiologicalGraph` recebido. A seleção saiu do `NavigationController`; os dois
controllers são independentes e não se importam.
`controller-independence.test.ts` comprova essa independência.
`UnknownBiologicalNodeError`, usado por ambos, fica em
`src/biology/graph/unknown-biological-node-error.ts`.

## ExperienceController

`src/experience/engine` contém o `ExperienceController` (ARCHITECTURE.md §11.4),
que recebe por construtor os controllers de navegação, seleção, câmera e
layers e o `SceneRegistry`. `enter`, `back` e `returnToBreadcrumb` resolvem a
cena de destino, navegam, limpam a seleção e aplicam o preset de câmera e as
layers da cena. A validade do
índice de breadcrumb vem de `breadcrumbAt`, exportada pela navegação. É o único módulo da experiência autorizado a
importar os demais controllers; não possui estado próprio nem eventos.

`create-experience.ts` é o composition root lógico: `createExperience` recebe o
`BiologicalGraph`, o `SceneRegistry` e o nó inicial, valida nó e cena e
constrói os quatro controllers já coerentes com a cena inicial, junto com o
`ExperienceController` que os coordena. É o único arquivo do engine que
depende do grafo.

`experience-snapshot.ts` define o `ExperienceSnapshot` e `getExperienceSnapshot`
(ARCHITECTURE.md §11.5): uma fotografia read-only, calculada sob demanda, dos
estados de navegação, seleção, câmera e layers, para consumidores futuros.
Depende apenas dos tipos de estado dos controllers. A aplicação usa o
snapshot para derivar as props do rendering.

`experience-change-notifier.ts` implementa `subscribe` do runtime
(ARCHITECTURE.md §11.6): observa as operações feitas pelas referências do
runtime e notifica, sem payload, quando o estado dos controllers muda. É
TypeScript puro, sem imports. O hook da aplicação o consome com
`useSyncExternalStore`.

## LayerController

`src/experience/layers` contém o `LayerControllerState` e o `LayerController`
(ARCHITECTURE.md §13): visibilidade, transparência lógica e isolamento das
`VisualLayer` de uma configuração, recebida no construtor e substituível por
`applyLayers`, que recomeça do estado inicial. Layers declaradas com
`initiallyHidden` começam ocultas, e `reset` volta a esse estado; o rendering só
monta os assets delas enquanto estão visíveis (Bloco 07B.1). As declaradas com
`initiallyTransparent` começam transparentes; as com
`enclosedBy` só aparecem quando a camada envolvente deixa de ser opaca (Bloco
09, [LAYERS.md](rendering/LAYERS.md)). Depende apenas do
contrato declarativo `VisualLayer` e dos grupos opcionais `LayerGroup`.
As operações coletivas nessa configuração alteram um snapshot por ação.
`src/app/musculoskeletal-scenes.ts` associa as 24 camadas de origem aos
dois sistemas e às oito regiões da rota `/explore/musculoskeletal-system`.
O seletor textual por camada reaproveita os nomes do grafo e o controlador de
seleção. O LayerController permanece independente de componentes e rendering.

## Rendering

```text
src/rendering/
├── assets/asset-model.tsx           carrega um AssetDescriptor GLB (AssetLoader + useLoader, Suspense, AssetBoundary)
├── assets/gltf-loading.ts           AssetLoader: GLTFLoader com Meshopt e download cancelável quando ninguém espera
├── assets/gltf-loading.test.ts      leitura Meshopt, cancelamento, downloads compartilhados e novas tentativas
├── assets/asset-boundary.tsx        error boundary por asset: falha contida, informada ao Canvas
├── assets/asset-instance.ts         clone por montagem (grafo e um material por material do arquivo), objetos declarados, transparência, destaque e descarte
├── assets/skin-shading.ts           sombreado de pele, só no corpo candidato
├── assets/skin-shading.test.ts
├── assets/asset-load-state.ts       estado de carregamento/falha (reducer puro) e contrato com o Canvas
├── assets/asset-instance.test.ts    clonagem, objetos declarados, transparência, destaque, independência e descarte
├── assets/asset-lifecycle.test.ts   reducer, boundary, GLB inválido e mensagem de status
├── camera/apply-camera-state.ts     CameraState → PerspectiveCamera (posição, lookAt, fov); plano próximo e deslocamento da projeção
├── camera/camera-adapter.tsx        aplica a pose lógica ou interpola a pose visual
├── camera/camera-motion.ts          interpolações: narrativa, ações de Explore e troca de escala
├── camera/camera-motion.test.ts     sem atravessar o alvo, sem virar o modelo, duração
├── camera/camera-projection.tsx     projeção da cena na área útil; informa o tamanho do Canvas
├── camera/framing.ts                a conta do enquadramento: pontos → pose, pose → limites na tela
├── camera/framing.test.ts           formas, direções e janelas; casos degenerados
├── camera/camera-adapter.test.ts    aplicação na câmera do Three e estrutura do adapter
├── camera/exploration-controls.tsx  OrbitControls: gestos transitórios, pose consolidada ao fim do gesto
├── camera/exploration-limits.ts     limites de distância e de alvo relativos ao enquadramento da cena
├── camera/exploration-controls.test.ts limites, adoção da pose lógica e estrutura dos controles
├── camera/move-camera.ts            girar, aproximar e mover a câmera um passo, para os botões do painel
├── camera/move-camera.test.ts       passos e limites
├── selection/block-raycast.ts       raycast por blocos de triângulos, com as mesmas interseções do Three.js
├── selection/block-raycast.test.ts  equivalência com o raycast original
├── selection/pick-tags.ts           marcas de picking nas montagens (raiz, transparência, interatividade, nó)
├── selection/resolve-pick.ts        política de picking (ocultos, transparentes, oclusão) e clique × arraste
├── selection/resolve-pick.test.ts   raycasts reais contra montagens de teste
├── selection/selection-highlight.ts cor e contorno do destaque; contrato de seleção do AssetModel
├── selection/selection-outline.ts   contorno da silhueta: a malha afastada na tela e recortada por estêncil
├── selection/scene-survey.ts        caixas do que está visível e teste de cobertura
├── selection/scene-survey.test.ts
├── selection/scene-surveyor.tsx     entrega a medição à aplicação
├── canvas/compass.tsx               orientação do modelo, no DOM, no quadro da câmera, sem repintar
├── canvas/selection-label.tsx       lugar do rótulo da seleção, preso à estrutura, no quadro da câmera
├── canvas/selection-label.test.ts
├── canvas/experience-canvas.tsx     Canvas R3F persistente (frameloop="demand"); cena, câmera, layers, catálogo, seleção e interação por props
├── canvas/pointer-events.ts         eventos do R3F: raycast só no clique
├── canvas/pointer-events.test.ts
├── canvas/context-recovery.ts       novo quadro quando o navegador devolve o contexto WebGL
├── canvas/context-recovery.test.ts
├── canvas/webgl-boundary.tsx        mensagem no lugar do modelo quando o navegador não cria o contexto WebGL
├── canvas/webgl-boundary.test.ts
├── canvas/asset-load-status.tsx     carregamento, falha e "Tentar novamente" no DOM (role="status")
├── layers/layer-groups.tsx          um grupo de cena por VisualLayer, com visibilidade derivada e transparência repassada aos assets
├── layers/layer-transparency.ts     opacidade das layers transparentes e casca do envoltório (rendering)
├── layers/layer-visibility.ts       regra pura de visibilidade (visível, isolamento e camada envolvente)
├── layers/layer-visibility.test.ts
├── layers/layer-transparency.test.ts
├── scenes/resolve-scene-assets.ts   SceneAsset → AssetDescriptor, na ordem da cena
├── scenes/scene-manager.tsx         grupo da cena ativa (por nodeId) com assets base e LayerGroups; nada sem cena
├── scenes/scene-manager.test.ts     resolução, montagem por layer, visibilidade, transparência e AssetModel
├── lighting/lighting-profile.ts     LightingProfile e o perfil científico: intensidades, direções e curva de tons
├── lighting/lighting-profile.test.ts contrato do perfil
├── lighting/light-rig.tsx           as luzes, montadas uma vez; principal e preenchimento seguem a câmera
├── lighting/studio-environment.tsx  reflexos de estúdio, só onde a luz os pede
├── lighting/contact-shadow.tsx      sombra sob o modelo que fica de pé, sem picking
├── lighting/contact-shadow-geometry.ts disco de borda esfumada
├── transitions/presentation-machine.ts fases puras, cancelamento, destino mais recente e limite da cobertura
├── transitions/transition-driver.tsx  esmaecimento do Canvas e câmera de transição sob demanda
└── rendering-boundaries.test.ts     fronteiras estruturais da camada
```

`ExperienceCanvas` é montado uma única vez pela `ExperienceRenderingBridge`
(`src/app`), que o layout monta (ARCHITECTURE.md §17.1 e §17.4). O rendering
recebe a cena ativa, a câmera lógica, o estado de layers, o catálogo de assets,
o nó selecionado e a política de interação (capacidades e comandos);
a câmera do Canvas é a câmera lógica aplicada pelo Camera Adapter (§17.5).
Carregamento, falha, transparência e descarte estão em §17.6; picking e
destaque em §17.7; controles em §17.9. As dependências de
rendering são `three` e `@react-three/fiber` (`@types/three` em desenvolvimento,
pois `three` não publica tipos próprios); os controles usam o OrbitControls
distribuído com o `three`.

## Composição da aplicação

```text
src/app/
├── experience-config.ts              catálogo (com créditos) e cenas da aplicação, validação cruzada e createApplicationExperience
├── skeletal-scenes.ts                layers HRA esqueléticas do corpo, assets e cena do atlas BodyParts3D
├── muscular-scenes.ts                camadas, assets e cena do atlas muscular BodyParts3D
├── delivery-variants.ts              troca a fonte de um asset pela variante Meshopt e registra a modificação no crédito
├── meshopt-sources.ts               asset → variante Meshopt (gerado por prepare-meshopt-variants.mjs)
├── delivery-variants.test.ts         variantes × originais: hashes, posições, triângulos, cores, nomes e materiais
├── experience-routes.ts              contratos de URL do App Router e fragmentos de etapa
├── explore-route.tsx                 sincronização de URL de Explore com o Engine
├── guided-journey.tsx                 narrativa, âncoras, créditos e IntersectionObserver
├── explore/[nodeId]/page.tsx          deep links estáticos de Explore
├── guided/[experienceId]/page.tsx     entrada estática da jornada guiada
├── experience-runtime-provider.tsx   Client Component: Context interno com ApplicationExperience (runtime + graph + scenes + assets); useExperienceRuntime, useBiologicalGraph, useExperienceScenes e useExperienceAssets
├── experience-snapshot-reader.ts     estabiliza a identidade do snapshot para o React, sem React
├── use-experience-snapshot.ts        useExperienceSnapshot: leitura reativa via useSyncExternalStore
├── experience-rendering-bridge.tsx   Client Component: deriva a cena ativa e a política de interação; injeta cena, câmera, layers, catálogo e seleção no ExperienceCanvas
├── camera-director.ts                enquadramento: cena, estrutura, vista e histórico
├── scene-framing.ts                  ocupação, distâncias e enquadramento de abertura
├── scene-bounds.ts                   caixa de cada cena, conferida por teste contra os GLBs
├── scene-views.ts                    vistas, orientação e a vista em palavras
├── use-view-insets.ts                faixas do Canvas cobertas pela interface
├── selection-coverage.ts             o que a cena tem para mostrar de uma estrutura
├── highlight-contrast.ts             recursos com o destaque alternativo
├── experience-backdrop.tsx           Client Component: as ondas atrás do Canvas, com a máscara
├── backdrop-masks/                   imagens da máscara (geradas por scripts/design/backdrop-masks.mjs)
├── backdrop-focus.ts                 quanto o fundo recua em cada cena e com camadas transparentes
├── exploration-interface.tsx         Client Component: container da interface de exploração; comandos só pelo runtime (§17.8)
├── exploration-view-model.ts         modelos puros da interface: navegação, estrutura, layers, escala e créditos
├── scale-navigation.ts               escalas: a da cena atual e as cenas ligadas a ela pelo grafo
├── scale-navigation.test.ts
├── structure-search.ts               busca por nome, com a cena em que cada estrutura aparece
├── structure-search.test.ts
├── system-presentation.ts            nome, cor e disponibilidade de cada sistema na interface
├── selection-annotation.tsx          rótulo da seleção e "Ver de perto"
├── body-candidate.ts                 corpo candidato BodyParts3D, só com NEXT_PUBLIC_BIOSCALE_BODY=bp3d
├── body-candidate.test.ts
├── experience-composition.test.ts    Provider, hooks, catálogo (hash, título e DOI documentados, nomes versionados, cache) e fronteiras
├── experience-snapshot-bridge.test.ts reader, hook, SSR e estrutura da ponte
├── experience-rendering-bridge.test.ts props injetadas no Canvas, política de interação e estrutura da ponte
├── exploration-interface.test.ts     fluxos da interface com a composição real (consultar, explorar, voltar, layers, câmera)
├── exploration-interface-markup.test.ts marcação no servidor: semântica, conteúdo, créditos e links
├── systems-panel-markup.test.ts      painel de sistemas: linhas, regiões e disponibilidade
├── exploration-view-model.test.ts    modelos da interface a partir da composição real
└── anatomical-scenes.test.ts         assets reais no GLTFLoader: referencial comum, objetos e crosswalk, câmeras e picking
```

`layout.tsx` continua Server Component e monta o `ExperienceRuntimeProvider`
envolvendo o `ExperienceCanvas` e a interface (ARCHITECTURE.md §17.2). Componentes
descendentes leem o snapshot com `useExperienceSnapshot` (§17.3). A
`ExperienceRenderingBridge` passa ao Canvas a cena ativa, a câmera, as layers,
o catálogo, o nó selecionado e os comandos de interação (§17.4); o Canvas não
consome o runtime nem o snapshot. A `ExplorationInterface`, montada ao lado da
ponte, é a interface DOM (§17.8).

O `ExperienceRuntime` expõe navegação, câmera e layers apenas com as operações
que não trocam a cena; trocar de cena é `runtime.experience.enter`, `back` ou
`returnToBreadcrumb` (ARCHITECTURE.md §11.4).

## Assets

```text
scripts/assets/hra-assets.mjs        manifesto HRA com hashes, nomes e termos UBERON por objeto
scripts/assets/prepare-hra-asset.mjs verifica referencial, dimensões e crosswalk; inspeção sem escrita ou exportação GLB
scripts/assets/prepare-human-surface-variant.mjs superfície v2 → v3, simplificação sem quantização
scripts/assets/generate-nervous-tissue-schematic.mjs → três GLBs ilustrativos de tecido
scripts/assets/prepare-neuromorpho-neuron.mjs SWC de NMO_32021 → GLB com soma, dendritos e axônio
scripts/assets/mmcif.mjs             leitor mínimo de mmCIF (loops, pares, aspas, campos ;)
scripts/assets/molecular-assets.mjs  manifesto: arquivos versionados do wwPDB, hashes, cadeias, pares, saídas
scripts/assets/prepare-molecular-structure.mjs mmCIF de 1KX5/355D → GLBs do nucleossomo e do DNA
scripts/assets/prepare-meshopt-variants.mjs variantes de entrega Meshopt e manifesto (--check)
scripts/performance/measure-scenes.mjs abertura, transferência e desenho de cada cena, no Chrome ou no Edge
scripts/assets/glb-reader.mjs        leitor mínimo de GLB: JSON, acessores e gzip
scripts/assets/prepare-bodyparts3d-skeleton.mjs OBJ do BodyParts3D 4.0 → GLBs regionais (--check, --report, --manifest)
docs/assets/meshopt-variants.v1.json original, variante e SHA-256 de cada entrega Meshopt
docs/anatomy/bodyparts3d-skeleton.v1.json manifesto do atlas: fonte, regiões, ossos, termos FMA, elementos e SHA-256
docs/anatomy/bodyparts3d-muscles.v1.json manifesto do atlas muscular: seleção, camadas, estruturas, natureza, termos FMA, elementos e SHA-256
public/assets/models/anatomy/human/
├── human-body-surface.v2.glb        CC BY 4.0; preservado como entrada da simplificação
├── human-body-surface.v3.glb        CC BY 4.0; malha simplificada em uso
├── human-spinal-cord.v1.glb         versionado; CC BY 4.0; arquivo oficial sem modificação
├── human-pelvis-hra.v1.glb          CC BY 4.0; arquivo oficial; dentro da pele, sob demanda
├── human-left-knee-hra.v1.glb       CC BY 4.0; arquivo oficial; dentro da pele, sob demanda
├── human-right-knee-hra.v1.glb      CC BY 4.0; arquivo oficial; dentro da pele, sob demanda
└── human-intervertebral-disks-hra.v1.glb CC BY 4.0; normais do disco T9 corrigidas; sob demanda
public/assets/models/anatomy/skeleton/
└── bp3d-<região>.v1.glb (9)         CC BY 4.0 (BodyParts3D 4.0, DBCLS); atlas esquelético, 198 ossos
public/assets/models/anatomy/muscles/
└── bp3d-muscles-<camada>.v1.glb (15) CC BY 4.0 (BodyParts3D 4.0, DBCLS); atlas muscular, 398 estruturas
```

Ao lado dos 79 GLBs mais pesados fica a variante `<nome>.meshopt.vN.glb`, que é a que a
aplicação baixa; o original continua versionado como fonte.

O encéfalo do HRA não está no repositório (licenciamento bloqueado,
`docs/ASSETS.md`).

`human-body-surface.v1.glb` (Z-Anatomy, licença parcialmente confirmada) pode
existir apenas como cópia local: está no `.gitignore` e fora do catálogo. Um
clone limpo compila, testa e executa sem ele.

O inventário HRA v2.5 e os critérios de incorporação ficam em
[`docs/anatomy/`](./anatomy/FOUNDATION.md). O produto usa seu AssetCatalog para
resolver somente os modelos publicados. A pelve, prova local do 07A, foi
publicada no 07B.1 com os mesmos bytes, junto com os joelhos e os discos.

## Dependências e verificação

O fluxo previsto é `UI → Experience Engine → Domain`, `Rendering → Experience
Engine` e `Rendering → Assets`. `src/experience` não pode importar
`src/rendering`, `src/app`, `three`, `@react-three/*`, React nem Next.js;
`src/rendering` não pode importar `src/app` e fica fora do
`tsconfig.domain.json`, pois depende de DOM/WebGL.
O ESLint existente restringe imports entre camadas, frameworks no domínio,
referências diretas a DOM/WebGL e ciclos. `experience/navigation`,
`experience/scenes`, `experience/camera`, `experience/selection`,
`experience/engine` e `experience/layers` seguem as mesmas restrições de
plataforma do domínio e não podem importar `content` fora
dos testes. Imports entre diretórios usam `@/`;
imports locais podem usar `./`.

`npm run typecheck` verifica a aplicação e também o domínio (incluindo
`experience/navigation`, `experience/scenes`, `experience/camera`,
`experience/selection`, `experience/engine` e `experience/layers`) com `tsconfig.domain.json`, que herda o modo strict e disponibiliza somente a
biblioteca ES2022, sem tipos globais de DOM ou Node. Essa segunda compilação
complementa o lint; os testes são compilados na configuração principal e
executados em Node pelo Vitest.

Validação da etapa: `npm run typecheck`, `npm run lint`, `npm test` e
`npm run build`. As funcionalidades futuras descritas na arquitetura permanecem
fora do escopo desta fundação.


## Exploração do sistema nervoso

- `src/app/neuroanatomy-scenes.ts` declara três composições, assets, créditos, camadas e câmeras para o registro existente.
- `src/content/nodes/anatomy/neuroanatomy-data.ts` contém o mapeamento declarativo de identidades. `neuroanatomy.ts` contém conteúdo científico e relações do grafo.
- `docs/anatomy/NEUROANATOMY.md` e os manifestos `bodyparts3d-nervous-system.v1.json` e `hra-spinal-regions.v1.json` registram cobertura, direitos, entradas, transformação e hashes.
- `scripts/assets/prepare-hra-spinal-regions.mjs` particiona a medula HRA existente. A preparação BodyParts3D usa o exportador OBJ de anatomia já presente.

## Neuroanatomia integrada

`src/app/head-neuroanatomy-scene.ts` declara os sistemas, as regiões e os assets reutilizados, com teste de composição no mesmo diretório. `src/content/nodes/anatomy/head.ts` declara o nó da cabeça. O pacote de validação reutiliza os manifestos esquelético, muscular e neuroanatômico. [Preparação para órgãos internos](anatomy/PREPARACAO-07D.md).

## Sistemas internos

O módulo `src/app/internal-organs-scenes.ts` compõe as 14 cenas e as camadas opcionais do corpo a partir de `src/content/nodes/anatomy/internal-organs-data.ts`, projeção compacta dos manifestos em `docs/anatomy/` conferida por teste. O cadastro científico e as relações ficam em `src/content/nodes/anatomy/internal-organs.ts`. O preparo compartilha `scripts/assets/hra-placement.mjs` com o pipeline HRA e reutiliza o conversor OBJ do BodyParts3D. Os GLBs versionados ficam em `public/assets/models/anatomy/internal-organs/`; modelos de origem e evidências operacionais permanecem locais. [Reprodução](anatomy/INTERNAL-ORGANS.md).

## Integração anatômica global

O arquivo src/app/global-anatomy-scene.ts declara a composição BodyParts3D e seus presets. O nó científico fica em src/content/nodes/anatomy/anatomy.ts. O [inventário global](anatomy/global-inventory.v1.json) mapeia o catálogo, as cenas e o referencial.

## Documentos transversais

- [PERFORMANCE.md](PERFORMANCE.md): método, orçamentos, medidas, técnicas adotadas e rejeitadas.
- [ACCESSIBILITY.md](ACCESSIBILITY.md): auditoria, compatibilidade e roteiros de teste manual.
- [PREPARACAO-08.md](PREPARACAO-08.md): ponto de partida da identidade visual e da experiência de produto.

## Estudos de renderização

As rotas de desenvolvimento `/design-system/materials`, `/design-system/human-surface`, `/design-system/highlight` e `/design-system/camera` reutilizam o laboratório do catálogo. Os scripts `scripts/assets/audit-materials.mjs` e `scripts/assets/audit-human-surface.mjs` auditaram definições GLB e a superfície HRA.
