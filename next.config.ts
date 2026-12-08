import type { NextConfig } from "next";

/**
 * Modelos 3D servidos de `public/assets/models/` têm a versão no nome do
 * arquivo (`*.vN.glb`) e conteúdo imutável: uma alteração publica um novo
 * nome, nunca substitui o arquivo existente (docs/ASSETS.md). Por isso podem
 * ser guardados pelo navegador sem revalidação.
 */
export const IMMUTABLE_MODEL_CACHE_CONTROL = "public, max-age=31536000, immutable";

const nextConfig: NextConfig = {
  agentRules: false,
  async headers() {
    return [
      {
        source: "/assets/models/:path*",
        headers: [{ key: "Cache-Control", value: IMMUTABLE_MODEL_CACHE_CONTROL }],
      },
    ];
  },
};

export default nextConfig;
