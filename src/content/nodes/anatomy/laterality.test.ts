import { describe, expect, it } from "vitest";
import { internalOrganNodes } from "./internal-organs";
import { muscularNodes } from "./muscular";

const nodes = [...muscularNodes, ...internalOrganNodes];
const disputed = [
  ["left-flexor-pollicis-brevis", "FMA:37389", "bodyparts3d-4"],
  ["right-flexor-pollicis-brevis", "FMA:37388", "bodyparts3d-4"],
  ["left-middle-pharyngeal-constrictor", "FMA:46634", "bodyparts3d-4"],
  ["right-middle-pharyngeal-constrictor", "FMA:46633", "bodyparts3d-4"],
  ["left-thymus-lobe", "UBERON:0005457", "hra-thymus-male"],
  ["right-thymus-lobe", "UBERON:0005469", "hra-thymus-male"],
] as const;

describe("Laterality of reference meshes", () => {
  it.each(disputed)("marks %s in the visible summary without exchanging source IDs", (id, term, source) => {
    const node = nodes.find(n => n.id === id);
    expect(node?.name).toContain(id.startsWith("left-") ? "esquerdo" : "direito");
    expect(node?.externalIds?.map(ref => ref.id)).toContain(term);
    const content = node?.educationalContent;
    expect(content?.sources.map(ref => ref.id)).toContain(source);
    expect(content?.reviewStatus).toBe("pending_review");
    expect(content?.summary).toContain("Lateralidade não confirmada");
  });

  it("does not extend the warning to adjacent structures", () => {
    const warnings = nodes.filter(n => n.educationalContent?.summary.includes("Lateralidade não confirmada"));
    expect(warnings.map(n => n.id).sort()).toEqual(disputed.map(([id]) => id).sort());
  });
});
