# BioScale — Arquitetura

> **Explore a vida em todas as escalas.**

---

## 1. Visão do Produto

O **BioScale** é uma plataforma web educacional de exploração biológica interativa em 3D.

O objetivo é permitir que o usuário percorra diferentes níveis de organização do corpo humano, partindo de estruturas macroscópicas e avançando progressivamente até estruturas celulares e moleculares.

A experiência combina:

- visualização 3D;
- exploração livre por clique;
- navegação por escala;
- animações orientadas por scroll;
- isolamento de estruturas;
- visualizações em camadas;
- conteúdo científico contextualizado;
- transições contínuas entre diferentes níveis biológicos.

Uma jornada poderá assumir a seguinte forma:

```text
Corpo Humano
     ↓
Sistema Nervoso
     ↓
Encéfalo
     ↓
Tecido Nervoso
     ↓
Neurônio
     ↓
Núcleo
     ↓
Cromossomo
     ↓
DNA
```

Entretanto, o BioScale não deve possuir uma sequência única ou obrigatória.

Cada estrutura poderá oferecer diferentes caminhos de exploração.

---

# 2. Proposta Central

O BioScale deverá responder visualmente à pergunta:

> **O que existe se continuarmos olhando mais de perto?**

A experiência é construída ao redor da mudança de escala.

```text
MACROSCÓPICO

      ↓

ANATOMIA

      ↓

HISTOLOGIA

      ↓

BIOLOGIA CELULAR

      ↓

BIOLOGIA MOLECULAR
```

A mudança de escala não representa simplesmente uma troca de página.

Sempre que possível, deverá ser percebida como uma **transição espacial contínua**.

---

# 3. Referência Conceitual

## Human Atlas

https://github.com/slorksmo/Human-Atlas
https://github.com/Z-Anatomy/Models-of-human-anatomy

O projeto Human Atlas é uma das principais referências de interação para o domínio anatômico do BioScale.

Elementos conceituais relevantes:

- corpo humano 3D;
- estruturas selecionáveis;
- sistemas anatômicos;
- isolamento de estruturas;
- ocultação;
- transparência;
- visualização em camadas;
- exploded view;
- navegação espacial.

O BioScale não tem como objetivo reproduzir o Human Atlas.

A proposta é expandir esse paradigma para escalas menores:

```text
Human Atlas

Body
 ↓
System
 ↓
Organ
 ↓
Anatomical Structure


BioScale

Body
 ↓
System
 ↓
Organ
 ↓
Tissue
 ↓
Cell
 ↓
Cellular Structure
 ↓
Organelle
 ↓
Molecular Structure
 ↓
Molecule
```

---

# 4. Domínios Científicos

A aplicação será dividida conceitualmente em quatro grandes domínios.

```text
┌─────────────────────────────┐
│          ANATOMY            │
│                             │
│ Body                        │
│ System                      │
│ Organ                       │
│ Anatomical Structure        │
└──────────────┬──────────────┘
               │
               │ zoom
               ▼
┌─────────────────────────────┐
│         HISTOLOGY           │
│                             │
│ Tissue                      │
│ Tissue Structure            │
└──────────────┬──────────────┘
               │
               │ zoom
               ▼
┌─────────────────────────────┐
│      CELLULAR BIOLOGY       │
│                             │
│ Cell                        │
│ Cellular Structure          │
│ Organelle                   │
└──────────────┬──────────────┘
               │
               │ zoom
               ▼
┌─────────────────────────────┐
│     MOLECULAR BIOLOGY       │
│                             │
│ Chromosome                  │
│ DNA                         │
│ Protein                     │
│ Molecule                    │
└─────────────────────────────┘
```

Esses domínios organizam o conteúdo, mas não impõem uma hierarquia rígida.

---

# 5. Princípio Arquitetural Fundamental

O BioScale deverá separar quatro responsabilidades:

```text
SCIENTIFIC KNOWLEDGE
        │
        ▼
BIOLOGICAL GRAPH

        +

3D ASSETS
        │
        ▼
VISUALIZATION ENGINE

        +

INTERACTION
        │
        ▼
EXPERIENCE ENGINE

        +

PRESENTATION
        │
        ▼
USER INTERFACE
```

Portanto:

```text
BioScale
│
├── Scientific Layer
├── Asset Layer
├── Experience Layer
├── Rendering Layer
└── Interface Layer
```

Essa separação deverá permitir adicionar novas estruturas biológicas sem reconstruir o motor da aplicação.

---

# 6. Biological Knowledge Graph

A biologia não será representada internamente como uma árvore rígida.

Será utilizada uma estrutura conceitual de **grafo**.

Cada estrutura biológica será um nó.

```text
BiologicalNode
```

E cada relação será uma aresta.

```text
BiologicalRelation
```

Exemplo:

```text
Heart
  │
  │ contains
  ▼
Myocardium
  │
  │ composed_of
  ▼
Cardiomyocyte
  │
  │ contains
  ▼
Nucleus
  │
  │ contains
  ▼
Chromosome
  │
  │ composed_of
  ▼
DNA
```

Outro caminho:

```text
Neuron
 ├── contains → Nucleus
 ├── has_part → Axon
 ├── has_part → Dendrites
 └── has_part → Synaptic Terminal
```

Isso permite reutilizar estruturas compartilhadas.

```text
Neuron ─────────┐
                │
Cardiomyocyte ──┼──→ Nucleus → Chromosome → DNA
                │
Keratinocyte ───┘
```

---

# 7. BiologicalNode

Representação conceitual:

```ts
interface BiologicalNode {
  id: string

  name: string

  scientificName?: string

  domain:
    | "anatomy"
    | "histology"
    | "cellular"
    | "molecular"

  type:
    | "body"
    | "system"
    | "organ"
    | "anatomical_structure"
    | "tissue"
    | "tissue_structure"
    | "cell"
    | "cellular_structure"
    | "organelle"
    | "chromosome"
    | "dna"
    | "protein"
    | "molecule"

  scale?: Scale

  educationalContent?: EducationalContent

  relations: BiologicalRelation[]

  externalIds?: ExternalIdentifier[] // ex.: { scheme: "UBERON", id: "UBERON:0002240", source }
}
```

O nó representa identidade, classificação e relações.

`externalIds` associa o nó a termos de UBERON, Cell Ontology (CL), Gene Ontology (GO) e, desde o Bloco 07B.1, Foundational Model of Anatomy (FMA). Cada identificador tem formato validado (prefixo do esquema e sete dígitos; FMA, prefixo e inteiro positivo) e uma `ScientificReference` com data de acesso: o OLS4 do EMBL-EBI para os termos conferidos nele, ou o conjunto que atribui o termo ao objeto (índice BodyParts3D, crosswalk do HRA) para os nós esqueléticos. Um nó não repete esquema+id, e dois nós não compartilham o mesmo termo (`validate-biological-nodes.ts`). As identidades são distintas e não se derivam umas das outras:

```text
BiologicalNodeId  "spinal-cord"        identidade do BioScale (grafo, URLs, cenas)
termo UBERON      "UBERON:0002240"     identidade na ontologia externa
assetId           "human-spinal-cord"  identidade visual lógica (§21)
objeto/mesh       "VH_M_spinal_cord"   nome dentro do arquivo do asset (§19)
```

O BioScale não depende da ontologia: o termo serve para verificar mapeamentos (ex.: o crosswalk oficial do HRA liga `VH_M_spinal_cord` a `UBERON:0002240`, e o teste confere que a cena liga esse objeto ao nó com o mesmo termo) e para interoperabilidade futura. Nós sem correspondência verificada não recebem termo.

**Bloco 05.** As estruturas subcelulares representadas receberam termos do GO (release 2026-07-26, conferidos na API do OLS4): `plasma-membrane` GO:0005886, `mitochondrion` GO:0005739, `rough-endoplasmic-reticulum` GO:0005791, `golgi-apparatus` GO:0005794, `nucleus` GO:0005634, `nuclear-envelope` GO:0005635, `nuclear-pore-complex` GO:0005643, `nucleolus` GO:0005730, `chromatin` GO:0000785 e `chromosome` GO:0005694. As relações seguem a estrutura `part_of` do GO (envelope e nucléolo como partes do núcleo, poro como parte do envelope, cromatina como material do cromossomo) sem transformar o grafo em árvore: `neuron contains nucleus` permanece ao lado de `neuron has_part neuronal-cell-body` e `neuronal-cell-body contains nucleus`. Não há nós para citoplasma, nucleoplasma, retículo endoplasmático genérico nem membranas nucleares isoladas: nenhuma cena os representa como objeto, e o conteúdo os descreve. O DNA não recebeu termo: o esquema ChEBI não é suportado e nenhuma cena o exige.

O nó não referencia representação visual: o domínio científico não conhece modelos, assets nem arquivos. Uma mesma estrutura pode ter várias representações conforme o contexto da experiência; a composição visual pertence à SceneDefinition (§19).

Não possui texto científico próprio: todo texto científico pertence a `EducationalContent` (§22), que exige referências. Assim existe uma única fonte de verdade rastreável.

`id` é a identidade científica estável da estrutura, em slug inglês (`nervous-system`, `brain`), usada em URLs, no grafo e para identificar a cena de uma estrutura. Não é identidade de asset: `brain` não precisa corresponder a um arquivo `brain.glb` nem a uma layer `brain`.

`name` e o conteúdo textual representam atualmente um único idioma (português). Internacionalização deverá ser tratada antes de oferecer múltiplos idiomas.

---

# 8. BiologicalRelation

```ts
interface BiologicalRelation {
  source: string
  target: string

  type:
    | "contains"
    | "has_part"
    | "part_of"
    | "composed_of"
    | "connected_to"
    | "associated_with"
    | "transitions_to"
}
```

Semântica:

```text
contains     a origem contém o destino em sentido espacial, estrutural ou biológico
has_part     a origem possui o destino como uma de suas partes constituintes
part_of      a origem faz parte do destino (inverso conceitual de has_part)
composed_of  a origem é composta por unidades ou componentes da natureza do destino
```

Relações inversas não são inferidas automaticamente.

`contains` não gera `part_of`, e `has_part` não gera `part_of`.

Uma relação declarada é a fonte de verdade.

O sistema não deverá assumir que toda célula possui núcleo ou que todas as estruturas seguem o mesmo caminho.

As relações deverão representar a realidade biológica.

O grafo não é exaustivo.

A ausência de uma relação no dataset não significa a ausência dessa relação na biologia. Consumidores não deverão interpretar a quantidade de relações de um nó como representação completa da estrutura biológica.

Relações não possuem cardinalidade (ex.: quantidade de cromossomos em um núcleo). Cardinalidade é uma evolução futura, a ser introduzida somente quando uma experiência realmente necessitar dessa informação.

---

# 9. Arquitetura Geral

```text
┌─────────────────────────────────────┐
│              BioScale               │
├─────────────────────────────────────┤
│                                     │
│             UI Layer                │
│                                     │
│ Breadcrumb                          │
│ Information Panel                   │
│ Search                              │
│ Scale Indicator                     │
│ Navigation                          │
│ Controls                            │
│                                     │
├─────────────────────────────────────┤
│                                     │
│         Experience Engine           │
│                                     │
│ NavigationController                │
│ CameraController                    │
│ SelectionController                 │
│ TransitionController                │
│ ScrollController                    │
│ LayerController                     │
│ ScaleController                     │
│                                     │
├──────────────────┬──────────────────┤
│                  │                  │
│ Rendering Engine │ Scientific Engine│
│                  │                  │
│ Three.js         │ Biological Graph │
│ React Three Fiber│ Content          │
│ Shaders          │ Relationships    │
│                  │ Scale Metadata   │
│                  │                  │
├──────────────────┴──────────────────┤
│                                     │
│             Asset Layer             │
│                                     │
│ GLB / GLTF                          │
│ Textures                            │
│ Materials                           │
│ Scientific Data                     │
│                                     │
└─────────────────────────────────────┘
```

---

# 10. Stack Inicial

## Application

```text
Next.js
React
TypeScript
```

## 3D

```text
Three.js
React Three Fiber
@react-three/drei
```

## Animation

```text
GSAP
```

## Smooth Scroll

```text
Lenis
```

## Client State

```text
Zustand
```

O armazenamento científico deverá permanecer desacoplado da camada de renderização.

Inicialmente os dados poderão ser arquivos estruturados locais.

Posteriormente poderão ser migrados para banco de dados ou CMS sem modificar o Experience Engine.

---

# 11. Experience Engine

O Experience Engine será o núcleo interativo da aplicação.

```text
ExperienceEngine
│
├── NavigationController
├── CameraController
├── SelectionController
├── TransitionController
├── ScrollController
├── LayerController
├── ScaleController
└── AssetController
```

---

## 11.1 NavigationController

Responsável por:

```text
estrutura atual
histórico
próximo nível
nível anterior
breadcrumbs
rotas biológicas
deep linking
```

Estado conceitual:

```ts
interface NavigationState {
  currentNode: string

  history: string[]

  mode:
    | "guided"
    | "explore"
}
```

O histórico e os breadcrumbs representam o percurso efetivamente seguido pelo usuário na sessão, não um caminho derivado do Biological Graph. Como o grafo não é uma árvore, o mesmo nó alcançado por caminhos diferentes produz breadcrumbs diferentes.

Navegar e retornar são operações distintas:

```text
navigate               nova etapa do percurso
back                   retorno à etapa imediatamente anterior
breadcrumb navigation  retorno explícito a uma posição anterior do percurso
```

Revisitar uma estrutura é navegação legítima: o mesmo BiologicalNode pode aparecer repetidamente no breadcrumb (`human › nervous-system › brain › nervous-system`). Por isso o retorno por breadcrumb identifica uma posição do percurso, e não um ID de nó, e descarta as etapas posteriores a ela.

Relações biológicas não são rotas: o NavigationController aceita qualquer nó existente e expõe as relações do nó atual apenas para consulta. Quais destinos cada estrutura oferece é decisão da definição da experiência/cena.

Um deep link inicia a navegação diretamente no nó indicado, com histórico vazio; nenhum percurso é fabricado.

---

## 11.2 CameraController

Responsável por:

```text
position
rotation
target
zoom
focus
camera transitions
```

Nenhum componente biológico deverá controlar diretamente a câmera.

Toda movimentação deverá passar pelo CameraController.

O CameraController é independente de framework e mantém o estado **lógico** da câmera; a Rendering Layer o aplicará à câmera real.

```text
CameraController → Rendering Adapter → Three.js Camera
```

```ts
interface CameraState {
  position: Vec3 // Scene Units
  target: Vec3 // Scene Units
  fieldOfView: number // graus, vertical, 0 < fov < 180
}
```

O estado é sempre completo: quando o preset da cena omite `fieldOfView`, aplica-se um valor padrão, que é convenção visual do BioScale e não dado científico. `near`, `far`, aspect ratio e rotação pertencem à integração com a renderização.

**Scene Unit (SU)** é a unidade de coordenadas da cena. `SceneDefinition.representation` informa o tamanho físico de 1 SU nas cenas medidas e identifica as cenas esquemáticas. `BiologicalNode.scale` guarda uma dimensão científica com fonte e permanece independente dessas coordenadas (§16).

`target` representa o foco espacial abstrato atual. Foco em objetos (em um nó ou mesh) foi adiado até existir informação espacial dos assets. Zoom também foi adiado: sem decidir se significa mover a câmera, alterar o campo de visão ou reescalar a cena, a operação seria ambígua.

O CameraController aplica mudanças lógicas imediatamente. Cada estado é um snapshot imutável. A interpolação e o controle transitório da câmera pertencem ao rendering (§17.5 e §17.10).

`setPositionAndTarget(position, target)` grava posição e alvo numa única operação, validada como um todo e notificada uma vez. É a operação usada para consolidar o fim de um gesto de órbita, zoom ou reposicionamento (§17.9): gravar posição e alvo separadamente produziria um estado intermediário observável e duas notificações.

---

## 11.3 SelectionController

Fluxo de seleção:

```text
Pointer
   ↓
Raycaster
   ↓
Mesh
   ↓
Biological ID
   ↓
BiologicalNode
   ↓
Selection
```

O nome do mesh não deverá ser utilizado como única fonte de informação científica.

Cada mesh interativo deverá possuir um identificador associado ao Biological Graph.

Responsabilidades separadas:

```text
NavigationController   estado do percurso
SelectionController    estado da entidade selecionada
```

O SelectionController mantém apenas a seleção lógica: o ID de um BiologicalNode existente no grafo, ou nenhuma seleção. É independente de framework e não conhece o NavigationController.

- Seleção não implica navegação: selecionar uma estrutura não entra na sua cena.
- Navegação não implica seleção: entrar em uma cena não seleciona a estrutura.
- Nenhum dos dois controllers limpa a seleção do outro. Quando a mudança de experiência passa pelo ExperienceController (§11.4), ele coordena a limpeza: `enter` limpa sempre, inclusive em reentrada; `back` e `returnToBreadcrumb` limpam somente quando mudam a posição. Operações sem efeito ou que falham antes da mudança preservam a seleção.
- A tradução mesh → BiologicalNode ID é do rendering (§17.7): a cena declara quais objetos do asset representam quais nós (§19), e o picking resolve o nó; o SelectionController recebe o ID já resolvido.
- Na cena 3D, só os objetos declarados pela cena são selecionáveis. A interface também pode selecionar (consultar) qualquer nó existente pelas relações exibidas, inclusive nós sem representação visual (§17.8).
- Hover é estado transitório de interação e não faz parte da seleção. Highlight é a representação visual da seleção e pertence à renderização.

