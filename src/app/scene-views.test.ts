import { describe, expect, it } from "vitest";
import { createApplicationExperience } from "./experience-config";
import { compassOf, describeView, isAnatomical, viewPosition, viewsOf } from "./scene-views";

const { scenes } = createApplicationExperience();
const scene = (nodeId: string) => scenes.getScene(nodeId)!;
const GEOMETRIC = ["nervous-tissue", "neuron", "neuronal-cell-body", "nucleus", "chromatin", "chromosome", "nucleosome", "dna"];

describe("viewsOf", () => {
  it("gives anatomical names only to anatomical reference models", () => {
    expect(scenes.scenes.filter((candidate) => !isAnatomical(candidate)).map(({ nodeId }) => nodeId).sort()).toEqual([...GEOMETRIC].sort());
    for (const candidate of scenes.scenes) {
      const labels = viewsOf(candidate).map(({ label }) => label);
      expect(labels).toHaveLength(6);
      if (isAnatomical(candidate)) {
        expect(labels).toEqual(["Anterior", "Posterior", "Lateral esquerda", "Lateral direita", "Superior", "Inferior"]);
      } else {
        expect(labels.join(" "), candidate.nodeId).not.toMatch(/anterior|posterior|lateral|esquerda|direita|superior|inferior/i);
      }
    }
  });

  it("looks at the left side of the body from X+, where its left structures are", () => {
    const left = viewsOf(scene("human")).find(({ id }) => id === "left")!;
    expect(left.direction).toEqual([1, 0, 0]);
    // Uma estrutura esquerda do atlas está em X+: a vista lateral esquerda a tem à frente.
    const { position, target } = scene("anatomy").camera;
    expect(viewPosition(position, target, left.direction)[0]).toBeGreaterThan(target[0]);
  });

  it("starts the views of a model without anatomical directions from its opening", () => {
    for (const nodeId of GEOMETRIC) {
      const { camera } = scene(nodeId);
      const front = viewsOf(scene(nodeId)).find(({ id }) => id === "front")!.direction;
      const [x, , z] = camera.position.map((value, i) => value - camera.target[i]!);
      expect(Math.atan2(front[0], front[2]), nodeId).toBeCloseTo(Math.atan2(x!, z!));
    }
  });

  it("never mirrors: the six directions are orthogonal and keep their handedness", () => {
    for (const candidate of [scene("human"), scene("dna")]) {
      const by = Object.fromEntries(viewsOf(candidate).map(({ id, direction }) => [id, direction]));
      const [left, top, front] = [by.left!, by.top!, by.front!];
      const cross = [left[1] * top[2] - left[2] * top[1], left[2] * top[0] - left[0] * top[2], left[0] * top[1] - left[1] * top[0]];
      cross.forEach((value, i) => expect(value).toBeCloseTo(front[i]!));
      by.back!.forEach((value, i) => expect(value).toBeCloseTo(-front[i]!));
      by.right!.forEach((value, i) => expect(value).toBeCloseTo(-left[i]!));
    }
  });
});

describe("viewPosition", () => {
  it("keeps the distance and stays off the poles, where the vertical would be lost", () => {
    for (const direction of [[0, 1, 0], [0, -1, 0], [1, 0, 0]] as const) {
      const [x, y, z] = viewPosition([0, 0, 2], [0, 0.5, 0], direction);
      expect(Math.hypot(x, y - 0.5, z)).toBeCloseTo(Math.hypot(2, 0.5));
      expect(Math.hypot(x, z)).toBeGreaterThan(0.05);
    }
  });
});

describe("compassOf", () => {
  it("shows the orientation only where directions have anatomical names", () => {
    expect(compassOf(undefined)).toBeUndefined();
    expect(compassOf(scene("dna"))).toBeUndefined();
    expect(compassOf(scene("human"))?.directions).toEqual([
      { letter: "E", direction: [1, 0, 0] },
      { letter: "D", direction: [-1, 0, 0] },
      { letter: "S", direction: [0, 1, 0] },
      { letter: "I", direction: [0, -1, 0] },
      { letter: "A", direction: [0, 0, 1] },
      { letter: "P", direction: [0, 0, -1] },
    ]);
  });
});

describe("describeView", () => {
  it("says in words from where the body is seen", () => {
    expect(describeView([0, 0, 3], [0, 0, 0])).toBe("Vista anterior");
    expect(describeView([0, 1, -3], [0, 1, 0])).toBe("Vista posterior");
    expect(describeView([2, 0, 2], [0, 0, 0])).toBe("Vista anterior e lateral esquerda");
    expect(describeView([-3, 0.1, 0], [0, 0, 0])).toBe("Vista lateral direita");
    expect(describeView([-2, 2, -2], [0, 0, 0])).toBe("Vista posterior, lateral direita e superior");
    expect(describeView([0, -3, 0.1], [0, 0, 0])).toBe("Vista inferior");
  });
});
