// Mede a abertura das cenas no Chrome ou no Edge, sem dependências (docs/PERFORMANCE.md).
//
//   npm run build && npm start
//   node scripts/performance/measure-scenes.mjs [opções]
//
//   --url=http://127.0.0.1:3000   site já em execução
//   --scenes=human,anatomy        cenas (padrão: todas as do inventário global)
//   --mbps=10                     velocidade da rede, com 40 ms de atraso (padrão: sem limite)
//   --cpu=4                       processador quantas vezes mais lento (padrão: 1)
//   --runs=5                      repetições por cena; mostra a mediana (padrão: 1)
//   --size=390x844                tamanho da janela (padrão: 1440x900)
//   --json=resultado.json         grava as medidas
//
// O navegador vem de CHROME_PATH ou do local padrão do sistema. Cada medida usa um perfil
// novo, isto é, com o cache vazio. A sonda roda só no navegador do ensaio: o site não coleta nada.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const INVENTORY = "docs/anatomy/global-inventory.v1.json";
const READY_TIMEOUT_MS = 180_000;
/** A cena está pronta quando a mensagem de carregamento some e o desenho para por este tempo. */
const QUIET_MS = 600;
const IDLE_WINDOW_MS = 2_000;
const BROWSERS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** Roda na página, antes de tudo: conta contextos, quadros, chamadas de desenho e triângulos. */
function probe() {
  const state = { contexts: 0, lost: 0, frames: [] };
  window.__measure = state;
  const getContext = HTMLCanvasElement.prototype.getContext;
  const known = new WeakSet();
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const context = getContext.call(this, type, ...rest);
    if (context && type === "webgl2" && !known.has(context)) {
      known.add(context);
      state.contexts += 1;
      this.addEventListener("webglcontextlost", () => (state.lost += 1));
    }
    return context;
  };
  let frame;
  const { prototype } = WebGL2RenderingContext;
  for (const [name, countArgument] of [["drawElements", 1], ["drawArrays", 2]]) {
    const draw = prototype[name];
    prototype[name] = function (...args) {
      if (!frame) {
        frame = { at: performance.now(), draws: 0, triangles: 0 };
        queueMicrotask(() => {
          state.frames.push(frame);
          frame = undefined;
        });
      }
      frame.draws += 1;
      if (args[0] === this.TRIANGLES) {
        frame.triangles += args[countArgument] / 3;
      }
      return draw.apply(this, args);
    };
  }
}

