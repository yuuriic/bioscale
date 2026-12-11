import { describe, expect, it } from "vitest";
import { SCIENTIFIC_LIGHTING } from "@/rendering/lighting/lighting-profile";
import { parseEnvironment } from "./environment-state";
import { levelsOf, LIGHTING_STUDIES, withLevels } from "./lighting-studies";

describe("environment lab", () => {
  it("starts as the product looks", () => {
    const state = parseEnvironment({});
    expect(state).toEqual({ scene: "human", waves: "balanced", mask: true, still: false, light: "scientific", contactShadow: true, material: "scientific" });
    expect(LIGHTING_STUDIES[state.light].profile).toBe(SCIENTIFIC_LIGHTING);
  });

  it("reads a comparison from the address and ignores values it does not know", () => {
    expect(parseEnvironment({ scene: "brain", waves: "off", mask: "off", still: "on", light: "original", shadow: "off" })).toEqual({
      scene: "brain",
      waves: "off",
      mask: false,
      still: true,
      light: "original",
      contactShadow: false,
      material: "scientific",
    });
    expect(parseEnvironment({ waves: "storm", light: "toString", scene: ["a", "b"] })).toEqual(parseEnvironment({}));
  });

  it("makes original and experimental material comparisons reproducible from the URL", () => {
    expect(parseEnvironment({ material: "original" }).material).toBe("original");
    expect(parseEnvironment({ material: "natural" }).material).toBe("natural");
    expect(parseEnvironment({ material: ["original"] }).material).toBe("scientific");
  });

  it("keeps each study as it is until a level changes", () => {
    for (const { profile } of Object.values(LIGHTING_STUDIES)) {
      const { lights, ...rest } = withLevels(profile, levelsOf(profile));
      expect(rest).toEqual({ toneMapping: profile.toneMapping, fill: profile.fill });
      expect(lights.filter(({ intensity }) => intensity > 0)).toEqual(profile.lights);
    }
  });
});
