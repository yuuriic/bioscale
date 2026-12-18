import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import axe from "axe-core";
import { chromium } from "playwright";
import { contrastRatio } from "../../src/app/design-system/token-sheet.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const diagnostics = new URL("../../ci-diagnostics/", import.meta.url);
const base = "http://127.0.0.1:4173";
const output = { checks: [], assets: {}, accessibility: {}, browser: "Chromium software WebGL" };
let context, browser, page, serverError;
const server = spawn(process.execPath, [
  "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "4173",
], { cwd: root, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
server.on("error", (error) => { serverError = error; });
let serverLog = "";
for (const stream of [server.stdout, server.stderr]) {
  stream.on("data", (chunk) => { serverLog = (serverLog + chunk).slice(-100_000); });
}

const note = (name) => {
  output.checks.push(name);
  console.log(name);
};

async function waitForServer() {
  for (let i = 0; i < 90; i++) {
    if (serverError || server.exitCode !== null) throw serverError ?? new Error("Next exited before starting");
    const response = await fetch(base, { signal: AbortSignal.timeout(1500) }).catch(() => null);
    if (response?.ok) {
      await response.arrayBuffer();
      return;
    }
    await delay(500);
  }
  throw new Error("Production server did not start");
}

async function checkPublicFiles() {
  const { routes } = JSON.parse(await readFile(new URL("../../.next/prerender-manifest.json", import.meta.url)));
  const paths = Object.keys(routes).filter((route) => !route.startsWith("/_"));
  assert.equal(paths.filter((p) => p.startsWith("/explore/")).length, 32);
  for (const path of paths) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    await response.arrayBuffer();
  }
  for (const path of ["/design-system", "/explore/invalid", "/guided/invalid", "/scientific/invalid",
    "/assets/models/anatomy/candidates/bp3d-skin.meshopt.v1.glb"]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404, path);
    await response.arrayBuffer();
  }

  const glbs = execFileSync("git", ["ls-files", "-z", "--", "public/assets/models"], { cwd: root, encoding: "utf8" })
    .split("\0").filter((path) => path.endsWith(".glb"));
  // Block 10.1 removed four cellular schematic previews (docs/evaluation/A-revisao-cientifica/PREVIAS.md): 257 → 253, 54 → 50.
  assert.equal(glbs.length, 253, "Tracked GLBs must be present. Update the inventory with any intentional change.");
  assert.equal(glbs.filter((file) => file.includes(".preview.")).length, 50);
  let bytes = 0;
  for (const path of glbs) {
    const source = await readFile(new URL("../../" + path, import.meta.url));
    assert.equal(source.toString("ascii", 0, 4), "glTF", path);
    assert.equal(source.readUInt32LE(4), 2, path);
    assert.equal(source.readUInt32LE(8), source.length, path);
    const response = await fetch(base + path.slice("public".length));
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("cache-control") ?? "", /max-age=31536000, immutable/);
    assert.ok(Buffer.from(await response.arrayBuffer()).equals(source), "Served asset differs: " + path);
    bytes += source.length;
  }
  output.assets = { routes: paths.length, glbs: glbs.length, bytes };
  note("Production routes, missing-route guards and all tracked GLBs");
}

const cameraNames = ["De frente", "De trás", "De um lado", "Enquadrar", "Restaurar câmera"];
const cameraButtons = () => page.getByRole("group", { name: "Câmera", exact: true }).getByRole("button");
async function checkCamera() {
  await cameraButtons().first().waitFor();
  assert.deepEqual(await cameraButtons().evaluateAll((buttons) =>
    buttons.map((button) => button.getAttribute("aria-label") || button.textContent.trim())), cameraNames);
}

async function visibleDraw() {
  await page.waitForFunction(() => window.bioscaleCiDraws > 0, undefined, { timeout: 60000 });
}

async function a11y(label) {
  await page.evaluate(axe.source);
  const result = await page.evaluate(async () => {
    const { passes, incomplete, violations } = await window.axe.run({
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }, // 2.2 AA since Block 10.2 (target size).
    });
    return { passed: passes.length, incomplete: incomplete.map(({ id }) => id),
      violations: violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })) };
  });
  output.accessibility[label] = result;
  assert.deepEqual(result.violations, [], label);
}

