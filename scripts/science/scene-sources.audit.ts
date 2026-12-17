/**
 * Bloco 10.1 · de que fontes cada cena é composta. Uma cena com mais de uma origem anatômica (HRA e
 * BodyParts3D, por exemplo) junta indivíduos ou atlas diferentes e precisa dizer isso. Executar com:
 *   npx vitest run --config scripts/science/vitest.audit.config.mts scene-sources
 */
import { writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { createApplicationExperience } from "@/app/experience-config";

test("fontes por cena", () => {
  const app = createApplicationExperience();
  const rows = app.scenes.scenes.map((s) => {
    const publishers = [...new Set(s.assets.map((a) => app.assets.getAsset(a.assetId)?.credit.publisher ?? "?"))];
    const note = "note" in s.representation ? s.representation.note ?? "" : "";
    return { scene: s.nodeId, kind: s.representation.kind, assets: s.assets.length, publishers, mixed: publishers.length > 1,
      noteMentionsSources: /BodyParts3D|HRA|atlas|indivíduo|fontes diferentes/i.test(note) };
  });
  writeFileSync("docs/evaluation/A-revisao-cientifica/fontes-por-cena.json", JSON.stringify(rows, null, 2) + "\n");
  for (const r of rows) console.log(`${r.scene} | ${r.kind} | ${r.assets} | ${r.publishers.join(" + ")}${r.mixed ? ` | MISTA, nota cita fontes: ${r.noteMentionsSources}` : ""}`);
  expect(rows).toHaveLength(32);
});
