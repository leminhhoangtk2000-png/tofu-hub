import * as T from "three";
import type { workshop } from "./workshop";
type Kit = Pick<ReturnType<typeof workshop>, "ball" | "part" | "box" | "ring">;
const cream = "#fff2cb",
  brass = "#ffb328",
  navy = "#302345";
const tau = 2 * Math.PI;

// Sweep an oval section along a curved spine. Both colours use the
// same join ring, including its scalloped edge and normal vectors.
export function foxBrush() {
  const spine = new T.CatmullRomCurve3([
    new T.Vector3(0.186, -0.186, -0.397),
    new T.Vector3(0.425, -0.062, -0.644),
    new T.Vector3(0.685, 0.163, -0.557),
    new T.Vector3(0.79, 0.415, -0.384),
    new T.Vector3(0.728, 0.606, -0.267),
  ]);
  const sides = 24,
    rows = 32;
  const frames = spine.computeFrenetFrames(rows, false);
  const xyz: number[] = [],
    uv: number[] = [],
    triangles: number[] = [];
  for (let r = 0; r <= rows; r++) {
    for (let j = 0; j < sides; j++) {
      const a = (tau * j) / sides;
      const v =
        r === 0
          ? 0
          : r === rows
            ? 1
            : r / rows +
              0.034 * Math.cos(a * 6) * Math.exp(-((r - 22) ** 2) / 22);
      const radius =
        0.232 *
        Math.pow(Math.max(0, Math.sin(Math.PI * v)), 0.673) *
        (1.13 - v * 0.35);
      const p = spine
        .getPointAt(v)
        .addScaledVector(frames.normals[r], radius * Math.cos(a))
        .addScaledVector(frames.binormals[r], radius * Math.sin(a) * 0.874);
      xyz.push(p.x, p.y, p.z);
      uv.push(j / sides, v);
      const i = r * sides + j,
        b = r * sides + ((j + 1) % sides);
      if (r < rows) triangles.push(i, b, i + sides, b, b + sides, i + sides);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  const tip = geometry.clone();
  geometry.setIndex(triangles.slice(0, 22 * sides * 6));
  tip.setIndex(triangles.slice(22 * sides * 6));
  return [geometry, tip];
}

// Match the curved surface of the scaled rounded box used for the hood.
function surface(x: number, y: number) {
  const dx = Math.max(0, Math.abs(x) / 1.25 - 0.054);
  const dy = Math.max(0, Math.abs(y) / 1.136 - 0.054);
  return (
    -1.06 * (0.054 + Math.sqrt(Math.max(0, 0.446 ** 2 - dx ** 2 - dy ** 2)))
  );
}
export function embroidery(
  k: Kit,
  face: T.Group,
  shell: string,
  sphere: T.BufferGeometry,
) {
  const { ball, part, box } = k;
  const stitch =
    shell === "Original" ? "#ffce89" : shell === "Frost" ? "#99cae2" : cream;
  for (let j = 0; j < 34; j++) {
    const a = (j * tau) / 34,
      x = 0.438 * Math.sin(a),
      y = 0.384 * Math.cos(a);
    part(
      face,
      sphere,
      stitch,
      x,
      y,
      surface(x, y) - 0.004,
      0.029,
      0.009,
      0.01,
      0,
      0,
      -a,
    );
  }
  // Each appliqué is made of raised thread and padded fabric.
  function thread(
    c: string,
    x: number,
    y: number,
    w: number,
    h: number,
    a = 0,
    z = 0.012,
  ) {
    part(face, sphere, c, x, y, surface(x, y) - z, w, h, 0.023, 0, 0, a);
  }
  switch (shell) {
    case "Original":
      thread("#e44817", 0, 0.028, 0.192, 0.154);
      thread(cream, 0, 0.039, 0.16, 0.13, 0, 0.037);
      for (const s of [-1, 1]) {
        thread(navy, s * 0.053, 0.047, 0.021, 0.045, 0, 0.061);
        thread(cream, s * 0.106, 0.164, 0.029, 0.077, -s * 0.79, 0.037);
      }
      break;
    case "Sprout":
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3;
        thread(
          "#268851",
          0.13 * Math.sin(a),
          0.13 * Math.cos(a),
          0.088,
          0.116,
          -a,
        );
        thread(
          "#cdf48b",
          0.121 * Math.sin(a),
          0.121 * Math.cos(a),
          0.012,
          0.074,
          -a,
          0.034,
        );
      }
      ball(face, brass, 0, 0, -0.565, 0.046);
      break;
    case "Lunar":
      for (const [x, y, r] of [
        [-0.119, 0.063, 0.124],
        [0.117, -0.056, 0.073],
        [0.163, 0.153, 0.044],
        [-0.213, -0.127, 0.034],
      ]) {
        for (const s of [0, Math.PI / 2])
          thread("#ffdb7a", x, y, r * 0.258, r, s);
      }
      break;
    case "Frost":
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6;
        thread(
          "#7dcdea",
          0.122 * Math.sin(a),
          0.147 + 0.084 * Math.cos(a),
          0.017,
          0.089,
          -a,
          0.009,
        );
        thread(
          "#bcecff",
          0.212 * Math.sin(a),
          0.147 + 0.151 * Math.cos(a),
          0.046,
          0.037,
          -a,
        );
      }
      ball(face, brass, 0, 0.147, -0.553, 0.041);
      break;
    case "Bubble":
      for (const [x, y, r] of [
        [-0.098, 0.084, 0.128],
        [0.135, -0.086, 0.089],
        [0.173, 0.154, 0.049],
        [-0.167, -0.139, 0.044],
      ]) {
        part(
          face,
          k.ring,
          cream,
          x,
          y,
          surface(x, y) - 0.019,
          r,
          r,
          0.158,
          y * 1.4,
          -x * 1.24,
        );
        thread(
          "#e7fdff",
          x + r * 0.32,
          y + r * 0.42,
          r * 0.194,
          r * 0.145,
          0,
          0.038,
        );
      }
      break;
    case "Ember":
      for (const s of [-1, 1])
        thread(cream, -0.119 + 0.068 * s, 0.094, 0.057, 0.139, -s * 0.622);
      thread("#ffba39", -0.119, -0.08, 0.049, 0.057);
      break;
    case "Volt":
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6;
        box(
          face,
          cream,
          0.084 * Math.sin(a),
          0.084 * Math.cos(a),
          -0.56,
          0.109,
          0.024,
          0.031,
          0,
          0,
          -a,
        );
      }
      ball(face, "#ff873d", 0, 0, -0.554, 0.064, 0.064, 0.031);
  }
}
