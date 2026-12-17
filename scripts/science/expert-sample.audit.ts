/**
 * Bloco 10.1 · amostra estratificada dos itens de prioridade 3 para conferência item a item pelo especialista
 * (METODOLOGIA.md). Estratos: a primeira cena de cada item. Alocação proporcional ao tamanho do estrato, com
 * pelo menos 1 por cena e total-alvo de 60. A semente é fixa; o tamanho é uma proposta para o proprietário,
 * não um cálculo estatístico. Executar com:
 *   npx vitest run --config scripts/science/vitest.audit.config.mts expert-sample
 */
import { readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "vitest";

const SEED = 20261218;
const TARGET = 60;
function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

test("amostra estratificada de prioridade 3", () => {
  const [header = "", ...lines] = readFileSync("docs/evaluation/A-revisao-cientifica/inventario-nos.csv", "utf8").replace(/^﻿/, "").trim().split("\n");
  const cols = header.split(";");
  const rows = lines.map((l) => Object.fromEntries(l.split(";").map((v, i) => [cols[i] ?? "", v])) as Record<string, string>);
  const p3 = rows.filter((r) => r.priority === "3");
  const strata = new Map<string, Record<string, string>[]>();
  for (const r of p3) { const s = (r.scenes ?? "").split(" ")[0] ?? ""; (strata.get(s) ?? strata.set(s, []).get(s)!).push(r); }
  const random = mulberry32(SEED);
  const chosen: (Record<string, string> & { stratum: string })[] = [];
  for (const [stratum, items] of [...strata].sort(([a], [b]) => a.localeCompare(b))) {
    const k = Math.max(1, Math.round((items.length / p3.length) * TARGET));
    const pool = [...items].sort((a, b) => (a.id ?? "").localeCompare(b.id ?? ""));
    for (let i = 0; i < Math.min(k, pool.length); i++) chosen.push({ ...pool.splice(Math.floor(random() * pool.length), 1)[0], stratum });
  }
  const csv = ["cena;id;nome;tipo;ids-externos;fontes", ...chosen.map((r) => [r.stratum, r.id, r.name, r.type, r.externalIds, r.sourceIds].join(";"))].join("\n");
  writeFileSync("docs/evaluation/A-revisao-cientifica/amostra-prioridade-3.csv", "﻿" + csv + "\n");
  console.log(`estratos ${strata.size}, itens ${p3.length}, amostra ${chosen.length}`);
  expect(chosen.length).toBeGreaterThanOrEqual(strata.size);
});