async function explore() {
  await page.goto(base + "/");
  await visibleDraw();
  await checkCamera();
  await a11y("home");
  const explorer = page.getByRole("complementary", { name: "Explorar" });
  await explorer.getByRole("searchbox").fill("Medula espinal");
  await explorer.getByRole("button", { name: /^Medula espinal/ }).first().click();
  await page.getByRole("complementary", { name: "Estrutura" }).getByRole("heading", { name: "Medula espinal" }).waitFor();
  // Block 10.2: choosing a result takes focus to the structure heading, as docs/ACCESSIBILITY.md says.
  await page.waitForFunction(() => document.activeElement?.id === "exploration-structure", undefined, { timeout: 5000 });
  assert.equal(await page.locator('nav[aria-label=Escalas] [aria-current=step]').count(), 1);
  await page.locator("nav[aria-label=Escalas] button[title^=Organismo]").click();
  await page.getByRole("complementary", { name: "Estrutura" }).getByRole("heading", { name: "Corpo humano" }).waitFor();
  await explorer.locator("input[value=regions]").check();
  await explorer.getByRole("button", { name: /^Cabeça e pescoço/ }).first().click();
  await explorer.locator("input[value=scenes]").check();
  const region = page.getByRole("region", { name: /Na região cabeça/ });
  assert.match(await region.getByRole("button").first().innerText(), /Neuroanatomia da cabeça/);
  await region.getByRole("button").first().click();
  await page.waitForURL("**/explore/head-neuroanatomy");
  await page.getByRole("button", { name: "Voltar para Corpo humano" }).click();
  await page.waitForURL("**/explore/human");
  // Block 10.2: a scene change keeps keyboard focus on the 3D view instead of dropping it on the page body.
  // Block 10.2: the model's name is announced once, by the focusable group, not again by an image inside it.
  assert.equal(await page.getByRole("img", { name: /^Visualização 3D/ }).count(), 0);
  await page.getByRole("group", { name: /^Visualização 3D/ }).focus();
  await page.goBack();
  await page.waitForURL("**/explore/head-neuroanatomy");
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("role")), "group");
  await page.goForward();
  await page.waitForURL("**/explore/human");
  note("Five camera controls, search, contextual scales and regional navigation");

  await page.setViewportSize({ width: 320, height: 225 });
  await page.goto(base + "/");
  await page.locator("input[name=exploration-sheet]").first().waitFor({ state: "attached" });
  for (const tab of ["structure", "systems", "regions", "scenes"]) {
    await page.locator("input[name=exploration-sheet][value=" + tab + "]").check();
    assert.ok(await page.evaluate(() => {
      const sheet = document.querySelector("[data-sheet]");
      return document.documentElement.scrollWidth <= innerWidth && sheet.scrollWidth <= sheet.clientWidth + 1;
    }), tab);
  }
  await page.locator("input[name=exploration-sheet][value=structure]").check();
  await a11y("reflow");
  await page.setViewportSize({ width: 1440, height: 950 });
  note("320 by 225 CSS pixel reflow across all four mobile tabs");
}

const route = "/guided/do-corpo-ao-dna";
async function journey() {
  await page.goto(base + route + "#corpo-humano");
  const progress = page.getByRole("navigation", { name: "Etapas da jornada" });
  assert.equal(await progress.getByRole("link").count(), 14);
  const hashes = await progress.getByRole("link").evaluateAll((links) => links.map((link) => link.hash));
  const reveal = (hash) => page.evaluate((id) => document.getElementById(id.slice(1)).scrollIntoView(), hash);
  await page.getByRole("button", { name: "Pausar jornada" }).click();
  await page.getByRole("button", { name: "Retomar jornada" }).waitFor();
  await reveal(hashes[1]);
  assert.equal(new URL(page.url()).hash, hashes[0]);
  await page.getByRole("button", { name: "Retomar jornada" }).click();
  for (const hash of hashes.slice(1)) {
    await reveal(hash);
    await page.waitForURL((url) => url.hash === hash);
    await progress.locator('a[aria-current=step][href="' + hash + '"]').waitFor({ state: "attached" });
  }
  await a11y("journey");
  await page.getByRole("link", { name: "Encerrar jornada" }).click();
  await page.waitForURL("**/explore/dna");
  await visibleDraw();
  for (const [path, hash] of [
    ["/guided/do-neuronio-ao-nucleo", "#neuronio"], ["/guided/do-corpo-ao-neuronio", "#corpo-humano"],
  ]) {
    await page.goto(base + path);
    await page.waitForURL((url) => url.pathname === path && url.hash === hash);
  }
  note("Complete 14-step journey, pause, resume, exit and historical links");
}