---

## 11.4 ExperienceController

Camada mínima de orquestração. Cada peça mantém uma única responsabilidade:

```text
NavigationController   percurso
SelectionController    seleção
CameraController       enquadramento
LayerController        estado das camadas visuais
SceneRegistry          definições de cena disponíveis
ExperienceController   coordenação da entrada lógica em uma cena
```

O ExperienceController coordena três mudanças de cena, todas com o mesmo fluxo:

```text
enter(nodeId) | back() | returnToBreadcrumb(index)
  → resolve o destino e sua SceneDefinition
  → navigate | back | returnToBreadcrumb
  → clearSelection
  → apply CameraPreset
  → apply VisualLayers
```

O destino é resolvido antes de qualquer mutação, a partir do estado público do NavigationController: o último item do histórico para `back`, a posição do breadcrumb para o retorno (a posição identifica a ocorrência, mesmo com nós repetidos). A validade do índice é a mesma regra da navegação, compartilhada por ela.

Reentrada e ausência de mudança são intenções distintas:

```text
enter(nó atual)                  reentrada explícita: limpa a seleção e reaplica câmera e layers
back() sem histórico             nenhuma mudança
returnToBreadcrumb(posição atual) nenhuma mudança
```

- Sem SceneDefinition para o destino, a operação falha (`SceneNotAvailableError`) antes de qualquer mutação. Isso não é o mesmo que um BiologicalNode inexistente: o ExperienceController não consulta o grafo e apenas informa que não há experiência visual disponível. Fora do `ExperienceRuntime`, os controllers seguem utilizáveis diretamente e o percurso pode conter nós sem cena; voltar para eles também falha sem mutação.
- Um índice de breadcrumb inválido falha com o mesmo erro da navegação, sem mutação.
- Toda mudança de cena efetiva limpa a seleção, e o preset da cena de destino passa a ser a base do reset da câmera.
- Toda mudança de cena efetiva aplica as layers declaradas da cena de destino em estado inicial. O estado anterior das layers de uma cena não é restaurado: `back`, o retorno por breadcrumb e a reentrada começam da definição declarativa. Operações sem efeito e falhas resolvidas antes da mudança preservam as layers.
- A construção não altera os controllers recebidos. O ExperienceController coordena apenas mudanças depois que a experiência existe; o estado inicial vem da composição (abaixo).
- O ExperienceController não possui estado nem histórico próprios: o NavigationController é a única fonte do percurso. No `ExperienceRuntime`, é o único caminho para trocar de cena (abaixo); fora dele, os controllers continuam utilizáveis diretamente.
- Não há rollback. A navegação é a primeira mutação e falha antes de alterar estado; `clearSelection` não falha; e `applyPreset` e `applyLayers` não falham para cenas de um SceneRegistry validado, que usa a mesma regra de câmera do CameraController e rejeita IDs de layer repetidos. Outra implementação de SceneRegistry precisa preservar essas invariantes.
- A coordenação não aplica política de capabilities às layers.
- As mudanças são lógicas e imediatas. Transições visuais (preparar destino → transição → consolidar estado visual) continuam adiadas até existir renderização.

A experiência inicial é criada por composição explícita, não por uma sequência de mutações:

```text
createExperience({ graph, scenes, initialNodeId })
  → valida o nó no grafo        (UnknownBiologicalNodeError)
  → resolve a SceneDefinition   (SceneNotAvailableError, sem fallback)
  → NavigationController no nó inicial, sem histórico, modo guided
  → SelectionController sem seleção
  → CameraController(scene.camera)
  → LayerController(scene.layers)
  → ExperienceController com essas mesmas instâncias
```

`createExperience` não chama `enter` nem aplica presets ou layers depois da construção: cada controller já nasce no estado da cena inicial. O retorno é apenas o conjunto de referências aos controllers, não um estado agregado nem um store. O grafo e o registro devem descrever o mesmo conhecimento; isso continua sendo responsabilidade de quem os compõe.

### Consistência entre cena e estado no runtime

**Problema (resolvido).** O runtime expunha o NavigationController inteiro. `runtime.navigation.navigate(x)` mudava `currentNode` sem passar pelo ExperienceController: a aplicação derivava a SceneDefinition de `x`, mas o LayerController continuava com as layers da cena anterior, e a câmera com o preset anterior. O mesmo valia para `navigation.back`/`returnToBreadcrumb`, `layers.applyLayers` e `camera.applyPreset`. Os assets da nova cena cujas layers não existiam na configuração antiga simplesmente não eram montados. Não havia consumidor de produção dessas chamadas; só testes as usavam para provocar o estado.

**Invariante.** No `ExperienceRuntime`, o nó atual sempre possui SceneDefinition no registro, a configuração do LayerController é a das layers dessa cena (na ordem declarada) e a base de `reset` da câmera é o preset dela.

**Correção.** O runtime expõe a navegação, a câmera e as layers como vistas congeladas com apenas as operações que não trocam a cena:

```text
navigation  getState, getBreadcrumbs, canGoBack, getCurrentRelations, setMode
camera      getState, setPosition, setTarget, setPositionAndTarget, setFieldOfView, reset
layers      getState, setVisibility, setTransparent, isolate, clearIsolation, reset
selection   SelectionController inteiro (a seleção não depende da cena)
experience  enter, back, returnToBreadcrumb: as únicas trocas de cena
```

- As operações omitidas não existem na vista, nem por cast; o TypeScript também as rejeita (`RuntimeNavigation`, `RuntimeCamera`, `RuntimeLayers`).
- Nenhum segundo proprietário de estado: os controllers não mudaram, as vistas apontam para as mesmas instâncias observadas, e o ExperienceController continua o único coordenador.
- O SceneManager e a ponte da aplicação não corrigem estados incoerentes: só consomem o que recebem.
- **Mudança de API pública:** `ExperienceRuntime.navigation`, `.camera` e `.layers` deixaram de ser as instâncias completas (e não são mais `instanceof` dos controllers). Os consumidores eram apenas testes, atualizados para usar o ExperienceController ou observar os controllers diretamente.
- A cobertura está em `create-experience.test.ts` ("runtime scene consistency"): entrada, retorno, breadcrumbs, recusa de nó sem cena sem mutação, mudanças diretas permitidas e invariante após cada passo.
- **Bloco 02 (mudança aditiva):** `RuntimeCamera` ganhou `setPositionAndTarget` (§11.2), usada pela ponte da aplicação para consolidar gestos de câmera. Nenhuma operação removida no bloco anterior foi restaurada; trocar de cena continua exclusivo do ExperienceController.

---

## 11.5 ExperienceSnapshot

Fronteira de leitura entre o Experience Engine e seus consumidores futuros (rendering, fallback DOM, ferramentas de teste/debug):

```text
Experience Controllers
        ↓
getExperienceSnapshot(runtime)
        ↓
ExperienceSnapshot
        ↓
consumidores futuros (rendering, aplicação)
```

```ts
interface ExperienceSnapshot {
  navigation: NavigationState
  selection: SelectionState
  camera: CameraState
  layers: LayerControllerState
}
```

- É uma fotografia read-only do estado lógico em um instante. Não contém cenas, grafo, assets nem conceitos de rendering, e não conhece renderer ou Three.js.
- É calculada sob demanda e nunca armazenada: não há `runtime.snapshot` nem `getState` no ExperienceController.
- Não é reativa: o snapshot não se atualiza nem avisa mudanças. O aviso de mudança é a subscription do runtime (§11.6); a ponte reativa com React é descrita em §17.3.
- Cada chamada cria um novo objeto agregado, congelado, mesmo sem mudanças. Os estados especializados são compartilhados por referência, porque os controllers já os expõem como snapshots imutáveis.
- Por isso, fotografias antigas continuam válidas depois de qualquer mudança posterior.
- A função recebe apenas os quatro controllers de estado do runtime, não o ExperienceController.

O consumidor atual é a ponte da aplicação para o rendering (§17.3 e §17.4).

---

## 11.6 Experience Change Notification

O `ExperienceRuntime` possui uma fronteira mínima de notificação:

```ts
type ExperienceChangeListener = () => void

interface ExperienceRuntime {
  // experience, navigation, selection, camera, layers
  subscribe(listener: ExperienceChangeListener): () => void // devolve unsubscribe
}
```

A combinação com a interface é `subscribe` + `getExperienceSnapshot` (§11.5), feita pelo adapter React em `src/app` (§17.3); o Engine não conhece React.

- A notificação significa apenas "o estado observável pode ter mudado". Não há payload: nem tipo de evento, nem estado, nem snapshot. Não é um event bus.
- É síncrona: ocorre ao fim da operação, antes de ela retornar, sem timers, microtasks ou debounce.
- A fronteira vive no runtime, não nos controllers. O notifier observa as instâncias com Proxy nativo (tipos, métodos e `instanceof` preservados); o runtime expõe o ExperienceController e o SelectionController observados e, para navegação, câmera e layers, vistas das instâncias observadas restritas às operações permitidas (§11.4). Mutações diretas permitidas também notificam. O ExperienceController trabalha com as instâncias originais.
- Mudança é detectada pela identidade dos estados dos quatro controllers antes e depois da operação. Isso depende de um contrato dos controllers: a identidade do estado é semântica. Operação sem efeito mantém a mesma referência de estado; mudança observável produz uma nova referência. O notifier não compara valores. Operações que falham antes de mudar estado não notificam, e seu erro é propagado sem alteração.
- Exceção deliberada: `LayerController.applyLayers()` sempre cria um novo estado, mesmo equivalente, porque representa uma nova configuração (§13); por isso notifica.
- No CameraController, a equivalência compara os valores (componentes de `position` e `target`, e `fieldOfView`), sem tolerância numérica, depois da validação. `applyPreset` decide separadamente a base de `reset` e o estado atual: a base passa a ser o preset sempre que difere dela, mesmo que a câmera já mostre esses valores, e o estado só muda de referência se seus valores mudarem. A base não é estado observável, então trocá-la sozinha não notifica, mas altera o `reset` futuro.
- Cada operação pública gera no máximo uma notificação. `enter`, `back` e `returnToBreadcrumb` alteram vários controllers e notificam uma única vez.
- `unsubscribe` é idempotente. Cada `subscribe` é uma inscrição independente, inclusive do mesmo listener. A emissão percorre as inscrições existentes no seu início; uma inscrição removida durante a emissão não é mais chamada.
- Se um listener lançar, os demais ainda são chamados e o erro é relançado depois (vários: `AggregateError`). O estado já está consolidado e as próximas notificações não são afetadas.
- Uma mutação feita dentro de um listener é uma nova operação, notificada de forma síncrona e aninhada antes de a emissão atual continuar. Listeners que sempre mutam o estado ao serem notificados podem entrar em ciclo; isso é responsabilidade de quem os escreve.

---

# 12. Interaction Model

Existirão dois modos principais.

## Guided Mode

O contrato `GuidedExperience` declara identidade, título, descrição e etapas ordenadas. Cada `GuidedStep` identifica uma cena e pode declarar assunto, pose completa, ajustes de layers e destaque. O registro valida nós, cenas, layers e objetos selecionáveis. A narração orienta o percurso e o conteúdo científico vem do grafo. A trajetória `do-corpo-ao-neuronio` passa pelo corpo, pela medula no corpo, pela medula isolada, pelo tecido nervoso e pelo neurônio.

Desde o Bloco 05, uma experiência pode declarar `continuation` (outra experiência registrada, validada: existe e não é ela mesma) e `closing` (texto narrativo do encerramento). O registro expõe `getPrecedingExperience`. `do-corpo-ao-neuronio` mantém etapas e endereço e oferece no encerramento `do-neuronio-ao-nucleo`, cuja introdução aponta de volta. A nova jornada tem seis etapas: o neurônio; o corpo celular destacado na reconstrução (que registra a forma, não o interior); o esquema do corpo celular (onde a mudança de modelo é anunciada); a organização intracelular, com o RE rugoso em destaque; o núcleo; e cromatina e nucléolo, com o envelope transparente. Começa na cena em que a anterior termina, então a passagem entre jornadas não troca a cena. Não há catálogo de jornadas.

**Uma jornada (Bloco 09.1).** O produto tem só `do-corpo-ao-dna`, com 14 etapas, que reúne as três anteriores. Os endereços antigos redirecionam para a etapa em que começavam (`guidedRouteAliases`). `continuation` continua no contrato, sem uso ([ADR 0033](./adr/0033-interface-consolidada.md)). Os dois parágrafos vizinhos descrevem o que havia antes.

**Jornada completa (Bloco 06C).** `do-corpo-ao-dna` ("Do corpo humano ao DNA", 11 etapas) percorre corpo, medula no corpo, medula, tecido, neurônio, corpo celular, núcleo, cromatina, cromossomo condensado, nucleossomo e DNA. Reutiliza as etapas das jornadas anteriores onde a narrativa coincide (constantes compartilhadas, sem cópia de texto) e diz em cada etapa a mudança de representação: modelo humano de referência, esquema de tecido, reconstrução de neurônio de rato (outro organismo), esquemas subcelulares e estruturas experimentais independentes (o 355D não é o DNA do 1KX5). O cromossomo condensado é um desvio declarado ("Um desvio, não uma aproximação"): nenhuma transição de escala o liga à cromatina ou ao nucleossomo, e a troca usa só a cobertura. O cartão de cada etapa mostra a escala do assunto quando o nó tem `scale` fundamentada (11 nm, 2 nm). As duas jornadas anteriores mantêm etapas, textos, endereços e a continuação 1 → 2. O registro expõe `getExperiencesWithScene(sceneNodeId)`, usado pelos cabeçalhos (§25) ([ADR 0009](./adr/0009-jornada-completa-e-cabecalhos.md)).

A rolagem é nativa. `IntersectionObserver` ativa a seção na metade da altura do viewport, medida em pixels e recalculada ao redimensionar. A introdução mostra o corpo e limpa o fragmento. A região de créditos mantém o estado da última etapa. O progresso narrativo muda por etapa e `applyGuidedStep` aplica seus valores finais pelo runtime. Reaplicar a mesma etapa não gera notificações sem mudança. Links de etapa, teclado e toque usam os mecanismos do navegador. As âncoras não impõem rolagem suave à página. A mudança de foco e a ativação de um link podem ocorrer em sequência, e a animação da troca de cena pertence ao rendering. No celular, o Canvas ocupa a região acima do cartão. O texto da introdução começa abaixo dele, sobre fundo claro, e os controles de navegação permanecem acessíveis quando o cartão precisa de rolagem interna.

Em Guided, a experiência controla seleção, layers e câmera. O Canvas desabilita picking e gestos manuais. Em Explore, esses controles voltam quando a transição termina. O link de exploração aponta para a cena do cartão e preserva a pose e as layers quando aquela cena já está ativa. [ADR 0006](./adr/0006-controle-guided-explore.md)

```text
scroll
  ↓
camera movement
  ↓
layer transition
  ↓
structure reveal
  ↓
educational content
```

Exemplo:

```text
Human Body

↓ scroll

Nervous System

↓ scroll

Brain

↓ scroll

Nervous Tissue

↓ scroll

Neuron
```

---

## Explore Mode

Exploração livre.

```text
click structure
      ↓
select
      ↓
highlight
      ↓
information
      ↓
explore
```

O usuário poderá alternar entre os dois modos.

---

# 13. Sistema de Camadas

Estruturas complexas poderão possuir camadas visuais.

Exemplo:

```text
Human Body

Layer 1 → Skin
Layer 2 → Muscular System
Layer 3 → Skeletal System
Layer 4 → Internal Organs
Layer 5 → Vascular Structures
Layer 6 → Nervous Structures
```

Controles possíveis:

```text
SHOW
HIDE
ISOLATE
TRANSPARENT
EXPLODE
RESET
```

O LayerController será responsável por essas operações.

`SceneDefinition.layers` declara quais camadas existem; o LayerController mantém o **estado lógico** dessas camadas durante a experiência. É independente de framework e não conhece renderer, meshes ou materiais; a Rendering Layer interpretará o estado.

```ts
interface LayerControllerState {
  layers: { layerId: string; visible: boolean; transparent: boolean; opacity?: number; enclosedBy?: string }[] // ordem declarada pela cena
  isolatedLayerId?: string
}
```

- Visibilidade e transparência são independentes: uma camada pode estar invisível e transparente, e o rendering decide como interpretar a combinação.
- O grau de opacidade só entra no estado quando o usuário o escolhe (`opacity`, entre 0 e 1). Sem ele, o grau é política do rendering (§17.6).
- `enclosedBy` repete a declaração da cena: enquanto a camada envolvente aparece opaca, a de dentro não é desenhada nem carregada ([ADR 0030](./adr/0030-camadas-envolventes.md)).
- Isolamento é uma intenção ortogonal: registra qual camada isolar sem alterar visibilidade ou transparência de nenhuma camada. Limpar o isolamento devolve exatamente os estados anteriores.
- `reset` volta ao estado inicial da configuração atual: todas visíveis, nenhuma transparente, nenhuma isolada.
- O LayerController não valida as capabilities da cena: se a cena permite isolar ou tornar transparente é política da coordenação da experiência.
- Exploded view (§14) ainda não faz parte do LayerController.
- O LayerController controla uma configuração por vez. `applyLayers(layers)` substitui completamente a configuração por uma nova, em estado inicial. O estado visual não é preservado entre configurações, mesmo para IDs iguais; reaplicar a mesma configuração também volta ao estado inicial. IDs repetidos são rejeitados sem alterar a configuração atual.
- Mudanças de cena feitas pelo ExperienceController (§11.4) aplicam as layers da SceneDefinition de destino.

