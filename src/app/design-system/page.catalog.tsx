import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { describeScale } from "@/app/exploration-view-model";
import { Attribution, RepresentationIndicator, ReviewStatus, ScaleIndicator, ScientificReference, StructureLabel } from "@/components/science/science";
import { Button, IconButton } from "@/components/ui/action/button";
import { ButtonGroup } from "@/components/ui/action/group";
import { TextLink } from "@/components/ui/action/link";
import { BioWave } from "@/components/ui/biowave/bio-wave";
import { Brand, BrandSymbol } from "@/components/ui/brand/brand";
import { Icon } from "@/components/ui/icon/icon";
import * as icons from "@/components/ui/icon/icons";
import { Badge, Callout, Card, Divider, EmptyState, ErrorState, LoadingState, ProgressIndicator, SectionHeader, StatusIndicator } from "@/components/ui/info/info";
import { Accordion, Disclosure, Inline, Panel, ScrollArea, Stack } from "@/components/ui/layout/layout";
import { Tabs } from "@/components/ui/layout/tabs";
import { nucleosome } from "@/content/nodes/molecular/nucleosome";
import styles from "./catalog.module.css";
import { FormDemo, LoadingButtonDemo, SegmentedDemo, ToggleDemo, TooltipDemo } from "./demos";
import { CONTRAST_PAIRS, contrastRatio, parseTokenSheet, type TokenSheet } from "./token-sheet";

const LEVELS = ["Anatomia", "Histologia", "Célula", "Molécula"];

const SECTIONS = [
  ["marca", "Marca"],
  ["cores", "Cores"],
  ["tipografia", "Tipografia"],
  ["espaco", "Espaço e forma"],
  ["icones", "Ícones"],
  ["acoes", "Ações"],
  ["formularios", "Formulários"],
  ["informacao", "Informação e estados"],
  ["organizacao", "Organização"],
  ["ciencia", "Ciência"],
] as const;

export default function CatalogPage() {
  const tokens = parseTokenSheet(readFileSync(join(process.cwd(), "src/components/ui/styles/tokens.css"), "utf8"));
  return (
    <main>
      <div className={styles.hero}>
        <BioWave className={styles.heroWave} />
        <div className={styles.heroText}>
          <h1 className={styles.display}>A base visual do BioScale</h1>
          <p className={styles.heroLead}>
            Tokens, componentes e o BioWave, sobre branco gelo. Passe o cursor: as linhas cedem e voltam ao repouso.
          </p>
          <TextLink href="/design-system/biowave">Abrir o laboratório do BioWave</TextLink>
        </div>
      </div>
      <div className={styles.columns}>
        <nav className={styles.rail} aria-label="Seções">
          <ul>
            {SECTIONS.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.main}>
          <BrandSection />
          <ColorSection tokens={tokens} />
          <TypeSection />
          <SpaceSection tokens={tokens} />
          <IconSection />
          <ActionSection />
          <FormSection />
          <InfoSection />
          <LayoutSection />
          <ScienceSection />
        </div>
      </div>
    </main>
  );
}

function Section({ id, lead, children }: { readonly id: (typeof SECTIONS)[number][0]; readonly lead: string; readonly children: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <SectionHeader id={id} title={SECTIONS.find(([section]) => section === id)![1]}>
        {lead}
      </SectionHeader>
      {children}
    </section>
  );
}

/** Um exemplo com a sua explicação ao lado. */
function Example({ name, note, children }: { readonly name: string; readonly note?: string; readonly children: ReactNode }) {
  return (
    <div className={styles.example}>
      <div>
        <h3 className={styles.exampleName}>{name}</h3>
        {note === undefined ? null : <p className={styles.note}>{note}</p>}
      </div>
      <div className={styles.exampleContent}>{children}</div>
    </div>
  );
}

