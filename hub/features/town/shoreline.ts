import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";
export const bank = (z: number) =>
  -0.092 * Math.sin(z * 2.4) - 0.12 * Math.sin(z * 0.85);
export const widthAt = (z: number) => 1.075 * (1 + 0.047 * Math.cos(z * 3.74));
// Use the same cross-sections for the water mesh and submerged gravel.
export function streamBed() {
  const verts: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const profile = [
    [0, -0.302, "#257c88"],
    [0.54, -0.296, "#329799"],
    [0.69, -0.26, "#59bba4"],
    [0.79, -0.139, "#90d4ae"],
    [0.91, -0.046, "#dfdfa3"],
    [1, -0.014, "#ffe5a8"],
    [1.12, -0.006, "#f4d49b"],
    [1.18, -0.012, "#c1cc76"],
    [1.36, -0.021, "#91b957"],
    [1.78, -0.0305, "#a6d169"],
  ] as const;
  const cells = profile.length;
  for (const side of [-1, 1]) {
    for (let row = 0; row <= 340; row++) {
      const z = 48 * (row / 340 - 0.5);
      const jitter = 0.036 * Math.cos(z * 5.3 + side) + 0.028 * Math.sin(z * 8);
      profile.forEach(([u, y, tint], i) => {
        const x = bank(z) + side * (u * widthAt(z) + jitter * u);
        const c = new T.Color(tint).multiplyScalar(
          0.96 + 0.04 * Math.cos(z * 4.4 + i),
        );
        const n = verts.length / 3;
        verts.push(x, y, z);
        colors.push(c.r, c.g, c.b);
        if (row && i) {
          const a = n - cells - 1,
            b = n - cells,
            d = n - 1;
          if (side === 1) indices.push(a, d, n, a, n, b);
          else indices.push(a, n, d, a, b, n);
        }
      });
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.userData.sectionSize = cells;
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
// The last three vertices in each section meet the lawn. Only these change
// with the seasons so that the sand and the water retain their own color.
export function tintShore(geo: T.BufferGeometry, lawn: T.Color) {
  const count: number = geo.userData.sectionSize;
  const color = geo.getAttribute("color");
  const moss = lawn.clone().multiplyScalar(0.84);
  const edge = lawn.clone().lerp(new T.Color("#f4d49b"), 0.34);
  for (let i = count - 1; i < color.count; i += count) {
    color.setXYZ(i, lawn.r, lawn.g, lawn.b);
    color.setXYZ(i - 1, moss.r, moss.g, moss.b);
    color.setXYZ(i - 2, edge.r, edge.g, edge.b);
  }
  color.needsUpdate = true;
}
export function footbridges(k: ReturnType<typeof workshop>, offset: number) {
  const { root, group, box, ball, part, cylinder, pane, lightPool } = k;
  const rails = group(root);
  for (const z of [-offset, offset]) {
    for (let n = -6; n <= 6; n++) {
      const x = n * 0.25,
        y = 0.19 - n * n * 0.004;
      box(
        rails,
        n % 2 ? "#dc8d4c" : "#f9b868",
        x,
        y,
        z,
        0.245,
        0.17,
        1.18,
        0,
        0,
        -0.032 * n,
      );
      for (const s of [-1, 1]) {
        cylinder(rails, "#8b583b", x, y + 0.086, z + s * 0.4, 0.023, 0.012);
        if (n % 3 === 1)
          box(
            rails,
            "#d8894c",
            x + 0.042,
            y + 0.086,
            z + s * 0.17,
            0.009,
            0.004,
            0.24,
          );
      }
    }
    for (const s of [-1, 1]) {
      const edge = z + s * 0.53;
      box(rails, wood, 0, 0.542, edge, 3.2, 0.098, 0.108);
      box(rails, "#fba955", 0, 0.599, edge, 3.2, 0.024, 0.104);
      for (const x of [-1.5, 0, 1.5]) {
        cylinder(rails, wood, x, 0.32, edge, 0.086, 0.7);
        for (const y of [0.31, 0.35, 0.57])
          cylinder(rails, y === 0.57 ? gold : cream, x, y, edge, 0.096, 0.026);
        if (!x || Math.sign(z) !== s) {
          ball(rails, gold, x, 0.7, edge, 0.099);
          continue;
        }
        cylinder(rails, wood, x, 0.694, edge, 0.154, 0.078);
        for(const d of [-1,1]){
          cylinder(rails, gold, x, .846+.124*d,edge,.139,.021);
          for(const e of [-1,1])
            cylinder(rails, "#713c2b",x+.09*d,.846,edge+.09*e,.012,.24);
        }
        part(rails, pane, "#ffe49b", x, 0.846, edge, 0.202, 0.26, 0.202);
        part(
          rails,
          k.cone,
          "#357971",
          x,
          1.012,
          edge,
          0.212,
          0.152,
          0.212,
          0,
          Math.PI / 4,
        );
        ball(rails, gold, x, 1.107, edge, 0.051);
        part(
          rails,
          lightPool,
          "#ffffff",
          x,
          0.303,
          edge,
          1.33,
          1.33,
          1,
          -Math.PI / 2,
        );
      }
      for (let j = -5; j <= 5; j++) {
        if (j === 0) continue;
        const x = j * 0.25,
          y = 0.19 - j * j * 0.004;
        box(rails, wood, x, (y + 0.54) * 0.5, edge, 0.042, 0.54 - y, 0.054);
      }
    }
  }
}
