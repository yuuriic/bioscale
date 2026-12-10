import type { CSSProperties, ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import styles from "./layout.module.css";

/** Passo da escala de espaço (`--space-N`). */
export type Space = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16;

const gap = (space: Space) => ({ "--gap": `var(--space-${space})` }) as CSSProperties;

/** Blocos empilhados com o mesmo intervalo. */
export function Stack({ space = 4, children }: { readonly space?: Space; readonly children: ReactNode }) {
  return (
    <div className={styles.stack} style={gap(space)}>
      {children}
    </div>
  );
}

/** Itens em linha, que quebram quando não cabem. */
export function Inline({ space = 2, children }: { readonly space?: Space; readonly children: ReactNode }) {
  return (
    <div className={styles.inline} style={gap(space)}>
      {children}
    </div>
  );
}

/** Superfície elevada com título, para um conjunto de controles ou informações. */
export function Panel({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <section className={styles.panel} aria-label={label}>
      {children}
    </section>
  );
}

export interface DisclosureProps {
  readonly summary: ReactNode;
  readonly open?: boolean;
  /** Itens com o mesmo `name` formam um Accordion: abrir um fecha os outros. */
  readonly name?: string;
  readonly children: ReactNode;
}

/** Conteúdo recolhível com `<details>` nativo: teclado e busca na página funcionam sem JavaScript. */
export function Disclosure({ summary, open, name, children }: DisclosureProps) {
  return (
    <details className={styles.disclosure} open={open} name={name}>
      <summary>{summary}</summary>
      <div className={styles.disclosureContent}>{children}</div>
    </details>
  );
}

/** Conjunto de Disclosures em que no máximo um fica aberto. */
export function Accordion({ name, items }: { readonly name: string; readonly items: readonly { readonly id: string; readonly summary: string; readonly content: ReactNode }[] }) {
  return (
    <div className={styles.accordion}>
      {items.map(({ id, summary, content }) => (
        <Disclosure key={id} name={name} summary={summary}>
          {content}
        </Disclosure>
      ))}
    </div>
  );
}

/** Área que rola e pode ser rolada pelo teclado. */
export function ScrollArea({ label, maxHeight, children }: { readonly label: string; readonly maxHeight: string; readonly children: ReactNode }) {
  return (
    <div className={classNames(styles.scroll)} style={{ maxHeight }} role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}
