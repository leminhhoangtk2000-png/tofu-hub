import * as T from "three";
import type { Duel } from "./feed";
import { cream, gold, wood, type workshop } from "./workshop";

// Four enamel dice on the same rail as the curtain. Only one of these
// two props is pickable at a time.
export function practiceBlocks(
  k: ReturnType<typeof workshop>,
  parent: T.Group,
) {
  const { box, ball, group, cylinder } = k;
  const rack = group(parent, 0, 0.038, 1.99);
  const next = group(parent, 1.55, 0.11, 1.99);
  rack.visible = next.visible = false;
  box(rack, wood, 0, 0, 0, 2.57, 0.13, 0.68);
  box(rack, gold, 0, 0.066, 0, 2.49, 0.042, 0.626);
  box(rack, "#462a46", 0, 0.083, 0, 2.45, 0.045, 0.59);
  const blocks = ["#28827d", "#b65147", "#65529e", "#9d5a2e"].map((tone, i) => {
    const die = group(rack, (i - 1.5) * 0.6, 0.17, 0);
    box(die, cream, 0, 0, 0, 0.523, 0.135, 0.513);
    box(die, tone, 0, 0.067, 0, 0.46, 0.069, 0.45);
    const lit = group(die, 0, -0.018, 0);
    box(lit, gold, 0, 0, 0, 0.573, 0.109, 0.56);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        if (i === 3 || (i > 0 && x === z))
          ball(die, cream, x * 0.105, 0.109, z * 0.105, 0.049, 0.026, 0.049);
      }
    if (i % 2 === 0) ball(die, cream, 0, 0.11, 0, 0.052, 0.027, 0.052);
    return { die, lit };
  });
  cylinder(next, wood, 0, 0, 0, 0.253, 0.162);
  cylinder(next, gold, 0, 0.081, 0, 0.25, 0.047);
  cylinder(next, "#246663", 0, 0.114, 0, 0.205, 0.041);
  for (const sign of [-1, 1])
    box(
      next,
      cream,
      0,
      0.141,
      sign * 0.055,
      0.171,
      0.025,
      0.051,
      0,
      sign * 0.65,
    );
  let round = -1,
    began = 0;
  function update(d: Duel, t: number, still: boolean) {
    const lesson = d.lesson;
    const enabled = d.game === "Chess" && d.paused && lesson?.round != null;
    rack.visible = !!enabled && lesson.guess == null;
    next.visible = !!enabled && !!lesson.revealed;
    if (!rack.visible) {
      round = -1;
      return;
    }
    if (round !== lesson.round) {
      round = lesson.round;
      began = t;
    }
    blocks.forEach(({ die, lit }, i) => {
      die.visible = i < lesson.count;
      lit.visible = i === round;
      const bounce = still
        ? 0
        : Math.sin(
            Math.PI * T.MathUtils.clamp((t - began - i * 0.039) / 0.36, 0, 1),
          );
      die.position.y = 0.17 + (lit.visible ? 0.071 : 0) + 0.105 * bounce;
      die.rotation.z = bounce * (i % 2 ? -0.15 : 0.15);
    });
  }
  function pick(ray: T.Raycaster) {
    if (next.visible && ray.intersectObject(next, true).length) return 4;
    if (!rack.visible) return -1;
    return blocks.findIndex(
      ({ die }) => die.visible && ray.intersectObject(die, true).length > 0,
    );
  }
  return { rack, next, blocks, update, pick };
}
