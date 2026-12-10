import type { ReactNode } from "react";
import { classNames } from "@/components/ui/class-names";
import { Icon } from "@/components/ui/icon/icon";
import styles from "./info.module.css";
import { TONE_ICONS, TONE_LABELS, type Tone } from "./status";

/** Etiqueta curta de classificação. Não é botão nem contador decorativo. */
export function Badge({ tone, children }: { readonly tone?: Tone; readonly children: ReactNode }) {
  return <span className={classNames(styles.badge, tone && styles[tone])}>{children}</span>;
}

/** Estado de algo, com ícone, cor e texto. */
export function StatusIndicator({ tone, children }: { readonly tone: Tone; readonly children: ReactNode }) {
  return (
    <span className={classNames(styles.status, styles[tone])}>
      <Icon icon={TONE_ICONS[tone]} size="small" />
      <span>{children}</span>
    </span>
  );
}

/**
 * Superfície para um conteúdo que se move ou se escolhe como unidade. Texto
 * corrido e listas não são cartões: use SectionHeader e Divider.
 */
export function Card({ children }: { readonly children: ReactNode }) {
  return <div className={styles.card}>{children}</div>;
}

export function Divider() {
  return <hr className={styles.divider} />;
}

export interface SectionHeaderProps {
  readonly title: string;
  /** Nível do título na página; o tamanho acompanha. */
  readonly level?: 2 | 3 | 4;
  readonly id?: string;
  /** Contexto curto acima do título. */
  readonly eyebrow?: string;
  readonly children?: ReactNode;
}

export function SectionHeader({ title, level = 2, id, eyebrow, children }: SectionHeaderProps) {
  const Heading = `h${level}` as const;
  return (
    <header className={styles.sectionHeader}>
      {eyebrow === undefined ? null : <p className={styles.eyebrow}>{eyebrow}</p>}
      <Heading id={id} className={styles[Heading]}>
        {title}
      </Heading>
      {children === undefined ? null : <p className={styles.lead}>{children}</p>}
    </header>
  );
}

/** Mensagem dentro do conteúdo: um limite, um cuidado, o resultado de uma ação. */
export function Callout({ tone = "info", title, children }: { readonly tone?: Tone; readonly title?: string; readonly children: ReactNode }) {
  return (
    <div className={classNames(styles.callout, styles[tone])} role="note">
      <Icon icon={TONE_ICONS[tone]} label={TONE_LABELS[tone]} />
      <div className={styles.calloutText}>
        {title === undefined ? null : <p className={styles.calloutTitle}>{title}</p>}
        {children}
      </div>
    </div>
  );
}

interface StateProps {
  readonly title: string;
  readonly children?: ReactNode;
  /** O próximo passo: em geral, um Button. */
  readonly action?: ReactNode;
}

/** Não há o que mostrar, e por quê. */
export function EmptyState({ title, children, action }: StateProps) {
  return (
    <div className={styles.state}>
      <p className={styles.stateTitle}>{title}</p>
      {children === undefined ? null : <p className={styles.stateText}>{children}</p>}
      {action}
    </div>
  );
}

/** Algo falhou: o que aconteceu, o que continua funcionando e como tentar de novo. */
export function ErrorState({ title, children, action }: StateProps) {
  return (
    <div className={styles.state} role="alert">
      <p className={classNames(styles.stateTitle, styles.danger)}>
        <Icon icon={TONE_ICONS.danger} /> {title}
      </p>
      {children === undefined ? null : <p className={styles.stateText}>{children}</p>}
      {action}
    </div>
  );
}

/** Trabalho em curso sem duração conhecida: diz o que está sendo feito, sem inventar porcentagem. */
export function LoadingState({ children }: { readonly children: ReactNode }) {
  return (
    <div className={styles.loading} role="status">
      <span className={styles.pulse} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

/** Progresso real e contado: "3 de 11". Sem `value`, o andamento é desconhecido. */
export function ProgressIndicator({ label, value, total }: { readonly label: string; readonly value?: number; readonly total: number }) {
  return (
    <div className={styles.progress}>
      <span className={styles.progressLabel}>{label}</span>
      <span className={styles.progressValue}>{value === undefined ? "em andamento" : `${value} de ${total}`}</span>
      <progress aria-label={label} max={total} {...(value === undefined ? {} : { value })} />
    </div>
  );
}
