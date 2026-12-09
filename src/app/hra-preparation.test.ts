import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const SCRIPT = resolve("scripts/assets/prepare-hra-asset.mjs");
const MEDULLA = resolve("public/assets/models/anatomy/human/human-spinal-cord.v1.glb");
const OBJECT_NAME = "VH_M_spinal_cord";
const UBERON_ID = "UBERON:0002240";
const FRAME = "https://purl.humanatlas.io/graph/hra-ccf-body#VHMale";

const placement = {
  x_translation: 0, y_translation: 0, z_translation: 0, translation_unit: "millimeter",
  x_rotation: 0, y_rotation: 0, z_rotation: 0, rotation_unit: "degree",
  x_scaling: 1, y_scaling: 1, z_scaling: 1,
};

function assetDimensions() {
  const bytes = readFileSync(MEDULLA);
  const model = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12))) as {
    accessors: { min: [number, number, number]; max: [number, number, number] }[];
    meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  };
  const bounds = model.meshes.flatMap(({ primitives }) => primitives.map(({ attributes }) => {
    const accessor = model.accessors[attributes.POSITION];
    if (accessor === undefined) throw new Error("Medulla fixture has no POSITION accessor.");
    return accessor;
  }));
  const size = (axis: 0 | 1 | 2) => Math.max(...bounds.map(({ max }) => max[axis])) -
    Math.min(...bounds.map(({ min }) => min[axis]));
  return [size(0), size(1), size(2)] as const;
}

describe("HRA asset preparation", () => {
  let directory: string;
  let graph: string;
  let crosswalk: string;

  function writeGraph(bodyTarget = FRAME) {
    const [x, y, z] = assetDimensions();
    writeFileSync(graph, JSON.stringify({ data: [{
      id: "https://example.test/fixture#primary", x_dimension: x, y_dimension: y, z_dimension: z,
      dimension_unit: "meter", representation_of: UBERON_ID,
      object_reference: { file_name: "3d-vh-m-spinal-cord.glb", placement: { ...placement, x_rotation: -90 } },
      placements: [{ ...placement, target: bodyTarget }],
    }] }));
  }

  function prepare(options: string[], asset = "human-spinal-cord") {
    return spawnSync(process.execPath, [SCRIPT, asset, MEDULLA, graph, crosswalk, ...options], { encoding: "utf8" });
  }

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "bioscale-hra-test-"));
    graph = join(directory, "graph.json");
    crosswalk = join(directory, "crosswalk.csv");
    writeGraph();
    writeFileSync(crosswalk, `node_name,OntologyID,label\n${OBJECT_NAME},${UBERON_ID},spinal cord\n`);
  });

  afterEach(() => {
    for (const file of readdirSync(directory)) unlinkSync(join(directory, file));
    rmdirSync(directory);
  });

  it("validates the existing HRA asset in read-only mode", () => {
    const result = prepare(["--check"]);
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toMatchObject({
      output: null, frame: { transformToSkinFrame: "identity" }, crosswalk: { objects: { [OBJECT_NAME]: UBERON_ID } },
    });
  });

  it("rejects an incompatible reference body", () => {
    writeGraph(FRAME.replace("VHMale", "VHFemale"));
    const result = prepare(["--check"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("no placement of the entity in");
  });

  it("rejects an ambiguous crosswalk instead of silently taking the first row", () => {
    writeFileSync(crosswalk, `node_name,OntologyID,label\n${OBJECT_NAME},${UBERON_ID},spinal cord\n${OBJECT_NAME},UBERON:0000955,brain\n`);
    const result = prepare(["--check"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`crosswalk must map ${OBJECT_NAME} uniquely`);
  });

  it("allows an explicit idempotent export and protects versioned bytes", () => {
    const output = join(directory, "output.glb");
    expect(prepare(["--output", output]).status).toBe(0);
    expect(readFileSync(output).equals(readFileSync(MEDULLA))).toBe(true);
    expect(prepare(["--output", output]).status).toBe(0);
    writeFileSync(output, "different bytes");
    const result = prepare(["--output", output]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("refusing to overwrite different bytes");
    expect(readFileSync(output, "utf8")).toBe("different bytes");
  });

  it("requires an explicit destination or inspection for the local candidate", () => {
    const result = prepare([], "human-pelvis-reference");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("candidate has no published output");
  });
});
