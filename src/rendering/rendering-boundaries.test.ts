import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Garantias estruturais da fundação de rendering (ARCHITECTURE.md §17).
// WebGL real não é testado aqui: não há ambiente gráfico no Vitest.
const SRC = fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(directory: string): string[] {
  return readdirSync(`${SRC}${directory}`, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => file.replaceAll("\\", "/"))
    .map((file) => (directory === "" ? file : `${directory}/${file}`));
}

function read(file: string): string {
  return readFileSync(`${SRC}${file}`, "utf8");
}

/** Código sem comentários: as regras valem para o que é executado. */
function code(file: string): string {
  return read(file).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
}

/** Filhos JSX do <Canvas>: do primeiro filho (CameraAdapter) até </Canvas>. */
function canvasChildren(canvas: string): string {
  const firstChild = canvas.indexOf("<CameraAdapter", canvas.indexOf("<Canvas"));
  return firstChild < 0 ? "" : canvas.slice(firstChild, canvas.indexOf("</Canvas>"));
}

function importsOf(file: string): string[] {
  return [...read(file).matchAll(/(?:from|import)\s*["']([^"']+)["']/g)].flatMap(
    (match) => match[1] ?? [],
  );
}

const RENDERING_LIBRARY = /^(three|@react-three\/.+)(\/.*)?$/;

