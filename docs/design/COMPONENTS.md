# Componentes

Todos, em todos os estados, estão em `/design-system` (só em desenvolvimento). Aqui está quando usar
cada um. Não há arquivo de índice: importe do próprio módulo.

```tsx
import { Button } from "@/components/ui/action/button";
```

## Ação · `ui/action`

| Componente | Use para | Não use para |
| --- | --- | --- |
| `Button` | agir nesta tela | ir a outra tela: é `TextLink` |
| `IconButton` | ação conhecida em espaço curto; `label` é obrigatório | ação essencial que o ícone sozinho não explica |
| `TextLink` | ir a outra tela; `external` avisa que abre fora | agir |
| `ToggleButton` | ligar e desligar; `"mixed"` quando só parte está ligada | escolher uma entre várias: é `SegmentedControl` |
| `ButtonGroup` | ações relacionadas, com nome comum | |
| `SegmentedControl` | uma entre poucas opções curtas | mais de quatro ou cinco: é `Select` |

**Variantes do `Button`:** `primary`, no máximo uma por grupo; `secondary`, o padrão; `ghost`, apoio;
`danger`, o que não se desfaz. **Tamanhos:** 32 px e, com `large`, 44 px.

**Carregando:** `loading` mantém o foco e o nome, anuncia que está ocupado e ignora cliques. Não usa
`disabled`, que tiraria o foco no meio da ação.

## Formulário · `ui/form`

| Componente | Elemento | Nota |
| --- | --- | --- |
| `Field` | rótulo, ajuda e erro em volta de um controle | liga tudo por `id`; o erro tem ícone e diz como corrigir |
| `Label` | `<label>` | |
| `Input`, `SearchInput` | `<input>` | `SearchInput` exige `label`, mesmo sem rótulo visível |
| `Select` | `<select>` nativo | o visual do sistema, de propósito |
| `Checkbox`, `Radio`, `RadioGroup` | nativos | |
| `Switch` | `<input type="checkbox" role="switch">` | só para efeito imediato |
| `Slider` | `<input type="range">` | `format` diz o valor com unidade, também para leitores de tela |

```tsx
<Field label="Nome" hint="Como aparece no atlas." error={error}>
  {(control) => <Input {...control} value={name} onChange={…} />}
</Field>
```

**Os 178 seletores de estruturas do produto não usam este `Select`.** São `<select>` próprios, com a
navegação por teclado corrigida no 07D, e não devem virar caixas de combinação.

## Informação · `ui/info`

| Componente | Use para | Cuidado |
| --- | --- | --- |
| `Badge` | classificar em uma ou duas palavras | um por item; não é enfeite |
| `StatusIndicator` | o estado de algo | ícone, cor **e** texto |
| `Callout` | um limite ou cuidado dentro do conteúdo | um por tela |
| `Card` | conteúdo que se escolhe ou se move como unidade | texto corrido e listas não são cartões |
| `SectionHeader`, `Divider` | organizar sem caixas | `level` segue a ordem dos títulos da página |
| `Tooltip` | completar o nome de um controle | nunca a única explicação; some com Esc |
| `EmptyState` | não há o que mostrar, e por quê | |
| `ErrorState` | falha: o que houve, o que ainda funciona, o que fazer | anuncia na hora |
| `LoadingState` | espera sem duração conhecida | não inventa porcentagem |
| `ProgressIndicator` | contagem real: "3 de 11" | sem `value`, diz "em andamento" |

Tons: `info`, `success`, `warning` e `danger`, cada um com ícone próprio.

**Não há `Skeleton`.** Ele imita um conteúdo cuja forma se conhece. Aqui, o texto já vem pronto do
servidor e só o modelo 3D demora; um retângulo cinza no lugar de um corpo não diria nada.

## Organização · `ui/layout`

| Componente | Use para |
| --- | --- |
| `Stack`, `Inline` | espaço igual entre blocos, ou itens em linha que quebram |
| `Panel` | superfície elevada com nome, sobre o modelo |
| `Disclosure`, `Accordion` | conteúdo recolhível, com `<details>`: funciona sem JavaScript e é achado pela busca da página |
| `Tabs` | partes alternativas do mesmo conteúdo. Uma parada de Tab; setas, Home e End trocam |
| `ScrollArea` | área que rola, também pelo teclado |

## Ciência · `components/science`

Mostram o que o grafo e as cenas **declaram**. Não calculam, deduzem nem preenchem o que falta.

| Componente | Mostra |
| --- | --- |
| `StructureLabel` | nome, nome científico em latim e nível |
| `ScaleIndicator` | o nível da vida e, se o grafo declarar uma medida, uma régua logarítmica, de 10 m a 0,1 nm |
| `RepresentationIndicator` | "Em escala real" ou "Fora de escala", e de onde vem o que se vê |
| `ReviewStatus` | a revisão científica; só `approved` aparece como concluída |
| `ScientificReference` | uma fonte, com link e data de consulta |
| `Attribution` | crédito, licença e modificações de um modelo |

Ainda não estão no produto: entram com o painel do 08D.

## Marca e ícones · `ui/brand`, `ui/icon`

`Brand` (símbolo e nome) e `BrandSymbol`, em Bio Teal ou monocromáticos. `Icon` recebe um desenho de
`icons.ts`; sem `label`, é decorativo. Regras em [VISUAL-IDENTITY.md](VISUAL-IDENTITY.md).

```tsx
import { searchIcon } from "@/components/ui/icon/icons";

<Icon icon={searchIcon} />                   // ao lado de um texto
<Icon icon={warningIcon} label="Atenção" />  // sozinho
```

## BioWave · `ui/biowave`

```tsx
<div style={{ position: "relative" }}>
  <BioWave />
  <main style={{ position: "relative" }}>…</main>
</div>
```

O elemento pai precisa ser posicionado: é ele quem observa o cursor. Ver [BIOWAVE.md](BIOWAVE.md).

## Acessibilidade

- Foco visível de 2 px em todo controle, com 4,7:1.
- Alvos de no mínimo 24 px; controles, 32.
- Nome acessível obrigatório pelo tipo: `IconButton`, `SearchInput`, `Panel`, `Tabs` e
  `ScrollArea` não compilam sem ele.
- Estado sempre em atributo (`aria-pressed`, `aria-selected`, `aria-invalid`), nunca só em cor.
- Reflow a 320 px, zoom de 400% e espaçamento de texto ampliado sem perda.
- `prefers-reduced-motion` e `forced-colors` respeitados.

`components.test.ts` confere semântica, nomes e estados; teclado, foco e dimensões foram ensaiados em
Chrome e Edge reais. Leitores de tela **não** foram testados
([ACCESSIBILITY.md](../ACCESSIBILITY.md)).
