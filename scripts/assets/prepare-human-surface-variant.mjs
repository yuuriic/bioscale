// node scripts/assets/prepare-human-surface-variant.mjs <gltfpack cli.js> [--check]
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { HRA_ASSETS } from "./hra-assets.mjs";

const [cli, mode] = process.argv.slice(2);
if (!cli || (mode !== undefined && mode !== "--check")) {
  throw new Error("Usage: node scripts/assets/prepare-human-surface-variant.mjs <gltfpack cli.js> [--check]");
}

const source = HRA_ASSETS["human-body-surface"];
const destination = source.output.replace(/\.v2\.glb$/, ".v3.glb");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
if (sha256(readFileSync(source.output)) !== source.outputSha256) {
  throw new Error("The versioned surface v2 does not match the HRA manifest.");
}

function gltfpack(args) {
  const result = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.error?.message ?? (result.stderr || result.stdout));
  }
  return result.stdout.trim();
}

const version = gltfpack(["-v"]);
if (version !== "gltfpack 1.3") throw new Error(`Expected gltfpack 1.3, received ${version}.`);

const temporary = mkdtempSync(join(tmpdir(), "bioscale-surface-"));
const packed = join(temporary, "surface.glb");
try {
  gltfpack(["-i", source.output, "-o", packed, "-noq", "-si", "0.45", "-se", "0.0002", "-kn", "-km", "-ke"]);
  const bytes = readFileSync(packed);
  const binOffset = 20 + bytes.readUInt32LE(12);
  const document = JSON.parse(bytes.toString("utf8", 20, binOffset));
  document.asset.copyright = source.copyright.replace(
    "geometry unchanged.",
    "geometry simplified by BioScale with gltfpack, without vertex quantization.",
  );

  // The tool drops asset.copyright. Restore it while retaining the packed BIN chunk.
  const metadata = Buffer.from(JSON.stringify(document));
  const padding = Buffer.alloc((4 - metadata.length % 4) % 4, 0x20);
  const header = bytes.subarray(0, 20);
  header.writeUInt32LE(20 + metadata.length + padding.length + bytes.length - binOffset, 8);
  header.writeUInt32LE(metadata.length + padding.length, 12);
  const result = Buffer.concat([header, metadata, padding, bytes.subarray(binOffset)]);
  if (mode === "--check") {
    if (!result.equals(readFileSync(destination))) throw new Error("Surface v3 is not byte-for-byte reproducible.");
  } else {
    writeFileSync(destination, result, { flag: "wx" });
  }
  console.log(`${destination}  ${result.length} B  SHA-256 ${sha256(result)}`);
} finally {
  if (existsSync(packed)) unlinkSync(packed);
  rmdirSync(temporary);
}
