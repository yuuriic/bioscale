import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";

// O catálogo é de desenvolvimento: não vira rota na build de produção e não
// entra no produto (docs/design/DESIGN-SYSTEM.md).
const SRC = fileURLToPath(new URL("../..", import.meta.url));
const read = (file: string) => readFileSync(`${SRC}${file}`, "utf8");
const sources = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => /\.tsx?$/.test(file) && !file.endsWith(".test.ts"));

const product = sources.filter((file) => !file.startsWith("app/design-system/"));

const ROUTE_FILES = /(^|\/)(page|layout|template|route|loading|error|default|not-found)(\.catalog)?\.tsx?$/;

async function pageExtensions(): Promise<readonly string[]> {
  vi.resetModules();
  return (await import("../../../next.config")).default.pageExtensions!;
}

describe("design system catalog", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("names every route file so that the production build ignores it", () => {
    const routes = sources.filter((file) => file.startsWith("app/design-system/") && ROUTE_FILES.test(file));
    expect(routes.length).toBeGreaterThanOrEqual(3);
    for (const file of routes) {
      expect(file).toMatch(/\.catalog\.tsx$/);
    }
    for (const file of product) {
      expect(file).not.toMatch(/\.catalog\.tsx?$/);
    }
  });

  it("is a route in development and in a build that asks for it, and not in the production build", async () => {
    vi.stubEnv("BIOSCALE_CATALOG", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(await pageExtensions()).toEqual(["tsx", "ts"]);
    vi.stubEnv("BIOSCALE_CATALOG", "1");
    expect(await pageExtensions()).toContain("catalog.tsx");
    vi.stubEnv("BIOSCALE_CATALOG", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(await pageExtensions()).toContain("catalog.tsx");
  });

  it("does not break the type check of the production build after a development session", () => {
    // Os tipos de rotas gerados pelo `next dev` incluem o catálogo, que a build não conhece.
    expect(JSON.parse(read("../tsconfig.json"))).toMatchObject({ exclude: expect.arrayContaining([".next/dev/types"]) });
  });

  it("is neither imported by the product nor linked from it", () => {
    for (const file of product) {
      expect(read(file), file).not.toMatch(/from "[^"]*design-system\//);
      expect(read(file), file).not.toContain('href="/design-system');
    }
  });

  it("does not mount the product's Canvas nor the exploration panel, and opens a Canvas of its own only in the environment lab", () => {
    const layout = read("app/layout.tsx");
    expect(layout).toMatch(/<ProductOnly>\s*<ExperienceBackdrop \/>\s*<ExperienceRenderingBridge \/>\s*<\/ProductOnly>/);
    expect(layout).toMatch(/<ProductOnly>\s*<ExplorationInterface \/>\s*<\/ProductOnly>/);
    const catalog = sources.filter((name) => name.startsWith("app/design-system/"));
    for (const file of catalog) {
      expect(read(file), file).not.toMatch(/from "(three|@react-three)|@\/rendering\/(canvas|scenes|assets)/);
    }
    for (const file of catalog.filter((name) => !name.startsWith("app/design-system/environment/"))) {
      expect(read(file), file).not.toMatch(/@\/rendering|@\/experience|experience-rendering-bridge/);
    }
    // Um runtime próprio: nada do que se faz no laboratório chega à experiência do produto.
    expect(read("app/design-system/environment/environment-lab.tsx")).toMatch(
      /<ExperienceRuntimeProvider>\s*<Environment [^>]*\/>\s*<\/ExperienceRuntimeProvider>/,
    );
  });
});

describe("product identity", () => {
  it("uses BioWave only as the backdrop and does not activate the dark theme yet", () => {
    const outside = product.filter((name) => !name.startsWith("components/ui/"));
    expect(outside.filter((file) => read(file).includes("components/ui/biowave/"))).toEqual(["app/experience-backdrop.tsx"]);
    for (const file of outside) {
      expect(read(file), file).not.toMatch(/components\/ui\/theme\//);
      expect(read(file), file).not.toContain("data-theme");
    }
  });

  it("adds no graphics context besides BioWave's 2D canvas", () => {
    const contexts = sources.filter((file) => /\.getContext\(/.test(read(file)));
    expect(contexts.filter((file) => file.startsWith("components/"))).toEqual(["components/ui/biowave/controller.ts"]);
    expect(read("components/ui/biowave/controller.ts")).toMatch(/getContext\("2d"\)/);
  });

  it("serves the font from the site itself, in one small file", () => {
    expect(read("app/layout.tsx")).toContain("next/font/local");
    const fonts = readdirSync(`${SRC}app/fonts`).filter((file) => file.endsWith(".woff2"));
    expect(fonts).toHaveLength(1);
    expect(readFileSync(`${SRC}app/fonts/${fonts[0]}`).byteLength).toBeLessThan(100_000);
    expect(read("app/fonts/geist-OFL.txt")).toContain("SIL OPEN FONT LICENSE");
  });
});