// Axe cannot resolve the animated backdrop. Test the darkest possible line
// behind the comparison header, independent of the animation frame.
async function checkComparisonContrast(label) {
  const colors = await page.getByRole("banner").evaluate((header) => {
    const ctx = document.createElement("canvas").getContext("2d");
    const hex = (value) => {
      if (!CSS.supports("color", value)) throw new Error("Invalid color " + value);
      ctx.fillStyle = value;
      return ctx.fillStyle;
    };
    return {
      line: hex(getComputedStyle(header).getPropertyValue("--biowave-line-color").trim()),
      brand: hex(getComputedStyle(header.querySelector("span")).color),
      link: hex(getComputedStyle(header.querySelector("a")).color),
    };
  });
  for (const part of ["brand", "link"]) {
    const ratio = contrastRatio(colors[part], colors.line);
    assert.ok(ratio >= 4.5, label + " header " + part + " contrast " + ratio);
  }
}

async function comparisonAndRecovery() {
  await page.goto(base + "/explore/neuron");
  await page.getByText("Motoneurônio humano · 3D indisponível").waitFor();
  assert.equal(await cameraButtons().count(), 0);
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource").filter(({ name }) => name.endsWith(".glb")).length), 0);

  for (const [path, label] of [["hela", "HeLa"], ["comparativo-rato", "Rato"]]) {
    await page.goto(base + "/scientific/" + path);
    await visibleDraw();
    await checkCamera();
    await checkComparisonContrast(label);
    await a11y(label);
  }

  // Block 10.2: on a 404 the exploration interface is gone and nothing covers the way back.
  for (const path of ["/inexistente", "/explore/invalid"]) {
    await page.goto(base + path);
    const back = page.getByRole("link", { name: "Voltar ao corpo humano" });
    await back.waitFor();
    assert.equal(await page.locator("[data-exploration-workspace]").isVisible(), false, path);
    assert.equal(await back.evaluate((link) => {
      const box = link.getBoundingClientRect();
      return link.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    }), true, path);
  }

  const model = "**/nucleosome-6ke9-dna.meshopt.v1.glb";
  const abort = (route) => route.abort();
  await page.route(model, abort);
  await page.goto(base + "/explore/dna");
  const retry = page.getByRole("button", { name: "Tentar novamente" });
  await retry.waitFor();
  await page.unroute(model, abort);
  await retry.click();
  await visibleDraw();
  await retry.waitFor({ state: "hidden" });
  note("Explicit blocked neuron, distinct comparisons and GLB failure recovery");
}

await mkdir(diagnostics, { recursive: true });
try {
  await waitForServer();
  await checkPublicFiles();
  browser = await chromium.launch({
    executablePath: process.env.BIOSCALE_CHROMIUM_PATH,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  context = await browser.newContext({ viewport: { width: 1440, height: 950 }, reducedMotion: "reduce" });
  context.setDefaultTimeout(30000);
  await context.addInitScript(() => {
    window.bioscaleCiDraws = 0;
    for (const method of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
      const draw = WebGL2RenderingContext.prototype[method];
      WebGL2RenderingContext.prototype[method] = function (...args) {
        window.bioscaleCiDraws++;
        return Reflect.apply(draw, this, args);
      };
    }
  });
  page = await context.newPage();
  await explore();
  await journey();
  await comparisonAndRecovery();
} catch (error) {
  output.failure = error instanceof Error ? error.message : String(error);
  if (page) await page.screenshot({ path: fileURLToPath(new URL("browser-failure.png", diagnostics)), timeout: 3500 }).catch(() => {});
  throw error;
} finally {
  await browser?.close();
  if (server.exitCode === null && server.signalCode === null) {
    const stopped = once(server, "exit");
    server.kill();
    await stopped;
  }
  await writeFile(new URL("next-server.log", diagnostics), serverLog);
  await writeFile(new URL("browser.json", diagnostics), JSON.stringify(output, null, 2) + "\n");
}
