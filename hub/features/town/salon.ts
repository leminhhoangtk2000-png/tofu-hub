import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
const sets = [
  { dye: "#344461", rim: "#879ac1", mat: "#f5e9db", bud: "#51699c" },
  { dye: "#24564d", rim: "#70ac93", mat: "#fff0d1", bud: "#358b78" },
  { dye: "#8f422f", rim: "#da865b", mat: "#ffecd3", bud: "#ba5939" },
];

// The slip and beading sit outside the photograph, even on a square crop.
export function moulding(
  k: Kit,
  g: T.Group,
  w: number,
  h: number,
  y: number,
  z: number,
  n: number,
) {
  const { box, ball } = k;
  const { dye, rim, mat, bud } = sets[n % 3];
  box(g, wood, 0, y, z, w + 0.34, h + 0.34, 0.178);
  box(g, dye, 0, y, z + 0.078, w + 0.31, h + 0.31, 0.067);
  box(g, mat, 0, y, z + 0.105, w + 0.132, h + 0.132, 0.059);
  for (const s of [-1, 1]) {
    for (const [offset, size, color] of [
      [0.148, 0.017, rim],
      [0.067, 0.013, gold],
      [0.039, 0.008, "#cfa875"],
    ] as const) {
      box(
        g,
        color,
        0,
        y + s * (h / 2 + offset),
        z + 0.135,
        w + offset * 2,
        size,
        0.014,
      );
      box(
        g,
        color,
        s * (w / 2 + offset),
        y,
        z + 0.135,
        size,
        h + offset * 2,
        0.014,
      );
    }
    for (const t of [-1, 1]) {
      const x = s * (w / 2 + 0.105),
        cy = y + t * (h / 2 + 0.105);
      ball(g, gold, x, cy, z + 0.149, 0.066, 0.066, 0.021);
      ball(g, bud, x, cy, z + 0.167, 0.047, 0.047, 0.019);
      ball(g, cream, x - 0.012, cy + 0.012, z + 0.183, 0.012, 0.012, 0.004);
      for (let j = 1; j <= 3; j++) {
        const r = 0.035 - j * 0.006;
        ball(g, gold, x - s * (0.053 + j * 0.062), cy, z + 0.139, r, r, 0.012);
        ball(g, gold, x, cy - t * (0.053 + j * 0.062), z + 0.139, r, r, 0.012);
      }
    }
  }
}

