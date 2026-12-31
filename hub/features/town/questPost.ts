import * as T from "three";
import { cream, gold, type workshop } from "./workshop";

import { pullLength } from "./postGesture";
// A folded invitation with feathered wings. The path begins at the home
// pedestal and ends beside the compass, even when the town is rotated.
export function questPost(k: ReturnType<typeof workshop>) {
  const { group, box, ball, root, part, ring } = k;
  const flight = group(root),
    note = group(flight);
  const red = "#c3313e";
  const paper = new T.Shape();
  paper.moveTo(-0.45, 0.26);
  paper.lineTo(0.45, 0.26);
  paper.lineTo(0, -0.05);
  paper.closePath();
  const fold = new T.ExtrudeGeometry(paper, {
    depth: 0.024,
    bevelSize: 0.014,
    bevelThickness: 0.01,
    bevelSegments: 2,
  });
  box(note, "#904529", 0, -0.02, 0, 1.06, 0.72, 0.15);
  box(note, "#ffb849", 0, 0, 0.024, 1.04, 0.69, 0.16);
  box(note, "#ffda91", 0, 0, 0.071, 0.96, 0.6, 0.118);
  part(note, fold, cream, 0, 0, 0.139, 1);
  for (const side of [-1, 1]) {
    box(
      note,
      "#cf873e",
      0.27 * side,
      -0.146,
      0.135,
      0.48,
      0.027,
      0.022,
      0,
      0,
      -side * 0.56,
    );
    ball(note, red, side * 0.11, -0.36, 0.051, 0.163, 0.099, 0.081);
    box(
      note,
      red,
      side * 0.124,
      -0.493,
      0.055,
      0.118,
      0.31,
      0.052,
      0,
      0,
      side * 0.31,
    );
    box(
      note,
      cream,
      side * 0.151,
      -0.58,
      0.084,
      0.117,
      0.033,
      0.012,
      0,
      0,
      side * 0.31,
    );
  }
  ball(note, gold, 0, -0.365, 0.122, 0.078);
  ball(note, red, 0, -0.032, 0.2, 0.159, 0.159, 0.048);
  part(note, ring, "#ff7c4a", 0, -0.032, 0.24, 0.123, 0.123, 0.081);
  ball(note, cream, 0, -0.032, 0.249, 0.083, 0.068, 0.019);
  for (const s of [-1, 1])
    ball(note, red, s * 0.027, -0.032, 0.268, 0.012, 0.025, 0.008);
  const wings = [-1, 1].map((s) => {
    const wing = group(note, s * 0.476, 0.02, -0.034);
    for (let j = 0; j < 3; j++) {
      const x = s * (0.135 - 0.024 * j),
        y = 0.122 - 0.107 * j;
      for (const edge of [true, false]) {
        part(
          wing,
          k.sphere,
          edge ? "#c87b3e" : cream,
          x,
          y,
          edge ? 0 : 0.031,
          0.268 - 0.046 * j + (edge ? 0.024 : 0),
          edge ? 0.101 : 0.08,
          0.044,
          0,
          0,
          s * (0.54 - 0.19 * j),
        );
      }
    }
    return wing;
  });
  const cord = group(flight, 0, 0, -0.14);
  box(cord, red, 0, 0.5, 0, 0.13, 1, 0.045);
  for (const side of [-1, 1])
    box(cord, gold, side * 0.047, 0.5, 0.026, 0.014, 1, 0.012);
  const clasp = group(flight, 0, 0, -0.08);
  ball(clasp, gold, 0, 0, 0, 0.145, 0.145, 0.084);
  ball(clasp, red, 0, 0, 0.075, 0.103, 0.103, 0.035);
  ball(clasp, cream, -0.03, 0.035, 0.106, 0.027);
  let tension = 0,
    released = -Infinity;
  const trail = Array.from({ length: 9 }, (_, i) => {
    const bead = group(flight);
    ball(bead, i % 2 ? cream : gold, 0, 0, 0, 0.057);
    return bead;
  });
  const home = new T.Vector3(),
    roof = new T.Vector3();
  let launched: number | undefined;
  flight.visible = false;
  function hide() {
    flight.visible = false;
    launched = undefined;
    tension = 0;
    released = -Infinity;
  }
  function frame(
    camera: T.OrthographicCamera,
    house: T.Group,
    w: number,
    h: number,
    t: number,
    still: boolean,
    pull: number,
    over: boolean,
  ) {
    if (launched === undefined) launched = t;
    const u = still ? 1 : T.MathUtils.smootherstep(t - launched, 0, 1.06);
    const size = T.MathUtils.clamp(Math.min(w, h) * 0.1, 36, 48);
    const unit = (2 * camera.right) / w;
    home.set(0, 1.48, 0).project(camera);
    roof.copy(house.position);
    roof.y += 2.98;
    roof.project(camera);
    const x0 = ((home.x + 1) * w) / 2,
      y0 = ((1 - home.y) * h) / 2;
    const x1 = ((roof.x + 1) * w) / 2 + size * 1.45,
      y1 = ((1 - roof.y) * h) / 2 + size * 0.64;
    if (pull > 0) {
      tension = Math.min(pullLength, pull);
      released = t;
    }
    const age = Math.max(0, t - released);
    const offset =
      pull > 0
        ? tension
        : still || age > 0.42
          ? 0
          : tension * Math.exp(-age * 11) * Math.cos(age * 17);
    cord.visible = clasp.visible = offset > size * 0.29;
    cord.scale.y = Math.max(0.001, offset / size);
    clasp.position.y = offset / size;
    clasp.scale.setScalar(
      1 + 0.36 * T.MathUtils.smoothstep(offset, pullLength - 12, pullLength),
    );
    const bob = still ? 0 : Math.sin(t * 2.7) * 3;
    const x = x0 + (x1 - x0) * u,
      y = y0 + (y1 - y0) * u - 58 * Math.sin(u * Math.PI) + bob + offset;
    flight.visible = true;
    flight.position
      .set((x - w / 2) * unit, (h / 2 - y) * unit, -11)
      .applyMatrix4(camera.matrixWorld);
    flight.quaternion.copy(camera.quaternion);
    flight.scale.setScalar(unit * size);
    note.rotation.z = still
      ? 0
      : 0.16 * Math.sin(u * Math.PI) +
        0.048 * Math.sin(t * 2.7) +
        offset * 0.004;
    note.scale.setScalar((0.46 + 0.54 * u) * (over ? 1.13 : 1));
    wings.forEach(
      (wing, i) =>
        (wing.rotation.z =
          (i ? 1 : -1) *
          (still
            ? 0.15
            : 0.17 + (u < 1 ? 0.48 : 0.19) * Math.sin(t * (u < 1 ? 19 : 6)))),
    );
    trail.forEach((b, i) => {
      const f = u - (i + 1) * 0.039;
      b.visible = f > 0 && u < 1;
      if (!b.visible) return;
      b.scale.setScalar(
        (1 - i / 10) * (1 - T.MathUtils.smoothstep(u, 0.72, 1)),
      );
      b.position.set(
        (x0 + (x1 - x0) * f - x) / size,
        (y - y0 - (y1 - y0) * f + 58 * Math.sin(f * Math.PI)) / size,
        0,
      );
    });
    return { x, y };
  }
  return { frame, hide, flight, note, wings, trail, cord, clasp };
}
