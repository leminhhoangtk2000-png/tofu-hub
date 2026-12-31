import * as T from "three";
import { cream, type workshop } from "./workshop";
import { bank, widthAt } from "./shoreline";

export function bankButterflies(
  k: ReturnType<typeof workshop>,
  X: number,
  Z: number,
) {
  const { group, root, part, moves } = k;
  const oval = new T.SphereGeometry(1, 9, 6);
  const ink = "#45274b";
  const butterflies = Array.from({ length: 6 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const bug = group(root);
    const color = [
      "#ff994c",
      "#92edfa",
      "#ffe582",
      "#ff888a",
      "#fbf2d7",
      "#bfa2ef",
    ][i];
    part(bug, oval, ink, 0, 0, 0, 0.019, 0.019, 0.107);
    const wings = [-1, 1].map((s) => {
      const wing = group(bug);
      part(
        bug,
        oval,
        ink,
        s * 0.021,
        0,
        0.103,
        0.005,
        0.005,
        0.043,
        0,
        s * 0.58,
      );
      part(bug, oval, ink, s * 0.044, 0, 0.138, 0.009);
      for (const front of [true, false]) {
        const a = front ? -0.56 : 0.68;
        const x = front ? 0.099 : 0.076,
          z = front ? 0.046 : -0.06;
        const w = front ? 0.118 : 0.085,
          d = front ? 0.069 : 0.056;
        part(wing, oval, ink, s * x, 0, z, w, 0.009, d, 0, s * a);
        for (const y of [-0.007, 0.007]) {
          part(
            wing,
            oval,
            color,
            s * (x - 0.008),
            y,
            z,
            w * 0.87,
            0.005,
            d * 0.84,
            0,
            s * a,
          );
          part(
            wing,
            oval,
            front ? cream : ink,
            s * x * 1.34,
            y * 1.9,
            z * 1.32,
            front ? 0.024 : 0.015,
            0.004,
            0.014,
            0,
            s * a,
          );
        }
      }
      return wing;
    });
    moves.push((t) => {
      const a = t * (0.42 + i * 0.013) + i * 2.17;
      const z = (Z + 0.34) * Math.cos(a);
      const reach = Math.max(0.13, X - 1.96);
      const x =
        bank(z) +
        side * (widthAt(z) + 0.42 + reach * (0.5 + 0.48 * Math.sin(2 * a)));
      const dip = Math.pow(Math.max(0, Math.cos(a * 3)), 6);
      bug.position.set(x, 0.92 + 0.19 * Math.sin(4 * a) - 0.52 * dip, z);
      bug.rotation.y = Math.atan2(
        side * Math.cos(2 * a) * reach * 0.96,
        -(Z + 0.34) * Math.sin(a),
      );
      const flap = 0.61 + 0.54 * Math.sin(t * (12 + i * 0.94) + a * 3);
      wings[0].rotation.z = -flap;
      wings[1].rotation.z = flap;
    });
    return bug;
  });
  return {
    butterflies,
    season(id: number) {
      butterflies.forEach((b) => (b.visible = id !== 2 && id !== 4));
    },
  };
}
