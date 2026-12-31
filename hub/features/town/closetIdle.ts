import * as T from "three";
import { cream, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = T.MathUtils.smootherstep;

// Only the wardrobe hero needs these small props. Apply after the base rig
// and before any requested pose so the player can interrupt on any frame.
export function closetIdle(k: Kit, pet: Pet) {
  const { face, actor, body, eyes, paws, feet, hinges, pupils, smiles, mouth } =
    pet;
  const shell = actor.userData.shell;
  const hand = shell === "Sprout" ? paws.children[1] : undefined;
  const props = k.group((hand as T.Group | undefined) ?? face);
  props.visible = false;
  const bubbles: T.Group[] = [];
  if (shell === "Bubble") {
    for (let i = 0; i < 3; i++) {
      const orb = k.group(props);
      bubbles.push(orb);
      k.part(orb, k.ring, "#92f4fc", 0, 0, 0, 1, 1, 0.53);
      k.ball(orb, cream, -0.43, 0.51, 0.05, 0.24, 0.16, 0.09);
      k.ball(orb, "#ffbdec", 0.48, -0.55, 0.05, 0.14);
    }
  }
  if (shell === "Sprout") {
    k.ball(props, "#4eae69", 0, -0.11, 0, 0.032, 0.25, 0.034);
    for (const side of [-1, 1]) {
      k.part(
        props,
        k.sphere,
        "#45944d",
        side * 0.074,
        -0.134,
        0,
        0.055,
        0.108,
        0.04,
        0,
        0,
        -side * 0.81,
      );
      k.part(
        props,
        k.sphere,
        "#ff8491",
        side * 0.055,
        0.083,
        0,
        0.085,
        0.134,
        0.096,
        0,
        0,
        -side * 0.36,
      );
    }
    k.ball(props, "#ffb1a1", 0, 0.061, 0.063, 0.09, 0.115, 0.058);
    k.ball(props, gold, 0, -0.026, 0.097, 0.035);
  }
  let since = -1,
    last = -1,
    x = 0,
    y = 0;
  function apply(
    t: number,
    enabled: boolean,
    mouseX = 0,
    mouseY = 0,
    night = false,
  ) {
    props.visible = false;
    if (hand) {
      hand.position.set(0, 0, 0);
      hand.rotation.y = 0;
    }
    if (!enabled) {
      since = last = -1;
      x = y = 0;
      return;
    }
    if (since < 0 || t < last || t - last > 1) since = t;
    const inertia = 1 - Math.exp(-11 * Math.min(0.1, t - last));
    last = t;
    x += (T.MathUtils.clamp(mouseX, -1, 1) - x) * inertia;
    y += (T.MathUtils.clamp(mouseY, -1, 1) - y) * inertia;
    const age = t - since;
    const a = (age % 8.6) - 0.78;
    const pulse = (l: number, m: number, r: number) =>
      ease(a, l, m) - ease(a, m, r);
    const attending = ease(age, 0, 0.35);
    const hold = pulse(0, 0.56, 3.1);
    face.rotation.y += 0.19 * x * attending;
    face.rotation.x -= 0.125 * y * attending;
    face.rotation.z -= 0.085 * x * attending;
    eyes.position.x += 0.039 * x * attending;
    if (a < 0 || a >= 3.1) return;
    function watch() {
      pupils.visible = true;
      smiles.visible = false;
      eyes.scale.y = 1;
    }
    switch (shell) {
      case "Original": {
        watch();
        pet.lids.forEach(
          (lid, i) =>
            (lid.scale.y =
              1 -
              0.94 * pulse(0.28 + i * 0.12, 0.42 + i * 0.12, 0.62 + i * 0.12)),
        );
        face.rotation.z -= 0.19 * hold;
        paws.rotation.z += 0.38 * hold * Math.sin(8 * a);
        break;
      }
      case "Ember": {
        const crouch = pulse(0, 0.55, 1.1);
        body.position.y -= 0.112 * crouch;
        face.rotation.x += 0.19 * crouch;
        for (let i = 0; i < 2; i++)
          hinges[i].rotation.z +=
            (i ? 1 : -1) *
            0.48 *
            pulse(0.28 + i * 0.36, 0.43 + i * 0.36, 0.71 + i * 0.36);
        hinges[2].rotation.y += hold * 0.93 * Math.sin(9 * a);
        body.rotation.y += 0.34 * pulse(0.76, 1.42, 2.73);
        break;
      }
      case "Frost": {
        const hop = pulse(0.12, 0.49, 0.86) + 0.76 * pulse(0.92, 1.25, 1.58);
        const squash =
          pulse(0, 0.115, 0.29) +
          pulse(0.73, 0.88, 1.04) +
          pulse(1.48, 1.61, 1.88);
        const lift = 0.19 * hop;
        body.position.y += lift - 0.082 * squash;
        feet.forEach((foot, i) => {
          foot.position.y += lift;
          foot.rotation.x += 0.38 * hop;
          hinges[i].rotation.x +=
            0.59 *
              (pulse(0.33 + i * 0.06, 0.79, 1.2) +
                pulse(1.17, 1.57 + i * 0.09, 2.23)) -
            0.31 * hop;
        });
        paws.position.y += 0.14 * hop;
        break;
      }
      case "Volt": {
        const beat =
          pulse(0.09, 0.29, 0.48) +
          pulse(0.49, 0.67, 0.91) +
          pulse(1.55, 1.74, 1.92) +
          pulse(1.96, 2.14, 2.38);
        const side = a < 1.25 ? 1 : -1;
        feet[side > 0 ? 1 : 0].position.y += 0.115 * beat;
        body.rotation.z += side * 0.16 * beat;
        body.position.y += 0.047 * beat;
        hinges.forEach(
          (h, i) =>
            (h.rotation.y += (i ? 1 : -1) * beat * 0.61 * Math.sin(33 * a)),
        );
        break;
      }
      case "Bubble": {
        watch();
        props.visible = true;
        bubbles.forEach((orb, i) => {
          const u = (a - i * 0.33) / 2.29;
          orb.visible = u > 0 && u < 1;
          if (!orb.visible) return;
          const size =
            (0.146 - i * 0.027) * ease(u, 0, 0.19) * (1 - ease(u, 0.92, 1));
          orb.scale.setScalar(size);
          orb.position.set(
            0.68 * Math.sin(2.2 * u) + i * 0.055,
            -0.14 + 1.03 * u,
            0.74,
          );
        });
        face.rotation.x -= 0.2 * pulse(0.41, 1.88, 3.1);
        eyes.position.x += 0.021 * hold;
        mouth.visible = a < 1.05;
        mouth.scale.y = 0.6;
        break;
      }
      case "Sprout": {
        const hug = ease(a, 0, 0.74) - ease(a, 2.37, 3.1);
        props.visible = true;
        props.scale.setScalar(hug);
        // Stem stays in the right paw while the shoulder brings it forward.
        props.position.set(0.57, 0.196, 0.167);
        props.rotation.y = 0.81 * hug;
        props.rotation.z = 0.13 + 0.11 * Math.sin(a * 2);
        face.rotation.z -= 0.16 * hug;
        hinges[0].rotation.z -= 0.42 * hug;
        paws.position.y += (-0.12 - paws.position.y) * hug;
        if (hand) {
          hand.rotation.y = -0.81 * hug;
          hand.position.set(0.135 * hug, 0, 0.162 * hug);
        }
        paws.rotation.z -= 0.08 * hug;
        break;
      }
      case "Lunar": {
        if (night) {
          hinges[2].rotation.z += 0.43 * Math.sin(a * 5) * hold;
          body.rotation.z -= 0.128 * Math.sin(a * 5) * hold;
          paws.rotation.z += 0.28 * Math.sin(a * 5) * hold;
        } else {
          watch();
          const yawn = pulse(0.12, 1.29, 2.8);
          eyes.scale.y = 1 - 0.93 * yawn;
          mouth.visible = yawn > 0.025;
          mouth.scale.y = 1.38 * yawn;
          face.rotation.x -= 0.28 * yawn;
          paws.position.y += 0.23 * yawn;
        }
        break;
      }
    }
  }
  return { apply, props, bubbles };
}
