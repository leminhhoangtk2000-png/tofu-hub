import { MathUtils, type Group } from "three";
import { workshop, cream, gold } from "./workshop";
import type { Duel } from "./feed";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;

// One non-looping performance per result. The rig resets the body and accessory
// joints before each sample, including when a seek cancels the performance.
export function curtainCall(
  k: Kit,
  end: Group,
  pet: Pet,
  shell: string,
  index: number,
) {
  const { group, part, ring, ball, box } = k;
  const flourish = group(end);
  const side = index ? -1 : 1;
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4,
      x = Math.sin(a) * 0.55,
      y = Math.cos(a) * 0.47;
    if (shell === "Bubble") {
      const r = 0.073 + 0.034 * (j % 3);
      part(flourish, ring, j % 2 ? cream : "#84ebff", x, y, 0, r, r, 0.21);
      ball(flourish, cream, x - 0.031, y + 0.045, 0.018, 0.023);
    } else if (shell === "Sprout") {
      ball(flourish, j % 2 ? "#ffb3bb" : cream, x, y, 0, 0.056, 0.093, 0.041);
    } else {
      for (const turn of [0, Math.PI / 2])
        box(
          flourish,
          j % 2 ? gold : cream,
          x,
          y,
          0,
          0.038,
          j % 2 ? 0.128 : 0.095,
          0.036,
          0,
          0,
          turn + a * 0.5,
        );
    }
  }
  return (d: Duel, elapsed: number, reduced: boolean) => {
    flourish.visible = false;
    const result = d.winner;
    if (
      result === undefined ||
      d.reel ||
      reduced ||
      d.paused ||
      elapsed >= 2.38
    )
      return;
    const win = result === index;
    const ease = MathUtils.smootherstep;
    const beat = (start: number, peak: number, end: number) =>
      ease(elapsed, start, peak) - ease(elapsed, peak, end);
    const bow = beat(1.43, 1.84, 2.38);
    pet.body.rotation.x += bow * 0.42;
    if (result < 0) return;
    const lead = beat(0, 0.16, 0.31),
      hop = beat(0.16, 0.45, 0.76),
      echo = beat(0.72, 0.95, 1.24),
      settle = beat(0.61, 0.79, 1.28);
    const { actor, body, paws, feet, hinges, face } = pet;
    const crouch = (v: number) => {
      actor.scale.y *= 1 - v;
      actor.scale.x *= 1 + v * 0.31;
    };
    if (win) {
      const burst = ease(elapsed, 0.28, 1.31);
      flourish.visible = burst > 0 && burst < 1;
      flourish.position.set(0, 0.54 + burst * 0.31, -0.19);
      flourish.rotation.z = burst * 0.63;
      flourish.scale.setScalar(Math.sin(Math.PI * burst) * 1.19);
      crouch(0.12 * lead);
      switch (shell) {
        case "Ember":
          feet[0].position.y += 0.32 * hop;
          body.rotation.z += side * 0.24 * hop;
          paws.rotation.z += side * 0.93 * echo;
          paws.position.y += 0.29 * echo;
          actor.position.x += side * 0.16 * echo;
          break;
        case "Bubble":
          actor.position.y += 0.14 * hop;
          hinges.forEach((h, i) => (h.rotation.z += (i ? 1 : -1) * 0.75 * hop));
          face.rotation.x -= 0.26 * hop;
          break;
        case "Sprout":
          hinges.forEach((h) => h.scale.setScalar(1 + 0.49 * hop));
          face.rotation.x -= 0.34 * hop;
          paws.position.y += 0.17 * echo;
          break;
        case "Frost":
          feet.forEach((f, j) => {
            f.position.z += 0.29 * (j ? echo : hop);
            f.position.y += 0.14 * (j ? echo : hop);
          });
          hinges.forEach((h) => (h.rotation.x += 0.41 * settle));
          break;
        case "Lunar":
          body.rotation.x += 0.71 * hop;
          paws.rotation.z += 0.53 * echo;
          break;
        case "Volt":
          actor.position.y += 0.22 * hop + 0.17 * echo;
          actor.rotation.z += side * 0.27 * (hop - echo);
          break;
        default:
          actor.position.y += 0.3 * hop;
          crouch(0.12 * settle);
      }
    } else {
      const miss = beat(0.08, 0.55, 1.37);
      switch (shell) {
        case "Ember":
          paws.rotation.z += 0.61 * Math.sin(elapsed * 16) * miss;
          body.rotation.x += 0.26 * miss;
          break;
        case "Sprout":
          body.rotation.x += 0.56 * hop;
          paws.position.y += 0.22 * echo;
          actor.position.x += side * 0.12 * echo;
          break;
        case "Bubble":
          actor.scale.x *= 1 + 0.16 * miss;
          face.rotation.z += 0.27 * echo;
          break;
        case "Frost":
          if (hinges[0]) hinges[0].rotation.z += 1.07 * miss - 0.26 * echo;
          break;
        case "Lunar":
          if (hinges[2]) hinges[2].rotation.z -= 0.81 * miss;
          body.rotation.z -= side * 0.21 * miss;
          break;
        case "Volt":
          actor.rotation.y += side * (1.19 * hop - 0.36 * echo);
          actor.rotation.z -= side * 0.36 * settle;
          break;
        default:
          crouch(0.31 * miss);
      }
    }
  };
}
