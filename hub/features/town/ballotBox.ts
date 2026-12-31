import * as T from "three";
import { workshop, cream, teal, coral, gold, wood } from "./workshop";
import type { Paper } from "./feed";
export function ballotBox(k: ReturnType<typeof workshop>, desk: T.Group) {
  const { group, box, ball, cylinder } = k;
  const root = group(desk, 1.02, 1.37, -0.835);
  root.rotation.y = -0.13;
  box(root, teal, 0, 0.434, 0, 1.26, 0.86, 0.75);
  for (const y of [0.075, 0.815]) box(root, wood, 0, y, 0, 1.39, 0.12, 0.84);
  for (const x of [-0.53, 0.53]) {
    box(root, gold, x, 0.43, 0, 0.078, 0.81, 0.78);
    for (const y of [0.23, 0.63]) ball(root, cream, x, y, 0.402, 0.034);
  }
  box(root, gold, 0, 0.887, 0, 1.34, 0.056, 0.82);
  box(root, "#281f34", 0, 0.92, 0, 0.94, 0.03, 0.116);
  const seal = group(root, 0, 0.46, 0.405);
  ball(seal, coral, 0, 0, 0, 0.243, 0.243, 0.071);
  for (const x of [-1, 1]) {
    ball(seal, cream, x * 0.056, 0.04, 0.069, 0.075, 0.075, 0.018);
    box(
      seal,
      cream,
      x * 0.034,
      -0.021,
      0.07,
      0.115,
      0.147,
      0.025,
      0,
      0,
      -x * 0.78,
    );
  }
  const gears = [-1, 1].map((side) => {
    const wheel = group(root, side * 0.388, 0.606, 0.408);
    ball(wheel, wood, 0, 0, 0, 0.132, 0.132, 0.047);
    for (let i = 0; i < 4; i++)
      box(
        wheel,
        gold,
        0,
        0,
        0.048,
        0.318,
        0.058,
        0.032,
        0,
        0,
        (i * Math.PI) / 4,
      );
    ball(wheel, wood, 0, 0, 0.068, 0.087, 0.087, 0.024);
    ball(wheel, cream, 0, 0, 0.095, 0.039, 0.039, 0.019);
    return wheel;
  });
  const paper = group(root);
  box(paper, cream, 0, 0, 0, 0.777, 0.55, 0.027);
  for (let i = 0; i < 3; i++)
    box(paper, teal, 0.125, 0.111 - i * 0.088, 0.02, 0.295, 0.03, 0.013);
  ball(paper, coral, -0.196, 0.026, 0.023, 0.115, 0.115, 0.019);
  const flag = group(root, 0.582, 0.85, -0.283);
  cylinder(flag, gold, 0, 0.25, 0, 0.021, 0.57);
  box(flag, coral, -0.135, 0.427, 0, 0.27, 0.162, 0.038);
  ball(flag, gold, 0, 0.557, 0, 0.046);
  let z = 0,
    last = -1;
  return {
    root,
    paper,
    gears,
    flag,
    update(d: Paper | null, t: number, still: boolean) {
      root.visible = !!d?.ballot;
      if (!root.visible) {
        last = -1;
        return;
      }
      const confirmed = d.status === "received";
      const target =
        d.ballot === "cast"
          ? confirmed
            ? 1
            : d.placed
              ? 0.49
              : 0
          : confirmed
            ? 0
            : d.placed
              ? 0.49
              : 1;
      const dt = t - last;
      z += (target - z) * (still || last < 0 ? 1 : 1 - Math.exp(-dt * 10));
      last = t;
      const entering = T.MathUtils.smoothstep(z, 0, 0.49);
      paper.position.set(
        0.43 * (1 - entering),
        1.58 -
          0.4 * entering -
          0.62 * Math.max(0, (z - 0.49) / 0.51) +
          (still ? 0 : 0.03 * Math.sin(t * 3) * (1 - entering)),
        0,
      );
      paper.rotation.z = (entering - 1) * 0.34;
      const travel = T.MathUtils.clamp((z - 0.49) / 0.51, 0, 1);
      gears.forEach((gear, i) => {
        gear.rotation.z = (i ? 1 : -1) * travel * 3.6;
      });
      flag.rotation.z = -1.45 * (1 - T.MathUtils.smoothstep(z, 0.61, 0.96));
      seal.rotation.z = still ? 0 : Math.sin(z * Math.PI * 2) * 0.16;
    },
  };
}
