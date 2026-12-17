import { BoxGeometry, Group, Mesh } from "three";
import { expect, it, vi } from "vitest";
import { retainPreviewGeometry } from "./preview-geometry";

it("releases upload buffers once the last preview has unmounted", async () => {
  const geometry = new BoxGeometry();
  const source = new Group();
  source.add(new Mesh(geometry), new Mesh(geometry));
  const dispose = vi.spyOn(geometry, "dispose");
  const leaveFirst = retainPreviewGeometry(source);
  const leaveSecond = retainPreviewGeometry(source);
  leaveFirst();
  await Promise.resolve();
  expect(dispose).not.toHaveBeenCalled();

  leaveSecond();
  const leaveReplacement = retainPreviewGeometry(source);
  await Promise.resolve();
  expect(dispose).not.toHaveBeenCalled();

  leaveReplacement();
  await Promise.resolve();
  expect(dispose).toHaveBeenCalledTimes(1);
  expect(geometry.getAttribute("position").count).toBeGreaterThan(0);
});
