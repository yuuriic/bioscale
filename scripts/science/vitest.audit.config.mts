import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** Auditoria científica documental do Bloco 10: gera o inventário, não faz parte da suíte. */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("../../src", import.meta.url)) } },
  test: { environment: "node", include: ["scripts/science/*.audit.ts"], root: fileURLToPath(new URL("../..", import.meta.url)) },
});