async function openBrowser(path) {
  const profile = mkdtempSync(join(tmpdir(), "bioscale-"));
  const port = 9_300 + Math.floor(Math.random() * 600);
  const flags = ["--headless=new", "--no-first-run", "--no-default-browser-check"];
  const child = spawn(path, [...flags, `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], {
    stdio: "ignore",
    windowsHide: true,
  });
  let target;
  for (let attempt = 0; attempt < 100 && !target; attempt += 1) {
    await sleep(100);
    const list = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => []);
    target = list.find((item) => item.type === "page");
  }
  if (!target) {
    child.kill();
    throw new Error("O navegador não abriu a porta de depuração.");
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  const pending = new Map();
  const listeners = [];
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.id === undefined) {
      listeners.forEach((listener) => listener(message));
      return;
    }
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) {
      reject(new Error(message.error.message));
    } else {
      resolve(message.result);
    }
  });
  let id = 0;
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      id += 1;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  return {
    send,
    onMessage: (listener) => listeners.push(listener),
    evaluate: async (expression) =>
      (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value,
    close: async () => {
      await Promise.race([send("Browser.close").catch(() => {}), sleep(1_500)]);
      child.kill();
      await sleep(300);
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
    },
  };
}

async function measure(browserPath, url, { width, height, mbps, cpu }) {
  const browser = await openBrowser(browserPath);
  try {
    const { send, evaluate } = browser;
    const glb = new Map();
    const problems = [];
    let transferred = 0;
    let files = 0;
    browser.onMessage(({ method, params }) => {
      if (method === "Network.responseReceived") {
        const { url: address, status } = params.response;
        if (/\.glb(\?|$)/.test(address)) glb.set(params.requestId, true);
        if (status >= 400) problems.push(`${status} ${address}`);
      } else if (method === "Network.loadingFinished" && glb.has(params.requestId)) {
        transferred += params.encodedDataLength;
        files += 1;
      } else if (method === "Runtime.exceptionThrown") {
        problems.push(params.exceptionDetails.text);
      }
    });
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 640 });
    await send("Emulation.setCPUThrottlingRate", { rate: cpu });
    if (mbps > 0) {
      const throughput = (mbps * 1e6) / 8;
      await send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 40,
        downloadThroughput: throughput,
        uploadThroughput: throughput / 2,
      });
    }
    await send("Page.addScriptToEvaluateOnNewDocument", { source: `(${probe})()` });
    await send("Page.navigate", { url });

    const snapshot = `(() => {
      const frames = window.__measure?.frames ?? [];
      return { status: document.querySelector("[role=status]")?.textContent, frames: frames.length, last: frames.at(-1) };
    })()`;
    const deadline = Date.now() + READY_TIMEOUT_MS;
    let quietSince = Date.now();
    let previous = -1;
    let current;
    for (;;) {
      await sleep(50);
      current = await evaluate(snapshot).catch(() => undefined);
      const settled = current?.status === "" && current.frames > 0 && current.frames === previous;
      if (!settled) quietSince = Date.now();
      previous = current?.frames ?? -1;
      if (settled && Date.now() - quietSince >= QUIET_MS) break;
      if (Date.now() > deadline) throw new Error(`não ficou pronta: ${current?.status || "sem desenho"}`);
    }
    const first = await evaluate("window.__measure.frames[0].at");
    await sleep(IDLE_WINDOW_MS);
    const after = await evaluate("({ ...window.__measure, frames: window.__measure.frames.length })");
    return {
      readyMs: Math.round(current.last.at),
      firstMs: Math.round(first),
      glbBytes: transferred,
      glbFiles: files,
      draws: current.last.draws,
      triangles: Math.round(current.last.triangles),
      idleFrames: after.frames - current.frames,
      contexts: after.contexts,
      contextsLost: after.lost,
      problems,
    };
  } finally {
    await browser.close();
  }
}

const { values } = parseArgs({
  options: {
    url: { type: "string", default: "http://127.0.0.1:3000" },
    scenes: { type: "string" },
    mbps: { type: "string", default: "0" },
    cpu: { type: "string", default: "1" },
    runs: { type: "string", default: "1" },
    size: { type: "string", default: "1440x900" },
    json: { type: "string" },
  },
});
const browserPath = BROWSERS.find((path) => path && existsSync(path));
if (!browserPath) {
  throw new Error("Nenhum navegador encontrado. Informe o caminho em CHROME_PATH.");
}
const scenes = values.scenes?.split(",") ?? JSON.parse(readFileSync(INVENTORY, "utf8")).scenes.map(({ id }) => id);
const [width, height] = values.size.split("x").map(Number);
const conditions = { width, height, mbps: Number(values.mbps), cpu: Number(values.cpu) };

const results = {};
let failures = 0;
console.log("cena                        pronta s   1º quadro s   GLBs       MB   desenhos   triângulos   repouso");
for (const scene of scenes) {
  const runs = [];
  try {
    for (let run = 0; run < Number(values.runs); run += 1) {
      runs.push(await measure(browserPath, `${values.url}/explore/${scene}`, conditions));
    }
  } catch (error) {
    failures += 1;
    console.log(`${scene.padEnd(27)} FALHOU: ${error.message}`);
    results[scene] = { error: error.message, runs };
    continue;
  }
  results[scene] = { runs };
  const value = (key) => median(runs.map((run) => run[key]));
  const problems = runs.flatMap((run) => [
    ...run.problems,
    ...(run.idleFrames > 0 ? [`${run.idleFrames} quadros em repouso`] : []),
    ...(run.contexts !== 1 || run.contextsLost > 0 ? ["contexto WebGL perdido ou repetido"] : []),
  ]);
  if (problems.length > 0) failures += 1;
  console.log(
    [
      scene.padEnd(27),
      (value("readyMs") / 1000).toFixed(2).padStart(8),
      (value("firstMs") / 1000).toFixed(2).padStart(13),
      String(value("glbFiles")).padStart(6),
      (value("glbBytes") / 1e6).toFixed(2).padStart(8),
      String(value("draws")).padStart(10),
      String(value("triangles")).padStart(12),
      String(value("idleFrames")).padStart(9),
      problems.length > 0 ? `  ${[...new Set(problems)].join("; ")}` : "",
    ].join(" "),
  );
}
if (values.json) {
  writeFileSync(values.json, `${JSON.stringify({ browserPath, url: values.url, conditions, results }, null, 2)}\n`);
}
process.exitCode = failures > 0 ? 1 : 0;
