import {paintWings} from "./paintWings";
import * as T from "three";
import { workshop, wood, cream, coral, gold, teal } from "./workshop";

// The long gallery is lit through a fanlight. Its ribs and transom sit
// behind the central picture, keeping the mat clear even in portrait.
export function atelier(
  k: ReturnType<typeof workshop>,
  compact: boolean,
  X: number,
) {
  const { root, group, box, ball, cylinder, ring, part, moves, shade } = k;
  const arch = group(root, 0, 5.03, -5.21);
  const half = new T.CircleGeometry(2.28, 48, 0, Math.PI);
  part(arch, half, "#a0e3eb", 0, 0, 0, 1);
  ball(arch, "#ffe096", -0.59, 1.01, 0.021, 0.55, 0.55, 0.042);
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      ball(
        arch,
        cream,
        sign * (1.02 + j * 0.28),
        0.39 + (j % 2) * 0.14,
        0.055,
        0.38,
        0.21,
        0.032,
      );
    box(arch, wood, sign * 2.28, -1.48, 0.08, 0.18, 3.1, 0.17);
    box(arch, gold, sign * 2.28, -1.32, 0.177, 0.04, 2.84, 0.04);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI) / 8;
    box(
      arch,
      cream,
      Math.cos(a) * 1.1,
      Math.sin(a) * 1.1,
      0.14,
      2.24,
      0.074,
      0.074,
      0,
      0,
      a,
    );
  }
  for (const [r, c] of [
    [2.32, wood],
    [2.16, cream],
    [0.59, gold],
  ] as const) {
    const rim = new T.TorusGeometry(
      r,
      r === 2.32 ? 0.13 : 0.064,
      8,
      48,
      Math.PI,
    );
    part(arch, rim, c, 0, 0, 0.15, 1);
  }
  box(arch, wood, 0, 0, 0.15, 4.97, 0.21, 0.25);
  for (const s of [-1, 1]) {
    const drape = group(root, 2.5 * s, 0, -4.81);
    for (let j = 0; j < 4; j++) {
      const fold = group(drape, s * (0.07 + j * 0.088), 4.84, j * 0.046);
      box(
        fold,
        j % 2 ? "#c95e53" : "#e97e58",
        0,
        0,
        0,
        0.14,
        4.04 - 0.18 * j,
        0.15,
        0,
        0,
        -s * 0.083,
      );
      moves.push(
        (t) => (fold.rotation.x = 0.023 * Math.sin(t * 1.8 + j * 0.38)),
      );
    }
    box(drape, gold, s * 0.115, 3.57, 0.19, 0.51, 0.117, 0.12);
    ball(drape, gold, s * 0.12, 3.32, 0.2, 0.078, 0.17, 0.078);
  }
  // Art cart with brass wheels, paint pots and bristles
  const cart = group(root, compact ? -3.52 : -6.08, 0, compact ? 5.09 : 4.05);
  cart.rotation.y = 0.36;
  cart.scale.setScalar(compact ? 0.77 : 0.91);
  shade(cart, 0, 0.016, 0, 2.9, 1.5);
  for (const y of [0.38, 1.06]) {
    box(cart, wood, 0, y, 0, 1.94, 0.15, 0.94);
    box(cart, gold, 0, y + 0.066, 0.46, 1.88, 0.04, 0.043);
  }
  for (const s of [-1, 1]) {
    for (const d of [-1, 1])
      cylinder(cart, gold, s * 0.88, 0.72, d * 0.38, 0.038, 0.85);
    part(cart, ring, "#573339", s * 0.69, 0.2, 0.38, 0.18, 0.18, 0.32);
    ball(cart, gold, s * 0.69, 0.2, 0.38, 0.061);
  }
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 0.305;
    box(
      cart,
      [coral, teal, cream, gold, wood][j],
      x,
      0.639,
      0.09,
      0.26,
      0.4,
      0.68,
      0,
      0,
      -0.13,
    );
  }
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.53;
    cylinder(cart, cream, x, 1.34, 0, 0.205, 0.42);
    cylinder(cart, [coral, teal, gold][j], x, 1.557, 0, 0.186, 0.031);
    for (let n = 0; n <= j; n++) {
      const brush = group(cart, x, 1.53, 0);
      brush.rotation.z = n * 0.32 - 0.16 * j + 0.07;
      cylinder(brush, wood, 0, 0.26, 0, 0.023, 0.58);
      cylinder(brush, gold, 0, 0.56, 0, 0.049, 0.16);
      ball(brush, [teal, coral, gold][n], 0, 0.7, 0, 0.054, 0.105, 0.052);
    }
  }
  const bench = group(root, compact ? 2.8 : X + 0.3, 0, compact ? 4.82 : 4.1);
  bench.rotation.y = -0.48;
  shade(bench, 0, 0.023, 0, 3.14, 1.78);
  for (const s of [-1, 1])
    for (const d of [-1, 1])
      cylinder(bench, wood, s * 0.91, 0.27, d * 0.31, 0.072, 0.51);
  box(bench, wood, 0, 0.53, 0, 2.24, 0.17, 1);
  box(bench, "#fca260", 0, 0.73, 0, 2.27, 0.31, 1.04);
  // The spine sits along Z. Each leaf follows the hard cover with a delay.
  const spine = group(bench, -0.04, 0.976, 0);
  spine.rotation.y = 0.23;
  const jade = "#275548";
  box(spine, jade, 0.408, -0.065, 0, 0.856, 0.062, 0.789);
  box(spine, cream, 0.406, -0.016, 0, 0.79, 0.056, 0.734);
  box(spine, coral, 0.61, 0.015, 0.34, 0.089, 0.014, 0.42);
  for (let i = 0; i < 3; i++)
    box(
      spine,
      teal,
      0.417,
      0.015,
      -0.125 + i * 0.115,
      0.47 - i * 0.08,
      0.014,
      0.024,
    );
  const leaves = [0, 1, 2].map((i) => {
    const leaf = group(spine, 0, 0.026 + i * 0.021, 0);
    const cover = i === 2;
    box(
      leaf,
      cover ? jade : cream,
      0.41,
      0,
      0,
      cover ? 0.858 : 0.8,
      cover ? 0.039 : 0.017,
      cover ? 0.795 : 0.735,
    );
    if (cover) {
      for (const s of [-1, 1]) {
        box(leaf, gold, 0.416, 0.024, s * 0.335, 0.716, 0.012, 0.017);
        box(leaf, gold, 0.416 + s * 0.354, 0.024, 0, 0.016, 0.012, 0.68);
      }
      for (let n = 0; n < 5; n++) {
        const a = (n * 2 * Math.PI) / 5;
        ball(
          leaf,
          cream,
          0.416 + 0.111 * Math.sin(a),
          0.029,
          0.111 * Math.cos(a),
          0.076,
          0.022,
          0.076,
        );
      }
      ball(leaf, gold, 0.416, 0.042, 0, 0.079, 0.031, 0.079);
    } else {
      box(leaf, i ? teal : coral, 0.41, -0.014, 0, 0.58, 0.014, 0.49);
      ball(leaf, gold, 0.54, -0.03, -0.08, 0.108, 0.018, 0.108);
      ball(leaf, cream, 0.35, -0.032, 0.071, 0.174, 0.02, 0.094);
    }
    return leaf;
  });
  for (const n of [-1, 0, 1])
    part(spine, ring, gold, 0, 0.031, n * 0.246, 0.071, 0.112, 0.12);
  let enabled = false,
    over = false,
    amount = 0,
    clock = 0;
  function pose(available: boolean, still: boolean, t: number, travel: number) {
    enabled = available && bench.visible;
    if (!enabled) over = false;
    const target = enabled && (over || travel > 0.01) ? 1 : 0;
    amount = still
      ? target
      : T.MathUtils.lerp(
          amount,
          target,
          1 - Math.exp(-Math.max(0, t - clock) * 9),
        );
    clock = t;
    leaves.forEach((leaf, i) => {
      const start = (2 - i) * 0.18;
      leaf.rotation.z =
        (Math.PI - 0.17) *
        T.MathUtils.smootherstep(amount, start, start + 0.64);
    });
    spine.position.x = -0.29 + 0.25 * amount;
  }
  return {
    wings: paintWings(k,cart,compact),
    foreground: [cart, bench],
    leaves,
    pose,
    hover(on: boolean) {
      over = on;
    },
    hit(ray: T.Raycaster) {
      return (
        enabled && bench.visible && ray.intersectObject(bench, true).length > 0
      );
    },
  };
}
