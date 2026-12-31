import type { Group } from "three";
import { gold, cream, workshop } from "./workshop";

// Enamel dial with a flower inlay, two rows of inset cabochons and a scalloped rim.
export function moonStage(k: ReturnType<typeof workshop>, field: Group) {
  const { cylinder, part, ring, ball, box, group } = k;
  cylinder(field, "#372443", 0, 0.016, 0, 1.72, 0.071);
  cylinder(field, gold, 0, 0.047, 0, 1.684, 0.026);
  cylinder(field, "#41345d", 0, 0.063, 0, 1.62, 0.024);
  cylinder(field, "#646199", 0, 0.078, 0, 1.3, 0.012);
  for (const r of [1.59, 1.34, 0.37]) {
    part(field, ring, gold, 0, 0.09, 0, r, r, 0.11, Math.PI / 2);
  }
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 24,
      x = Math.sin(a),
      z = Math.cos(a);
    if (j % 4 === 0) {
      part(
        field,
        ring,
        "#ab97cf",
        x * 0.86,
        0.087,
        z * 0.86,
        0.18,
        0.4,
        0.037,
        Math.PI / 2,
        0,
        -a,
      );
      ball(field, cream, x * 0.46, 0.093, z * 0.46, 0.028);
    }
    if (z < 0.35 || Math.abs(x) < 0.28) {
      box(
        field,
        j % 3 ? "#cfacce" : cream,
        1.46 * x,
        0.086,
        1.46 * z,
        0.029,
        0.02,
        j % 3 ? 0.074 : 0.15,
        0,
        a,
      );
    }
  }
  cylinder(field, "#3b3157", 0, 0.087, 0, 0.344, 0.02);
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    part(
      field,
      k.cone,
      j % 2 ? cream : gold,
      0.155 * Math.sin(a),
      0.114,
      0.155 * Math.cos(a),
      0.068,
      j % 2 ? 0.19 : 0.29,
      0.043,
      Math.PI / 2,
      0,
      -a,
    );
  }
  ball(field, "#ffab5a", 0, 0.114, 0, 0.113, 0.056, 0.113);
  const lights = [-1, 1].map((side) =>
    Array.from({ length: 5 }, (_, n) => {
      const a = side * (0.36 + n * 0.193),
        x = 1.465 * Math.sin(a),
        z = 1.465 * Math.cos(a);
      cylinder(field, gold, x, 0.101, z, 0.115, 0.05);
      cylinder(field, "#342548", x, 0.133, z, 0.094, 0.023);
      const gem = group(field, x, 0.139, z);
      ball(gem, side < 0 ? "#ff8956" : "#5fe5ed", 0, 0, 0, 0.085, 0.081, 0.085);
      ball(gem, cream, -0.021, 0.069, 0.028, 0.019);
      return gem;
    }),
  );
  return lights;
}
