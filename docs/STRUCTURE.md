# Fundação estrutural

Este documento descreve a organização implementada nesta etapa. A fonte de
verdade arquitetural permanece [ARCHITECTURE.md](./ARCHITECTURE.md), especialmente
as seções 5, 34 e 35.

| Diretório | Responsabilidade |
| --- | --- |
| `src/app` | Rotas, layout e composição da aplicação Next.js, incluindo o `ExperienceRuntimeProvider`. |
| `src/components/ui` | Componentes de apresentação e controles sem conhecimento de renderização. |
| `src/components/experience` | Integração da interface React com a experiência. |
| `src/experience/engine` | Composição (`createExperience`), coordenação (`ExperienceController`) e leitura (`getExperienceSnapshot`) da experiência. |
| `src/experience/camera` | Estado lógico da câmera (`CameraController`), centralizado nesta camada. |
| `src/experience/navigation` | Navegação, histórico, caminhos e integração de deep links. |
| `src/experience/selection` | Estado lógico da seleção (`SelectionController`). |
| `src/experience/interaction` | Associação futura de interações a identificadores biológicos. |
| `src/experience/transitions` | Coordenação futura das transições entre estruturas e escalas. |
| `src/experience/layers` | Estado lógico das camadas visuais (`LayerController`). |
| `src/experience/scenes` | `SceneDefinition` e `SceneRegistry`; coordenação futura da cena ativa. |
| `src/biology/graph` | Contratos, validação estrutural e consulta do grafo científico. |
| `src/biology/anatomy`, `histology`, `cellular`, `molecular` | Regras específicas dos quatro domínios, quando necessárias. |
| `src/assets/registry` | Catálogo somente leitura de assets (`asset-catalog.ts`): `assetId → AssetDescriptor`. |
| `src/assets/loaders` | Reservado; o carregamento dos recursos é feito pelo rendering (`src/rendering/assets`). |
| `src/rendering/canvas` | Canvas React Three Fiber persistente (`ExperienceCanvas`) e o estado de carregamento no DOM. |
| `src/rendering/camera` | Camera Adapter: aplica o `CameraState` lógico à câmera do Canvas. |
| `src/rendering/assets` | Carregamento, instância própria, transparência, falha e descarte de um `AssetDescriptor` (`AssetModel`, GLB). |
| `public/assets/models` | Arquivos de modelo servidos pela aplicação; proveniência em `docs/ASSETS.md`. Cópias locais sem autorização de distribuição ficam no `.gitignore`. |
| `scripts/assets` | Preparação reprodutível de assets a partir das fontes oficiais (Node, sem dependências). |
| `src/content/nodes` | Instâncias de `BiologicalNode` (dataset), organizadas por domínio, e a composição do MVP. |
| `src/content/references` | Instâncias de `ScientificReference` usadas pelo dataset. |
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
As cenas são contratos declarativos (`src/experience/scenes`); a única cena
concreta é `human`, declarada na composição da aplicação (`src/app/experience-config.ts`).
Não foram implementados os demais controladores,
estado global nem animações; o único modelo é a superfície do corpo humano,
na cena `human`. As fixtures dos testes de `biology/graph` são
estruturais e não constituem conteúdo educacional.

## Dataset científico inicial

`src/content/nodes` contém os oito nós da jornada do MVP (ARCHITECTURE.md §29):
`human`, `nervous-system`, `brain`, `nervous-tissue`, `neuron`, `nucleus`,
`chromosome` e `dna`, em subdiretórios por domínio. `mvp-nodes.ts` os compõe
explicitamente em `mvpBiologicalNodes`, pronto para `createBiologicalGraph`.
A ordem da jornada pertence à experiência, não ao dataset.

- `brain` é o encéfalo inteiro, não o cerebrum ("cérebro").
- Todo texto científico está em `educationalContent`, com referências verificadas
  e `accessedOn` para fontes web; o nó não possui texto científico próprio.
- Todo o conteúdo está em `pending_review`: fundamentado em fontes, ainda sem
  revisão por especialista (ARCHITECTURE.md §23).
- Apenas `dna` possui `scale` (diâmetro de 2 nm); os demais não têm valor
  sustentado por fonte verificada.
- O grafo é parcial por decisão: glia, histonas, regiões do encéfalo e outras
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
assets, camadas e capacidades sem repetição, e câmera coerente. As cenas são
copiadas e congeladas no registro. Nenhuma cena do MVP foi definida ainda; os
testes usam fixtures neutras. As invariantes de câmera ficam em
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
Depende apenas dos tipos de estado dos controllers; ainda não há consumidor de
rendering.

`experience-change-notifier.ts` implementa `subscribe` do runtime
(ARCHITECTURE.md §11.6): observa as operações feitas pelas referências do
runtime e notifica, sem payload, quando o estado dos controllers muda. É
TypeScript puro, sem imports; React ainda não o consome.

## LayerController

`src/experience/layers` contém o `LayerControllerState` e o `LayerController`
(ARCHITECTURE.md §13): visibilidade, transparência lógica e isolamento das
`VisualLayer` de uma configuração, recebida no construtor e substituível por
`applyLayers`, que recomeça do estado inicial. Depende apenas do
tipo `VisualLayer`; não conhece SceneRegistry, capabilities nem os demais
controllers.

