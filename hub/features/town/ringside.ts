import type { Group, Raycaster } from "three";
import { cream, gold, wood, type workshop } from "./workshop";

// Share the actual seated characters, flags and costumes with the spectator
// camera. Keep the centre clear for jumping and ranged skills.
export function ringside(
  k: ReturnType<typeof workshop>,
  crowd: Group,
  fans: { seat: Group; bench: Group; flag: Group }[],
) {
  const { group, cylinder, ball, part, ring, pane } = k;
  const root = group(k.root);
  root.visible = false;
  const boxes = fans.map(({ seat, bench, flag }, i) => {
    if (i === 2) return;
    const side = i < 2 ? -1 : 1;
    const upper = i === 1 || i === 3;
    const stage = group(root);
    const dye = side < 0 ? "#a63f54" : "#17616c";
    const piping = side < 0 ? "#f99576" : "#55c6b1";
    // Turned walnut, fluted velvet back and an enamel star on the apron.
    const height = (upper ? 0.37 : 0.055) + 0.99;
    k.shade(stage, 0, -height + 0.012, 0, 1.45);
    cylinder(stage, wood, 0, -height + 0.065, 0, 0.482, 0.13);
    cylinder(stage, gold, 0, -height + 0.133, 0, 0.47, 0.03);
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8;
      k.box(
        stage,
        "#723955",
        0.454 * Math.sin(a),
        -(height + 0.17) / 2,
        0.454 * Math.cos(a),
        0.106,
        height - 0.54,
        0.03,
        0,
        a,
      );
    }
    cylinder(stage, "#482640", 0, -height / 2, 0, 0.459, height);
    cylinder(stage, wood, 0, -0.19, 0, 0.471, 0.35);
    cylinder(stage, dye, 0, -0.18, 0, 0.483, 0.268);
    for (const y of [-0.325, -0.042])
      cylinder(stage, gold, 0, y, 0, 0.49, 0.028);
    for (let n = -3; n <= 3; n++) {
      const a = n * 0.34,
        x = Math.sin(a),
        z = Math.cos(a);
      ball(stage, dye, x * 0.39, 0.114, -z * 0.344, 0.146, 0.33, 0.116);
      ball(stage, piping, x * 0.39, 0.335, -z * 0.344, 0.098, 0.123, 0.075);
      if (n !== 0) ball(stage, cream, x * 0.485, -0.18, z * 0.485, 0.023);
    }
    for (const a of [0, Math.PI / 2])
      ball(
        stage,
        gold,
        0,
        -0.18,
        0.49,
        a ? 0.096 : 0.032,
        a ? 0.032 : 0.104,
        0.027,
      );
    ball(stage, cream, 0, -0.18, 0.52, 0.035);
    if (upper) {
      const x = side * 0.4;
      cylinder(stage, wood, x, 0.48, -0.31, 0.036, 1.1);
      for (const y of [0.91, 1.19])
        cylinder(stage, gold, x, y, -0.31, 0.105, 0.047);
      ball(stage, cream, x, 1.05, -0.31, 0.104, 0.154, 0.104);
      part(stage, pane, cream, x, 1.05, -0.31, 0.159, 0.208, 0.159);
      ball(stage, gold, x, 1.25, -0.31, 0.046);
      part(stage, ring, gold, x, 1.285, -0.31, 0.059, 0.074, 0.16);
    }
    return { stage, seat, bench, flag, side, upper, i };
  });
  // Decorative applause stays local, even during a live match.
  let source = -1,
    started = -Infinity,
    lastMatch = "";
  function raise(i: number) {
    if (!root.visible || !boxes[i]) return;
    source = i;
    started = -Infinity;
  }
  function echo(i: number, t: number, still: boolean) {
    if (source < 0 || !boxes[i]) return 0;
    if (still) return Number(i === source);
    if (started === -Infinity) started = t;
    const rank = (n: number) => (n > 2 ? n - 1 : n);
    const elapsed = t - started - Math.abs(rank(source) - rank(i)) * 0.145;
    if (t - started > 1.23) source = -1;
    return elapsed > 0 && elapsed < 0.76
      ? Math.sin((Math.PI * elapsed) / 0.76)
      : 0;
  }
  let mode = "";
  function update(enabled: boolean, narrow: boolean, match: string) {
    if (!enabled || match !== lastMatch) source = -1;
    lastMatch = match;
    const next = enabled ? (narrow ? "arc" : "wings") : "bench";
    if (next === mode) return;
    mode = next;
    root.visible = enabled;
    for (const b of boxes) {
      if (!b) continue;
      const { stage, seat, flag, side, upper, i } = b;
      if (enabled) {
        stage.add(seat);
        seat.position.set(0, 0, 0);
        stage.position.set(
          side * (narrow ? (upper ? 0.49 : 1.45) : upper ? 2.36 : 2.61),
          upper ? 0.37 : 0.055,
          narrow ? (upper ? -2.48 : -2.02) : upper ? -1.34 : -0.27,
        );
        stage.rotation.y = -side * (narrow ? (upper ? 0.09 : 0.36) : 0.64);
        flag.position.x = 0.29 * side;
        flag.rotation.y = side < 0 ? Math.PI : 0;
      } else {
        crowd.add(seat);
        seat.position.set((i - 2) * 0.79, 0.16, 0);
        flag.position.x = 0.31;
        flag.rotation.y = 0;
      }
    }
  }
  function hit(ray: Raycaster) {
    if (!root.visible) return -1;
    let best = Infinity,
      index = -1;
    for (const b of boxes) {
      if (!b) continue;
      const pick = ray.intersectObject(b.stage, true)[0];
      if (pick && pick.distance < best) {
        best = pick.distance;
        index = b.i;
      }
    }
    return index;
  }
  function flagAt(ray: Raycaster) {
    const i = hit(ray);
    return i >= 0 && ray.intersectObject(fans[i].flag, true).length ? i : -1;
  }
  return { root, boxes, update, hit, flagAt, raise, echo };
}
