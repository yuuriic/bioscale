import type { NextConfig } from "next";

/**
 * Modelos 3D servidos de `public/assets/models/` têm a versão no nome do
 * arquivo (`*.vN.glb`) e conteúdo imutável: uma alteração publica um novo
 * nome, nunca substitui o arquivo existente (docs/ASSETS.md). Por isso podem
 * ser guardados pelo navegador sem revalidação.
 */
export const IMMUTABLE_MODEL_CACHE_CONTROL = "public, max-age=31536000, immutable";

/**
 * O catálogo do Design System usa arquivos `*.catalog.tsx` em src/app. Eles só
 * viram rotas em desenvolvimento, ou numa build feita com BIOSCALE_CATALOG=1;
 * na build de produção, `/design-system` não existe.
 */
const catalog = process.env.NODE_ENV !== "production" || process.env.BIOSCALE_CATALOG === "1";

// Na prévia privada do VS Code, permita só o host desta execução. Sem curingas.
const tunnel = process.env.BIOSCALE_DEV_TUNNEL_HOST;
const nextConfig: NextConfig = {
  ...(process.env.NODE_ENV === "development" && tunnel && /^[a-z0-9-]+-\d+\.[a-z0-9]+\.devtunnels\.ms$/.test(tunnel)
    ? { allowedDevOrigins: [tunnel] }
    : {}),
  agentRules: false,
  // O indicador do Next cobre os links de navegação em telas estreitas.
  devIndicators: false,
  pageExtensions: catalog ? ["catalog.tsx", "tsx", "ts"] : ["tsx", "ts"],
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
