import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon/icon";
import { externalLinkIcon } from "@/components/ui/icon/icons";
import styles from "./link.module.css";

export interface TextLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  /** Abre em outra aba, sem enviar a origem, e diz isso no nome do link. */
  readonly external?: boolean;
}

/** Link de texto, sempre sublinhado: a cor sozinha não o distingue. */
export function TextLink({ href, external = false, children }: TextLinkProps) {
  if (external) {
    return (
      <a className={styles.link} href={href} target="_blank" rel="noreferrer">
        {children}
        <Icon icon={externalLinkIcon} size="small" label="(abre em outra aba)" />
      </a>
    );
  }
  return (
    <Link className={styles.link} href={href}>
      {children}
    </Link>
  );
}
