import { useId, useRef, useState } from "react";
import { Button, IconButton } from "@/components/ui/action/button";
import { SearchInput } from "@/components/ui/form/input";
import { closeIcon } from "@/components/ui/icon/icons";
import type { StructureSearchEntry } from "./exploration-views";
import styles from "./structure-search.module.css";

const PAGE = 8;
const PLACES: Readonly<Record<StructureSearchEntry["kind"], string>> = {
  here: "Nesta cena",
  scene: "Em outra cena",
  information: "Só informações",
};

/** Busca de estruturas pelo nome. Esc a limpa; um resultado a fecha e mostra a estrutura. */
export function StructureSearch({ search, onFind }: {
  readonly search: (query: string) => readonly StructureSearchEntry[];
  readonly onFind: (entry: StructureSearchEntry) => void;
}) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const area = useRef<HTMLDivElement>(null);
  const listId = useId();
  const change = (value: string) => {
    setQuery(value);
    setLimit(PAGE);
  };
  const searching = query.trim().length >= 2;
  const found = searching ? search(query) : [];
  return (
    <div ref={area} role="search" aria-label="Estruturas" className={styles.search}
      onKeyDown={(event) => {
        if (event.key === "Escape" && query !== "") {
          event.preventDefault();
          change("");
        }
      }}>
      <div className={styles.field}>
        <SearchInput label="Buscar estrutura" placeholder="Buscar estrutura" autoComplete="off" aria-controls={listId}
          value={query} onChange={(event) => change(event.currentTarget.value)} />
        {query === "" ? null : (
          <IconButton icon={closeIcon} label="Limpar busca" onClick={() => {
            change("");
            area.current?.querySelector("input")?.focus();
          }} />
        )}
      </div>
      <p role="status" className={styles.status}>
        {!searching ? "" : found.length === 0 ? "Nenhuma estrutura encontrada." : `${found.length} ${found.length === 1 ? "resultado" : "resultados"}`}
      </p>
      <ul id={listId} className={styles.results}>
        {found.slice(0, limit).map((entry) => (
          <li key={entry.nodeId}>
            <button type="button" className={styles.result} onClick={() => {
              change("");
              onFind(entry);
            }}>
              {entry.name}
              <span className={styles.place}>{PLACES[entry.kind]}</span>
            </button>
          </li>
        ))}
      </ul>
      {found.length > limit ? <Button variant="ghost" onClick={() => setLimit(limit + PAGE)}>Mostrar mais</Button> : null}
    </div>
  );
}
