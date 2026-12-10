import type { RootState } from "@react-three/fiber";

/**
 * Desenha de novo quando o navegador devolve o contexto WebGL, perdido numa
 * queda do processo de vídeo ou numa troca de driver (ARCHITECTURE.md §17.6).
 * O Three.js recria os recursos sozinho, mas, com desenho sob demanda,
 * ninguém pediria o quadro seguinte: o modelo só voltaria à tela na próxima
 * interação.
 *
 * O ouvinte vive com o elemento do Canvas, que é um só e nunca é remontado.
 */
export function redrawOnContextRestored({ gl, invalidate }: Pick<RootState, "gl" | "invalidate">): void {
  gl.domElement.addEventListener("webglcontextrestored", () => invalidate());
}
