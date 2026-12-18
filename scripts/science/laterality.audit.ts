/**
 * Bloco 10.1 · auditoria de lateralidade.
 *
 * Para cada estrutura com lado no nome ("esquerdo", "direita"…), confere três coisas, sem decidir anatomia:
 * 1. o nome em português, o identificador do nó e o nome do objeto no arquivo 3D dizem o mesmo lado;
 * 2. em cada par esquerdo/direito com o mesmo nome base e a mesma origem (HRA, BodyParts3D…), o centro da
 *    estrutura esquerda fica do mesmo lado (sinal de x) que em todos os outros pares dessa origem;
 * 3. o lado majoritário de cada origem, para registro (qual sinal de x é a esquerda do corpo).
 * Posições no referencial do próprio arquivo (matriz do mundo do GLB completo). Executar com:
 *   npx vitest run --config scripts/science/vitest.audit.config.mts laterality
 */
import { readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { Box3, Vector3, type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createApplicationExperience } from "@/app/experience-config";
import { originalSource } from "@/app/delivery-variants";
import { configureGltfLoader } from "@/rendering/assets/gltf-loading";

const OUT = "docs/evaluation/A-revisao-cientifica";
type Side = "E" | "D";
const sideOfName = (name: string): Side | undefined =>
  /\besquerd[oa]s?\b/i.test(name) ? "E" : /\bdireit[oa]s?\b/i.test(name) ? "D" : undefined;
const sideOfId = (id: string): Side | undefined => (/(^|-)left(-|$)/.test(id) ? "E" : /(^|-)right(-|$)/.test(id) ? "D" : undefined);
const sideOfObject = (name: string): Side | undefined =>
  /(_L|_left|\bleft\b)(\b|_|$)/i.test(name) ? "E" : /(_R|_right|\bright\b)(\b|_|$)/i.test(name) ? "D" : undefined;
const baseName = (name: string) => name.replace(/\b(esquerd|direit)[oa]s?\b/gi, "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pt-BR");

async function load(path: string): Promise<Object3D> {
  const loader = new GLTFLoader();
  configureGltfLoader(loader);
  const { scene } = await loader.parseAsync(new Uint8Array(readFileSync(path)).buffer, "");
  scene.updateMatrixWorld(true);
  return scene;
}

test("lateralidade das estruturas com lado no nome", { timeout: 600_000 }, async () => {
  const app = createApplicationExperience();
  const graph = app.graph;
  const rows: { nodeId: string; name: string; side: Side; idSide: string; object: string; objectSide: string; assetId: string; origin: string; x: number; problem: string }[] = [];
  const loaded = new Map<string, Object3D>();
  for (const scene of app.scenes.scenes) {
    for (const entry of scene.assets) {
      const sided = (entry.objects ?? []).filter((o) => sideOfName(graph.getNode(o.nodeId)?.name ?? ""));
      if (sided.length === 0) continue;
      const asset = app.assets.getAsset(entry.assetId);
      if (!asset) continue;
      const file = "public" + originalSource(asset.source);
      if (!loaded.has(file)) loaded.set(file, await load(file));
      const root = loaded.get(file)!;
      for (const o of sided) {
        if (rows.some((r) => r.nodeId === o.nodeId && r.assetId === entry.assetId)) continue;
        const name = graph.getNode(o.nodeId)!.name;
        const box = new Box3();
        // O nome pode estar numa malha ou num grupo de malhas: a caixa inclui os descendentes.
        for (const named of root.getObjectsByProperty("name", o.name)) box.expandByObject(named);
        const side = sideOfName(name)!;
        const idSide = sideOfId(o.nodeId) ?? "";
        const objectSide = sideOfObject(o.name) ?? "";
        const problem = [box.isEmpty() ? "objeto-ausente" : "", idSide && idSide !== side ? "id-diverge" : "", objectSide && objectSide !== side ? "objeto-diverge" : ""].filter(Boolean).join(" ");
        rows.push({ nodeId: o.nodeId, name, side, idSide, object: o.name, objectSide, assetId: entry.assetId, origin: asset.credit.publisher, x: box.isEmpty() ? NaN : box.getCenter(new Vector3()).x, problem });
      }
    }
  }

  // Pares esquerdo/direito de mesmo nome base e mesma origem.
  const pairs: { origin: string; base: string; left: string; right: string; leftX: number; rightX: number; leftSign: number }[] = [];
  const byKey = new Map<string, typeof rows>();
  for (const r of rows) {
    const key = r.origin + "|" + baseName(r.name);
    (byKey.get(key) ?? byKey.set(key, []).get(key)!).push(r);
  }
  for (const [key, group] of byKey) {
    const l = group.find((r) => r.side === "E"); const d = group.find((r) => r.side === "D");
    if (!l || !d || Number.isNaN(l.x) || Number.isNaN(d.x)) continue;
    pairs.push({ origin: l.origin, base: key.split("|")[1] ?? "", left: l.nodeId, right: d.nodeId, leftX: l.x, rightX: d.x, leftSign: Math.sign(l.x - d.x) });
  }
  const origins = [...new Set(pairs.map((p) => p.origin))].map((origin) => {
    const of = pairs.filter((p) => p.origin === origin);
    const plus = of.filter((p) => p.leftSign > 0).length;
    const majority = plus >= of.length - plus ? 1 : -1;
    return { origin, pairs: of.length, leftAtPlusX: plus, leftAtMinusX: of.length - plus, majority: majority > 0 ? "esquerda em +x" : "esquerda em −x",
      outliers: of.filter((p) => p.leftSign !== majority).map((p) => `${p.left} × ${p.right}`) };
  });

  const csv = ["nodeId;nome;lado;lado-id;objeto;lado-objeto;asset;origem;centro-x;problema",
    ...rows.map((r) => [r.nodeId, r.name, r.side, r.idSide, r.object, r.objectSide, r.assetId, r.origin, Number.isNaN(r.x) ? "" : r.x.toFixed(4), r.problem].join(";"))].join("\n");
  writeFileSync(`${OUT}/lateralidade.csv`, "﻿" + csv + "\n");
  const summary = {
    method: "Lado lido no nome em português, comparado ao identificador do nó e ao nome do objeto; pares esquerdo/direito comparados pelo centro da caixa (x) no referencial do arquivo completo.",
    structures: rows.length, withProblem: rows.filter((r) => r.problem).map((r) => ({ nodeId: r.nodeId, problem: r.problem, object: r.object })),
    pairs: pairs.length, origins,
  };
  writeFileSync(`${OUT}/lateralidade.json`, JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify({ ...summary, withProblem: summary.withProblem.length }, null, 1));
  expect(rows.length).toBeGreaterThan(0);
});
