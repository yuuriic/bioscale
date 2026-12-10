/** Junta nomes de classe, ignorando os ausentes. */
export function classNames(...names: readonly (string | false | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}
