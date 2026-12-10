import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { Icon } from "@/components/ui/icon/icon";
import { chevronDownIcon, searchIcon } from "@/components/ui/icon/icons";
import styles from "./form.module.css";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type">;

/** Campo de texto de uma linha, dentro de um Field. */
export function Input({ type = "text", ...rest }: InputProps & { readonly type?: "text" | "email" | "number" | "url" }) {
  return <input type={type} className={styles.input} {...rest} />;
}

/** Campo de busca. Só a aparência: a busca do produto é de um bloco posterior. */
export function SearchInput({ label, ...rest }: InputProps & { readonly label: string }) {
  return (
    <div className={styles.search}>
      <Icon icon={searchIcon} size="small" />
      <input type="search" className={styles.input} aria-label={label} {...rest} />
    </div>
  );
}

/**
 * Lista nativa, só com a aparência do BioScale: teclado, busca por letra e a
 * folha de opções do celular são os do navegador.
 */
export function Select(props: Omit<SelectHTMLAttributes<HTMLSelectElement>, "className">) {
  return (
    <div className={styles.select}>
      <select className={styles.input} {...props} />
      <Icon icon={chevronDownIcon} size="small" />
    </div>
  );
}