---

# 14. Exploded View

Estruturas compatíveis poderão possuir uma configuração de decomposição.

```ts
interface ExplodedView {
  parts: {
    objectId: string
    direction: [number, number, number]
    distance: number
  }[]
}
```

Isso permitirá experiências como:

```text
CELL

        mitochondria

 nucleus      golgi

       membrane

    endoplasmic
      reticulum
```

Cada estrutura fica espacialmente separada e selecionável.

---

# 15. Transições Entre Escalas

O contrato `SceneTransition` declara `from`, `to` e `focus` por par de cenas. O ponto está no referencial da cena `from`: orienta a aproximação na descida e o afastamento no retorno. A composição valida cenas e pares. Pares sem declaração específica usam apenas a cobertura na troca. A animação ilustra mudanças de escala entre representações independentes.

Pares declarados: corpo → medula e medula → tecido (ponto sobre a medula), tecido → neurônio (soma do neurônio em destaque no esquema), neurônio → corpo celular (centroide dos vértices do soma da reconstrução NMO_32021), corpo celular → núcleo (centro do núcleo do esquema), núcleo → cromatina (vértice de uma fibra da cena do núcleo, Bloco 06A) e cromatina → nucleossomo (vértice da fibra no centro da vista da cromatina, Bloco 06B; muda escala e natureza do modelo, e a estrutura 1KX5 não foi extraída do esquema). Nucleossomo → DNA e cromossomo → DNA não têm transição declarada: o dodecâmero da cena do DNA é um fragmento independente, não uma parte aproximada; a troca passa pelas relações do grafo (`nucleosome composed_of dna`, `chromosome composed_of dna`) com a cobertura padrão ([ADR 0008](./adr/0008-estruturas-moleculares-experimentais.md)). Cromatina ↔ cromossomo condensado não tem transição declarada: condensação é mudança de estado, não aproximação; a troca passa pelas relações do grafo (`chromosome composed_of chromatin`) com a cobertura padrão, reversível. A passagem da reconstrução ao esquema intracelular não afirma continuidade geométrica nem localiza um núcleo no espécime ([ADR 0007](./adr/0007-representacao-intracelular-esquematica.md)). As transições também dizem ao painel do Explore qual descida oferecer diretamente (§17.8).

Uma das características principais do BioScale será a transição entre ordens de grandeza.

Exemplo:

```text
Brain
  ↓
zoom
  ↓
Tissue
  ↓
zoom
  ↓
Neuron
```

Essas transições não precisam utilizar literalmente o mesmo modelo.

A mudança lógica passa pelo Experience Engine. O rendering apresenta a mudança com este fluxo:

```text
focus
 ↓
zoom
 ↓
fade / transition
 ↓
asset swap
 ↓
camera reposition
 ↓
next scale
```

O objetivo é criar **continuidade perceptiva**, não escala física literal.

---

# 16. Scale Engine

Estruturas poderão possuir metadados aproximados de escala, quando houver base científica adequada.

```ts
type Scale = {
  dimension:
    | "diameter"
    | "length"
    | "width"
    | "thickness"
    | "height"

  unit:
    | "m"
    | "cm"
    | "mm"
    | "µm"
    | "nm"
} & (
  | { value: number }
  | { min: number; max: number }
)
```

`dimension` declara o que é medido: 2 nm de diâmetro e 2 nm de comprimento são informações diferentes.

Um valor único usa `value`. Estruturas cuja dimensão varia usam o intervalo `min`/`max`, com `min < max`. Os dois formatos são mutuamente exclusivos.

Não se deve atribuir um valor absoluto único a estruturas cuja dimensão varia significativamente.

A interface poderá mostrar:

```text
1 m ───── 1 cm ───── 1 mm ───── 1 µm ───── 1 nm
                                      ▲
                                   Neuron
```

Isso ajudará o usuário a compreender a magnitude da mudança observada.

`convertLength` converte valores entre m, cm, mm, µm e nm com fatores de potência de dez. `scaleInterval` normaliza um valor ou intervalo para limites na unidade de destino. As entradas são positivas e finitas. Um intervalo tem `min < max`. Dimensões diferentes permanecem distintas.

Toda cena declara sua `SceneRepresentation`. Modelos de referência e reconstruções experimentais informam o comprimento físico de 1 SU e a origem. Superfície humana e medula do HRA usam 1 SU = 1 m no referencial compartilhado. O motoneurônio usa 1 SU = 1 mm, após converter o SWC de µm para mm. O tecido nervoso é esquemático e não declara unidade física. Quando as fontes não sustentam uma medida geral do nó, a dimensão científica permanece ausente. O preset enquadra a representação no seu próprio espaço de coordenadas, com magnitudes adequadas aos planos da câmera perspectiva.

Estruturas moleculares experimentais (Bloco 06B) têm natureza própria, `kind: "molecular-structure"`: `sceneUnit` (1 SU = 1 nm; as coordenadas do PDB, em ångströms, são divididas por 10 no pipeline, sem unidade Å em `ScaleUnit`), `origin` e `note?` opcional e não vazio. O painel as apresenta como "Estrutura molecular experimental, com as posições dos átomos em escala real", diz que tubos, bastões e placas são formas desenhadas a partir dessas posições e acrescenta a nota (o que a estrutura é e não é). O nó `nucleosome` declara 11 nm de diâmetro, com a medida de 10,3 a 11,3 nm do disco de DNA na estrutura 1KX5 como característica textual com fonte ([ADR 0008](./adr/0008-estruturas-moleculares-experimentais.md)).

Uma representação esquemática pode declarar `note` (Bloco 05), exibido logo após "fora de escala". As cenas do corpo celular e do núcleo o usam para dizer que seguem a literatura, que não são o interior do motoneurônio reconstruído e que a abertura é um corte ilustrativo. Nenhuma dimensão física foi atribuída a núcleo, corpo celular ou organelas: o núcleo tem tamanhos muito diferentes entre células, e o intervalo de 3 a 18 µm descrito para neurônios aparece como característica textual com contexto e fonte, nunca como `scale` do nó nem derivado do esquema.

---

# 17. Canvas Persistente

O BioScale deverá utilizar preferencialmente um Canvas 3D persistente.

```text
<App>

├── InterfaceLayer
│
│   ├── Header
│   ├── Search
│   ├── Breadcrumb
│   ├── InformationPanel
│   ├── ScaleIndicator
│   └── Controls
│
└── ExperienceCanvas

    ├── Camera
    ├── Lighting
    ├── Environment
    ├── SceneManager
    └── ActiveScene
```

Mudanças entre estruturas não deverão recriar desnecessariamente o contexto WebGL.

## 17.1 Rendering Foundation

A camada de rendering (`src/rendering`) é separada do Experience Engine:

```text
rendering  → experience     permitido
experience -X→ rendering    proibido (ESLint e testes de fronteira)
```

- `ExperienceCanvas` é o Canvas React Three Fiber persistente. Existe uma única instância, montada pela ponte da aplicação (§17.4) dentro do layout raiz, que não é remontado entre páginas. As cenas são montadas dentro dele pelo SceneManager (§18); nenhum BiologicalNode ou SceneDefinition cria Canvas próprio.
- `ExperienceCanvas` é o único Client Component da camada; o layout e as páginas continuam Server Components. O Canvas é pré-renderizado no servidor sem carregamento dinâmico: o contexto WebGL é criado apenas no navegador.
- O `RenderingProbe` (cubo técnico que comprovou o pipeline Next → React → R3F → Three → WebGL) foi removido quando o primeiro asset real passou a renderizar pelo pipeline (§21). As duas luzes que ele trazia deram lugar, no Bloco 08C.2, à iluminação científica ([LIGHTING.md](rendering/LIGHTING.md)).
- A câmera do Canvas não tem valores próprios: o Camera Adapter aplica a ela o estado lógico do CameraController (§17.5). As luzes são um perfil declarativo do rendering (`src/rendering/lighting`): nenhuma cena, nó ou controller fala de luz.
- O rendering não lê o ExperienceSnapshot nem o runtime: recebe da aplicação, por props, apenas o estado que interpreta (§17.4). O único Context existente transporta a composição da aplicação: runtime, cenas e catálogo de assets (§17.2).

## 17.2 Client Experience Composition

O `ExperienceRuntime` pertence à composição React da aplicação (`src/app`), não ao Experience Engine nem ao rendering:

```text
layout.tsx (Server Component)
  └── ExperienceRuntimeProvider (Client Component)
        ├── ExperienceCanvas
        └── interface DOM
```

```text
app        → experience, rendering, assets
rendering  → experience (tipos), assets
experience -X→ app, rendering, assets, React
rendering  -X→ app
```

- O Experience Engine continua independente de framework. `createApplicationExperience` (em `src/app/experience-config.ts`) reutiliza o dataset científico e `createExperience`, e devolve a composição da aplicação, `ApplicationExperience { runtime, graph, scenes, assets }`: o runtime, o `BiologicalGraph` e o `SceneRegistry` com que ele foi criado e o catálogo de assets (§21). É a mesma instância entregue a `createExperience` e, daí, ao ExperienceController, de modo que a aplicação e o Engine consultam a mesma autoridade de cenas, sem cópia nem outro registry. O `ExperienceRuntime` não mudou.
- O runtime não é singleton de módulo. O `ExperienceRuntimeProvider` cria uma composição por montagem, com inicialização preguiçosa de `useState`, e a mantém estável entre renders. Em Strict Mode o inicializador pode rodar mais de uma vez em desenvolvimento; como a criação é síncrona e sem efeitos externos, a instância descartada não deixa rastro. Na renderização no servidor, cada requisição cria e descarta a sua própria instância.
- O Context é injeção de dependência, não store: um único Context interno transporta a composição (referências ao runtime, ao grafo, ao `SceneRegistry` e ao catálogo), nunca um snapshot. Os acessores são estreitos: `useExperienceRuntime()` devolve apenas o runtime, `useBiologicalGraph()` apenas o grafo (lido pela interface de exploração, §17.8), `useExperienceScenes()` apenas o `SceneRegistry` e `useExperienceAssets()` apenas o catálogo, todos somente leitura; lançam erro fora do Provider. O rendering continua sem acesso ao grafo e ao `SceneRegistry`.
- O `ExperienceCanvas` é descendente do Provider, mas não o consome: recebe da ponte (§17.4) o que interpreta.
- A composição cria o catálogo e faz a validação cruzada antes de criar o runtime: todo `SceneAsset` das cenas precisa de um `AssetDescriptor` no catálogo (`assertSceneAssetsInCatalog`, que lança `SceneAssetCatalogError` com a lista de entradas ausentes). A validação fica na aplicação, único ponto que conhece cenas e assets; o SceneRegistry continua sem conhecer o catálogo, e `experience` não importa `assets`.
- A cena `human` é a primeira com conteúdo visual real: uma VisualLayer `surface` e o asset `human-body-surface` nessa layer. Ainda não tem capabilities.
- A câmera lógica dessa cena (`position [0, 0, 3]`, `target [0, 0, 0]`, fov padrão 50) foi calibrada pelas dimensões medidas do asset (§21) e é a câmera do Canvas, aplicada pelo Camera Adapter (§17.5).
- A leitura reativa do snapshot é feita por `useExperienceSnapshot` (§17.3). O rendering recebe da aplicação a cena ativa, a câmera, as layers, a seleção e os comandos de interação (§17.4).

## 17.3 React Experience Snapshot Bridge

`useExperienceSnapshot()` é o adapter React do Experience Engine, em `src/app`. Devolve o `ExperienceSnapshot` completo e faz o componente renderizar de novo quando o runtime muda:

```text
runtime.subscribe ──────────┐   invalidação
                            ├──► useSyncExternalStore ──► componente
reader.getSnapshot ─────────┘   leitura estável
  └── getExperienceSnapshot(runtime)
```

- O Experience Engine continua sem React; a estabilização exigida pelo React pertence ao adapter.
- `runtime.subscribe` fornece a invalidação. É uma função estável do runtime e não passa pelos métodos observados dos controllers.
- `getExperienceSnapshot` fornece a leitura e continua criando um agregado novo a cada chamada. O `useSyncExternalStore` exige a mesma referência enquanto nada mudou; por isso o `ExperienceSnapshotReader` guarda o último snapshot e o devolve enquanto as quatro partes (`navigation`, `selection`, `camera`, `layers`) forem as mesmas referências. Não há comparação profunda, contador de versão nem cache global: a comparação por referência basta por causa da identidade semântica dos controllers (§11.6).
- Cada consumidor cria seu reader uma vez, com `useState` preguiçoso. O runtime vem do Provider e é estável durante a montagem dele; se o Provider remontar, o consumidor também remonta.
- Não há store duplicada: o estado continua nos controllers, sem `useState` de snapshot, reducer ou efeito de sincronização. O Context continua transportando apenas a composição (runtime e cenas), nunca o snapshot.
- SSR e hidratação usam `getServerSnapshot`, que é o mesmo reader. O runtime do servidor e o do cliente são instâncias diferentes, cada uma criada pelo Provider na sua renderização. A coerência entre o markup do servidor e a primeira leitura do cliente vem da inicialização determinística do runtime, não da identidade entre objetos.
- Não há selectors nesta etapa: o hook devolve o snapshot completo.
- O Canvas não consome o hook: recebe da ponte da aplicação somente o que interpreta (§17.4).

## 17.4 Application → Rendering Bridge

O rendering não conhece a aplicação. A ponte fica em `src/app`, lê o snapshot, deriva a cena ativa e injeta no rendering apenas o que ele interpreta:

```text
ExperienceRuntime ──► useExperienceSnapshot() ──┐
useExperienceScenes() ──────────────────────────┤
useExperienceAssets() ──────────────────────────┴─► ExperienceRenderingBridge (src/app)
                                                        │  scene = getScene(currentNode), camera, layers, assets,
                                                        │  selectedNodeId, interaction (capacidades + comandos)
                                                        ▼
                                                  ExperienceCanvas (src/rendering)
                                                        ├── CameraAdapter (câmera lógica → câmera do Canvas)
                                                        ├── ExplorationControls (gestos → pose ao fim do gesto, §17.9)
                                                        ├── LightRig (luzes do perfil, montadas uma vez)
                                                        ├── SceneManager
                                                        │     └── grupo da cena
                                                        │           ├── assets sem layer
                                                        │           └── LayerGroups → assets da layer
                                                        └── AssetLoadStatus (DOM, fora do WebGL)
```

- `ExperienceRenderingBridge` é um Client Component da aplicação e o primeiro consumidor real de `useExperienceSnapshot`. O layout (Server Component) monta a ponte dentro do `ExperienceRuntimeProvider`, ao lado do conteúdo DOM.
- `ExperienceCanvas` recebe `scene: SceneDefinition | undefined`, `camera: CameraState`, `layers: LayerControllerState` e `assets: AssetCatalog`, a mesma instância do catálogo durante toda a montagem. A ponte deriva a cena ativa diretamente, com `useExperienceScenes().getScene(snapshot.navigation.currentNode)`: é a referência congelada do registry, estável enquanto o nó não muda, sem cópia, view nem memoização. `camera` e `layers` são os estados imutáveis do CameraController e do LayerController, sem cópia nem estado local. O rendering importa do Experience Engine apenas esses três tipos (`rendering → experience`), importa o catálogo de `src/assets` e nunca importa `src/app`.
- `scene === undefined` significa somente que não há representação visual registrada para o nó atual. Não significa carregamento, erro de asset, transição nem ocultação. Na composição da aplicação isso não ocorre, pelo invariante do runtime (§11.4); o rendering continua tratando o caso sem falhar e sem inventar cena.
- O Canvas não recebe o runtime, o registry, o grafo, o snapshot completo nem controllers.
- `LayerGroups` cria um grupo de cena por VisualLayer, na ordem declarada, com os assets da cena que pertencem a essa layer. Uma layer é renderizada se estiver visível e, havendo isolamento, for a isolada; isolar uma layer oculta não a torna visível. A visibilidade efetiva é calculada só em `isLayerRendered` e aplicada apenas no grupo: os assets continuam montados (e carregados) enquanto a layer está oculta. A transparência lógica da layer é entregue a cada asset da layer e interpretada nos materiais (§17.6); conteúdo base nunca é transparente.
- Da navegação, só a identidade da cena ativa atravessa a fronteira. A câmera atravessa como alvo lógico (§17.5). A seleção atravessa como `selectedNodeId`, só para o destaque (§17.7).
- **Interação (Bloco 02).** A ponte deriva das capacidades da cena a política `interaction: { select, rotate, zoom, onSelect, onCameraChange }`. `onSelect(nodeId | undefined)` chama `selection.select` ou `clearSelection`; `onCameraChange(position, target)` chama `camera.setPositionAndTarget`. O rendering não conhece capacidades nem o runtime: recebe booleanos e comandos. Sem `select`, nenhum asset fica interativo e o clique fora não limpa a seleção.
- Não há store duplicada: as props vêm diretamente do snapshot React.
- O bridge usa o snapshot completo e, portanto, renderiza de novo quando qualquer parte muda; as props `scene`, `camera` e `layers` mantêm a referência quando não mudam, então nada é reaplicado sem mudança real. Isso é aceitável enquanto o estado lógico muda só em eventos discretos. Leituras mais granulares serão definidas guiadas por profiling.

## 17.5 Experience → Rendering State Ownership

