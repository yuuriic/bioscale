import type { NextConfig } from "next";
import { resolve } from "node:path";

const repositoryRoot = resolve(__dirname, "../..");

export default {
  agentRules: false,
  outputFileTracingRoot: repositoryRoot,
  turbopack: { root: repositoryRoot },
} satisfies NextConfig;
