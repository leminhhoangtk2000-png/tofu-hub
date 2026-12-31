import * as T from "three";
import { workshop, cream, coral, gold, wood, teal } from "./workshop";

export function trailSecret(
  k: ReturnType<typeof workshop>,
  stand: T.Group,
  room: number,
  index: number,
) {
  const { box, group, ball, cylinder, part, ring } = k;
  const cover = group(stand, 0, 0.13, 0.49);
  const colors = ["#faab48", "#42a899", "#cc554e"];
  const petal = ["#fff3b6", "#ff9e8c", "#fff4e9"][index];
  const leaves: T.Group[] = [];
  const flap = group(cover);
  const cord = group(cover);
  const flag = group(cover);
  const shine = group(stand, 0.51, 1.1, 0.85);
  for (const s of [-1, 1]) {
    ball(shine, cream, s * 0.09, 0, 0, 0.105, 0.043, 0.04);
    ball(shine, gold, 0, s * 0.115, 0, 0.041, 0.137, 0.043);
  }
  if (room === 0) {
    // Ferns part at their stems. Each frond carries its own vein and bud.
    cylinder(stand, "#985937", 0, 0.1, 0, 0.672, 0.2);
    cylinder(stand, "#cc723d", 0, 0.186, 0, 0.695, 0.088);
    for (let i = -3; i <= 3; i++) {
      const g = group(cover, i * 0.067, 0, 0.024 * (3 - Math.abs(i)));
      const h = 1.33 - 0.105 * Math.abs(i);
      leaves.push(g);
      ball(
        g,
        ["#368760", "#87bc49", "#52aa61"][Math.abs(i) % 3],
        0,
        h * 0.49,
        0,
        0.228,
        h * 0.55,
        0.118,
      );
      ball(g, "#c0d969", 0, h * 0.45, 0.111, 0.016, h * 0.4, 0.018);
      for (let j = 0; j < 3; j++)
        for (const s of [-1, 1])
          box(
            g,
            "#b2d866",
            s * 0.066,
            h * (0.27 + j * 0.17),
            0.11,
            0.154,
            0.018,
            0.022,
            0,
            0,
            s * 0.58,
          );
      if (i % 2 === 0) {
        for (let j = 0; j < 5; j++) {
          const a = (j * 2 * Math.PI) / 5;
          ball(
            g,
            petal,
            0.096 * Math.sin(a),
            h * 0.82 + 0.096 * Math.cos(a),
            0.103,
            0.072,
            0.074,
            0.05,
          );
        }
        ball(g, gold, 0, h * 0.82, 0.155, 0.073);
      }
    }
  } else if (room === 1) {
    // A miniature hinged landscape opens down toward the viewer.
    box(flap, wood, 0, 0.705, 0, 1.35, 1.43, 0.135);
    box(flap, gold, 0, 0.705, 0.075, 1.27, 1.34, 0.062);
    box(flap, cream, 0, 0.705, 0.114, 1.21, 1.27, 0.04);
    box(
      flap,
      ["#fca987", "#9184cf", "#4a87a8"][index],
      0,
      0.705,
      0.145,
      1.08,
      1.144,
      0.028,
    );
    ball(flap, cream, 0.28, 1.04, 0.169, 0.134, 0.134, 0.025);
    for (let s = -1; s <= 1; s++) {
      const x = s * 0.312,
        y = 0.47 + 0.15 * Math.cos(index + s * 2);
      ball(
        flap,
        ["#e46451", "#476889", "#1e6f69"][index],
        x,
        y,
        0.18,
        0.218,
        0.264,
        0.03,
      );
      box(flap, wood, x, 0.345, 0.214, 0.048, 0.364, 0.021);
    }
    for (let j = 0; j < 3; j++)
      ball(
        flap,
        cream,
        -0.33 + j * 0.104,
        0.964 + 0.033 * (j % 2),
        0.18,
        0.097,
        0.051,
        0.037,
      );
    box(flap, teal, 0, 0.242, 0.242, 1.074, 0.192, 0.026);
    for (const s of [-1, 1]) ball(flap, gold, 0.51 * s, 0.012, 0.079, 0.062);
    ball(flap, gold, 0, 1.39, 0.12, 0.068);
  } else {
    // The tassel moves independently while the brocade gathers at the rail.
    for (const s of [-1, 1]) {
      cylinder(cover, wood, s * 0.648, 0.693, 0, 0.041, 1.47);
      ball(cover, gold, s * 0.648, 1.452, 0, 0.082);
    }
    box(cover, gold, 0, 1.429, 0, 1.4, 0.079, 0.081);
    flag.position.y = 1.41;
    box(flag, "#982b49", 0, -0.68, 0, 1.28, 1.39, 0.058);
    for (let j = -4; j <= 4; j++) {
      const x = j * 0.14;
      ball(
        flag,
        j % 2 ? "#a52e46" : "#d74344",
        x,
        -0.677,
        0.028,
        0.087,
        0.702,
        0.086,
      );
      ball(flag, gold, x, -1.334, 0.061, 0.08, 0.085, 0.069);
    }
    for (const s of [-1, 1])
      box(
        flag,
        gold,
        0,
        -0.64,
        0.125,
        0.462,
        0.462,
        0.029,
        0,
        0,
        (s * Math.PI) / 4,
      );
    ball(flag, colors[index], 0, -0.64, 0.153, 0.228, 0.228, 0.035);
    box(flag, cream, 0, -0.64, 0.183, 0.253, 0.157, 0.03);
    for (const s of [-1, 1])
      ball(flag, "#382643", s * 0.046, -0.64, 0.208, 0.014, 0.04, 0.018);
    cord.position.set(0.453, 1.413, 0.178);
    cylinder(cord, cream, 0, -0.37, 0, 0.015, 0.74);
    part(cord, ring, gold, 0, -0.802, 0, 0.103);
    part(cord, k.cone, gold, 0, -1.011, 0, 0.091, 0.248);
  }
  return {
    cover,
    shine,
    leaves,
    flap,
    flag,
    cord,
    update(u: number, t: number, hint: boolean, still: boolean) {
      shine.visible = hint;
      shine.scale.setScalar(still ? 1 : 0.85 + 0.19 * Math.sin(t * 5));
      shine.position.y = 1.08 + (still ? 0 : 0.07 * Math.sin(t * 4));
      leaves.forEach((g, j) => {
        const s = j - 3;
        g.rotation.z =
          -s * 0.145 -
          (s < 0 ? -1 : 1) * u * (1.31 - Math.abs(s) * 0.15) +
          (still ? 0 : 0.023 * Math.sin(t * 2.2 + j + index));
        g.rotation.x = u * 0.22;
        g.scale.setScalar(1 - 0.64 * u);
      });
      flap.rotation.x = u * 1.94;
      flap.scale.setScalar(1 - 0.66 * u);
      flag.scale.y = 1 - 0.92 * u;
      cord.rotation.z = still ? 0 : 0.067 * Math.sin(t * 2 + index);
      cord.position.y = 1.413 - 0.51 * Math.sin(u * Math.PI);
    },
  };
}