Decisão arquitetural sobre quem é dono de cada estado e como ele atravessa a fronteira entre o Experience Engine e o rendering. Registra ownership e direção de dependência; interfaces ainda não implementadas não são fixadas aqui.

```text
Experience Engine    estado lógico e semântico (fonte da verdade)
Application / React  adaptação do estado declarativo entre os dois mundos
Rendering            estado visual e transitório necessário para produzir frames
```

O Engine não é um armazenamento de estado de frame: não tem conceito de frame e não é atualizado a cada frame. O rendering não é fonte da verdade para estado biológico nem para navegação.

### Estado lógico × estado renderizado

- **Estado lógico** (Engine): nó atual e histórico, seleção, layers (visibilidade, transparência, isolamento), alvo lógico da câmera e base de `reset`, modo guided/explore. É semântico, reproduzível e muda em eventos discretos.
- **Estado renderizado** (rendering): pose instantânea da câmera, progresso de transições, opacidade intermediária de fades, progresso de explode, cena que está saindo, estado de carregamento de assets, hover, objetos Three e estado de GPU.

Valores intermediários não são adicionados ao Engine apenas para animar frames.

**Carregamento visto pela interface (Bloco 09.2).** O estado de carregamento continua do rendering. Para o
painel dizer "Carregando…" na linha certa, o Canvas o publica num store da composição
(`ApplicationExperience.loads`, `src/app/asset-load-store.ts`), que a interface lê com
`useSyncExternalStore`. O Engine, o Provider e a `ExplorationInterface` continuam sem esse estado. A região
em foco é estado do `CameraDirector` da aplicação, como o enquadramento ([ADR 0034](adr/0034-exploracao-contextual.md)).

### Classificação

- **Layers — DECLARATIVE.** Fonte da verdade: LayerController. Fluxo atual: `LayerController → ExperienceSnapshot → useExperienceSnapshot → ExperienceRenderingBridge → ExperienceCanvas → LayerGroups` (§17.4). Visibilidade e isolamento são declarativos; valores intermediários de fades futuros pertencem ao rendering.
- **Navegação / cena — DECLARATIVE.** O NavigationController continua fonte da verdade de `currentNode`. A identidade da representação visual é derivada de `currentNode` + SceneRegistry pela aplicação e entregue declarativamente ao rendering como `SceneDefinition | undefined` (§17.4). Carregamento, montagem, desmontagem e progresso de transição pertencem ao rendering. O SceneManager não será o NavigationController.
- **Seleção — DECLARATIVE.** O SelectionController é a fonte da verdade da seleção semântica. A UI DOM e o rendering poderão reagir declarativamente a `selectedNodeId`; eventos 3D futuros poderão produzir comandos para o SelectionController. Hover não pertence ao Engine.
- **Câmera — HYBRID.** O CameraController representa a **pose lógica alvo**, não a posição física da câmera em cada frame. O rendering é responsável pela interpolação, pela posição e orientação instantâneas, pelo progresso e pela aplicação na `PerspectiveCamera` do Three. O CameraController não é escrito a cada frame.

### Câmera: Camera Adapter (implementado)

A fronteira de observação é o próprio `CameraState`, entregue de forma declarativa:

```text
CameraController ─► ExperienceSnapshot.camera ─► ExperienceRenderingBridge (app)
   ─► ExperienceCanvas (prop camera) ─► CameraAdapter (rendering) ─► PerspectiveCamera do Canvas
```

- `CameraAdapter` lê a câmera do Canvas com `useThree`. O efeito de layout aplica a pose diretamente em Explore ou inicia a interpolação em Guided e, desde o Bloco 08C.6, nas ações explícitas de Explore (enquadrar, trocar de vista). `applyCameraState` aplica posição, `lookAt(target)` e fov. Projeção e aspect ratio pertencem ao rendering.
- O Adapter observa mudanças semânticas e usa a pose visual mais recente para retomar a interpolação. Em trocas de cena, o driver controla a câmera e o Adapter reaplica o alvo lógico ao término da apresentação.
- O Canvas não tem posição, rotação nem fov próprios: não há valores técnicos que possam divergir do CameraController. O valor inicial vem do preset da cena.
- Por que uma prop, e não uma subscription dedicada: o alvo lógico muda só em eventos discretos e já atravessa a ponte junto com cena e layers. Uma interface de observação separada seria infraestrutura sem necessidade medida. Se a câmera passar a ter estado de alta frequência, ele pertence ao rendering, não ao Engine.
- O Canvas renderiza sob demanda (`frameloop="demand"`): o adapter pede um frame (`invalidate`) depois de aplicar a pose (§26).
- O Adapter interpola poses em Guided, e as das ações explícitas em Explore, quando o movimento está habilitado. Durante a troca de cena (§17.10), o driver assume a câmera e suspende o Adapter. Os controles manuais estão em §17.9; o enquadramento, em "Destaque, câmera e enquadramento", no fim deste documento.

Já decidido sobre a câmera:

- o CameraController não é atualizado por frame;
- a câmera renderizada pode divergir temporariamente do alvo lógico;
- a entrada em uma nova cena pode estabelecer um novo alvo lógico;
- valores intermediários permanecem no rendering.

Decidido no Bloco 02:

- **Interação manual (órbita, zoom) — opção (A).** A pose exploratória do usuário é estado lógico da experiência, consolidado no CameraController **ao fim de cada gesto** (nunca por frame) com `setPositionAndTarget`. Durante o gesto, a pose é estado transitório do rendering. Consequências: `reset` volta ao preset da cena a partir de qualquer pose manual; a entrada em outra cena aplica o preset dela; `back` aplica o preset da cena de destino (a pose manual anterior não é restaurada: o histórico guarda nós, não poses); o snapshot e futuros deep links veem a pose consolidada. Detalhes em §17.9.

Os modos e a progressão discreta por rolagem são definidos no §12 e no ADR 0006.

### SceneManager

Poderá:

- receber a descrição da cena ativa;
- montar e desmontar conteúdo visual no Canvas persistente, sem recriá-lo;
- coordenar o ciclo de vida visual e o carregamento;
- aplicar layers;
- manter o estado transitório da cena que sai durante transições;
- apresentar fallback para cena sem representação visual.

Não deve:

- controlar o NavigationController;
- decidir regras biológicas ou possuir o BiologicalGraph;
- ser banco de assets;
- espelhar o ExperienceSnapshot ou virar store global;
- controlar a semântica da câmera.

### Estado de transição

O progresso de transição pertence ao rendering: fade, progresso de explode, progresso da interpolação da câmera, cena que sai e opacidade intermediária.

`LayerController.applyLayers` substitui a configuração lógica quando a cena muda. A apresentação mantém a cena anterior e suas layers até que a cobertura esteja completa e permita trocar a montagem (§17.10).

### React, R3F e subscriptions

- A reconciliação do React é apropriada para mudanças discretas e estruturais: identidade da cena, estrutura de layers, visibilidade e isolamento, seleção, UI DOM e ciclo de vida de assets. Não é usada como loop de animação; valores frame a frame pertencem ao rendering e ao R3F.
- `runtime.subscribe` global é suficiente para a arquitetura atual. Não são introduzidos subscriptions por controller, selectors, `equalityFn`, subscriptions granulares, Zustand, Redux nem outro event bus; reavaliar só mediante necessidade concreta ou profiling.

### SSR

- Semanticamente relevantes para DOM e SSR: navegação, conteúdo, breadcrumbs e o estado inicial de controles e layers, quando aplicável.
- Somente cliente e rendering: WebGL, objetos Three, estado de GPU, pose renderizada da câmera, progresso de transição, hover e estado de frame.
- O alvo lógico da câmera permanece inicializado de forma determinística, mas não precisa produzir markup DOM.

### Diagrama

```text
                     EXPERIENCE ENGINE
                     lógico / semântico
                            │
           ┌────────────────┼────────────────┐
           │                │                │
      Navigation          Layers         Selection
           │                │                │
           └────────── estado declarativo ───┘
                            │
                            ▼
                       APPLICATION
                 adapters / bridges React
                            │
                            ▼
                        RENDERING
                 reconciliação estrutural
                            │
                            ▼
                           R3F


                     CameraController
                   somente alvo lógico
                            │
                            ▼
              CameraState pela ponte da aplicação
                  (prop declarativa, §17.4)
                            │
                            ▼
                      Camera Adapter
                        rendering
                            │
            efeito de layout por mudança de estado
         (interpolação futura: refs / useFrame no rendering)
                            │
                            ▼
                       Three Camera
                pose renderizada transitória
```

### Lacunas registradas

- **SceneRegistry (resolvida).** `createApplicationExperience` devolve a composição `{ runtime, scenes }`, e a aplicação lê as cenas com `useExperienceScenes()` (§17.2). É a mesma instância usada pelo Engine, já somente leitura (congelada, sem métodos de mutação), sem registry global, sem cópia e sem nova interface. O rendering continua sem acesso a ela, e o SceneManager não consulta o BiologicalGraph. A derivação da cena ativa ainda não foi feita.
- **Gap A — Asset Registry (resolvida para o primeiro asset).** O catálogo de assets (§21) resolve `assetId → AssetDescriptor`, é instanciado na composição da aplicação e validado contra as cenas; o rendering carrega o recurso (GLB). Cache próprio, preload, LOD e compressão continuam fora.
- **Gap B — layer → conteúdo visual (resolvida).** Cada entrada de `SceneDefinition.assets` declara opcionalmente a VisualLayer da cena a que pertence (§19); o SceneRegistry valida que a layer existe.
- **Gap C — autoridade duplicada (resolvida).** `BiologicalNode.model` foi removido; a SceneDefinition é a única autoridade da composição visual.

### Status da decisão

**Decidido**

- O Engine é dono do estado lógico e semântico.
- O rendering é dono do estado transitório de frame.
- Layers: declarativo.
- Navegação e identidade de cena: declarativo.
- Seleção: declarativo.
- Câmera: híbrido.
- O CameraController representa o alvo lógico.
- O Engine não é atualizado por frame.
- O Canvas continua persistente.
- O rendering nunca depende de `src/app`.
- O SceneManager não será dono da navegação nem do grafo científico.
- A aplicação lê o SceneRegistry pela composição da aplicação (`useExperienceScenes`), na mesma instância usada pelo Engine; o `ExperienceRuntime` não expõe cenas.
- A SceneDefinition é a autoridade da composição visual da cena e do pertencimento de assets a layers; o BiologicalNode não referencia representação visual.
- Camera Adapter: o `CameraState` atravessa a ponte como prop. A pose visual interpolada permanece no rendering.
- No runtime, trocas de cena passam só pelo ExperienceController (§11.4).
- Opacidade de layers transparentes, ciclo de vida, falha e descarte de assets pertencem ao rendering (§17.6).
- Órbita manual: consolidada no CameraController ao fim de cada gesto (opção A, §17.9).
- Objeto interativo → BiologicalNode: declarado pela cena (`SceneAsset.objects`, §19) e resolvido pelo picking do rendering (§17.7).
- Destaque da seleção: estado visual do rendering, derivado de `selectedNodeId` (§17.7).

**Em aberto**

- LOD e preload, avaliados e não adotados no Bloco 07F ([PERFORMANCE.md](./PERFORMANCE.md)).

## 17.6 Visual Layers e ciclo de vida de assets

### Transparência

- A política pertence ao rendering (`src/rendering/layers/layer-transparency.ts`): uma layer transparente mostra seus materiais com o grau escolhido pelo usuário ou, sem ele, com `TRANSPARENT_LAYER_OPACITY = 0.3` da opacidade original, com `transparent = true` e sem `depthWrite`, para não ocultar o que estiver atrás. Sem transparência, a aparência é exatamente a original, o que torna a operação reversível; materiais já translúcidos mantêm a proporção da sua opacidade.
- Visibilidade e transparência são independentes. Uma layer oculta e transparente não é desenhada; quando volta a ser visível, já aparece transparente.
- A recompilação do material (`needsUpdate`) só é pedida quando `transparent` muda.

### Propriedade dos recursos

O `useLoader` do R3F guarda em cache, por URL e durante toda a sessão, o resultado do `GLTFLoader` (cena, geometrias, materiais) e também as falhas. O mesmo objeto é devolvido a todas as montagens da mesma URL, e um `Object3D` só pode ter um pai. Por isso:

| Recurso | Dono | Descarte |
| --- | --- | --- |
| GLTF carregado: cena original, geometrias, materiais originais, texturas | cache do `useLoader` | nenhum: vive a sessão e nunca é alterado. O parser, com a cópia do arquivo, é solto ao fim da leitura |
| Arquivo baixado | cache HTTP do navegador, imutável por um ano | do navegador |
| Download em curso | `AssetLoader` | cancelado quando nenhum asset montado espera por ele ([ADR 0020](./adr/0020-carregamento-cancelavel.md)) |
| Clone do grafo de cena de cada montagem | `AssetModel` (`createAssetInstance`) | coletado com a montagem; geometrias compartilhadas com o cache |
| Clones dos materiais de cada montagem, normais e destacados | `AssetModel` | `material.dispose()` ao desmontar (`disposeAssetInstance`) |
| Programas de GPU | Three.js, por contagem de uso | quando o último material que os usa é descartado; a cena seguinte os recompila (~7 ms) |
| Caixas do clique por geometria | `block-raycast.ts`, em `WeakMap` | com a geometria |
| Decodificador Meshopt | módulo, um por sessão | nenhum: um só WebAssembly, sem workers |
| Contexto WebGL e Canvas | `ExperienceCanvas` | nunca remontados; perdido o contexto, o Three.js o restaura e `context-recovery.ts` pede o quadro que devolve o modelo à tela |

