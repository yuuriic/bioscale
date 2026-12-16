import { describe, expect, it } from "vitest";
import { hraDiscNuclei, hraDiscs } from "@/content/nodes/anatomy/hra-discs";
import { hraSkeletalComposition } from "./skeletal-scenes";

const bindings = hraSkeletalComposition.find(asset => asset.assetId === "human-intervertebral-disks")!.objects!;

describe("HRA disc selection", () => {
  it("keeps a single selectable disc mesh for each of the 22 verified labels", () => {
    expect(hraDiscs).toHaveLength(22);
    for (const [nodeId, , name] of hraDiscs) {
      expect(bindings.filter(binding => binding.nodeId === nodeId)).toEqual([{ name, nodeId }]);
    }
  });

  it("selects the collective node for all 21 nuclei without guessing adjacent levels", () => {
    const nuclei = bindings.filter(binding => binding.name.includes("nucleus_pulposus"));
    expect(nuclei).toHaveLength(21);
    expect(nuclei.map(n => n.name)).toEqual(hraDiscNuclei.map(([name]) => name));
    expect(new Set(nuclei.map(n => n.nodeId))).toEqual(new Set(["intervertebral-disks"]));
  });
});