describe("rendering layer boundaries", () => {
  it("keeps rendering libraries and the rendering layer out of the engine and the domain", () => {
    for (const directory of ["experience", "biology", "content", "types", "utils"]) {
      for (const file of sourceFiles(directory)) {
        const forbidden = importsOf(file).filter(
          (specifier) => RENDERING_LIBRARY.test(specifier) || specifier.startsWith("@/rendering"),
        );
        expect(forbidden, file).toEqual([]);
      }
    }
  });

  it("keeps rendering out of the DOM-free compilation", () => {
    const { include } = JSON.parse(read("../tsconfig.domain.json")) as { include: string[] };
    expect(include.filter((pattern) => pattern.includes("rendering"))).toEqual([]);
  });

  it("creates the R3F Canvas in a single place, inside the rendering layer", () => {
    const canvasCreators = sourceFiles("")
      .filter((file) => !file.endsWith(".test.ts"))
      .filter((file) => /<Canvas\b/.test(read(file)));
    expect(canvasCreators).toEqual(["rendering/canvas/experience-canvas.tsx"]);
  });

  it("mounts the ExperienceCanvas once, through the application bridge mounted in the layout (and in the catalog, where the layout mounts none)", () => {
    const mountsOf = (component: string) =>
      sourceFiles("")
        .filter((file) => !file.endsWith(".test.ts"))
        .flatMap((file) =>
          [...read(file).matchAll(new RegExp(`<${component}\\b`, "g"))].map(() => file),
        );
    expect(mountsOf("ExperienceCanvas")).toEqual(["app/experience-rendering-bridge.tsx"]);
    expect(mountsOf("ExperienceRenderingBridge").sort()).toEqual([
      "app/design-system/environment/environment-lab.tsx",
      "app/layout.tsx",
    ]);
  });

  it("never imports the application layer", () => {
    for (const file of sourceFiles("rendering")) {
      expect(importsOf(file).filter((s) => s.startsWith("@/app")), file).toEqual([]);
      expect(read(file), file).not.toMatch(
        /\buse(ExperienceSnapshot|ExperienceRuntime|ExperienceScenes)\b/,
      );
    }
  });

  it("depends on the Experience Engine only through the camera, layer, scene and transition contracts", () => {
    const productionFiles = sourceFiles("rendering").filter((file) => !file.endsWith(".test.ts"));
    const engineImports = productionFiles.flatMap((file) =>
      importsOf(file).filter((s) => s.startsWith("@/experience") || s.startsWith("@/biology")),
    );
    expect([...new Set(engineImports)].sort()).toEqual([
      "@/experience/camera/camera-state",
      "@/experience/layers/layer-state",
      "@/experience/scenes/scene-definition",
      "@/experience/transitions/scene-transition",
    ]);
    // Da transição, só o contrato declarativo e a função pura que o resolve.
    for (const file of productionFiles) {
      expect(read(file), file).not.toMatch(/\b(createSceneTransitions|validateSceneTransitions)\b/);
    }
    for (const file of productionFiles) {
      expect(read(file), file).not.toMatch(/^import\s+(?!type\b).*["']@\/experience/m);
      expect(read(file), file).not.toMatch(
        /\b(SceneRegistry|BiologicalGraph|NavigationController|ApplicationExperience)\b/,
      );
    }
  });

  it("receives only the active scene, the logical camera, the layers, the catalog, the selection and the interaction policy", () => {
    const canvas = read("rendering/canvas/experience-canvas.tsx");
    const props = canvas.match(/export interface ExperienceCanvasProps \{([^}]*)\}/)?.[1] ?? "";
    expect([...props.matchAll(/readonly (\w+):/g)].map((m) => m[1])).toEqual([
      "scene",
      "camera",
      "layers",
      "assets",
      "selectedNodeIds",
      "interaction",
      "transitions",
      "presentation",
    ]);
    expect(props).toMatch(/readonly scene: SceneDefinition \| undefined;/);
    expect(props).toMatch(/readonly camera: CameraState;/);
    expect(props).toMatch(/readonly layers: LayerControllerState;/);
    expect(props).toMatch(/readonly assets: AssetCatalog;/);
    expect(props).toMatch(/readonly selectedNodeIds: ReadonlySet<string>;/);
    expect(props).toMatch(/readonly interaction: CanvasInteraction;/);
    for (const file of sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"))) {
      // Sem acesso ao runtime, ao snapshot nem à navegação (frames: ver "renders on demand").
      expect(code(file), file).not.toMatch(
        /\b(navigation|currentNode|ExperienceSnapshot|ExperienceRuntime|SelectionController|setPositionAndTarget)\b/,
      );
    }
  });

  it("interprets no capabilities itself: the application decides the interaction policy", () => {
    for (const file of sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"))) {
      expect(code(file), file).not.toMatch(/\bcapabilities\b/);
    }
  });

  it("keeps no camera values of its own: the Camera Adapter applies the logical camera", () => {
    const canvas = read("rendering/canvas/experience-canvas.tsx");
    // Sem posição, rotação ou fov técnicos que possam divergir do CameraController.
    expect(canvas).toMatch(/<Canvas\s+frameloop="demand"/);
    expect(canvas).not.toMatch(/\bcamera=\{\{|\bfov\b|\bposition: \[/);
    // Nenhum elemento entre a abertura do Canvas e o CameraAdapter.
    const opening = canvas.slice(canvas.indexOf("<Canvas"), canvas.indexOf("<CameraAdapter"));
    expect(opening.replace(/=>/g, "").slice(1)).not.toMatch(/<[A-Za-z]/);
    expect(canvasChildren(canvas)).toMatch(
      /^<CameraAdapter\s+camera=\{camera\}\s+suspended=\{!idle\}\s+animate=\{animateCamera && !reducedMotion\}\s+orbit=\{layout === "explore"\}\s+appliedRef=\{appliedRef\}\s+motionRef=\{motionRef\}\s+\/>\s*<TransitionDriver\b[\s\S]*?\/>\s*<ExplorationControls\b/,
    );

    const productionFiles = sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"));
    const using = (pattern: RegExp) => productionFiles.filter((file) => pattern.test(read(file)));
    expect(using(/\buseThree\b/).sort()).toEqual([
      "rendering/assets/asset-model.tsx",
      "rendering/camera/camera-adapter.tsx",
      "rendering/camera/camera-projection.tsx",
      "rendering/camera/exploration-controls.tsx",
      "rendering/canvas/selection-label.tsx",
      "rendering/lighting/studio-environment.tsx",
      "rendering/selection/scene-surveyor.tsx",
      "rendering/transitions/transition-driver.tsx",
    ]);
    expect(using(/\blookAt\b|\bupdateProjectionMatrix\b|\bsetViewOffset\b|\.near = /)).toEqual([
      "rendering/camera/apply-camera-state.ts",
    ]);
    expect(using(/\bOrbitControls\b/)).toEqual(["rendering/camera/exploration-controls.tsx"]);
    expect(using(/\bCameraState\b/).sort()).toEqual([
      "rendering/camera/apply-camera-state.ts",
      "rendering/camera/camera-adapter.tsx",
      "rendering/camera/camera-motion.ts",
      "rendering/camera/exploration-controls.tsx",
      "rendering/canvas/experience-canvas.tsx",
      "rendering/transitions/transition-driver.tsx",
    ]);
  });

  it("mounts the camera adapter, the light rig and the SceneManager inside the Canvas, leaving layer groups to the SceneManager", () => {
    const canvas = read("rendering/canvas/experience-canvas.tsx");
    const inside = canvasChildren(canvas);
    expect(inside).toMatch(
      /<SceneManager\s+scene=\{presentation\.displayed\}\s+layers=\{presentation\.displayedLayers\}\s+assets=\{assets\}\s+loading=\{loading\}\s+selection=\{selection\}\s*\/>/,
    );
    // Luzes: num só lugar, fora da cena, para não serem refeitas a cada troca.
    expect(inside).toMatch(/<LightRig fill=\{lighting\.fill\} lights=\{lighting\.lights\} environment=\{lighting\.environment\} \/>\s*<SceneManager\b/);
    const lit = sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts") && /<\w+Light\b/.test(read(f)));
    expect(lit).toEqual(["rendering/lighting/light-rig.tsx"]);
    expect(inside).not.toMatch(/<mesh\b|<AssetModel\b|<AssetLoadStatus\b/);
    expect(canvas).not.toMatch(/<LayerGroups\b/);
    expect(read("rendering/scenes/scene-manager.tsx")).toMatch(
      /<LayerGroups layers=\{layers\} definitions=\{scene\.layers\} assets=\{resolved\} loading=\{loading\} selection=\{selection\} \/>/,
    );
  });

  it("presents the asset loading state in the DOM, outside the WebGL scene", () => {
    const canvas = read("rendering/canvas/experience-canvas.tsx");
    // A troca de cena esmaece só o elemento do Canvas; o aviso de WebGL e o estado de carregamento ficam fora dele.
    expect(canvas).toMatch(
      // Bloco 09.2: a vista do modelo recebe foco e teclas (girar, mover, aproximar), com a explicação só para leitores de tela.
      /<WebGLBoundary>[\s\S]*?\{canRotate \|\| canZoom \? \(\s*<p id=\{keysId\} hidden>[\s\S]*?<\/p>\s*\) : null\}[\s\S]*?<div\s+ref=\{viewRef\}\s+className=\{styles\.view\}[\s\S]*?onKeyDown,\s*\} : \{\}\)\}\s*>\s*<Canvas\b[\s\S]*<\/Canvas>\s*<\/div>\s*\{compass \? <Compass ref=\{compassRef\} \{\.\.\.compass\} \/> : null\}\s*\{annotation && idle \? <SelectionLabel ref=\{labelRef\}>\{annotation\}<\/SelectionLabel> : null\}\s*<\/WebGLBoundary>\s*<\/div>\s*<AssetLoadStatus state=\{loadState\} onRetry=\{retry\} \/>/,
    );
    // Bloco 10.2: o nome do modelo é anunciado uma vez, pelo grupo focável; sem ele, pela imagem.
    expect(canvas).toMatch(/\{\.\.\.\(canRotate \|\| canZoom \? \{ "aria-hidden": true \} : \{ role: "img", "aria-label": label \}\)\}/);
    expect(canvas).not.toMatch(/<Canvas\b[^>]*?\n\s*role="img"/);
    // Bloco 10.2: a vista segue focável durante a troca de cena (o foco não cai no corpo da página);
    // as teclas continuam bloqueadas até a cena assentar.
    expect(canvas).toMatch(/const canRotate = interaction\.rotate;\s*const canZoom = interaction\.zoom;/);
    expect(canvas).toMatch(/\{\.\.\.\(canRotate \|\| canZoom \? \{\s*tabIndex: 0,/);
    expect(canvas).toMatch(/if \(move === undefined \|\| \(move\.zoom === undefined \? !rotate : !zoom\)\) return;/);
    // Bloco 10.2: a vista 3D pertence a uma região nomeada, alcançável pela navegação por regiões.
    expect(canvas).toMatch(/<div className=\{styles\.viewport\} data-layout=\{layout\} role="region" aria-label="Modelo 3D">/);
    expect(canvas).toMatch(/useReducer\(reduceAssetLoadState, INITIAL_ASSET_LOAD_STATE\)/);
  });

  it("mutates materials only in the per-mount asset instance, never on the loaded cache", () => {
    const productionFiles = sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"));
    const mutating = productionFiles.filter((file) =>
      /(?<!style)\.(material|opacity|depthWrite|transparent|needsUpdate|roughness)\s*=(?!=)/.test(read(file)),
    );
    expect(mutating).toEqual(["rendering/assets/asset-instance.ts"]);
    expect(read("rendering/assets/asset-model.tsx")).toMatch(
      /const instance = useMemo\(\(\) => createAssetInstance\(gltf\.scene, objects, surfaceFinish, profile\), \[gltf, objects, surfaceFinish, profile\]\);/,
    );
    expect(read("rendering/assets/asset-model.tsx")).toMatch(
      /<primitive object=\{instance\.root\} onClick=\{handleClick\} \/>/,
    );
    expect(read("rendering/assets/asset-model.tsx")).not.toMatch(/object=\{gltf\.scene\}/);
  });

  it("has no rendering probe left: the human body surface replaced it", () => {
    expect(sourceFiles("rendering").filter((file) => /probe|debug/i.test(file))).toEqual([]);
    for (const file of sourceFiles("").filter((f) => !f.endsWith(".test.ts"))) {
      expect(read(file), file).not.toMatch(/\bRenderingProbe\b/);
    }
  });

  it("keeps the SceneManager a composer: no camera, capabilities, loading, visibility or invented content", () => {
    const manager = read("rendering/scenes/scene-manager.tsx");
    expect(manager).not.toMatch(
      /\b(useThree|useFrame|useLoader|Suspense|mesh|Material|Geometry|lookAt|scene\.camera|scene\.capabilities|GLTFLoader)\b/,
    );
    expect(manager).not.toMatch(/\bvisible=/);
  });

  it("loads assets in a single place, with the stack's GLTFLoader, Suspense and an error boundary, keeping native transforms", () => {
    const loaders = sourceFiles("")
      .filter((file) => !file.endsWith(".test.ts"))
      .filter((file) => /\buseLoader\b|\bGLTFLoader\b/.test(read(file)));
    // A configuração do loader (ADR 0018) não carrega nada: só o asset-model usa `useLoader`.
    expect(loaders).toEqual(["rendering/assets/asset-model.tsx", "rendering/assets/gltf-loading.ts"]);
    expect(read("rendering/assets/gltf-loading.ts")).not.toMatch(/useLoader\(|new GLTFLoader|\.load(Async)?\(/);

    const file = "rendering/assets/asset-model.tsx";
    expect(importsOf(file)).toEqual([
      "@react-three/fiber",
      "react",
      "@/assets/registry/asset-catalog",
      "@/experience/scenes/scene-definition",
      "@/rendering/lighting/contact-shadow",
      "@/rendering/selection/resolve-pick",
      "@/rendering/selection/selection-highlight",
      "./asset-boundary",
      "./asset-instance",
      "./asset-load-state",
      "./gltf-loading",
      "./preview-geometry",
    ]);
    // Bloco 09.2: o fallback do Suspense é o AssetPending, acompanhado da prévia de carregamento quando há.
    expect(read(file)).toMatch(
      /<AssetBoundary key=\{loading\.attempts\.get\(descriptor\.assetId\) \?\? 0\}[^>]*>\s*<Suspense fallback=\{fallback\}>/,
    );
    expect(read(file)).toMatch(/const pending = <AssetPending /);
    expect(read(file)).toMatch(/descriptor\.preview === undefined \? \(\s*pending\s*\) : \(\s*<>\s*\{pending\}\s*<PreviewBoundary>/);
    expect(read(file)).toMatch(/preview \? retainPreviewGeometry\(gltf\.scene\) : undefined/);
    expect(read(file)).not.toMatch(/\b(position|rotation|scale|visible)=\{|\buseFrame\b/);
  });

  it("renders on demand and animates only while a camera motion or a scene transition is running", () => {
    const productionFiles = sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"));
    for (const file of productionFiles) {
      expect(read(file), file).not.toMatch(/enableDamping\s*=\s*true|autoRotate\s*=\s*true/);
    }
    // useFrame só onde há animação com fim (a interpolação de câmera e a troca de
    // cena), nas luzes, no indicador de orientação e no rótulo da seleção, que
    // seguem a câmera nos quadros que outros pediram.
    expect(productionFiles.filter((file) => /\buseFrame\b/.test(read(file))).sort()).toEqual([
      "rendering/camera/camera-adapter.tsx",
      "rendering/canvas/compass.tsx",
      "rendering/canvas/selection-label.tsx",
      "rendering/lighting/light-rig.tsx",
      "rendering/transitions/transition-driver.tsx",
    ]);
    // O rótulo só pede um quadro quando a seleção ou o que está à vista mudam, nunca dentro de um.
    expect(code("rendering/canvas/selection-label.tsx").match(/invalidate\(\)/g)).toHaveLength(1);
    expect(code("rendering/canvas/selection-label.tsx")).toMatch(/useLayoutEffect\(\(\) => \{[^}]*invalidate\(\);\s*\}, \[nodeIds, version, insets, invalidate\]\)/);
    // O indicador gira sem repintar a página: SVG ou atributos custariam uma pintura por quadro.
    expect(read("rendering/canvas/compass.tsx")).not.toMatch(/<svg|setAttribute/);
    for (const file of ["rendering/lighting/light-rig.tsx", "rendering/canvas/compass.tsx"]) {
      expect(code(file), file).not.toMatch(/invalidate|useThree|useState/);
    }
    // Nenhum dos dois primeiros pede frames quando não há animação em curso.
    expect(code("rendering/camera/camera-adapter.tsx")).toMatch(/if \(motion === null[\s\S]*?\) \{\s*return;\s*\}/);
    expect(code("rendering/camera/camera-adapter.tsx")).toMatch(/if \(t >= 1\) \{\s*motionRef\.current = null;\s*\} else \{\s*invalidate\(\);/);
    expect(code("rendering/transitions/transition-driver.tsx")).toMatch(/if \(current\.phase === "idle"\) \{[\s\S]*?return;\s*\}/);
    expect(code("rendering/transitions/transition-driver.tsx")).toMatch(/if \(next\.phase !== "idle" && !waitingForAssets\) \{\s*invalidate\(\);\s*\}/);
    // Quem chama as mutações imperativas (não quem as define) pede um frame.
    const imperative = productionFiles.filter((file) =>
      /(?<!function )(setAssetOpacity|setAssetHighlight)\(|applyCameraState\(threeCamera/.test(code(file)),
    );
    expect(imperative.sort()).toEqual([
      "rendering/assets/asset-model.tsx",
      "rendering/camera/camera-adapter.tsx",
      "rendering/transitions/transition-driver.tsx",
    ]);
    for (const file of imperative) {
      expect(code(file), file).toMatch(/\binvalidate\(\)/);
    }
    expect(code("rendering/camera/exploration-controls.tsx")).toMatch(/invalidate\(\);/);
  });

  it("adds no cache, preload, queue or retry machinery of its own", () => {
    for (const file of sourceFiles("rendering").filter((f) => !f.endsWith(".test.ts"))) {
      expect(read(file), file).not.toMatch(
        /\b(useLoader\.preload|DefaultLoadingManager|LoadingManager|setTimeout|setInterval|new Map\(\)\s*;?\s*\/\/\s*cache|DRACOLoader|KTX2Loader)\b/,
      );
    }
    // ADR 0018: um só decodificador, o Meshopt, configurado num só lugar.
    const decoders = sourceFiles("rendering")
      .filter((f) => !f.endsWith(".test.ts"))
      .filter((file) => /MeshoptDecoder/.test(read(file)));
    expect(decoders).toEqual(["rendering/assets/gltf-loading.ts"]);
    const clears = sourceFiles("rendering")
      .filter((f) => !f.endsWith(".test.ts"))
      .filter((file) => /useLoader\.clear\(/.test(read(file)));
    expect(clears).toEqual(["rendering/assets/asset-model.tsx"]);
  });
});
