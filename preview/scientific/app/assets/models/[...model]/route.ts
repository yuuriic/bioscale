import { cellularModels } from "@/scientific/cellular";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { SCIENTIFIC_ASSETS } from "@/scientific/scenes";
import { repositoryRoot } from "../../../../repository-root";

const PREFIX = "/assets/models/";
const models = [...SCIENTIFIC_ASSETS.assets, ...cellularModels().assets].map(({ source }) => source.slice(PREFIX.length));
const publicDir = resolve(repositoryRoot, "public");

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return models.map((path) => ({ model: path.split("/") }));
}

export async function GET(_request: Request, { params }: { readonly params: Promise<{ model: string[] }> }) {
  const model = (await params).model.join("/");
  if (!models.includes(model)) return new Response(null, { status: 404 });

  return new Response(await readFile(resolve(publicDir, "assets/models", model)), {
    headers: {
      "Content-Type": "model/gltf-binary",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
