import { MathUtils } from "three";
import type { Skill } from "../arena/rules";
import type { workshop } from "./workshop";
type Pet = ReturnType<ReturnType<typeof workshop>["companion"]>;

// Local +Z points towards the opponent. The workshop resets all joints
// except the individual hands before each sample.
export function combatPose(
  pet: Pet,
  shell: string,
  move: Skill | undefined,
  active: boolean,
  hurt: boolean,
  u: number,
) {
  for (const hand of pet.paws.children) hand.position.set(0, 0, 0);
  if (!move || u >= 1 || u <= 0) return;
  const S = MathUtils.smootherstep;
  const beat = (a: number, b: number, c: number) => S(u, a, b) - S(u, b, c);
  const wind = beat(0, 0.2, 0.4),
    drive = S(u, 0.2, 0.5) - S(u, 0.65, 1),
    land = beat(0.47, 0.56, 0.79);
  const rebound = beat(0.65, 0.8, 1);
  const hit = hurt
    ? active
      ? beat(0.6, 0.7, 0.97)
      : beat(0.51, 0.6, 0.91)
    : 0;
  let close = 0,
    reach = 0,
    rise = 0,
    twist = 0,
    nod = 0,
    stride = 0,
    kick = 0;
  if (active)
    switch (move) {
      case "Bonk":
        nod = -0.44 * wind + 0.43 * drive - 0.26 * rebound;
        reach = -0.31 * drive;
        stride = 0.19 * drive;
        break;
      case "Crush":
        rise = 0.43 * beat(0.18, 0.35, 0.53) - 0.25 * land;
        nod = 0.26 * wind - 0.31 * beat(0.19, 0.35, 0.52) + 0.34 * land;
        kick = 0.32 * beat(0.16, 0.36, 0.53);
        break;
      case "Dash":
        reach = -0.37 * drive;
        twist = 0.31 * drive;
        stride = 0.32 * drive;
        kick = -0.47 * land;
        nod = 0.23 * drive - 0.47 * land;
        break;
      case "Pierce":
        close = 0.42 * drive;
        reach = 0.72 * drive;
        rise = -0.34 * drive;
        nod = 0.22 * drive;
        break;
      case "Shield":
        rise = 0.29 * drive;
        reach = 0.46 * drive;
        close = 0.07 * drive;
        nod = 0.23 * drive;
        break;
      case "Counter":
        twist = -0.71 * drive;
        stride = 0.25 * drive;
        reach = 0.25 * drive;
        rise = 0.13 * drive;
        break;
      case "Recharge":
        nod = 0.55 * wind - 0.32 * drive;
        rise = -0.17 * wind + 0.32 * drive;
        close = 0.22 * wind;
        reach = 0.46 * wind;
        break;
      case "Focus":
        rise = 0.35 * drive;
        close = 0.14 * drive;
        reach = 0.39 * drive;
        nod = 0.13 * drive;
        pet.body.rotation.z *= 1 - drive;
        break;
      case "Overdrive":
        stride = 0.21 * Math.sin(u * 5 * Math.PI) * drive;
        twist = -stride * 1.6;
        rise = 0.15 * drive;
        break;
      case "Drain": {
        const pull = beat(0.22, 0.47, 0.89);
        reach = 0.63 * pull;
        close = 0.33 * pull;
        rise = -0.31 * pull + 0.21 * rebound;
        nod = 0.25 * pull - 0.34 * rebound;
        break;
      }
      case "Pulse":
        rise = 0.38 * wind - 0.28 * land;
        nod = 0.39 * land;
        reach = 0.32 * land;
        break;
      case "Burst":
        close = 0.39 * wind - 0.13 * drive;
        reach = 0.6 * wind;
        rise = 0.31 * drive - 0.28 * wind;
        nod = -0.34 * drive;
        break;
    }
  const stumble = hit * (move === "Bonk" || move === "Dash" ? 1 : 0.55);
  pet.face.rotation.x += nod - 0.36 * hit;
  pet.body.rotation.y += twist;
  pet.body.position.y -= 0.09 * hit;
  pet.feet.forEach((foot, i) => {
    const side = i ? 1 : -1;
    pet.paws.children[i].position.set(
      -side * close,
      rise + 0.24 * hit + side * twist * 0.31,
      reach + 0.16 * hit,
    );
    foot.position.z += side * (stride - 0.23 * stumble);
    foot.position.y +=
      Math.max(0, side * stride * 0.45) + (i ? 0.13 * stumble : 0);
    foot.rotation.x += kick + side * 0.36 * stumble;
  });
  const flex =
    shell === "Frost" || shell === "Sprout"
      ? 0.62
      : shell === "Bubble"
        ? 0.46
        : 0.29;
  pet.hinges.forEach((joint, i) => {
    const delay = 0.018 * i;
    const spring =
      (active
        ? beat(0.21 + delay, 0.38 + delay, 0.56 + delay) - land + 0.5 * rebound
        : 0) + hit;
    joint.rotation.x += flex * spring;
    joint.rotation.z += (i % 2 ? 1 : -1) * flex * 0.48 * spring;
  });
}
