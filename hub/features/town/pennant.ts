import * as T from "three";
import { cream, gold, type workshop } from "./workshop";

// A twin-tailed cloth with a fixed hoist and a free, scalloped fly.
export function pennant(
  k: ReturnType<typeof workshop>,
  pole: T.Group,
  dye: string,
  seat: number,
) {
  const cols = 16,
    rows = 10;
  const cloth = new T.PlaneGeometry(1, 1, cols, rows);
  const pos = cloth.getAttribute("position");
  if (pos instanceof T.BufferAttribute) pos.setUsage(T.DynamicDrawUsage);
  const thread = new T.Color(dye),
    rim = new T.Color("#ffd37b"),
    motif = new T.Color(cream);
  const colors = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const x = i / cols,
        y = j / rows;
      const star = Math.abs(x - 0.42) * 1.5 + Math.abs(y - 0.5) < 0.32;
      const ink = star
        ? motif
        : j === 0 || j === rows || i === cols
          ? rim
          : thread;
      colors.push(ink.r, ink.g, ink.b);
    }
  cloth.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.89,
  });
  const mesh = new T.Mesh(cloth, mat);
  pole.add(mesh);
  k.cylinder(pole, gold, 0, 0.31, 0, 0.014, 0.62);
  for (const y of [0.39, 0.593]) k.cylinder(pole, cream, 0, y, 0, 0.025, 0.034);
  k.ball(pole, gold, 0, 0.642, 0, 0.037);
  let frozen = false;
  function update(t: number, energy: number, still: boolean) {
    if (still && frozen) return;
    frozen = still;
    const time = still ? seat : seat * 1.3 - t * 5.3;
    for (let i = 0; i <= cols; i++) {
      const x = i / cols,
        phase = time + x * 5;
      const curl = Math.sin(phase) * (0.044 + 0.055 * energy) * x;
      const lift = x * (0.023 * Math.cos(phase) + energy * 0.065 - 0.044);
      for (let j = 0; j <= rows; j++) {
        const y = j / rows,
          v = 1 - Math.abs(y * 2 - 1);
        pos.setXYZ(
          j * (cols + 1) + i,
          0.011 + x * (0.34 - 0.077 * v * x * x),
          0.632 - 0.239 * y + lift,
          curl * (0.86 + y * 0.22),
        );
      }
    }
    pos.needsUpdate = true;
    cloth.computeVertexNormals();
  }
  update(0, 0, true);
  cloth.boundingSphere = new T.Sphere(new T.Vector3(0.17, 0.51, 0), 0.35);
  return {
    mesh,
    update,
    dispose() {
      cloth.dispose();
      mat.dispose();
    },
  };
}

// Use screen space for the narrow flag tips, independent of camera zoom.
export function nearestFlag(
  fans: { flag: T.Group }[],
  camera: T.Camera,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const point = new T.Vector3();
  let closest = -1,
    limit = 22;
  fans.forEach(({ flag }, index) => {
    flag.localToWorld(point.set(0.155, 0.51, 0)).project(camera);
    if (Math.abs(point.z) > 1) return;
    const distance = Math.hypot(
      x - ((1 + point.x) * w) / 2,
      y - ((1 - point.y) * h) / 2,
    );
    if (distance <= limit) {
      closest = index;
      limit = distance;
    }
  });
  return closest;
}
