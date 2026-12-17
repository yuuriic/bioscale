/**
 * Bloco 10.1 · auditoria científica documental automatizada.
 *
 * Lê a composição da aplicação (grafo, cenas, catálogo, jornada) e os GLBs versionados e grava o inventário
 * em docs/evaluation/A-revisao-cientifica/. Os achados são sinais para revisão humana: nenhum deles prova
 * erro científico nem aprova conteúdo. Executar com:
 *   npx vitest run --config scripts/science/vitest.audit.config.mts
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { createApplicationExperience } from "@/app/experience-config";
import { mvpBiologicalNodes } from "@/content/nodes/mvp-nodes";
import { organizationLevelOf } from "@/biology/graph/organization-level";
import type { BiologicalNode } from "@/biology/graph/biological-node";

const OUT = "docs/evaluation/A-revisao-cientifica";
/** Palavras de generalização: sinal para o especialista conferir, não erro. */
const ABSOLUTES = /\b(sempre|nunca|todas? as|todos? os|únic[oa]s?|exclusivamente|apenas|somente|qualquer)\b/giu;

test("inventário científico documental", () => {
  const app = createApplicationExperience();
  const nodes: readonly BiologicalNode[] = mvpBiologicalNodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const scenes = app.scenes.scenes;
  const assets = app.assets.assets;
  const journey = app.guided.experiences;

  // Onde cada nó aparece com geometria.
  const shownIn = new Map<string, Set<string>>();
  const mark = (id: string, scene: string) => (shownIn.get(id) ?? shownIn.set(id, new Set()).get(id)!).add(scene);
  for (const s of scenes) {
    for (const a of s.assets) {
      for (const o of a.objects ?? []) mark(o.nodeId, s.nodeId);
    }
    if (s.assets.length > 0) mark(s.nodeId, s.nodeId);
  }
  const journeyOf = new Map<string, string[]>();
  for (const e of journey) {
    e.steps.forEach((step, i) => {
      for (const id of new Set([step.sceneNodeId, step.subjectNodeId, step.highlight].filter((x): x is string => !!x))) {
        (journeyOf.get(id) ?? journeyOf.set(id, []).get(id)!).push(`${e.id}#${i + 1}`);
      }
    });
  }
  const sceneOf = new Map(scenes.map((s) => [s.nodeId, s]));

  // Relações: inversas ausentes e ciclos de composição.
  const partOf = new Map<string, string[]>();
  const hasPart = new Set<string>();
  for (const n of nodes) {
    for (const r of n.relations) {
      if (r.type === "part_of") (partOf.get(r.source) ?? partOf.set(r.source, []).get(r.source)!).push(r.target);
      if (r.type === "has_part" || r.type === "contains" || r.type === "composed_of") hasPart.add(`${r.source}>${r.target}`);
    }
  }
  const cycles: string[] = [];
  const state = new Map<string, number>();
  const visit = (id: string, path: string[]) => {
    if (state.get(id) === 1) { cycles.push([...path.slice(path.indexOf(id)), id].join(" → ")); return; }
    if (state.get(id) === 2) return;
    state.set(id, 1);
    for (const t of partOf.get(id) ?? []) visit(t, [...path, id]);
    state.set(id, 2);
  };
  for (const n of nodes) visit(n.id, []);

  const names = new Map<string, string[]>();
  for (const n of nodes) (names.get(n.name.toLocaleLowerCase("pt-BR")) ?? names.set(n.name.toLocaleLowerCase("pt-BR"), []).get(n.name.toLocaleLowerCase("pt-BR"))!).push(n.id);

  const rows = nodes.map((n) => {
    const c = n.educationalContent;
    const text = [c?.summary, c?.function, ...(c?.characteristics ?? []), ...(c?.curiosities ?? [])].filter(Boolean).join(" ");
    const absolutes = [...new Set([...text.matchAll(ABSOLUTES)].map((m) => m[0].toLowerCase()))];
    const shown = [...(shownIn.get(n.id) ?? [])];
    const kinds = [...new Set(shown.map((s) => sceneOf.get(s)?.representation.kind).filter(Boolean))];
    const flags: string[] = [];
    if (!c) flags.push("sem-conteudo");
    else {
      if (c.sources.length === 0) flags.push("sem-fonte");
      if (c.sources.some((s) => !s.url && !s.doi)) flags.push("fonte-sem-link");
      if (c.sources.some((s) => s.url && !s.doi && !s.accessedOn)) flags.push("fonte-web-sem-data");
      if (c.reviewStatus === "approved") flags.push("marcado-aprovado");
    }
    if (n.domain !== "molecular" && !(n.externalIds?.length)) flags.push("sem-id-ontologia");
    if ((names.get(n.name.toLocaleLowerCase("pt-BR"))?.length ?? 0) > 1) flags.push("nome-duplicado");
    if (n.relations.length === 0 && n.id !== "human") flags.push("sem-relacao");
    for (const t of partOf.get(n.id) ?? []) {
      if (byId.has(t) && !byId.get(t)!.relations.some((r) => r.target === n.id)) { flags.push("parte-sem-inversa"); break; }
    }
    if (absolutes.length) flags.push("generalizacao");
    // Prioridade de revisão especializada (metodologia em METODOLOGIA.md).
    const priority = journeyOf.has(n.id) ? 1
      : kinds.some((k) => k !== "reference-model") ? 1
      : shown.length > 0 && ["organ", "system", "body"].includes(n.type) ? 2
      : shown.length > 0 ? 3 : 4;
    return {
      id: n.id, name: n.name, scientificName: n.scientificName ?? "", domain: n.domain, type: n.type,
      level: organizationLevelOf(n) ?? "", externalIds: (n.externalIds ?? []).map((e) => e.id).join(" "),
      sources: c?.sources.length ?? 0, sourceIds: (c?.sources ?? []).map((s) => s.id).join(" "),
      reviewStatus: c?.reviewStatus ?? "", scenes: shown.join(" "), representation: kinds.join(" "),
      journey: (journeyOf.get(n.id) ?? []).join(" "), absolutes: absolutes.join(" "), priority, flags,
    };
  });

  const sceneRows = scenes.map((s) => ({
    nodeId: s.nodeId, name: byId.get(s.nodeId)?.name ?? "", kind: s.representation.kind,
    origin: "origin" in s.representation ? s.representation.origin : "",
    note: "note" in s.representation ? s.representation.note ?? "" : "",
    unit: "sceneUnit" in s.representation ? `${s.representation.sceneUnit.value} ${s.representation.sceneUnit.unit}` : "fora de escala",
    assets: s.assets.map((a) => a.assetId).join(" "), objects: s.assets.reduce((k, a) => k + (a.objects?.length ?? 0), 0),
    journey: (journeyOf.get(s.nodeId) ?? []).join(" "),
  }));

  const tracked = execFileSync("git", ["ls-files", "public"], { encoding: "utf8" }).split("\n").filter((f) => f.endsWith(".glb")).map((f) => f.replace(/^public/, ""));
  const used = new Set(assets.flatMap((a) => [a.source, a.preview].filter((x): x is string => !!x)));
  const assetRows = assets.map((a) => ({
    assetId: a.assetId, source: a.source, preview: a.preview ?? "", origin: a.credit.origin, title: a.credit.title,
    creators: a.credit.creators.join("; "), publisher: a.credit.publisher, sourceUrl: a.credit.source.url,
    license: a.credit.license?.label ?? "", licenseUrl: a.credit.license?.url ?? "", modifications: a.credit.modifications.length,
    usedIn: scenes.filter((s) => s.assets.some((x) => x.assetId === a.assetId)).map((s) => s.nodeId).join(" "),
  }));
  const unused = tracked.filter((f) => !used.has(f));

  const count = (f: string) => rows.filter((r) => r.flags.includes(f)).length;
  const summary = {
    nodes: nodes.length, scenes: scenes.length, assets: assets.length, trackedGlb: tracked.length, glbOutsideCatalog: unused.length,
    journeySteps: journey.map((e) => [e.id, e.steps.length]),
    reviewStatus: Object.fromEntries(["draft", "pending_review", "approved", ""].map((k) => [k || "sem-conteudo", rows.filter((r) => r.reviewStatus === k).length])),
    flags: Object.fromEntries(["sem-conteudo", "sem-fonte", "fonte-sem-link", "fonte-web-sem-data", "marcado-aprovado", "sem-id-ontologia", "nome-duplicado", "sem-relacao", "parte-sem-inversa", "generalizacao"].map((f) => [f, count(f)])),
    priority: Object.fromEntries([1, 2, 3, 4].map((p) => [p, rows.filter((r) => r.priority === p).length])),
    representation: Object.fromEntries([...new Set(sceneRows.map((s) => s.kind))].map((k) => [k, sceneRows.filter((s) => s.kind === k).length])),
    licenses: Object.fromEntries([...new Set(assetRows.map((a) => a.license || "(sem licença: origem própria)"))].map((l) => [l, assetRows.filter((a) => (a.license || "(sem licença: origem própria)") === l).length])),
    partOfCycles: cycles, duplicateNames: [...names].filter(([, ids]) => ids.length > 1).map(([name, ids]) => ({ name, ids })),
  };

  mkdirSync(OUT, { recursive: true });
  const csv = (data: Record<string, unknown>[]) => {
    const keys = Object.keys(data[0] ?? {});
    const cell = (v: unknown) => { const s = Array.isArray(v) ? v.join(" ") : String(v ?? ""); return /[",;\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
    return "﻿" + [keys.join(";"), ...data.map((d) => keys.map((k) => cell(d[k])).join(";"))].join("\n") + "\n";
  };
  writeFileSync(`${OUT}/inventario-nos.csv`, csv([...rows].sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id))));
  writeFileSync(`${OUT}/inventario-cenas.csv`, csv(sceneRows));
  writeFileSync(`${OUT}/inventario-ativos.csv`, csv(assetRows));
  writeFileSync(`${OUT}/auditoria-automatizada.json`, JSON.stringify({ summary, glbOutsideCatalog: unused }, null, 2) + "\n");
  console.log(JSON.stringify(summary, null, 1));
  expect(rows.length).toBe(nodes.length);
});