## Rendering

```text
src/rendering/
├── assets/asset-model.tsx           carrega um AssetDescriptor GLB (GLTFLoader + useLoader, Suspense, AssetBoundary)
├── assets/asset-boundary.tsx        error boundary por asset: falha contida, informada ao Canvas
├── assets/asset-instance.ts         clone por montagem (grafo e materiais), transparência e descarte
├── assets/asset-load-state.ts       estado de carregamento/falha (reducer puro) e contrato com o Canvas
├── assets/asset-instance.test.ts    clonagem, transparência, restauração, independência e descarte
├── assets/asset-lifecycle.test.ts   reducer, boundary, GLB inválido e mensagem de status
├── camera/apply-camera-state.ts     CameraState → PerspectiveCamera (posição, lookAt, fov)
├── camera/camera-adapter.tsx        aplica a câmera lógica por efeito de layout, nunca por frame
├── camera/camera-adapter.test.ts    aplicação na câmera do Three e estrutura do adapter
├── canvas/experience-canvas.tsx     Canvas R3F persistente; cena, câmera, layers e catálogo por props; estado de carregamento
├── canvas/asset-load-status.tsx     carregamento, falha e "Tentar novamente" no DOM (role="status")
├── layers/layer-groups.tsx          um grupo de cena por VisualLayer, com visibilidade derivada e transparência repassada aos assets
├── layers/layer-transparency.ts     política de opacidade das layers transparentes (rendering)
├── layers/layer-visibility.ts       regra pura de visibilidade (visível e isolamento)
├── layers/layer-visibility.test.ts
├── scenes/resolve-scene-assets.ts   SceneAsset → AssetDescriptor, na ordem da cena
├── scenes/scene-manager.tsx         grupo da cena ativa (por nodeId) com assets base e LayerGroups; nada sem cena
├── scenes/scene-manager.test.ts     resolução, montagem por layer, visibilidade, transparência e AssetModel
└── rendering-boundaries.test.ts     fronteiras estruturais da camada
```

`ExperienceCanvas` é montado uma única vez pela `ExperienceRenderingBridge`
(`src/app`), que o layout monta (ARCHITECTURE.md §17.1 e §17.4). O rendering
recebe a cena ativa, a câmera lógica, o estado de layers e o catálogo de assets;
a câmera do Canvas é a câmera lógica aplicada pelo Camera Adapter (§17.5).
Carregamento, falha, transparência e descarte estão em §17.6. As dependências de
rendering são `three` e `@react-three/fiber` (`@types/three` em desenvolvimento,
pois `three` não publica tipos próprios).

## Composição da aplicação

```text
src/app/
├── experience-config.ts              catálogo e cenas da aplicação, validação cruzada e createApplicationExperience
├── experience-runtime-provider.tsx   Client Component: Context interno com ApplicationExperience (runtime + scenes + assets); useExperienceRuntime, useExperienceScenes e useExperienceAssets
├── experience-snapshot-reader.ts     estabiliza a identidade do snapshot para o React, sem React
├── use-experience-snapshot.ts        useExperienceSnapshot: leitura reativa via useSyncExternalStore
├── experience-rendering-bridge.tsx   Client Component: deriva a cena ativa e injeta cena, câmera, layers e catálogo no ExperienceCanvas
├── experience-composition.test.ts    Provider, hook, catálogo (hash documentado) e fronteiras da composição
├── experience-snapshot-bridge.test.ts reader, hook, SSR e estrutura da ponte
├── experience-rendering-bridge.test.ts props injetadas no Canvas e estrutura da ponte
└── human-scene-camera.test.ts        asset real no GLTFLoader e calibração da câmera da cena human
```

`layout.tsx` continua Server Component e monta o `ExperienceRuntimeProvider`
envolvendo o `ExperienceCanvas` e a interface (ARCHITECTURE.md §17.2). Componentes
descendentes leem o snapshot com `useExperienceSnapshot` (§17.3). A
`ExperienceRenderingBridge` é o primeiro consumidor e passa ao Canvas somente
a cena ativa, a câmera, as layers e o catálogo (§17.4); o Canvas não consome o runtime nem o snapshot.

O `ExperienceRuntime` expõe navegação, câmera e layers apenas com as operações
que não trocam a cena; trocar de cena é `runtime.experience.enter`, `back` ou
`returnToBreadcrumb` (ARCHITECTURE.md §11.4).

## Assets

```text
scripts/assets/prepare-human-body-surface.mjs   GLB oficial do HRA → human-body-surface.v2.glb (só o material muda)
public/assets/models/anatomy/human/
└── human-body-surface.v2.glb                   versionado; CC BY 4.0 (docs/ASSETS.md)
```

`human-body-surface.v1.glb` (Z-Anatomy, licença parcialmente confirmada) pode
existir apenas como cópia local: está no `.gitignore` e fora do catálogo. Um
clone limpo compila, testa e executa sem ele.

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