function BrandSection() {
  return (
    <Section id="marca" lead="Um disco dividido por ondas em faixas cada vez mais finas: a vida inteira e as suas escalas. Identidade provisória, até a decisão do proprietário.">
      <div className={styles.brandStage}>
        <Brand size="display" />
      </div>
      <Example name="Tamanhos" note="Até 24 px, o símbolo perde uma faixa.">
        <Inline space={6}>
          {[96, 64, 40, 24, 16].map((size) => (
            <BrandSymbol key={size} size={size} />
          ))}
        </Inline>
      </Example>
      <Example name="Composições" note="Horizontal, compacta e monocromática.">
        <Inline space={8}>
          <Brand size="large" />
          <BrandSymbol size={40} />
          <Brand size="large" tone="mono" />
        </Inline>
      </Example>
      <Example name="Claro e escuro" note="O teal clareia no escuro para manter o contraste.">
        <div className={styles.split}>
          <div data-theme="light" className={styles.swatchStage}>
            <Brand size="large" />
          </div>
          <div data-theme="dark" className={styles.swatchStage}>
            <Brand size="large" />
          </div>
        </div>
      </Example>
    </Section>
  );
}

const ROLES: readonly (readonly [token: string, use: string])[] = [
  ["--color-background", "Fundo de toda a página"],
  ["--color-surface", "Painéis e campos"],
  ["--color-surface-sunken", "Áreas rebaixadas"],
  ["--color-text", "Texto"],
  ["--color-text-secondary", "Texto de apoio"],
  ["--color-border", "Divisórias"],
  ["--color-border-strong", "Borda de controle"],
  ["--color-brand", "Símbolo e indicadores"],
  ["--color-action", "Ação principal"],
  ["--color-selection", "Seleção"],
  ["--color-focus", "Foco"],
  ["--color-info", "Informação"],
  ["--color-success", "Sucesso"],
  ["--color-warning", "Atenção"],
  ["--color-danger", "Erro"],
  ["--biowave-line-color", "Linhas do BioWave"],
];