// Mechanical reliefs fill unused wall hooks. No artwork IDs or network images.
export function landscape(
  k: Kit,
  mount: T.Group,
  w: number,
  h: number,
  y: number,
  slot: number,
) {
  const { box, ball, group, part } = k;
  const theme = (slot + 2) % 3;
  const dusk = theme === 2,
    sea = theme === 1;
  const sky = ["#ffbc77", "#81d4d5", "#394674"][theme];
  const g = group(mount, 0, y, 0);
  g.name = "relief:" + ["mill", "harbour", "moon"][theme];
  box(g, wood, 0, 0, 0, w + 0.156, h + 0.156, 0.17);
  box(g, gold, 0, 0, 0.081, w + 0.052, h + 0.052, 0.036);
  box(g, sky, 0, 0, 0.102, w, h, 0.036);
  const sunX = w * (dusk ? 0.18 : -0.18),
    sunY = h * 0.218;
  ball(
    g,
    dusk ? cream : "#ffdf83",
    sunX,
    sunY,
    0.129,
    0.163 * w,
    0.163 * w,
    0.027,
  );
  if (dusk)
    ball(g, sky, sunX + 0.085, sunY + 0.062, 0.16, 0.13 * w, 0.13 * w, 0.02);
  // Paper hills with curved cut edges and a recessed border.
  for (let n = 0; n < 3; n++) {
    const a = sea ? 0.043 : 0.13;
    const shape = new T.Shape();
    shape.moveTo(-0.49, -0.486);
    for (let j = 0; j <= 32; j++) {
      const x = j / 32 - 0.5;
      shape.lineTo(
        0.98 * x,
        -0.073 - n * 0.136 + Math.sin(8 * x + n * 2 + slot) * a,
      );
    }
    shape.lineTo(0.49, -0.486);
    shape.closePath();
    const colors = sea
      ? ["#4caab5", "#33769a", "#194f70"]
      : dusk
        ? ["#756599", "#495680", "#263e59"]
        : ["#bf7854", "#638a65", "#205354"];
    part(
      g,
      new T.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false }),
      colors[n],
      0,
      0,
      0.143 + 0.048 * n,
      w,
      h,
      1,
    );
  }
  const toy = group(g, 0, 0, 0.193);
  if (sea) {
    box(toy, "#9f4233", 0, -0.06, 0, 0.416, 0.094, 0.061);
    box(toy, wood, 0, 0.112, 0, 0.026, 0.38, 0.022);
    for (const s of [-1, 1]) {
      const sail = new T.Shape();
      sail.moveTo(0, 0);
      sail.lineTo(s * 0.176, 0);
      sail.lineTo(0, s < 0 ? 0.287 : 0.213);
      part(
        toy,
        new T.ShapeGeometry(sail),
        s < 0 ? cream : "#f17350",
        s * 0.018,
        0.018,
        0.025,
        1,
      );
    }
    for (let j = 0; j < 8; j++)
      box(
        g,
        "#8fd9cb",
        w * (((j * 3) % 8) - 3.5) * 0.102,
        -h * (0.253 + (j % 3) * 0.084),
        0.274,
        0.105,
        0.016,
        0.014,
      );
  } else if (!dusk) {
    toy.position.set(w * 0.13, 0.086, 0.224);
    part(
      g,
      new T.CylinderGeometry(0.089, 0.156, 0.473, 12),
      cream,
      w * 0.13,
      -0.09,
      0.153,
      1,
    );
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2;
      box(toy, wood, 0, 0, 0, 0.55, 0.023, 0.022, 0, 0, a);
      box(
        toy,
        cream,
        0.202 * Math.cos(a),
        0.202 * Math.sin(a),
        0.023,
        0.179,
        0.083,
        0.024,
        0,
        0,
        a,
      );
    }
    ball(toy, gold, 0, 0, 0.051, 0.049);
  } else {
    for (let j = 0; j < 11; j++) {
      const x = w * (((j * 7) % 11) - 5) * 0.08;
      for (const n of [0, 1])
        ball(
          g,
          cream,
          x,
          (0.39 - (j % 4) * 0.087) * h,
          0.185,
          n ? 0.026 : 0.009,
          n ? 0.009 : 0.033,
          0.008,
        );
    }
    ball(toy, cream, 0, 0, 0, 0.04);
    for (let j = 1; j <= 5; j++)
      ball(toy, gold, -j * 0.041, j * 0.022, 0, 0.026 - 0.004 * j);
  }
  for (const s of [-1, 1]) {
    box(g, "#743e33", 0, s * (h / 2 - 0.023), 0.275, w + 0.027, 0.065, 0.084);
    box(g, "#743e33", s * (w / 2 - 0.023), 0, 0.275, 0.065, h + 0.027, 0.084);
    for (const t of [-1, 1])
      ball(g, gold, s * (w / 2 - 0.023), t * (h / 2 - 0.023), 0.323, 0.033);
  }
  let at = -Infinity,
    offset = 0,
    still = false;
  const run = (t: number) => T.MathUtils.smootherstep(t - at, 0, 1.65);
  function sample(t: number) {
    const phase = t * 0.42 + offset + Math.PI * 2 * run(t);
    if (sea) {
      toy.position.x = Math.sin(phase) * 0.38;
      toy.position.y = -h * 0.08 + 0.031 * Math.cos(phase * 2);
      toy.rotation.z = 0.096 * Math.sin(phase * 2);
    } else if (dusk) {
      toy.position.x = w * (-0.27 + 0.19 * Math.sin(phase));
      toy.position.y = h * (0.24 - 0.1 * Math.sin(phase));
    } else toy.rotation.z = -phase;
  }
  k.moves.push(sample);
  function wind(t: number, reduced: boolean) {
    offset += Math.PI * 2 * run(t);
    at = reduced ? -Infinity : t;
    if (reduced) {
      still = !still;
      offset += still ? 0.83 : -0.83;
    }
    offset %= Math.PI * 2;
    sample(t);
  }
  return { mount, toy, wind };
}
