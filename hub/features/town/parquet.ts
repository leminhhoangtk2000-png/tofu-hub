import { type workshop, cream, gold } from "./workshop";
import * as T from "three";
type Kit = ReturnType<typeof workshop>;
// Two perpendicular fingers per repeat, joined along the diagonal.
export function parquet(k: Kit) {
  const floor = k.group(k.root);
  const unit = 0.52;
  const tones = [
    "#ce8956",
    "#e5a96c",
    "#ecba80",
    "#e1a172",
    "#dca06a",
    "#efb578",
  ];
  for (let i = -23; i <= 23; i++)
    for (let j = -3; j <= 5; j++) {
      for (const vertical of [false, true]) {
        const x = (i + j * 4 + (vertical ? 4.5 : 2)) * unit;
        const z = (-i + j * 4 + (vertical ? 2 : 0.5)) * unit;
        const a = Math.SQRT1_2 * (x - z),
          b = Math.SQRT1_2 * (x + z);
        if (Math.abs(a) > 18 || b < -7 || b > 15) continue;
        const n =
          Math.abs(i * 31 + j * 7 + i * j * 3 + (vertical ? 17 : 2)) %
          tones.length;
        k.part(
          floor,
          k.plank,
          tones[n],
          a,
          -0.064,
          b,
          4 * unit - 0.012,
          0.126,
          unit - 0.01,
          0,
          ((vertical ? 1 : -1) * Math.PI) / 4,
        );
      }
    }
  k.bakeStatic(floor);
}

export function blossomLamp(k: Kit, lamp: T.Group) {
  const { cylinder, ball, part, ring, sphere, box } = k;
  const bronze = "#795239",
    jade = "#206857";
  cylinder(lamp, bronze, 0, 1.67, 0, 0.033, 3.42);
  for (const y of [0.2, 0.36, 0.5])
    ball(lamp, gold, 0, y, 0, 0.118, 0.084, 0.118);
  cylinder(lamp, jade, 0, 0.13, 0, 0.22, 0.175);
  ball(lamp, "#fff2a0", 0, -0.35, 0, 0.34, 0.275, 0.34);
  part(lamp, ring, gold, 0, -0.31, 0, 0.656, 0.656, 0.42, Math.PI / 2);
  for (let i = 0; i < 12; i++) {
    const petal = k.group(lamp);
    petal.rotation.y = (i * Math.PI) / 6;
    part(
      petal,
      sphere,
      i % 2 ? "#49ae91" : jade,
      0,
      -0.092,
      0.372,
      0.219,
      0.088,
      0.435,
      0.558,
    );
    ball(petal, gold, 0, -0.26, 0.662, 0.046);
    box(petal, cream, 0, -0.051, 0.45, 0.024, 0.026, 0.36, 0.558);
    k.bakeStatic(petal);
  }
  ball(lamp, gold, 0, -0.629, 0, 0.077);
  ball(lamp, "#ff9957", 0, -0.752, 0, 0.074, 0.124, 0.074);
}
