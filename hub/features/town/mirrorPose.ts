import { shellCraft } from "./shellCraft";
import { closetIdle } from "./closetIdle";
import { shellPat } from "./shellPat";
import * as T from "three";
import { cream, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = (age: number, a: number, b: number) =>
  T.MathUtils.smootherstep(age, a, b);
const pulse = (age: number, a: number, b: number, c: number) =>
  ease(age, a, b) - ease(age, b, c);

// Performance offsets are applied after the idle rig has sampled its clock.
// Never change the wardrobe selection, pinned comparison or photo rig here.
export function mirrorPose(k: Kit, pet: Pet) {
  const { actor, body, face, hinges, feet, paws, eyes, smiles, pupils } = pet;
  const shell = actor.userData.shell as string;
  const stageX = actor.position.x;
  const prop = k.group(face);
  prop.visible = false;
  const spark = k.group(prop);
  const bubble = k.group(prop, 0, -0.098, 0.76);
  if (shell === "Bubble") {
    k.part(bubble, k.ring, "#89f1fe", 0, 0, 0, 0.142, 0.142, 0.116);
    k.ball(bubble, cream, -0.061, 0.071, 0.022, 0.027);
    k.ball(bubble, cream, -0.017, 0.095, 0.024, 0.012);
  }
  if (shell === "Bubble" || shell === "Lunar") {
    const star = new T.Shape();
    star.moveTo(0, 0.156);
    star.quadraticCurveTo(0.015, 0.025, 0.113, 0);
    star.quadraticCurveTo(0.015, -0.025, 0, -0.156);
    star.quadraticCurveTo(-0.015, -0.025, -0.113, 0);
    star.quadraticCurveTo(-0.015, 0.025, 0, 0.156);
    const twinkle = new T.ExtrudeGeometry(star, {
      depth: 0.021,
      bevelSize: 0.006,
      bevelThickness: 0.009,
      bevelSegments: 2,
      curveSegments: 4,
    });
    for (let i = 0; i < 7; i++) {
      const angle = (i * Math.PI * 2) / 7;
      k.part(
        spark,
        twinkle,
        i % 2 ? cream : gold,
        Math.cos(angle),
        Math.sin(angle),
        0,
        i % 2 ? 0.76 : 1,
      );
    }
  }
  function apply(age: number, compact = false) {
    actor.position.x = stageX;
    prop.visible = false;
    if (age < 0 || age >= 2.38) return;
    const hold = ease(age, 0, 0.47) - ease(age, 1.68, 2.38);
    const dip = pulse(age, 0.02, 0.27, 0.62);
    const lift = pulse(age, 0.29, 0.65, 1.05);
    const settle = pulse(age, 1.46, 1.76, 2.27);
    const joy = age > 0.31 && age < 1.92;
    if (joy) {
      smiles.visible = true;
      pupils.visible = false;
      eyes.scale.y = 1;
    }
    switch (shell) {
      case "Original": {
        actor.rotation.y +=
          Math.PI * (ease(age, 0.14, 0.88) - ease(age, 1.2, 2.06));
        body.position.y += 0.052 * lift - 0.047 * dip;
        for (let i = 0; i < 2; i++) {
          const step = pulse(
            age,
            1.44 + i * 0.26,
            1.61 + i * 0.26,
            1.96 + i * 0.26,
          );
          feet[i].position.y += step * 0.119;
          feet[i].position.z += step * 0.063;
        }
        break;
      }
      case "Ember": {
        const turn = ease(age, 0.23, 1.32);
        actor.rotation.y += Math.PI * 2 * turn;
        hinges[2].rotation.y +=
          1.36 * (ease(age, 0.41, 1.53) - turn) + 0.41 * settle;
        body.position.y += 0.09 * lift - 0.074 * dip;
        body.rotation.z += 0.21 * (dip - settle);
        for (let i = 0; i < 2; i++)
          hinges[i].rotation.x -=
            0.41 *
            pulse(age, 0.84 + i * 0.11, 1.21 + i * 0.11, 1.64 + i * 0.11);
        break;
      }
      case "Sprout": {
        const bow = pulse(age, 0.06, 0.96, 2.25);
        face.rotation.x += 0.618 * bow;
        body.position.y -= 0.102 * bow;
        paws.position.y += 0.196 * bow;
        hinges[0].rotation.z += 0.41 * hold * Math.sin(age * 7);
        hinges[0].scale.setScalar(1 + bow * 0.23);
        break;
      }
      case "Bubble": {
        for (let i = 0; i < 2; i++)
          hinges[i].rotation.z +=
            (i ? 1 : -1) * 0.692 * hold * Math.sin(age * 12);
        prop.visible = age > 0.23 && age < 1.82;
        bubble.visible = age < 1.25;
        bubble.scale.setScalar(ease(age, 0.23, 1.14));
        bubble.position.y = -0.138 + 0.16 * ease(age, 0.34, 1.25);
        spark.visible = age >= 1.25;
        spark.position.set(0, 0.026, 0.75);
        spark.scale.setScalar(0.113 + 0.518 * ease(age, 1.25, 1.84));
        face.rotation.x -= 0.148 * lift;
        eyes.scale.y *= 1 - 0.93 * pulse(age, 1.2, 1.29, 1.46);
        break;
      }
      case "Frost": {
        for (let i = 0; i < 2; i++) {
          const fold = pulse(
            age,
            0.05 + i * 0.29,
            0.447 + i * 0.29,
            1.07 + i * 0.29,
          );
          hinges[i].rotation.z += (i ? 1 : -1) * -0.42 * fold;
          hinges[i].rotation.x += 0.36 * fold;
          paws.rotation.z += (i ? 1 : -1) * 0.857 * fold;
        }
        actor.rotation.y -=
          1.08 * (ease(age, 0.69, 1.49) - ease(age, 1.79, 2.38));
        paws.position.y += 0.27 * pulse(age, 0, 0.67, 1.33);
        break;
      }
      case "Lunar": {
        face.rotation.z += 0.21 * hold;
        face.rotation.x -= 0.11 * hold;
        eyes.scale.y *= 1 - 0.88 * hold;
        smiles.visible = false;
        pupils.visible = true;
        hinges[2].rotation.z += 0.186 * hold;
        prop.visible = true;
        spark.position.set(0, 0.686, -0.026);
        spark.rotation.z = age * 0.71;
        spark.scale.setScalar(0.565 * hold);
        break;
      }
      case "Volt": {
        const glide = ease(age, 0, 0.87) - ease(age, 1.07, 2.16);
        actor.position.x += (compact ? 0.248 : 0.461) * glide - 0.128 * settle;
        body.rotation.z -= 0.281 * (lift - settle);
        body.position.y += 0.147 * hold;
        for (const foot of feet) foot.position.y += 0.126 * hold;
        break;
      }
    }
  }
  const craft=shellCraft(k,pet);
  const idle=closetIdle(k,pet);
  const pat = shellPat(k,pet);
  function hit(ray:T.Raycaster){
    return ray.intersectObject(actor,true).find(({object})=>{
      for(let node:T.Object3D|null=object;node && node!==actor;node=node.parent)
        if(!node.visible || node===craft.fx || node===prop || node===pat.notes || node===idle.props)return false;
      return true;
    });
  }
  return { apply, prop, face, pat, hit, idle, craft };
}
