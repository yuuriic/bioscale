import { existsSync } from "node:fs";
import { resolve } from "node:path";

const cwd = process.cwd();
export const repositoryRoot = existsSync(resolve(cwd, "preview/scientific/next.config.ts"))
  ? cwd
  : resolve(cwd, "../..");