O cache por sessão é uma decisão: nada é despejado dele. Depois de abrir as 32 cenas, ocupa 71 MB de buffers e deixa de crescer ([PERFORMANCE.md](./PERFORMANCE.md#memória)). Despejar por cena trocaria essa memória por novos downloads a cada volta.

- As transformações de material acontecem só nos clones da montagem (`asset-instance.ts`), um por material do arquivo ([ADR 0019](./adr/0019-clique-e-materiais.md)). Duas montagens do mesmo asset são independentes, e o GLB original nunca é alterado. Malhas que compartilhavam um material compartilham o mesmo clone: as 254 regiões do primeiro asset tinham um único material.
- O R3F nunca descarta objetos montados com `<primitive>`, então o descarte dos clones é explícito. `material.dispose()` só libera recursos de GPU: se um efeito rodar de novo em Strict Mode, o material é recompilado no próximo uso.

### Carregamento e falhas

- **Carregando:** o `Suspense` de cada asset não desenha nada, e o fallback informa o Canvas. O Canvas mostra "Carregando modelo 3D…" numa região `role="status"` do DOM, sobre o Canvas.
- **Falha** (recurso inexistente, rede, GLB inválido): cada asset tem um error boundary (`AssetBoundary`) dentro do Canvas. Só aquele asset deixa de ser desenhado; o Canvas, o contexto WebGL, a cena e os demais assets continuam. O DOM mostra "Não foi possível carregar o modelo 3D." e o botão "Tentar novamente".
- **Recuperação:** a nova tentativa remove do cache do `useLoader` as URLs que falharam (`useLoader.clear`, pois o cache guarda o erro) e remonta só os boundaries desses assets (`key` = tentativas do asset), que carregam de novo. Os demais ficam como estão.
- O estado de carregamento (`AssetLoadState`: em carregamento e falhas) é estado transitório do rendering, mantido no `ExperienceCanvas` por um reducer puro, e não entra no Engine.
- O R3F registra erros capturados por boundaries com `reportError`. O console mostra a falha como erro, embora ela tenha sido contida.
- **Sem WebGL:** o Canvas fica dentro de um `WebGLBoundary`. Se o navegador não cria o contexto, uma mensagem com `role="alert"` ocupa o lugar do modelo, e o painel, os textos e a navegação continuam.
- Compressão Meshopt: [ADR 0018](./adr/0018-entrega-comprimida-meshopt.md). Fora de escopo: preload, filas, retry automático, CDN, streaming, Draco, KTX2 e LOD.

### Layers inicialmente ocultas (Bloco 07B.1)

Desde o Bloco 09, as layers internas do corpo humano não começam ocultas: ficam dentro da pele (`enclosedBy`, [ADR 0030](./adr/0030-camadas-envolventes.md)). Desde o Bloco 09.1, nenhuma cena do produto usa `initiallyHidden`; o que segue descreve o contrato. `initiallyTransparent` declara uma layer de contexto, que começa visível e transparente.

`VisualLayer.initiallyHidden` declara uma layer que começa oculta. O `LayerController` a inicia com `visible: false`, e `reset` volta a esse estado. `LayerGroups` recebe as definições da cena e só monta os assets dessa layer enquanto ela está visível: a cena não baixa nem desenha o asset até ser pedido. Ocultar a layer de novo desmonta as montagens (materiais clonados descartados); o GLB continua no cache do `useLoader` por URL e volta sem nova transferência. As demais layers mantêm o comportamento anterior: seguem montadas quando ocultas. O carregamento sob demanda usa o mesmo estado de carregamento e de falha da cena.

## 17.7 Seleção anatômica: picking e destaque

Fluxo implementado (Bloco 02):

```text
SceneDefinition.assets[].objects  { name: "VH_M_spinal_cord", nodeId: "spinal-cord" }   (declaração, §19)
        │ SceneManager → AssetModel (prop objects)
        ▼
createAssetInstance: confere que o objeto existe no arquivo (senão AssetObjectNotFoundError,
                     contida pelo AssetBoundary) e marca o objeto com o nodeId (userData)
        │
clique/toque no Canvas → R3F (onClick, só nas montagens interativas)
        ▼
resolvePick(interseções, isOccluded)  →  BiologicalNodeId | undefined
        ▼
ExperienceCanvas → interaction.onSelect (app) → runtime.selection.select / clearSelection
        ▼
ExperienceSnapshot.selection → ponte → selectionCoverage → selectedNodeIds → setAssetHighlight
```

**Identidade.** O vínculo é por nome do objeto no arquivo, declarado pela cena; o nome nunca é a fonte do conteúdo científico (§11.3). Um clique em qualquer descendente do objeto declarado (ex.: os 30 segmentos da medula, que não são nós do grafo) resolve para o nó do ancestral declarado mais próximo (`boundNodeOf`). O mapeamento é verificado contra o crosswalk oficial do HRA pelo termo UBERON (§7, `src/app/anatomical-scenes.test.ts`).

**Quem é interativo.** Só montagens com objetos declarados, numa cena com a capacidade `select`. A superfície do corpo não é selecionável: o grafo não tem nó de pele, e ligá-la a `human` confundiria a superfície com o organismo. Montagens não interativas ficam fora dos eventos do R3F, que por padrão intersecta os objetos com handlers a cada pressionar, soltar, clique e rolagem (desde o Bloco 07F, só no clique: `canvas/pointer-events.ts`, [ADR 0019](./adr/0019-clique-e-materiais.md)): o raycast contra a superfície (829 mil triângulos) custou 24,6 ms por raio, medido em Node.

**Política de picking** (`src/rendering/selection/resolve-pick.ts`), nas interseções em ordem de distância:

1. objetos efetivamente ocultos (layer invisível, fora do isolamento) são ignorados;
2. montagens de layer transparente são atravessadas: não bloqueiam nem são selecionadas;
3. o primeiro objeto visível e opaco decide: seleciona o nó do objeto declarado, ou nada se o objeto não tem nó;
4. antes de selecionar, `isOccludedOnRay` verifica se uma montagem visível, opaca e não interativa (a superfície opaca) está à frente no mesmo raio. É o único raycast contra essas montagens, uma vez por clique e só quando há candidato.

Consequências: com a superfície opaca, clicar sobre a medula não seleciona nada; com a superfície transparente, seleciona a medula. A interface orienta: "Torne uma camada transparente para selecionar as estruturas que ficam atrás dela" (só em cenas com layers que podem ficar transparentes; o texto não cita a superfície porque o atlas esquelético, Bloco 07B.1, não tem superfície).

**Clique × arraste.** O R3F informa `event.delta` (pixels entre pressionar e soltar). Acima de `CLICK_TOLERANCE_PX = 5`, o gesto é dos controles de câmera e não seleciona. Clique ou toque fora de qualquer objeto interativo (`onPointerMissed`, delta ≤ 2) limpa a seleção. Toque gera os mesmos eventos de ponteiro; não há hover.

**Destaque** (`selection-highlight.ts`, `selection-outline.ts`, `setAssetHighlight`): a cor-base da estrutura vai até o teal do BioScale, e um contorno fino a envolve ([ADR 0028](./adr/0028-destaque-por-cor-e-contorno.md), [ANATOMICAL-HIGHLIGHT.md](./rendering/ANATOMICAL-HIGHLIGHT.md)). Sem pós-processamento e sem dependências novas. Cada montagem tem uma cópia de cada material e uma versão destacada dela; destacar um nó troca o material dos seus objetos ([ADR 0019](./adr/0019-clique-e-materiais.md)). O destaque convive com a transparência da layer. A seleção lógica é de um nó; os nós a destacar são ele ou, num conjunto, as suas partes ([SELECTION-VISUALIZATION.md](./rendering/SELECTION-VISUALIZATION.md)). É estado visual do rendering; não entra no Engine.

**Requisição de frames.** Toda mutação imperativa (transparência, destaque, interatividade, pose) termina em `invalidate()`, porque o Canvas renderiza sob demanda; um teste de fronteira exige isso.

Limites conhecidos: a medula tem ~2 cm de largura e ocupa ~6 px na câmera inicial do corpo inteiro (1440 × 900); aproximar ajuda, e a interface oferece a mesma consulta pelas relações. Não há hover, foco por teclado em objetos 3D, nem seleção de segmentos.

## 17.8 Interface de exploração e créditos

`ExplorationInterface` (`src/app`, Client Component) é o container: lê o snapshot, o grafo, as cenas e o catálogo pela composição da aplicação e entrega modelos prontos (`exploration-view-model.ts`, `scale-navigation.ts`, funções puras) ao `ExplorationPanel` (`src/components/experience`, apresentação, sem acesso ao runtime). O estado da apresentação (aba, painel aberto) é dele e só dele.

A interface fica em volta do modelo ([ADR 0031](./adr/0031-interface-em-volta-do-modelo.md)):

| Peça | Conteúdo | Comandos |
| --- | --- | --- |
| `SystemsPanel`, à esquerda | busca de estruturas; a pele (opaca, transparente, oculta, grau); sistemas ou regiões, com cor, disponibilidade e, ao abrir a linha, opacidade, enquadrar, camadas e estruturas | `layers.*` ([LAYERS.md](./rendering/LAYERS.md)); estrutura → `selection.select`; busca → `experience.enter`, se preciso, e `selection.select` |
| `ExplorationPanel`, à direita | percurso (`aria-current`); estrutura selecionada ou a da cena, com nível, sistema, resumo e função; relações, outras escalas, mais informações, fontes e licença em `details` | Voltar → `experience.back`; Explorar → `experience.enter` (só com cena); Isolar → `layers.isolate`; relação → `selection.select` |
| `ScaleNavigator`, no alto | as sete escalas, a atual e as que têm cena ligada a ela | `experience.enter` |
| `CameraBar`, embaixo | vistas e movimento, aproximar, enquadrar, voltar e restaurar; o que a última ação fez (`role="status"`) | `CameraDirector`; passos → `camera.setPositionAndTarget` (§17.9) |
| `SelectionTag`, junto da estrutura | nome e, se ela tem cena própria, "Ver de perto" | `experience.enter` |

Os créditos vêm por asset do catálogo: título, autoria, publicador, fonte, licença, modificações e avisos.

- **Navegação só pelo ExperienceController.** Estruturas sem cena (sistema nervoso central, encéfalo) são exibidas com "Representação visual ainda não disponível para esta estrutura." e sem botão de explorar; nunca lançam erro.
- **Descida direta e estruturas sem cena própria (Bloco 05).** A seção de navegação oferece "Ver mais de perto: <estrutura>" para a primeira transição declarada que parte da cena atual (§15), no lugar do caso especial corpo → medula; o rótulo não depende de gênero gramatical. Uma estrutura desenhada como objeto da cena atual, mas sem cena própria (ex.: cromatina na cena do núcleo), aparece como `represented`: "Esta estrutura aparece nesta cena, mas ainda não tem cena própria para explorar.", sem ação de exploração.
- **Troca de modelo anatômico (Blocos 07B.1 e 07B.2).** Entre o corpo HRA e os atlas BodyParts3D não há `SceneTransition`: são indivíduos e referenciais diferentes. A navegação oferece atalhos (`describeAnatomicalDestinations`, uma lista derivada das relações declaradas `human has_part skeletal-system`, `human has_part muscular-system` e `muscular-system associated_with skeletal-system`, lidas nos dois sentidos) com rótulos que dizem se o modelo muda: "Explorar atlas esquelético (outro modelo anatômico)", "Explorar atlas muscular (outro modelo anatômico)", "Ir ao corpo humano (outro modelo anatômico)" e, entre os dois atlas, "Ver o atlas muscular (mesmo modelo BodyParts3D)" e "Ver o atlas esquelético (mesmo modelo BodyParts3D)". A entrada usa `experience.enter`, com breadcrumbs, histórico e movimento reduzido como nas demais trocas. [ADR 0011](./adr/0011-exploracao-esqueletica-duas-referencias.md) · [ADR 0012](./adr/0012-atlas-muscular-bodyparts3d.md)
- **Isolar uma layer oculta.** O botão Isolar fica desabilitado numa layer oculta que não está isolada: isolá-la só esconderia as demais (§17.4).
- **Acessibilidade (§28, [ACCESSIBILITY.md](./ACCESSIBILITY.md)).** Cada controle de camada diz no nome a que camada se aplica, começando pelo texto visível ("Visível: Ossos · Crânio"). Se um comando remove ou desabilita o próprio controle, o foco passa ao vizinho ou ao título da estrutura. O conteúdo científico existe no DOM: região `aside` rotulada, seções com títulos, `aria-live="polite"` na estrutura, controles nativos (botões, checkboxes, `details`) operáveis por teclado. Validado com Enter no botão Explorar.
- **Layout.** A partir de 1180 px, um painel de cada lado. Entre 641 e 1179 px, os sistemas ficam atrás de um botão. Até 640 px, uma folha na base com os dois em abas. As medidas estão em `explore-layout.css` e são as da câmera.
- **Créditos** vêm do `AssetDescriptor.credit` (§21), validado pelo catálogo (URLs https, sem campos vazios) e conferido contra `docs/ASSETS.md` por teste.

## 17.9 Controles de exploração 3D

O término de um gesto iniciado antes de uma troca de cena ou modo não consolida
a pose na cena nova, inclusive nos cortes com movimento reduzido. A montagem
do OrbitControls preserva a pose que já veio do CameraAdapter. O controle
manual retorna após o fim da apresentação e do gesto anterior. No Explore móvel, o viewport
3D fica entre o cabeçalho e o painel inferior. O painel da cena do corpo oferece
entrada direta na cena da medula, com a seleção 3D ainda sujeita à oclusão.

`ExplorationControls` (`src/rendering/camera`) usa o `OrbitControls` distribuído com o `three` (nenhuma dependência nova): arrastar gira; rolar ou pinçar aproxima; botão direito ou dois dedos reposicionam. As capacidades da cena habilitam cada gesto (`rotate`, `zoom`).

- **Propriedade (opção A, §17.5).** Durante o gesto, a pose é transitória: o evento `change` só pede frames (`invalidate`). No evento `end`, a pose final vai à aplicação (`onCameraChange`), que a grava com `runtime.camera.setPositionAndTarget`. O Engine nunca é escrito por frame; sem amortecimento nem rotação automática, nada roda por frame.
- **Adoção do estado lógico.** Quando o CameraState muda (gesto consolidado, reset, troca de cena), o CameraAdapter aplica a pose e os controles adotam só o alvo, sem `controls.update()`. A atualização reposicionaria a câmera dentro dos limites ativos e afastaria a câmera renderizada do estado lógico sem consolidá-lo. Antes dessa correção, voltar da cena da medula deixava a câmera a 2,249 SU (3 × 0,7495, o limite da cena anterior) enquanto o estado lógico dizia 3 SU, e o picking errava o alvo; o teste `exploration-controls.test.ts` reproduz a armadilha.
- **Limites** (`exploration-limits.ts`), relativos ao enquadramento da cena (distância d do preset): distância entre 0,15 d e 3 d; alvo a no máximo 0,5 d do alvo do preset, corrigido junto com a câmera para preservar a direção de visão. Configurados antes da adoção do alvo. Um enquadramento além deles os alarga até a pose atual.
- **Interrupção.** Um gesto durante uma interpolação a encerra e começa da pose que está na tela.
- **Alternativa por botões** (`rendering/camera/move-camera.ts`). O painel oferece os mesmos movimentos um passo por vez (15° por giro, 25% por aproximação), pelo teclado ou com um toque, dentro dos mesmos limites dos gestos.
- O OrbitControls é criado, conectado e descartado num único efeito de layout; o restante o configura. A pose aplicada continua sendo a do CameraAdapter.

---

## 17.10 Apresentação das trocas

`ExperienceCanvas` e a máquina pura de apresentação mantêm o grupo visível.
A sequência é aproximação quando prevista, cobertura, montagem do destino,
espera pelos assets e abertura. A subida usa afastamento no destino.
A espera tem limite: depois de 600 ms, a cobertura abre se algum asset já
chegou, e os demais aparecem ao chegar ([ADR 0020](./adr/0020-carregamento-cancelavel.md)).
`TransitionDriver` aplica opacidade e câmera com `useFrame` e aguarda os eventos
de carregamento sem pedir frames continuamente. React recebe as mudanças de
fase e de cena. O status de falha e a nova tentativa permanecem acessíveis
por cima da narrativa.

A cobertura é o próprio Canvas que esmaece: o driver aplica `opacity` ao elemento
que o contém, e a página atrás, com as ondas, continua à vista. Até o Bloco 08B era
uma camada da cor do fundo por cima. A máquina e os tempos não mudaram
([ADR 0024](./adr/0024-fundo-atras-do-canvas.md)).

Durante a troca, a seleção e os gestos manuais ficam suspensos. Um novo destino
antes da cobertura é usado quando o grupo troca. Se o foco da aproximação
deixar de corresponder ao novo destino, a cobertura começa a partir da pose
visual corrente. Retornar à cena ainda visível interpola o retorno à sua pose
lógica. A interpolação entre poses da mesma cena percorre um arco ao redor do
alvo, com distância interpolada. Se o destino mudar durante
o carregamento ou a abertura, a cobertura parte da opacidade atual. Movimento
reduzido troca cena e pose por corte, inclusive ao ser ativado em uma transição
em curso. O Canvas e o contexto WebGL persistem.

# 18. Scene Manager

O SceneManager é responsável pela cena ativa.

```text
SceneManager
│
├── AnatomyScene
├── HistologyScene
├── CellularScene
└── MolecularScene
```

Isso não significa quatro Canvas diferentes.

Todos utilizarão o mesmo renderer.

O SceneManager (`src/rendering/scenes/scene-manager.tsx`) monta a composição visual da cena ativa dentro do Canvas persistente:

- Recebe `scene: SceneDefinition | undefined`, `layers: LayerControllerState`, o catálogo de assets (§17.4) e o acompanhamento de carregamento do Canvas (§17.6). Não recebe runtime, SceneRegistry, BiologicalGraph, NavigationController nem a composição da aplicação, e não consulta `src/app`.
- Sem cena, não monta assets. A retenção de uma cena anterior durante as trocas pertence à apresentação (§17.10).
- Com cena, monta um grupo identificado por `scene.nodeId` (a key do elemento raiz faz a subárvore ser remontada quando a cena muda). Resolve cada `SceneAsset` no catálogo (`resolveSceneAssets`, na ordem da cena; um asset ausente lança erro, pois a composição já o teria rejeitado), monta os assets sem layer diretamente no grupo da cena, sempre opacos, e entrega os demais aos `LayerGroups`, que os montam no grupo da sua layer.
- Carregar, interpretar a transparência e conter falhas é responsabilidade do `AssetModel` (`src/rendering/assets/asset-model.tsx`), não do SceneManager, que também não aplica visibilidade.
- Não interpreta `camera` nem `capabilities` da cena: a câmera chega ao Canvas pelo estado lógico (§17.5).
- A dessincronização entre cena e layers por navegação direta foi eliminada na origem: o runtime não expõe mais operações que troquem a cena fora do ExperienceController (§11.4). O SceneManager continua consumidor declarativo e não corrige estados recebidos.

---

# 19. Scene Definition

```ts
type Vec3 = readonly [number, number, number]

interface SceneObject {
  name: string   // nome do objeto no arquivo do asset (ex.: "VH_M_spinal_cord")
  nodeId: string // BiologicalNode que o objeto representa nesta cena
}

interface SceneAsset extends AssetReference {
  layerId?: string // VisualLayer desta cena; ausente = conteúdo base
  objects?: SceneObject[] // objetos selecionáveis do asset nesta cena (§17.7)
}

interface SceneDefinition {
  nodeId: string

  assets: SceneAsset[]
  representation: SceneRepresentation // origem e unidade da representação (§16)

  camera: {
    position: Vec3 // Scene Units (§11.2)
    target: Vec3
    fieldOfView?: number // graus, vertical
  }

  layers: { id: string; label: string }[]

  // SceneRepresentation: medida ({ kind, sceneUnit, origin }), estrutura
  // molecular experimental ({ kind: "molecular-structure", sceneUnit,
  // origin, note? }) ou esquemática ({ kind: "schematic", note? }), §16

  capabilities: (
    | "rotate"
    | "zoom"
    | "select"
    | "isolate"
    | "transparent"
    | "explode"
  )[]
}
```

Assim, comportamento e conteúdo ficam desacoplados.

`BiologicalNode` descreve o que a estrutura é; `SceneDefinition` descreve como ela participa da experiência; a Asset Layer resolve os recursos; a Rendering Layer os renderiza. A definição é declarativa e serializável: sem objetos de renderização, funções ou parâmetros de animação.

`assets` é a composição visual da cena: os assets que dela participam e a layer de cada um. Não é lista de preload, cache nem catálogo.

- `AssetReference` (`{ assetId }`) é só a identidade lógica e opaca de um asset: sem layer, URL, caminho, formato ou metadados de carregamento. `assetId` não é o id de um BiologicalNode nem de uma layer.
- `SceneAsset` é a entrada do asset **nesta cena**: a identidade mais, opcionalmente, o `layerId` de uma VisualLayer da cena. O pertencimento a uma layer é propriedade da composição da cena, não do asset.
- Cada asset pertence a no máximo uma layer da cena. Sem `layerId`, o asset é conteúdo base da cena, fora das layers controláveis; isso não significa layer invisível, padrão, carregamento nem erro.
- `VisualLayer` é um agrupamento lógico de visibilidade dentro da cena; o LayerController mantém o estado de runtime dessas layers e desconhece assets.
- O SceneRegistry garante que cada `assetId` aparece uma única vez por cena (duas entradas iguais são inválidas mesmo em layers diferentes) e que todo `layerId` declarado existe em `layers`; os problemas são reportados, na ordem da cena, junto com os demais pelo `SceneRegistryValidationError`.
- `objects` declara quais objetos do arquivo representam quais BiologicalNodes **nesta cena** e, portanto, são selecionáveis (§17.7). O mesmo asset pode ter objetos diferentes em cenas diferentes. O SceneRegistry valida nome não vazio, nome único por asset e nó existente no grafo (`empty_object_name`, `duplicate_object`, `unknown_object_node`); a existência do nome no arquivo é verificada pelo rendering ao montar o asset (o registro não lê arquivos) e, para os assets da aplicação, por teste com os arquivos reais.

Autoridades: identidade científica → BiologicalNode / BiologicalGraph; composição da cena, pertencimento a layers e objetos selecionáveis → SceneDefinition; estado de runtime das layers → LayerController. A descrição técnica de cada recurso pertence ao catálogo de assets (§21), e o carregamento ao rendering. Ainda futuros: cache próprio, LOD e preload.

Há no máximo uma cena por nó, e toda cena aponta para um nó existente. Um nó pode existir sem cena: o grafo pode conter conhecimento que ainda não possui experiência visual.

`SceneAsset` não tem transformação: cada asset está no referencial da própria cena. Por isso o núcleo desenhado na cena do corpo celular e os arquivos da cena do núcleo são assets distintos, gerados com o mesmo perfil de forma ([ADR 0007](./adr/0007-representacao-intracelular-esquematica.md)).

As capacidades vêm das interações do MVP (§30) e dos controles de camadas (§13). Ações narrativas próprias de uma estrutura (ex.: revelar cromatina) não são capacidades genéricas.

Ainda não fazem parte do contrato, até existirem assets e decisões visuais que os definam:

- configuração de exploded view (§14);
- parâmetros de animação: as trocas usam o contrato separado `SceneTransition` (§15).

---

# 20. Asset Architecture

```text
/assets

├── anatomy
│   ├── body
│   ├── nervous-system
│   ├── brain
│   └── heart
│
├── histology
│   ├── nervous-tissue
│   └── cardiac-tissue
│
├── cellular
│   ├── neuron
│   ├── cardiomyocyte
│   ├── nucleus
│   └── mitochondria
│
└── molecular
    ├── chromosome
    ├── dna
    └── proteins
```

A árvore acima ilustra apenas a organização de arquivos. Ela não define identidade: um `assetId` é uma identidade visual lógica, independente do id de um BiologicalNode e de uma layer, e uma mesma estrutura pode ter várias representações. A organização definitiva dos arquivos ainda não foi definida; a localização de cada recurso é declarada no catálogo de assets (§21), não derivada de ids. Os arquivos servidos ficam em `public/assets/models/`, com versão no nome (ex.: `anatomy/human/human-body-surface.v2.glb`); proveniência e licença de cada um ficam em `docs/ASSETS.md`. Só arquivos com licença confirmada são versionados; cópias locais sem autorização de distribuição ficam no `.gitignore` e fora do catálogo.

Formatos preferenciais:

```text
GLB
GLTF
KTX2
WebP / AVIF
```

Assets deverão ser otimizados para WebGL.

---

# 21. Asset Metadata

Um asset visual não é conhecimento científico.

Portanto:

```text
brain.glb
```

não deverá conter toda a lógica referente ao cérebro.

O relacionamento ocorre pela composição da cena, não pelo nó nem pelo arquivo:

```text
BiologicalNode ◄── SceneDefinition (nodeId)
                        │ assets: { assetId, layerId? }
                        ▼
                   Asset ID (identidade lógica)
                        ▼
                   catálogo de assets → AssetDescriptor → arquivo (ex.: brain.glb)
```

O BiologicalNode não conhece seus assets, e o asset não conhece o BiologicalNode. Essa separação permite trocar o modelo 3D sem alterar o conteúdo científico.

O catálogo de assets (`src/assets/registry/asset-catalog.ts`) é somente leitura e tem uma única responsabilidade: `assetId → AssetDescriptor`.

```ts
interface AssetDescriptor extends AssetReference {
  source: string // localização do recurso
  format: "glb"  // como o rendering deve interpretá-lo
  credit: AssetCredit // atribuição exibida na interface (§17.8)
}

interface AssetCredit {
  title: string
  creators: string[]
  publisher: string
  source: { label: string; url: string }  // ex.: DOI
  license: { label: string; url: string }
  modifications: string[] // vazio = arquivo original
  notices: string[]       // ex.: aviso exigido pela NLM
}
```

O crédito é obrigatório: o catálogo rejeita (`invalid_credit`, com o campo) URLs que não sejam https e textos vazios, e congela o crédito com o descritor. É metadado de distribuição do recurso, não conteúdo científico.

- O `AssetDescriptor` é a descrição estática do recurso, sem tipos de Three.js/R3F. O `source` é declarado explicitamente; nunca é derivado de `assetId` ou de ids biológicos.
- O catálogo valida IDs únicos e formatos conhecidos (`AssetCatalogValidationError`), copia e congela as descrições e devolve sempre a mesma referência armazenada. Não tem operações de mutação.
- Não é loader, cache, hook React, estado de runtime, gerenciador de preload nem o SceneRegistry.
- A camada `assets` depende apenas de tipos compartilhados (`src/types`); não conhece biology, content, experience, rendering nem app, e o Experience Engine não a importa.

Responsabilidades: SceneDefinition → composição visual da cena; catálogo de assets → identidade e descrição técnica dos recursos; rendering → carregamento e representação; SceneManager → montagem da composição da cena ativa; LayerController → estado de visibilidade em runtime.

### Assets atuais

A superfície e a medula do Human Reference Atlas (HuBMAP), CC BY 4.0, compartilham o referencial nativo. A transformação relativa é identidade segundo os posicionamentos do HRA. A documentação de proveniência cobre a preparação destes arquivos, do esquema original e da reconstrução celular. [ASSETS.md](./ASSETS.md)

| assetId | Arquivo | Conteúdo | Tamanho | Cenas |
| --- | --- | --- | --- | --- |
| `human-body-surface` | `human-body-surface.v3.glb` | superfície do corpo, 1 malha, 373.132 triângulos | 8,96 MB | `human` (layer `surface`) |
| `human-spinal-cord` | `human-spinal-cord.v1.glb` | medula espinal, 30 segmentos, 16.358 triângulos, arquivo oficial sem modificação | 0,49 MB | `human` (layer `central-nervous-system`) e `spinal-cord` (conteúdo base) |
| `nervous-tissue-neurons`, `nervous-tissue-glia`, `nervous-tissue-axons` | três GLBs `*.schematic.v1.glb` | composição procedural fora de escala | 0,43 MB no conjunto | `nervous-tissue` |
| `rat-spinal-motoneuron` | `rat-spinal-motoneuron-nmo32021.v1.glb` | soma, dendritos e axônio incompleto de um espécime Wistar, NMO_32021 | 2,63 MB | `neuron` |
| `neuronal-soma-surface`, `-processes`, `-nucleus`, `-rough-er`, `-golgi`, `-mitochondria` | seis GLBs `neuronal-soma-*.schematic.v1.glb` | esquema original do corpo celular com corte frontal: membrana, início de dendritos e axônio, núcleo, RE rugoso (Nissl), Golgi e mitocôndrias; 62.478 triângulos, 10 draw calls | 1,59 MB no conjunto | `neuronal-cell-body` (layers `surface`, `nucleus`, `rough-er`, `golgi`, `mitochondria`) |
| `nucleus-envelope`, `nucleus-chromatin`, `nucleus-nucleolus` | três GLBs `nucleus-*.schematic.v1.glb` | esquema original do núcleo em intérfase com corte frontal: membranas nucleares, 115 poros, cromatina descondensada e nucléolo; 111.308 triângulos, 6 draw calls | 2,77 MB no conjunto | `nucleus` (layers `envelope`, `chromatin`, `nucleolus`) |
| `interphase-chromatin` | `interphase-chromatin.schematic.v1.glb` | recorte ilustrativo do nucleoplasma com cinco territórios, cada um uma fibra contínua de cromatina descondensada; 33.660 triângulos, 5 draw calls | 0,81 MB | `chromatin` |
| `condensed-chromosome` | `condensed-chromosome.schematic.v1.glb` | cromossomo replicado e condensado: duas cromátides-irmãs de fibra enrolada, constrição no centrômero; 25.032 triângulos, 2 draw calls | 0,61 MB | `chromosome` |
| `nucleosome-1kx5-dna`, `nucleosome-1kx5-histones` | `nucleosome-1kx5-dna.v1.glb`, `nucleosome-1kx5-histones.v1.glb` | partícula central do nucleossomo, PDB 1KX5 (CC0 1.0): DNA de 147 pb (tubos pelos C4′, bases) e octâmero de histonas (tubos pelos Cα, duas cadeias por histona); 111.492 triângulos, 11 draw calls | 3,11 MB no conjunto | `nucleosome` (layers `dna`, `histones`) |
| `dna-355d-strand-a`, `dna-355d-strand-b` | `dna-355d-strand-a.v1.glb`, `dna-355d-strand-b.v1.glb` | dodecâmero de DNA B, PDB 355D (CC0 1.0), uma fita por arquivo: ligações covalentes do esqueleto, fósforos, anéis do açúcar e das bases; 19.496 triângulos, 12 draw calls | 0,57 MB no conjunto | `dna` (layers `strand-a`, `strand-b`) |

Os esquemas intracelulares (Bloco 05) são gerados por `scripts/assets/generate-subcellular-schematic.mjs`, reproduzíveis byte a byte, e validados pelo Khronos glTF-Validator sem erros, avisos, infos ou hints. As câmeras foram calibradas pelas caixas reais: corpo celular (membrana, núcleo e organelas; os prolongamentos truncados podem sair do quadro) a 7,6 SU e núcleo a 6,8 SU, com ocupação vertical limitada pela largura de um celular em retrato (`anatomical-scenes.test.ts`).

As estruturas moleculares (Bloco 06B) são geradas por `scripts/assets/prepare-molecular-structure.mjs` a partir dos arquivos versionados do wwPDB, conferidos por SHA-256, com hashes de saída no manifesto `scripts/assets/molecular-assets.mjs`; Khronos sem erros, avisos, infos ou hints. Câmeras: nucleossomo quase de frente para a superhélice a 37 SU (as caudas das histonas alargam a caixa; em retrato, a largura limita a altura ocupada) e DNA com a hélice vertical a 8 SU ([ADR 0008](./adr/0008-estruturas-moleculares-experimentais.md)).

O encéfalo do HRA não foi integrado: licenciamento incerto (`docs/ASSETS.md`, "Encéfalo"). Por isso não há cenas `central-nervous-system` nem `brain`; os nós existem no grafo e aparecem na interface só como informação.

### `human-body-surface` (v3)

- Superfície externa do corpo humano inteiro: "3D Reference Organ for Skin, Male v1.4" do Human Reference Atlas (HuBMAP), derivada do Visible Human Male, licenciada sob CC BY 4.0. Proveniência, preparação reprodutível, hashes, atribuição e comparação de fontes estão em `docs/ASSETS.md`.
- GLB estático com 1 malha, 186.568 vértices, 373.132 triângulos e o material neutro opaco de face única da v2. A geometria foi simplificada com o `gltfpack`, sem quantização (§26).
- Transformação nativa preservada: +Y para cima, frente voltada para +Z, origem no centro do corpo, altura 1,824 SU, largura 1,043 SU (braços abduzidos), profundidade 0,326 SU. O grafo do HRA declara essas dimensões em milímetros (× 1000). Nenhuma normalização de escala, rotação ou posição é aplicada, o que preserva o alinhamento futuro com outros órgãos de referência do HRA.
- A cena `human` declara o asset `human-body-surface` na layer `surface`. A URL v3 é resolvida pelo catálogo. A v2 é a entrada de reprodução e mantém os bytes da sua URL imutável.
- Câmera da cena calibrada pelo asset: alvo no centro, de frente, a 3 SU, fov 50. Em Explore, a distância e o alvo são ajustados à área útil ([INTELLIGENT-FRAMING.md](./rendering/INTELLIGENT-FRAMING.md)); com o preset, o corpo ocupa ~69% da altura do viewport e cabe com margem em 390 × 844 (`src/app/anatomical-scenes.test.ts`, com o arquivo real carregado pelo `GLTFLoader`).
- Carregamento, transparência, falha e descarte: §17.6.
- Não é selecionável (§17.7).
- O asset anterior (v1, Z-Anatomy) saiu do catálogo; o arquivo existe só como cópia local ignorada pelo Git, com licença parcialmente confirmada (`docs/ASSETS.md`).

### `human-spinal-cord` (v1)

- "3D Reference Organ for Spinal Cord, Male v1.1" do HRA, CC BY 4.0, servido byte a byte como publicado (material amarelo opaco do HRA, cores por vértice). Raiz `VH_M_spinal_cord` com 30 segmentos (C1–S5); 30 draw calls.
- Na cena `human`, fica dentro do corpo, posterior ao centro, de y = 0,284 a 0,750 SU, na layer "Sistema nervoso central (medula espinal)", visível apenas com a superfície transparente ou oculta.
- Cena `spinal-cord`: vista anterolateral esquerda a 0,75 SU do centro da caixa envolvente, na horizontal; enquadramento verificado em 1440 × 900 e 390 × 844.
- Objeto selecionável `VH_M_spinal_cord` → nó `spinal-cord` nas duas cenas, conforme o crosswalk oficial (`UBERON:0002240`).

Em aberto: fonte licenciável para o encéfalo e escolha do sexo do modelo de referência.

---

### Fundação para a expansão anatômica (Bloco 07A)

A próxima composição do corpo prioriza conjuntos HRA do mesmo referencial
masculino, com licença por objeto, placements verificados e nomes estáveis no
crosswalk. A prova local da pelve v1.3 usou o Canvas, a seleção por ancestral
semântico e as layers existentes. O isolamento continua por layer. Grades de
particionamento, seleção e cache para conjuntos maiores dependem de perfil
medido antes de alterar os contratos. O inventário de pesquisa é separado do
AssetCatalog. [Fundação anatômica](./anatomy/FOUNDATION.md) · [ADR 0010](./adr/0010-fundacao-expansao-anatomica.md)

### Exploração esquelética (Bloco 07B.1)

- **Corpo humano.** Na cena `human`, pelve v1.3, joelhos v1.2 e discos intervertebrais v1.0 compartilham o referencial da pele e da medula HRA. As camadas internas começam ligadas em Explorar. Enquanto a pele estiver opaca, ela impede o desenho e a seleção dessas estruturas. A jornada define a composição de cada etapa. O crosswalk oficial identifica pelve, sacro, cóccix, ílio, púbis e ísquio, além de joelho, fêmur, tíbia, fíbula e patela de cada lado e dos 22 discos.
- **Seleção dos discos.** A malha de cada disco mantém seu ID de nível. Os 21 núcleos pulposos selecionam o conjunto `intervertebral-disks` (UBERON:0001066). Na [fonte HRA v1.0](https://doi.org/10.48539/HBM747.XJJX.236), para 20 dos 21 núcleos, o disco de centro mais próximo no eixo Y tem rótulo diferente do indicado no nome da malha. A triagem usou centros de caixas delimitadoras. O núcleo rotulado C3 tem centro em 719,78 mm, o disco C2 em 719,31 mm e o disco C3 em 700,66 mm. Essa proximidade sinaliza uma divergência e não autoriza reatribuir níveis. O inventário mantém os nomes de origem para rastreabilidade.
- **Atlas.** Cena `skeletal-system`, só em exploração: 198 ossos do BodyParts3D 4.0 em nove GLBs regionais e nove layers (crânio, coluna, caixa torácica, cintura escapular, pelve óssea, braços e antebraços, mãos, coxas e pernas, pés). Uma malha por osso, todas selecionáveis; câmera de frente a 2,5 SU, alvo na meia altura (0,783 SU). Faltam o cóccix, o hioide e os ossículos da audição.
- **Sem sobreposição.** As duas referências nunca são compostas na mesma cena (ADR 0010, critério 3; [ADR 0011](./adr/0011-exploracao-esqueletica-duas-referencias.md)).
- **Custo medido** (produção, RTX 3050 física, 1440 × 900): corpo como antes, 31 draw calls; com pelve e joelhos, 85; com os discos, 128 (780 mil triângulos); atlas, 198 draw calls, 511 mil triângulos, 198 materiais e 1 programa; 0 quadros em repouso em todos os casos. Proveniência, hashes e transferências em `docs/ASSETS.md`.

### Exploração muscular (Bloco 07B.2)

- **Atlas.** Cena `muscular-system`, só em exploração: 398 estruturas do BodyParts3D 4.0 (326 músculos contados; cabeças, porções, conjuntos e tendões não contam como músculos), em 15 GLBs e 15 layers. É o mesmo modelo de corpo inteiro e o mesmo referencial do atlas esquelético, verificado pelos vértices idênticos dos ossos nos dois arquivos da distribuição. Uma malha por conceito FMA mais específico; cabeças e porções são partes do músculo no grafo. Câmera de frente a 2,4 SU do alvo, na meia altura (0,732 SU).
- **Profundidade.** Antebraço (superficiais × profundos) e dorso (extrínsecos; pós-vertebrais superficiais e intermediários; profundos) seguem a classificação do FMA, em layers próprias. Revelar as estruturas profundas usa a visibilidade, a transparência e o isolamento existentes. Não há segundo estado de camadas.
- **Carga sob demanda (até o Bloco 09).** Cabeça, dorso profundo, parede torácica e antebraço profundo são `initiallyHidden` (§17.6): a carga inicial transfere 23,5 MB (11 GLBs) em vez de 43,8 MB.
- **Custo medido** (produção, RTX 3050 física, 1440 × 900):

  | Atlas | Draws | Triângulos | Quadros/s | CPU de `gl.render` p95 |
  | --- | ---: | ---: | ---: | ---: |
  | esquelético | 198 | 0,51 mi | 127 | 1,1 ms |
  | muscular, layers iniciais | 302 | 1,32 mi | 123 | 2,0 ms |
  | muscular, todas as layers | 398 | 2,41 mi | 122 | 2,2 ms |

  O raycast de picking tem mediana de 1,6 a 2,5 ms. Não há quadros em repouso. [ADR 0012](./adr/0012-atlas-muscular-bodyparts3d.md)

### Composição musculoesquelética (Bloco 07B.3)

A rota `/explore/musculoskeletal-system` reúne os dois atlas BodyParts3D no
mesmo referencial e reutiliza seus 24 descritores. As três jornadas mantêm o
percurso anterior. Os grupos opcionais de `SceneDefinition` organizam
operações coletivas por sistema e região. O LayerController possui a
visibilidade, a transparência e o isolamento em um único snapshot, e o
renderer deriva dele a visibilidade efetiva. A seleção 3D segue a primeira
superfície opaca. O seletor textual oferece consulta às estruturas de uma
camada exibida. A troca de composição usa o Experience Engine e comunica
quando o referencial muda para HRA. [ADR 0013](./adr/0013-composicao-musculoesqueletica.md)

# 22. Scientific Content Layer

Conteúdo educacional deverá permanecer separado dos componentes React.

Exemplo:

```ts
interface EducationalContent {
  summary: string

  function?: string

  characteristics?: string[]

  curiosities?: string[]

  relatedConcepts?: string[]

  sources: ScientificReference[]

  reviewStatus:
    | "draft"
    | "pending_review"
    | "approved"
}

interface ScientificReference {
  id: string

  citation: string

  url?: string

  doi?: string

  accessedOn?: string // ISO 8601, YYYY-MM-DD
}
```

Todo conteúdo científico deverá possuir referências.

`EducationalContent` é a única fonte de texto científico de um nó.

Fontes web deverão registrar a data de acesso em `accessedOn`.

---

# 23. Scientific Validation

Como o BioScale é uma plataforma educacional, precisão científica deverá ser requisito funcional.

Fluxo recomendado:

```text
Content Creation
      ↓
Scientific Sources
      ↓
Biological Review
      ↓
Approved Content
      ↓
Production
```

O estado do conteúdo é representado por `reviewStatus`:

```text
draft           em elaboração
pending_review  fundamentado em fontes, aguardando revisão biológica
approved        revisado e aprovado para produção
```

Conteúdo não revisado por especialista não deverá ser marcado como `approved`.

Conteúdo visual também deverá ser validado.

Uma estrutura visualmente bonita, porém biologicamente incorreta, não deverá ser considerada pronta.

---

# 24. Navegação

O usuário deverá sempre saber onde está.

Exemplo:

```text
Human Body
   /
Nervous System
   /
Brain
   /
Nervous Tissue
   /
Neuron
   /
Nucleus
```

Breadcrumb:

```text
Body › Brain › Nervous Tissue › Neuron › Nucleus
```

O usuário poderá retornar para qualquer ponto anterior.

---

# 25. Deep Linking

O App Router gera páginas estáticas para `/explore/human`, `/explore/spinal-cord`,
`/explore/nervous-tissue`, `/explore/neuron`, `/explore/neuronal-cell-body`,
`/explore/nucleus`, `/explore/chromatin`, `/explore/chromosome`,
`/explore/nucleosome`, `/explore/dna`, as demais cenas e `/guided/do-corpo-ao-dna`.
Duas rotas antigas, `/guided/do-corpo-ao-neuronio` e `/guided/do-neuronio-ao-nucleo`,
abrem a mesma jornada na etapa em que começavam.
O cabeçalho de cada página de Explore (e da raiz) tem um link para a jornada.
A raiz abre Explore no corpo. Nós sem cena, nós desconhecidos e jornadas
desconhecidas retornam 404. O layout raiz mantém o Provider e o Canvas.
Um deep link de Explore inicializa o nó diretamente, com percurso vazio.
Em navegação no cliente, `navigateTo` reconcilia a URL pelo
`ExperienceController`. Passos internos de Explore fazem push da URL.

O histórico do navegador registra endereços e o Engine guarda o percurso
semântico da sessão. Voltar ou avançar pelo navegador reaplica a URL, retornando
ao breadcrumb mais recente daquele nó quando ele já estiver no percurso, ou
entrando no destino. Voltar e clicar num breadcrumb da experiência aplicam a
operação do Engine e refletem a cena resultante na URL. Seleção, pose e layers
permanecem no runtime.

Guided usa `#<stepId>`. O fragmento válido aplica a etapa na entrada do
cliente. Na entrada, um fragmento inválido usa o início da jornada. A rolagem
atualiza o fragmento com `replaceState`, enquanto links de etapa usam âncoras
nativas. [ADR 0005](./adr/0005-rotas-e-percurso.md)

Cada estrutura explorável deverá possuir URL própria.

Exemplo:

```text
/explore/human
/explore/brain
/explore/neuron
/explore/nucleus
/explore/dna
```

Posteriormente:

```text
/explore/neuron/synapse
```

Isso permite:

- compartilhar estruturas;
- indexação;
- bookmarks;
- material educacional;
- retorno direto a experiências.

---

# 26. Performance

Performance será requisito arquitetural.

Modelos anatômicos podem possuir milhares de estruturas e milhões de polígonos.

Estratégias previstas:

```text
Lazy Loading
LOD
Geometry Merging
Instancing
Texture Compression
Mesh Compression
Asset Streaming
Frustum Culling
Selective Loading
```

Não carregar:

```text
Body
+ Brain
+ Neuron
+ Nucleus
+ Chromosome
+ DNA
```

simultaneamente sem necessidade.

Carregar apenas o necessário para a experiência atual e preparar antecipadamente a próxima transição quando apropriado.

As estratégias adotadas, rejeitadas e medidas no Bloco 07F, com os orçamentos em vigor, estão em [PERFORMANCE.md](./PERFORMANCE.md). As seções abaixo guardam as medições históricas.

### Baseline medida (2026-12-07)

Primeira referência para os próximos milestones de performance. Não é meta. Medida com Chrome 158 headless, WebGL por SwiftShader (software) e servidor local, então tempos de rede e de GPU não representam dispositivos reais.

| Item | Valor medido |
| --- | --- |
| GLB `human-body-surface.v2.glb` | 19.902.280 bytes; 11,67 MB transferidos com a compressão do servidor (dev e `next start`) |
| Geometria por frame | 1 draw call, 829.184 triângulos, 414.594 vértices |
| Buffers de geometria | 19,9 MB de vértices e índices (chunk BIN), enviados uma vez à GPU |
| Download do GLB em localhost | 538 a 610 ms (Resource Timing), em desenvolvimento e produção |
| Contextos WebGL | 1, sem perda de contexto, ao trocar câmera, layers, reentrar na cena e falhar/recuperar asset |
| Heap JS após carregar (produção) | 63 MB em desktop, 70 MB em mobile emulado (`performance.memory`) |
| Canvas mobile 390 × 844 @3x | 780 × 1688 (DPR limitado a 2 pelo R3F) |
| Scroll horizontal | nenhum em 1440 × 900 e 390 × 844 |

Não medido, por limitação do ambiente: FPS e tempo de frame em GPU real, memória de GPU, tempo de carregamento em rede móvel real.

Riscos registrados naquela data: o asset tem 19,9 MB e ~830 mil triângulos, e o `frameloop` padrão do R3F redesenhava continuamente mesmo com a cena parada. Os dois últimos itens foram tratados no Bloco 02 (abaixo).

### Renderização sob demanda e cache (Bloco 02)

- **`frameloop="demand"`.** O Canvas só desenha quando algo pede: cada mutação imperativa do rendering (pose, transparência, destaque, interatividade, montagem de asset) chama `invalidate()`, e o OrbitControls pede frames durante o gesto. Um teste de fronteira exige `frameloop="demand"` e `invalidate()` em todo arquivo que muta objetos Three.
- **Cache HTTP imutável** para `/assets/models/:path*`: `Cache-Control: public, max-age=31536000, immutable` (`next.config.ts`). Seguro porque os nomes são versionados e um arquivo nunca muda sob o mesmo nome (`docs/ASSETS.md`); um teste exige nome `.vN.glb` para todo asset do catálogo. Respostas de erro (404) continuam `no-cache`.

### Baseline medida (2026-12-08, Bloco 02)

Mesmo ambiente: Chrome 158 headless, **WebGL por software (SwiftShader)**, servidor local (`next dev` e `next start`), eventos de entrada reais pelo DevTools Protocol. Tempos de frame e de evento refletem a CPU rasterizando, não uma GPU; servem para comparação relativa e para verificar comportamento, não como desempenho de dispositivo.

| Item | Valor medido |
| --- | --- |
| Draw calls por frame | 31 na cena `human` (1 superfície + 30 segmentos da medula); 30 na cena `spinal-cord` |
| Triângulos | 845.542 na cena `human`; 16.358 na cena `spinal-cord` |
| GLB da medula | 490.652 bytes; 241.113 transferidos com compressão; 18 a 21 ms em localhost |
| GLB da superfície | 11.665.318 bytes transferidos; 672 a 722 ms em localhost |
| Recarga da página (produção) | os dois GLBs vêm do cache de disco, 0 bytes transferidos; superfície em 73 ms |
| Frames com a cena parada | 0 a 1 em 2 s, inclusive após selecionar, tornar transparente e trocar de cena |
| Frames durante um arraste | 9 para 8 movimentos do ponteiro; 0 depois do fim do gesto |
| Contextos WebGL | 1, sem perda, ao selecionar, girar, aproximar, restaurar, entrar, voltar, usar o percurso e falhar/recuperar um asset |
| Processamento do clique (Event Timing) | 1 a 11 ms no handler; duração total do evento de 56 a 448 ms, dominada pelo frame seguinte em software |
| Raycast contra a superfície | 24,6 ms por raio em Node (motivou a política de §17.7: a superfície só é testada uma vez por clique e só se houver candidato) |
| Página pronta (navegação → todos os assets desenhados) | 1,35 s em produção; 1,7 a 1,9 s em desenvolvimento |
| Heap JS | 68 MB em produção (desktop), 69 MB (mobile emulado) |
| Scroll horizontal | nenhum em 1440 × 900 e 390 × 844 |

Riscos que permanecem: a superfície continua com 19,9 MB e ~830 mil triângulos e é o item dominante de rede e memória (só é montada na cena `human`, mas o resultado carregado fica no cache do loader durante a sessão, §17.6); a medula usa 30 draw calls (os segmentos são objetos separados no arquivo, úteis para seleção futura por segmento); a transparência de uma malha única sem ordenação de profundidade escurece as regiões em que a superfície se sobrepõe a si mesma (braços sobre o tronco em vistas laterais). Simplificação e compressão da superfície ficam para um milestone de performance com medição em dispositivos reais.

---

### Superfície simplificada (Bloco 03, 2026-12-08)

| Medida | v2 | v3 |
| --- | ---: | ---: |
| Arquivo GLB | 19.902.280 B | 8.957.028 B |
| Transferência HTTP a frio (desenvolvimento) | 11.665.318 B | 5.320.284 B |
| Download em localhost | 502 ms | 301 ms |
| Triângulos da superfície | 829.184 | 373.132 |
| Vértices da superfície | 414.594 | 186.568 |
| Buffers da superfície | 19.900.464 B | 8.955.216 B |
| Draw calls da cena do corpo | 31 | 31 |
| Heap JS após cenário de Explore | 61 MiB | 42 MiB |

A variante v3 é uma simplificação conservadora sem quantização. Foram
comparados GLBs Meshopt com e sem quantização. Sem quantização, a variante
Meshopt preservou a contagem de triângulos e atingiu 6,69 MB com gzip.
A variante com quantização chegou a 2,18 MB, mantendo a contagem e exigindo
desquantização. Draco exige um decodificador adicional no GLTFLoader e o seu
custo não foi medido. A v3 reduz o peso da transferência e a geometria com o
GLTFLoader já instalado. Continua com o cache por URL vigente e a montagem
seletiva por cena.

Todos os vértices e um centroide a cada quatro faces foram comparados com a
superfície de destino via BVH, nos dois sentidos. O maior desvio amostral foi
0,383 mm, com P99 de 0,123 mm no sentido v2 → v3. No sentido inverso, máximo
0,266 mm e P99 de 0,081 mm. A maior variação dos limites foi 0,027 mm. A
comparação visual e o teste de oclusão e picking confirmaram o enquadramento e
o acesso às estruturas internas quando a pele está transparente.

Tempos e heap são de uma execução fria por variante, em Chrome headless com
SwiftShader, 1440 × 900 e servidor local. A leitura de heap mede a sessão,
não a memória de GPU. O tempo total observado até a página ficar pronta
variou de 2.054 ms (v2) para 2.141 ms (v3). FPS e comportamento em GPU física
permanecem sem medição. [Procedência e reprodução da v3](./ASSETS.md#human-body-surface-v3-em-uso)

---

### Cenas subcelulares (Bloco 05, 2026-12-08)

Servidor de produção local (`next start` num clone limpo), Chrome headless
com aceleração de hardware, WebGL 2.0 via ANGLE D3D11 e GPU física NVIDIA
GeForce RTX 3050 Laptop, 1440 × 900. As quatro cenas anteriores mantêm os
números do Bloco 04.

| Cena | Draw calls | Triângulos | GLBs (bytes) | Transferido a frio (gzip) |
| --- | ---: | ---: | ---: | ---: |
| Corpo | 31 | 389.490 | — | — |
| Medula | 30 | 16.358 | — | — |
| Tecido | 4 | 15.860 | — | — |
| Neurônio | 3 | 106.596 | — | — |
| Corpo celular | 10 | 62.478 | 1.587.368 | 872.253 |
| Núcleo | 6 | 111.308 | 2.767.288 | 1.566.346 |

- Carga direta a frio: corpo celular pronto em 987 ms e núcleo em 689 ms
  (navegação → assets desenhados, localhost). Cada GLB novo levou 4 a 53 ms
  (Resource Timing). Decodificação pelo `GLTFLoader` em Node, mediana de oito
  amostras após aquecimento: 0,18 a 1,36 ms por arquivo.
- **20 ciclos completos pelas seis cenas** (120 trocas pelos botões "Ver mais
  de perto" e pelo percurso): um Canvas, um contexto, nenhuma perda, 0 frames
  em 2 s de repouso. O renderer estabiliza em 54 geometrias (a soma das malhas
  dos 15 GLBs, cache intencional por URL do `useLoader`, §17.6), uma textura e
  até dois programas. Cada GLB foi solicitado uma única vez na sessão; na
  recarga, os arquivos vieram do cache (0 bytes).
- Descarte: 518 dos 520 clones de material observados foram descartados; os
  dois restantes pertencem à cena do corpo, montada no fim do ciclo.
- Heap JS após coleta solicitada: 43,04 MB (ciclo 1), 45,16 MB (ciclo 10) e
  45,15 MB (ciclo 20). O aumento em relação ao Bloco 04 (~37 MB) acompanha os
  nove GLBs adicionais mantidos pelo cache; a estabilidade entre os ciclos 10
  e 20 não indica vazamento. As amostras incluem a instrumentação.
- Celular apenas emulado (390 × 844 e 360 × 800, toque por DevTools
  Protocol); nenhum aparelho físico foi medido. Rede móvel real e memória de
  GPU não foram medidas.

---

# 27. Mobile

A experiência deverá ser projetada desde o início considerando dispositivos móveis.

Desktop:

```text
Mouse
Scroll
Hover
Click
Keyboard
```

Mobile:

```text
Touch
Swipe
Pinch
Tap
Drag
```

Nenhuma funcionalidade essencial poderá depender exclusivamente de hover.

---

# 28. Acessibilidade

O conteúdo científico não poderá existir exclusivamente no Canvas.

Informações importantes deverão possuir representação semântica no DOM.

Isso permitirá:

- leitores de tela;
- navegação por teclado;
- SEO;
- fallback sem WebGL;
- acesso ao conteúdo textual.

A auditoria, as limitações e os roteiros de teste manual estão em [ACCESSIBILITY.md](./ACCESSIBILITY.md).

---

# 29. MVP

O primeiro MVP deverá provar a arquitetura completa com apenas uma jornada.

```text
Human Body
     ↓
Nervous System
     ↓
Brain
     ↓
Nervous Tissue
     ↓
Neuron
     ↓
Nucleus
     ↓
Chromosome
     ↓
DNA
```

Não será necessário implementar todo o corpo humano inicialmente.

**Jornada no grafo (Bloco 02).** O sistema nervoso central (`central-nervous-system`, UBERON:0001017) passou a ser o elo explícito entre o sistema nervoso e o encéfalo, e a medula espinal (`spinal-cord`, UBERON:0002240) entrou como ramo do SNC:

```text
human → nervous-system → central-nervous-system → brain → nervous-tissue → neuron → nucleus → chromosome → DNA
                                   └──→ spinal-cord ──→ nervous-tissue
```

Relações declaradas: `nervous-system has_part central-nervous-system`; `central-nervous-system has_part brain` e `has_part spinal-cord`; `spinal-cord composed_of nervous-tissue`. A relação direta `nervous-system has_part brain` foi substituída pelo caminho via SNC. Representação visual atual: cenas `human` (com a medula dentro do corpo) e `spinal-cord`; o encéfalo e o SNC aguardam um modelo do encéfalo com licença verificada (`docs/ASSETS.md`).

`Brain` designa o encéfalo inteiro (`brain`): cérebro, diencéfalo, tronco encefálico e cerebelo. Em português, "cérebro" corresponde apenas ao *cerebrum*, uma das regiões do encéfalo. Regiões como `cerebrum`, `cerebellum` e `brainstem`, se modeladas no futuro, serão nós próprios relacionados a `brain`.

**Jornada visual (Bloco 03).** Corpo humano → medula espinal → tecido
nervoso → neurônio. O grafo passou a distinguir `neuroglia` como componente
do tecido e `neuronal-cell-body`, `dendrite` e `axon` como partes do neurônio.
O esquema do tecido e a reconstrução de rato têm identificações próprias no
catálogo visual. A sequência educativa é declarada em `GuidedExperience`.

**Jornada subcelular (Bloco 05).** Neurônio → corpo celular → núcleo, com seis
cenas exploráveis. O grafo ganhou membrana plasmática, mitocôndria, RE rugoso,
complexo de Golgi, envelope nuclear, complexo de poro nuclear, nucléolo e
cromatina (22 nós). O usuário distingue quatro naturezas de representação:
modelo anatômico humano de referência (HRA), tecido nervoso esquemático,
reconstrução experimental de motoneurônio de rato e esquemas intracelulares
fundamentados na literatura. Cromossomos e DNA continuam sem cena.

**Cromatina e cromossomo (Bloco 06A).** Cenas esquemáticas `chromatin`
(territórios em intérfase) e `chromosome` (cromossomo condensado), ligadas
pelas relações do grafo.

**Nucleossomo e DNA (Bloco 06B).** Duas cenas de estruturas moleculares
experimentais do arquivo PDB: `nucleosome` (1KX5) e `dna` (dodecâmero 355D).
O grafo ganhou o nucleossomo (GO:0000786), as histonas H2A, H2B, H3 e H4, o
esqueleto açúcar-fosfato e as bases nitrogenadas (29 nós). Uma nova
natureza de representação, "estrutura molecular experimental", distingue
posições medidas de formas desenhadas. No Explore, as cenas moleculares são
alcançadas pela cromatina (transição declarada para o nucleossomo) e pelo grafo
(nucleossomo → DNA e cromossomo → DNA).

**Jornada completa (Bloco 06C).** `do-corpo-ao-dna` percorre as dez cenas, do
corpo humano ao DNA, com o cromossomo condensado como desvio declarado. Desde o
Bloco 09.1 é a única (§12).

---

# 30. Interações do MVP

## Human Body

```text
rotate
zoom
select brain
```

Implementado no Bloco 02: `rotate`, `zoom`, `isolate`, `transparent` e `select` da medula espinal (através da superfície transparente), com `explore` para a cena `spinal-cord`. `select brain` aguarda o modelo do encéfalo (licenciamento).

## Brain

```text
rotate
isolate
transparent
explore
```

## Nervous Tissue

```text
zoom transition
identify neurons
```

## Neuron

```text
rotate
explode
select nucleus
select dendrites
select axon
select synaptic terminal
```

Implementado no Bloco 05: a cena `neuron` desce ao corpo celular pelo soma da reconstrução; a cena `neuronal-cell-body` (esquema) oferece `rotate`, `zoom`, `select`, `isolate` e `transparent` para membrana, prolongamentos, núcleo, RE rugoso, Golgi e mitocôndrias, e desce ao núcleo. `explode` continua fora do contrato.

## Nucleus

```text
enter
reveal chromatin
```

Implementado no Bloco 05: `enter` pelo corpo celular; a cromatina é vista pelo corte ilustrativo ou com o envelope transparente (layers), sem ação narrativa genérica. Envelope, poros, cromatina e nucléolo são selecionáveis e informativos.

## Chromosome

```text
isolate
rotate
unfold
```

Implementado no Bloco 06A: cenas `chromatin` (cromatina em intérfase organizada em territórios) e `chromosome` (cromossomo condensado com duas cromátides-irmãs), com `rotate`, `zoom` e `select`. A cena do núcleo desce à cromatina; cromatina e cromossomo ligam-se pelas relações do grafo, sem sugerir que o cromossomo condensado esteja presente no núcleo em intérfase. `unfold` continua fora; nucleossomo e DNA ganharam cenas no Bloco 06B.

## DNA

```text
rotate
zoom
identify base pairs
```

Implementado no Bloco 06B: cena `nucleosome` (estrutura 1KX5) com `rotate`, `zoom`, `select` (DNA e cada histona central), `isolate` e `transparent` (layers DNA e octâmero), alcançada da cromatina por transição declarada; cena `dna` (dodecâmero 355D) com as mesmas capacidades, layers por fita (orientação 5′/3′ no rótulo) e seleção do esqueleto açúcar-fosfato e das bases. Os pares de bases são identificados pela posição (mesma altura, fitas opostas), pela forma das bases e pela nota da cena; não são objetos selecionáveis, porque cada par reúne bases de duas fitas, em assets diferentes. As ligações de hidrogênio não são desenhadas.

---

# 31. Evolução

Após validação do MVP:

```text
MVP
 │
 ▼
Cardiovascular Module
 │
 ▼
Respiratory Module
 │
 ▼
Digestive Module
 │
 ▼
Musculoskeletal Module
 │
 ▼
Immune Module
```

Cada módulo adicionará novos nós ao Biological Graph.

---

# 32. Exemplo de Expansão

```text
Human Body
│
├── Nervous System
│   └── Brain
│       └── Nervous Tissue
│           └── Neuron
│
├── Cardiovascular System
│   └── Heart
│       └── Myocardium
│           └── Cardiomyocyte
│
└── Blood
    ├── Erythrocyte
    ├── Leukocyte
    └── Platelet
```

Estruturas compartilhadas continuam reutilizáveis:

```text
Neuron ──────────┐
                 │
Cardiomyocyte ───┼── Nucleus → Chromosome → DNA
                 │
Leukocyte ───────┘
```

---

# 33. Possível Expansão para Outros Organismos

A arquitetura não deverá depender exclusivamente de Homo sapiens.

Futuramente:

```text
BioScale
│
├── Human
├── Plant
├── Animal
├── Fungi
└── Microorganisms
```

Exemplo:

```text
Plant
 ↓
Leaf
 ↓
Plant Tissue
 ↓
Plant Cell
 ↓
Chloroplast
 ↓
Thylakoid
 ↓
Photosystem
 ↓
Chlorophyll
```

O mesmo Experience Engine continuará sendo utilizado.

---

# 34. Estrutura Inicial do Projeto

```text
src/
│
├── app/
│
├── components/
│   ├── ui/
│   └── experience/
│
├── experience/
│   ├── engine/
│   ├── camera/
│   ├── navigation/
│   ├── interaction/
│   ├── transitions/
│   ├── layers/
│   └── scenes/
│
├── biology/
│   ├── graph/
│   ├── anatomy/
│   ├── histology/
│   ├── cellular/
│   └── molecular/
│
├── assets/
│   ├── registry/
│   └── loaders/
│
├── content/
│   ├── nodes/
│   └── references/
│
├── store/
│
├── hooks/
│
├── types/
│
└── utils/
```

---

# 35. Regra de Dependência

A arquitetura deverá respeitar:

```text
UI
 ↓
Experience Engine
 ↓
Domain
```

e:

```text
Rendering
 ↓
Assets
```

e:

```text
Rendering
 ↓
Experience Engine
```

O Experience Engine não depende do rendering (§17.1).

Dentro da UI, `components/ui` é genérica e não importa nada do produto; `components/science` conhece só os contratos do grafo; `components/experience` usa as duas. O ESLint verifica ([ADR 0021](./adr/0021-design-system-proprio.md)).

O domínio científico não deverá depender de:

```text
React
Three.js
GSAP
DOM
WebGL
```

Portanto:

```text
BiologicalNode
```

deverá continuar existindo independentemente da tecnologia utilizada para visualizá-lo.

---

# 36. Visão Arquitetural

O BioScale não deverá ser construído como:

> uma página 3D sobre anatomia.

Nem como:

> uma animação de uma célula.

O sistema deverá ser construído como um:

> **motor de exploração biológica multiescala.**

Sua arquitetura deverá permitir representar:

```text
ORGANISM
   ↓
SYSTEM
   ↓
ORGAN
   ↓
TISSUE
   ↓
CELL
   ↓
CELLULAR STRUCTURE
   ↓
MOLECULAR STRUCTURE
   ↓
MOLECULE
```

mantendo separadas:

```text
Ciência
Visualização
Interação
Conteúdo
Assets
Interface
```

Assim, novas estruturas poderão ser adicionadas progressivamente sem exigir a reconstrução da plataforma.

---

# 37. Princípio Final

Toda decisão técnica deverá contribuir para pelo menos um dos três objetivos:

### Compreender

O usuário deve entender o que está observando.

### Explorar

O usuário deve possuir liberdade para investigar estruturas e relações.

### Conectar

O usuário deve compreender como diferentes escalas biológicas se relacionam.

O objetivo final não é apenas mostrar estruturas 3D.

É permitir que o usuário perceba que:

> **um corpo é formado por sistemas, sistemas por órgãos, órgãos por tecidos, tecidos por células e células por estruturas cuja organização continua até a escala molecular.**


## Expansão neuroanatômica

O registro de cenas oferece três composições anatômicas no mesmo `Experience Engine`. A aplicação expõe links com indicação de referencial. O SNC apresenta os segmentos medulares HRA e aponta para o encéfalo segmentado BodyParts3D em contexto próprio. O SNP apresenta a amostra orbitária BodyParts3D. As relações do grafo preservam a anatomia e as propriedades de representação ficam no catálogo e no registro. A composição não aplica transformações entre referenciais.

Camadas partilhadas dentro de cada cena reutilizam seleção semântica por teclado, transparência, isolamento, carregamento seletivo e descarte. A resolução do raycast mantém o bloqueio de estruturas atrás de superfícies opacas. A geometria anatômica continua sendo a geometria de picking. A navegação convencional à medula na jornada mantém sua transição original. [Inventário neuroanatômico](anatomy/NEUROANATOMY.md).

## Integração neuroanatômica regional

A cena da cabeça `head-neuroanatomy` combina quatro recortes BodyParts3D compatíveis usando os mesmos `SceneAsset` das cenas dedicadas. O nó representa uma região anatômica e os grupos de camadas expressam escolhas de apresentação. A navegação distingue referencial, composição e comparação multiescalar. A autoridade continua no Experience Engine. [ADR 0015](adr/0015-integracao-neuroanatomica-regional.md).

## Sistemas internos

[ADR 0016](adr/0016-referenciais-dos-sistemas-internos.md) aplica os contratos de composição, catálogo e camadas ao recorte de órgãos internos. A composição masculina HRA do corpo e as cenas dedicadas compartilham IDs e URLs de GLB. O pâncreas conserva a mesma identidade científica e a mesma geometria nas duas funções. A exploração feminina HRA e as cinco cenas BodyParts3D (grandes vasos, trato gastrointestinal, suprarrenais, hipófise e pineal, órgãos genitais masculinos) usam seus referenciais próprios. O recorte profundo do encéfalo já publicado é reutilizado como contexto opcional da hipófise e da pineal. Relações científicas e dobras de navegação documentadas permitem consultar esses destinos sem transição espacial. A cena corporal conserva seu conjunto inicial de assets. [Inventário e referencial](anatomy/INTERNAL-ORGANS.md).

## Integração anatômica global

A cena `anatomy` reúne as representações BodyParts3D qualificadas. Os grupos com camadas compartilhadas conservam a ação mais recente por camada e a câmera regional é acionada explicitamente. [ADR 0017](adr/0017-integracao-anatomica-global.md).

## Desempenho, entrega e acessibilidade globais

O Bloco 07F não acrescentou cenas nem conteúdo. Entrega os modelos mais pesados comprimidos, sem mover vértices ([ADR 0018](adr/0018-entrega-comprimida-meshopt.md)); faz do clique um único raycast por blocos e compartilha materiais ([ADR 0019](adr/0019-clique-e-materiais.md)); cancela downloads que ninguém espera e limita a espera nas trocas de cena ([ADR 0020](adr/0020-carregamento-cancelavel.md)). Medidas, orçamentos e técnicas rejeitadas: [PERFORMANCE.md](PERFORMANCE.md). Auditoria de acessibilidade e compatibilidade: [ACCESSIBILITY.md](ACCESSIBILITY.md). Próxima fase: [PREPARACAO-08.md](PREPARACAO-08.md).

## Identidade visual e Design System

Os Blocos 08A e 08B definiram a identidade provisória (branco gelo, Bio Teal, Geist e a marca Onda) e a base da interface: tokens em CSS, componentes nativos e o BioWave. O Engine, o rendering, o grafo, as cenas e os modelos não mudaram.

O produto já usa os tokens, os botões e a marca, com a mesma disposição e os mesmos textos. O tema escuro está pronto, mas só aparece no catálogo; o [BioWave](design/BIOWAVE.md) entrou no produto no Bloco 08C.1. Decisões: [ADR 0021](adr/0021-design-system-proprio.md), [ADR 0022](adr/0022-biowave-canvas-2d.md), [ADR 0023](adr/0023-temas-por-atributo.md). Documentação: [DESIGN-SYSTEM.md](design/DESIGN-SYSTEM.md).

## Fundo, luz e profundidade

Os Blocos 08C.1 e 08C.2 deram ao visualizador um fundo e uma iluminação próprios. As cenas, o grafo, o Engine, os modelos, os materiais e a câmera não mudaram.

**Fundo.** `ExperienceBackdrop` (`src/app`) é irmão do Canvas no layout raiz: um Canvas 2D, atrás, sem eventos. O rendering não o conhece, ele não conhece o rendering, e um teste de fronteira confere. Lê o snapshot só para escolher entre dois recortes, e nunca pede um quadro 3D. Desde o Bloco 09.1, fica sempre ligado. [ADR 0024](adr/0024-fundo-atras-do-canvas.md), [BIOWAVE-INTEGRATION.md](design/BIOWAVE-INTEGRATION.md).

**Luz.** `src/rendering/lighting` guarda um perfil (números) e o `LightRig`, que o monta uma vez dentro do Canvas. A principal e o preenchimento acompanham a câmera, copiando a orientação dela no quadro que já ia ser desenhado: não há ciclo próprio. Um perfil serve às 32 cenas. [ADR 0025](adr/0025-luz-presa-a-camera.md), [LIGHTING.md](rendering/LIGHTING.md).

**Sombra de contato.** Um `AssetDescriptor` pode declarar `contactShadows`, que o `AssetModel` desenha sob o modelo. É apresentação: não participa de cliques, de oclusão nem dos limites anatômicos. Só a superfície humana declara. [ADR 0026](adr/0026-sombra-de-contato-sem-mapa.md), [VISUAL-DEPTH.md](rendering/VISUAL-DEPTH.md).

Próxima etapa: [PREPARACAO-08C3.md](rendering/PREPARACAO-08C3.md).

## Acabamento anatômico

A composição declara perfis escalares por asset. O renderer aplica a rugosidade nas cópias de materiais da instância, preservando a fonte em cache. O domínio e o Experience Engine não carregam políticas gráficas. [Materiais](./rendering/MATERIALS.md) · [ADR 0027](./adr/0027-acabamento-anatomico.md)

## Destaque, câmera e enquadramento

Os Blocos 08C.5 e 08C.6 mudaram como a seleção aparece e como a câmera enquadra. O Engine, o grafo, as cenas, os modelos e os materiais de origem não mudaram.

```text
interface (painel, vistas) ─► CameraDirector (app) ─► runtime.camera.setPositionAndTarget
                                   ▲      ▲
        Canvas (tamanho) ──────────┘      └── SceneSurvey (rendering): caixas do que está visível
```

**Destaque.** Cor e contorno, na própria malha. Quais objetos destacar é decidido na aplicação, pelas relações de parte do grafo. [ADR 0028](adr/0028-destaque-por-cor-e-contorno.md).

**Enquadramento.** O `CameraDirector` (`src/app`) é o único lugar que conhece a área que a interface cobre e a cena que está no Canvas. Usa operações que o runtime já expunha. O rendering desloca a projeção, não o modelo, e mede o que desenha quando perguntam; não conhece a interface nem o grafo. Em Guided, nada age. [ADR 0029](adr/0029-enquadramento-pela-area-util.md), [CAMERA.md](rendering/CAMERA.md), [INTELLIGENT-FRAMING.md](rendering/INTELLIGENT-FRAMING.md).

**Laboratórios.** `/design-system/highlight` e `/design-system/camera`, só no catálogo, comparam o original com o adotado.

O que vem a seguir está em [ROADMAP.md](ROADMAP.md).
