import type { GuidedExperience } from "@/experience/guided/guided-experience";
import { describe, expect, it } from "vitest";
import { guidedStepPath, resolveGuidedContinuation } from "./guided-continuation";

function journey(id: string, continuation?: string): GuidedExperience {
  return { id, title: id, description: id, steps: [], ...(continuation === undefined ? {} : { continuation }) };
}

function registry(...journeys: GuidedExperience[]) {
  const byId = new Map(journeys.map((experience) => [experience.id, experience]));
  return { getExperience: (id: string) => byId.get(id) };
}

describe("guided journey continuation", () => {
  it("follows registered relationships independently of ids and registry order", () => {
    const first = journey("one", "two");
    const second = journey("two", "three");
    const third = journey("three");
    const guided = registry(third, first, second);

    expect(resolveGuidedContinuation(guided, first)).toBe(second);
    expect(resolveGuidedContinuation(guided, second)).toBe(third);
    expect(resolveGuidedContinuation(guided, third)).toBeUndefined();
    expect(guidedStepPath(second.id, "first-step")).toBe("/guided/two#first-step");
  });

  it("stops at an unavailable continuation without discarding an earlier available step", () => {
    const first = journey("one", "two");
    const second = journey("two", "unknown");
    const guided = registry(first, second);

    expect(resolveGuidedContinuation(guided, first)).toBe(second);
    expect(resolveGuidedContinuation(guided, second)).toBeUndefined();
    expect(resolveGuidedContinuation(guided, undefined)).toBeUndefined();
  });

  it("follows an acyclic prefix, then stops at the cycle without affecting other chains", () => {
    const first = journey("one", "two");
    const second = journey("two", "three");
    const third = journey("three", "two");
    const fourth = journey("four", "five");
    const fifth = journey("five");
    const self = journey("self", "self");
    const guided = registry(first, second, third, fourth, fifth, self);

    expect(resolveGuidedContinuation(guided, first)).toBe(second);
    for (const member of [second, third, self]) {
      expect(resolveGuidedContinuation(guided, member)).toBeUndefined();
    }
    expect(resolveGuidedContinuation(guided, fourth)).toBe(fifth);
  });
});
