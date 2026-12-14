import { describe, expect, it } from "vitest";
import { backdropFocus, FINE_STRUCTURE_SCENES } from "./backdrop-focus";
import { createApplicationExperience } from "./experience-config";

const layer = (visible: boolean, transparent: boolean) => ({ layerId: "surface", visible, transparent });

describe("backdrop focus", () => {
  it("quiets the waves under scenes of fine structures, all of them registered", () => {
    const { scenes } = createApplicationExperience();
    for (const nodeId of FINE_STRUCTURE_SCENES) {
      expect(scenes.getScene(nodeId), nodeId).toBeDefined();
      expect(backdropFocus(nodeId, []), nodeId).toBe("quiet");
    }
    expect(backdropFocus("human", [])).toBe("standard");
  });

  it("quiets the waves while they can be seen through a transparent layer", () => {
    expect(backdropFocus("human", [layer(true, true)])).toBe("quiet");
    expect(backdropFocus("human", [layer(true, false)])).toBe("standard");
    expect(backdropFocus("human", [layer(false, true)])).toBe("standard");
  });
});