function ColorSection({ tokens }: { readonly tokens: TokenSheet }) {
  const scale = (prefix: string) => [...tokens.light].filter(([name]) => name.startsWith(prefix));
  return (
    <Section id="cores" lead="Gelo para o espaço, Bio Teal para a ação. As cores dos modelos anatômicos não são cores de interface e não aparecem aqui.">
      <Ramp name="Gelo" steps={scale("--palette-ice-")} />
      <Ramp name="Bio Teal" steps={scale("--palette-teal-")} />
      <h3 className={styles.exampleName}>Papéis</h3>
      <div className={styles.tableScroll} role="region" aria-label="Papéis de cor" tabIndex={0}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Papel</th>
              <th scope="col">Claro</th>
              <th scope="col">Escuro</th>
              <th scope="col">Token</th>
            </tr>
          </thead>
          <tbody>
            {ROLES.map(([token, use]) => (
              <tr key={token}>
                <th scope="row">{use}</th>
                <td>
                  <Swatch color={tokens.light.get(token)!} />
                </td>
                <td>
                  <Swatch color={tokens.dark.get(token)!} />
                </td>
                <td>
                  <code>{token}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Disclosure summary="Contrastes medidos">
        <div className={styles.tableScroll} role="region" aria-label="Contrastes" tabIndex={0}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Uso</th>
                <th scope="col">Mínimo</th>
                <th scope="col">Claro</th>
                <th scope="col">Escuro</th>
              </tr>
            </thead>
            <tbody>
              {CONTRAST_PAIRS.map(({ use, color, on, minimum }) => (
                <tr key={use}>
                  <th scope="row">{use}</th>
                  <td>{minimum.toLocaleString("pt-BR")}:1</td>
                  {[tokens.light, tokens.dark].map((theme, index) => (
                    <td key={index}>{ratio(Math.min(...on.map((background) => contrastRatio(theme.get(color)!, theme.get(background)!))))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Disclosure>
    </Section>
  );
}

const ratio = (value: number) => `${(Math.floor(value * 10) / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1 })}:1`;

function Ramp({ name, steps }: { readonly name: string; readonly steps: readonly (readonly [string, string])[] }) {
  return (
    <figure className={styles.ramp}>
      <figcaption>{name}</figcaption>
      <ol>
        {steps.map(([token, value]) => (
          <li key={token}>
            <span className={styles.rampColor} style={{ background: value }} />
            <span className={styles.rampName}>{token.split("-").at(-1)}</span>
            <span className={styles.rampValue}>{value.slice(1)}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Swatch({ color }: { readonly color: string }) {
  return (
    <span className={styles.swatch}>
      <span style={{ background: color }} /> {color}
    </span>
  );
}

const TYPE: readonly (readonly [size: string, use: string, sample: string, weight: string])[] = [
  ["display", "Abertura", "Da pele ao núcleo", "semibold"],
  ["title-1", "Título da página", "Corpo humano", "semibold"],
  ["title-2", "Título de cena", "Sistema nervoso central", "semibold"],
  ["title-3", "Título de painel", "Medula espinal", "semibold"],
  ["reading", "Leitura", "O nucleossomo é a unidade básica de empacotamento do DNA na cromatina.", "regular"],
  ["interface", "Interface", "Mostrar todas as camadas", "medium"],
  ["small", "Apoio", "Diâmetro: 11 nm · 1,9 Å · 5′ → 3′", "regular"],
  ["caption", "Legenda", "PDB 1KX5, revisão 1.3", "regular"],
];

function TypeSection() {
  return (
    <Section id="tipografia" lead="Geist, variável, em um único arquivo de 29 KB com o alfabeto latino. Três pesos: 400, 500 e 600.">
      <dl className={styles.type}>
        {TYPE.map(([size, use, sample, weight]) => (
          <div key={size}>
            <dt>
              {use} <code>{size}</code>
            </dt>
            <dd style={{ fontSize: `var(--font-size-${size})`, fontWeight: `var(--font-weight-${weight})` }}>{sample}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function SpaceSection({ tokens }: { readonly tokens: TokenSheet }) {
  const spaces = [...tokens.light].filter(([name]) => name.startsWith("--space-"));
  return (
    <Section id="espaco" lead="Espaço em múltiplos de 4 px. Três raios, duas sombras frias e curtas: superfícies flutuam pouco.">
      <Example name="Espaço">
        <ul className={styles.spaces}>
          {spaces.map(([name, value]) => (
            <li key={name}>
              <span style={{ width: value }} />
              {name.slice(8)} · {Number.parseFloat(value) * 16} px
            </li>
          ))}
        </ul>
      </Example>
      <Example name="Raios" note="Controle, painel e trilhos.">
        <Inline space={6}>
          {["control", "panel", "full"].map((name) => (
            <span key={name} className={styles.shape} style={{ borderRadius: `var(--radius-${name})` }}>
              {name}
            </span>
          ))}
        </Inline>
      </Example>
      <Example name="Elevação" note="Elementos soltos e painéis sobre o modelo.">
        <Inline space={8}>
          {["raised", "panel"].map((name) => (
            <span key={name} className={styles.elevation} style={{ boxShadow: `var(--shadow-${name})` }}>
              {name}
            </span>
          ))}
        </Inline>
      </Example>
      <Example name="Movimento" note="Só em resposta a uma ação, e nulo com movimento reduzido.">
        <p className={styles.note}>Instantâneo 80 ms, rápido 140 ms, médio 220 ms, lento 360 ms. Entradas desaceleram; saídas aceleram.</p>
      </Example>
    </Section>
  );
}

function IconSection() {
  return (
    <Section id="icones" lead="Traço de 1,5 em grade de 24, pontas redondas. Um ícone acompanha um texto; sozinho, só em ações conhecidas e com nome.">
      <ul className={styles.icons}>
        {Object.entries(icons).map(([name, path]) => (
          <li key={name}>
            <Icon icon={path} size="large" />
            <span>{name.replace(/Icon$/, "")}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function ActionSection() {
  return (
    <Section id="acoes" lead="Uma ação principal por grupo. As demais são secundárias ou discretas.">
      <Example name="Botões" note="Tab mostra o foco; alvos de 32 px ou mais.">
        <Inline>
          <Button variant="primary" icon={icons.scaleIcon}>
            Explorar encéfalo
          </Button>
          <Button>Restaurar visualização</Button>
          <Button variant="ghost">Limpar seleção</Button>
          <Button variant="danger">Excluir vista</Button>
        </Inline>
        <Inline>
          <Button variant="primary" size="large">
            Começar
          </Button>
          <Button size="large" icon={icons.journeyIcon}>
            Ver jornadas
          </Button>
          <Button disabled>Voltar</Button>
          <Button variant="primary" disabled>
            Indisponível
          </Button>
        </Inline>
      </Example>
      <Example name="Em andamento" note="Mantém o foco e o nome.">
        <LoadingButtonDemo />
      </Example>
      <Example name="Dois estados" note="O estado está em aria-pressed, na cor e no peso.">
        <ToggleDemo />
      </Example>
      <Example name="Opções" note="Rádios nativos: as setas trocam a opção.">
        <SegmentedDemo />
      </Example>
      <Example name="Só ícone">
        <ButtonGroup label="Câmera">
          <IconButton icon={icons.plusIcon} label="Aproximar" />
          <IconButton icon={icons.minusIcon} label="Afastar" />
          <IconButton icon={icons.frameIcon} label="Enquadrar" variant="secondary" />
          <IconButton icon={icons.resetIcon} label="Restaurar visualização" variant="secondary" />
          <IconButton icon={icons.closeIcon} label="Fechar" disabled />
        </ButtonGroup>
      </Example>
      <Example name="Links">
        <p className={styles.note}>
          Texto com um <TextLink href="#acoes">link interno</TextLink> e um{" "}
          <TextLink href="https://www.rcsb.org/structure/1KX5" external>
            link externo
          </TextLink>
          .
        </p>
      </Example>
    </Section>
  );
}

function FormSection() {
  return (
    <Section id="formularios" lead="Controles nativos com a aparência do BioScale. As listas de estruturas continuam sendo as do navegador.">
      <Example name="Campos e escolhas" note="Saia do primeiro campo sem preencher para ver a validação.">
        <FormDemo />
      </Example>
    </Section>
  );
}

function InfoSection() {
  return (
    <Section id="informacao" lead="Cada estado tem ícone e texto; a cor só reforça.">
      <Example name="Etiquetas e estados">
        <Inline space={4}>
          <Badge>Órgão</Badge>
          <Badge tone="info">Novo</Badge>
          <StatusIndicator tone="info">Informação</StatusIndicator>
          <StatusIndicator tone="success">Modelo carregado</StatusIndicator>
          <StatusIndicator tone="warning">Revisão pendente</StatusIndicator>
          <StatusIndicator tone="danger">Falha ao carregar</StatusIndicator>
        </Inline>
      </Example>
      <Example name="Aviso">
        <Stack space={3}>
          <Callout title="Representação esquemática">
            <p>As distâncias entre as estruturas não estão em escala.</p>
          </Callout>
          <Callout tone="warning">
            <p>Torne uma camada transparente para selecionar o que fica atrás dela.</p>
          </Callout>
        </Stack>
      </Example>
      <Example name="Carregando">
        <LoadingState>Carregando o modelo 3D</LoadingState>
      </Example>
      <Example name="Falha">
        <ErrorState title="Não foi possível carregar o modelo 3D" action={<Button icon={icons.resetIcon}>Tentar novamente</Button>}>
          Os textos e a navegação continuam funcionando.
        </ErrorState>
      </Example>
      <Example name="Vazio">
        <EmptyState title="Nenhuma estrutura selecionada">Clique em uma estrutura do modelo para ver o que ela é.</EmptyState>
      </Example>
      <Example name="Progresso" note="Só quando há uma contagem real.">
        <ProgressIndicator label="Etapa da jornada" value={3} total={11} />
      </Example>
      <Example name="Dica" note="Some com Esc.">
        <TooltipDemo />
      </Example>
      <Example name="Cartão" note="Para o que se escolhe como unidade; nunca para texto corrido.">
        <Card>
          <StructureLabel name="Do corpo ao DNA" level="Jornada guiada · 11 etapas" />
        </Card>
      </Example>
    </Section>
  );
}

function LayoutSection() {
  return (
    <Section id="organizacao" lead="HTML nativo sempre que existe. Nada se esconde sem um controle que diga o que há dentro.">
      <Example name="Painel">
        <Panel label="Exemplo de painel">
          <StructureLabel name="Encéfalo" level="Órgão · Anatomia" />
          <Divider />
          <Disclosure summary="Fontes">
            <p className={styles.note}>As fontes desta estrutura aparecem aqui.</p>
          </Disclosure>
          <Inline>
            <Button variant="primary">Explorar</Button>
            <Button variant="ghost">Limpar seleção</Button>
          </Inline>
        </Panel>
      </Example>
      <Example name="Acordeão" note="Abrir um fecha o outro.">
        <Accordion
          name="systems"
          items={[
            { id: "nervous", summary: "Sistema nervoso", content: "Camadas do sistema nervoso." },
            { id: "skeletal", summary: "Sistema esquelético", content: "Camadas do sistema esquelético." },
            { id: "muscular", summary: "Sistema muscular", content: "Camadas do sistema muscular." },
          ]}
        />
      </Example>
      <Example name="Abas" note="Uma parada de Tab; as setas trocam de aba.">
        <Tabs
          label="Explorar por"
          tabs={[
            { id: "systems", label: "Sistemas", content: "O que o modelo traz de cada sistema." },
            { id: "regions", label: "Regiões", content: "A região escolhida muda o contexto." },
            { id: "scenes", label: "Cenas", content: "As cenas do que se explora agora." },
          ]}
        />
      </Example>
      <Example name="Área rolável" note="Rola também pelo teclado.">
        <ScrollArea label="Exemplo de área rolável" maxHeight="8rem">
          <Stack space={2}>
            {nucleosome.educationalContent!.characteristics!.map((text) => (
              <span key={text} className={styles.note}>
                {text}
              </span>
            ))}
          </Stack>
        </ScrollArea>
      </Example>
    </Section>
  );
}

function ScienceSection() {
  const { name, scale, educationalContent } = nucleosome;
  return (
    <Section id="ciencia" lead="O que costuma ficar implícito (escala, origem e revisão) aparece sempre. Os exemplos usam o conteúdo real do nucleossomo.">
      <Example name="Estrutura">
        <StructureLabel name={name} level="Complexo molecular · Biologia molecular" />
      </Example>
      <Example name="Escala" note="Nível e, quando o grafo declara, a medida em régua logarítmica.">
        <ScaleIndicator levels={LEVELS} current={3} measure={{ scale: scale!, text: describeScale(scale!) }} />
      </Example>
      <Example name="Representação">
        <Stack space={3}>
          <RepresentationIndicator toScale>Estrutura molecular experimental, com as posições dos átomos em escala real.</RepresentationIndicator>
          <RepresentationIndicator toScale={false}>Representação esquemática do BioScale.</RepresentationIndicator>
        </Stack>
      </Example>
      <Example name="Revisão">
        <Stack space={2}>
          <ReviewStatus status="pending_review">Fundamentado em fontes, aguardando revisão por especialista</ReviewStatus>
          <ReviewStatus status="approved">Revisado por especialista</ReviewStatus>
        </Stack>
      </Example>
      <Example name="Fonte">
        <ScientificReference {...educationalContent!.sources[3]!} />
      </Example>
      <Example name="Crédito">
        <Attribution
          title="X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 A Resolution (PDB 1KX5)"
          creators="Davey, C. A.; Sargent, D. F.; Luger, K.; Maeder, A. W.; Richmond, T. J."
          source={{ label: "doi:10.2210/pdb1kx5/pdb", url: "https://doi.org/10.2210/pdb1kx5/pdb" }}
        />
      </Example>
    </Section>
  );
}
