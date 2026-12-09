// Posicionamentos oficiais do HRA, em ordem coluna-maior.
export const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** Produto de matrizes 4×4 em ordem coluna-maior (a · b). */
function multiply(a, b) {
  const out = new Array(16).fill(0);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 4; k++) out[column * 4 + row] += a[k * 4 + row] * b[column * 4 + k];
    }
  }
  return out;
}

function translation([x, y, z]) {
  const m = identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

function rotation(axis, degrees) {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const m = identity();
  const [i, j] = { x: [1, 2], y: [2, 0], z: [0, 1] }[axis];
  m[i * 4 + i] = c;
  m[j * 4 + i] = -s;
  m[i * 4 + j] = s;
  m[j * 4 + j] = c;
  return m;
}

export const UNIT_TO_METERS = { millimeter: 0.001, centimeter: 0.01, meter: 1 };

/** `tx.translate(T).rotateXYZ(R).scale(S)`, como em hra-api/spatial-graph.js. */
export function applyPlacement(tx, p) {
  const factor = UNIT_TO_METERS[p.translation_unit ?? "millimeter"];
  if (factor === undefined) throw new Error(`unknown translation unit ${p.translation_unit}.`);
  if (p.rotation_unit !== undefined && p.rotation_unit !== "degree") throw new Error(`unknown rotation unit ${p.rotation_unit}.`);
  const scale = identity();
  scale[0] = p.x_scaling;
  scale[5] = p.y_scaling;
  scale[10] = p.z_scaling;
  return [
    translation([p.x_translation * factor, p.y_translation * factor, p.z_translation * factor]),
    rotation("x", p.x_rotation),
    rotation("y", p.y_rotation),
    rotation("z", p.z_rotation),
    scale,
  ].reduce(multiply, tx);
}

export function sameMatrix(a, b, tolerance = 1e-9) {
  return a.every((value, index) => Math.abs(value - b[index]) <= tolerance);
}
