import * as T from "three";
import { wood, cream, gold, teal, coral, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
const ease = T.MathUtils.smootherstep;

// An open frame has no image plane. Both residents can reach its corner caps.
export function firstFrame(k: Kit, parent: T.Group, z: number) {
  const { group, ball, box } = k;
  const prop = group(parent, 0, 0.59, z + 0.49);
  prop.visible = false;
  const rails = [-1, 1].flatMap((s) =>
    [true, false].map((horizontal) => {
      const bar = group(prop);
      const l = horizontal ? 1.12 : 0.83;
      box(bar, wood, 0, 0, 0, l, 0.123, 0.117);
      box(bar, coral, 0, 0, 0.045, l, 0.096, 0.057);
      box(bar, gold, 0, 0.022, 0.078, l, 0.014, 0.01);
      bar.rotation.z = horizontal ? 0 : Math.PI / 2;
      const cap = group(bar, (horizontal ? s : -s) * (l / 2 - 0.056), 0, 0.068);
      box(cap, gold, 0, 0, 0, 0.145, 0.145, 0.046);
      ball(cap, cream, 0, 0, 0.036, 0.034, 0.034, 0.02);
      return { bar, s, horizontal };
    }),
  );
  const glints = [-1, 1].map((s) => {
    const light = group(prop, s * 0.497, 0.357, 0.143);
    ball(light, cream, 0, 0, 0, 0.024, 0.17, 0.026);
    ball(light, gold, 0, 0, 0, 0.116, 0.024, 0.026);
    return light;
  });
  function pose(t: number, still: boolean, open: boolean) {
    prop.visible = open;
    if (!open) return 0;
    const u = still ? 3 : t % 6;
    const fit = ease(u, 0.45, 1.85) - ease(u, 5, 5.9);
    const raise = ease(u, 2, 2.93) - ease(u, 4.28, 5);
    prop.position.y = 0.44 + 0.48 * raise;
    prop.rotation.x = -0.57 + 0.45 * raise;
    prop.rotation.z = still ? 0 : 0.09 * raise * Math.sin(4 * u);
    rails.forEach(({ bar, s, horizontal }) => {
      const gap = (1 - fit) * (horizontal ? 0.094 : 0.14);
      bar.position.set(
        horizontal ? 0 : s * (0.5 + gap),
        horizontal ? s * (0.358 + gap) : 0,
        0,
      );
    });
    glints.forEach((g, i) => {
      const a = (u - 1.84 - i * 0.32) / 0.64;
      g.visible = a > 0 && a < 1;
      g.scale.setScalar(Math.sin(Math.PI * T.MathUtils.clamp(a, 0, 1)));
      g.rotation.z = a * 0.75;
    });
    return raise;
  }
  return { prop, pose };
}

// Studio supplies on unused easels. They are physical props, never sample works.
export function studioTools(
  k: Kit,
  mount: T.Group,
  slot: number,
  large: boolean,
) {
  const { group, box, ball, cylinder, part } = k;
  const root = group(mount, 0, large ? 2.2 : 1.96, 0.35);
  if (slot === 1) {
    if (!large) root.scale.setScalar(0.74);
    const body = group(root, 0, 0, 0.05);
    box(body, teal, 0, 0, 0, 1.53, 0.97, 0.23);
    box(body, cream, 0, 0.32, 0.025, 1.54, 0.32, 0.23);
    box(body, wood, -0.47, 0.54, 0, 0.25, 0.1, 0.16);
    box(body, coral, 0.38, 0.53, 0, 0.44, 0.18, 0.16);
    box(body, "#43314b", 0.38, 0.53, 0.1, 0.31, 0.094, 0.043);
    ball(body, gold, -0.56, 0.24, 0.18, 0.091);
    for (const [i, c] of [
      wood,
      gold,
      "#32405c",
      "#486f89",
      "#2d304b",
    ].entries())
      ball(
        body,
        c,
        0.04,
        -0.04,
        0.13 + i * 0.042,
        0.43 - i * 0.056,
        0.43 - i * 0.056,
        0.082,
      );
    ball(body, cream, -0.032, 0.044, 0.395, 0.053);
    for (const s of [-1, 1])
      for (const side of [-1, 1]) {
        box(root, gold, s * 1.03, side * 0.79, 0, 0.31, 0.052, 0.059);
        box(root, gold, s * 1.16, side * 0.66, 0, 0.052, 0.31, 0.059);
      }
    return root;
  }
  if (slot === 0) {
    const cup = group(root, 0, -0.35, 0.03);
    cylinder(cup, teal, 0, -0.02, 0, 0.42, 0.73);
    cylinder(cup, gold, 0, 0.324, 0, 0.445, 0.079);
    for (let i = -2; i <= 2; i++) {
      const brush = group(cup, i * 0.09, 0.34, 0);
      brush.rotation.z = -i * 0.245;
      cylinder(brush, i % 2 ? coral : wood, 0, 0.4, 0, 0.054, 0.87);
      cylinder(brush, gold, 0, 0.827, 0, 0.076, 0.174);
      ball(
        brush,
        [teal, coral, gold, "#a785db", "#72af6b"][i + 2],
        0,
        1,
        0,
        0.087,
        0.147,
        0.087,
      );
    }
  } else {
    const wheel = group(root);
    wheel.rotation.z = -0.62;
    ball(wheel, wood, 0, 0, 0, 0.88, 0.604, 0.093);
    ball(wheel, "#efbf76", 0, 0, 0.044, 0.85, 0.576, 0.09);
    for (const [i, c] of [
      coral,
      gold,
      teal,
      "#a88ed8",
      "#f58da8",
      cream,
    ].entries()) {
      const a = i * 1.04;
      ball(
        wheel,
        c,
        0.581 * Math.cos(a),
        0.35 * Math.sin(a),
        0.14,
        0.138,
        0.102,
        0.066,
      );
    }
    ball(wheel, "#7d4236", 0, 0, 0.13, 0.154, 0.089, 0.029);
  }
  for (const s of [-1, 1])
    part(root, k.ring, gold, 0.72 * s, 0.67 * s, 0, 0.078, 0.078, 0.066);
  return root;
}

// A ceramic planter hangs from a single hook. A tap adds angular velocity
// without resetting the position of the pot.
export function hangingGarden(
  k: Kit,
  mount: T.Group,
  y: number,
  index: number,
) {
  const { group, ball, box, cylinder, part } = k;
  const peg = group(mount, 0, y + 0.79, 0.15);
  ball(peg, wood, 0, 0, 0, 0.12, 0.12, 0.066);
  ball(peg, gold, 0, 0, 0.075, 0.076);
  const toy = group(peg, 0, 0, 0.117);
  part(toy, k.ring, gold, 0, -0.046, 0, 0.112, 0.114, 0.056);
  for (const s of [-1, 1]) {
    box(toy, "#a2603e", s * 0.194, -0.55, 0, 0.039, 1.05, 0.04, 0, 0, s * 0.36);
    ball(toy, gold, s * 0.373, -1, 0, 0.061);
  }
  const pot = group(toy, 0, -1.15, 0);
  ball(pot, index % 2 ? coral : teal, 0, 0, 0, 0.46, 0.32, 0.28);
  cylinder(pot, gold, 0, 0.114, 0, 0.473, 0.068, 0.29);
  for (let i = 0; i < 11; i++) {
    const a = 2.4 * i;
    const leaf = group(pot, 0.25 * Math.sin(a), 0.18, 0.17 * Math.cos(a));
    leaf.rotation.z = 0.92 * Math.sin(a);
    ball(
      leaf,
      ["#27765d", "#7cb44d", "#41935b"][i % 3],
      0,
      0.16,
      0,
      0.097,
      0.261,
      0.084,
    );
    k.bakeStatic(leaf);
  }
  for (const s of [-1, 1]) {
    const stem = group(pot, s * 0.35, 0.1, 0.228);
    for (let i = 0; i < 5; i++)
      ball(
        stem,
        i % 2 ? "#60a647" : "#348156",
        s * (i % 2) * 0.09,
        -i * 0.12,
        0,
        0.087,
        0.095,
        0.057,
      );
    const flower = group(stem, -s * 0.17, 0.14, 0.047);
    for (let n = 0; n < 5; n++)
      ball(
        flower,
        index % 2 ? cream : "#ffad9f",
        0.087 * Math.cos(n * 1.257),
        0.087 * Math.sin(n * 1.257),
        0,
        0.065,
        0.065,
        0.045,
      );
    ball(flower, gold, 0, 0, 0.04, 0.061);
    k.bakeStatic(flower);
    k.bakeStatic(stem);
  }
  k.bakeStatic(pot);
  let angle = 0,
    v = 0,
    last = 0;
  function sample(t: number) {
    const dt = Math.min(0.08, Math.max(0, t - last));
    last = t;
    v = (v - angle * 23 * dt) * Math.exp(-dt * 1.9);
    angle += v * dt;
    toy.rotation.z = angle;
  }
  k.moves.push(sample);
  function wind(t: number, still: boolean) {
    if (still) {
      toy.rotation.z = angle = angle ? 0 : 0.1;
      v = 0;
      last = t;
      return;
    }
    sample(t);
    v = index % 2 ? -1.21 : 1.21;
  }
  return { mount, toy, wind };
}
