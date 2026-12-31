import * as T from "three";
import { cream, gold, wood, teal, coral, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = T.MathUtils.smootherstep;
const tau = Math.PI * 2;

// A single shared wind-up toy. Only one pair ever owns the foreground.
export function friendToy(k: Kit, pets: Pet[], jewel: T.BufferGeometry) {
  const { group, ball, part, box, cylinder } = k;
  const root = group(k.root);
  root.visible = false;
  const base = group(root);
  k.shade(base, 0, 0.01, 0, 1.36, 1);
  box(base, wood, 0, 0.09, 0, 0.94, 0.18, 0.59);
  box(base, gold, 0, 0.185, 0, 0.918, 0.055, 0.566);
  box(base, "#116960", 0, 0.219, 0, 0.856, 0.057, 0.514);
  const tray = group(base, 0, 0.25, 0.086);
  tray.rotation.x = -1.02;
  box(tray, cream, 0, 0, 0, 0.81, 0.293, 0.075);
  const lamps = [-1, 0, 1].map((s) => {
    part(tray, jewel, "#85464a", s * 0.242, 0, 0.043, 0.352);
    const g = group(tray, s * 0.242, 0, 0.084);
    part(g, jewel, "#ff345d", 0, 0, 0, 0.325);
    ball(g, cream, -0.044, 0.037, 0.043, 0.015);
    return g;
  });
  const key = group(base, 0.459, 0.132, 0);
  box(key, gold, 0.045, 0, 0, 0.12, 0.037, 0.037);
  for (const s of [-1, 1])
    part(key, k.ring, gold, 0.127, s * 0.061, 0, 0.077, 0.065, 0.076);
  const stand = group(base, 0, 0.26, -0.134);
  cylinder(stand, gold, 0, 0.183, 0, 0.032, 0.394);
  cylinder(stand, cream, 0, 0.376, 0, 0.116, 0.084);
  const toys = [0, 1, 2].map(() => group(stand, 0, 0.59, 0));
  const [bloom, moon, plane] = toys;
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    part(
      bloom,
      k.sphere,
      i % 2 ? "#ff9886" : "#ffdd9c",
      0.163 * Math.cos(a),
      0.163 * Math.sin(a),
      0,
      0.126,
      0.073,
      0.058,
      0,
      0,
      a,
    );
  }
  ball(bloom, gold, 0, 0, 0.037, 0.123, 0.122, 0.079);
  for (const s of [-1, 1])
    ball(bloom, "#663030", s * 0.046, 0.016, 0.11, 0.015, 0.026, 0.01);
  const crescent = new T.Shape();
  crescent.moveTo(0.165, 0.226);
  crescent.bezierCurveTo(-0.343, 0.452, -0.433, -0.339, 0.075, -0.25);
  crescent.quadraticCurveTo(0.228, -0.215, 0.258, -0.073);
  crescent.bezierCurveTo(-0.047, -0.18, -0.161, 0.197, 0.165, 0.226);
  part(
    moon,
    new T.ExtrudeGeometry(crescent, {
      depth: 0.045,
      bevelSegments: 3,
      bevelSize: 0.018,
      bevelThickness: 0.016,
    }),
    gold,
    0,
    0,
    0,
    1,
  );
  ball(moon, "#529edb", 0.112, 0.06, 0.062, 0.142, 0.093, 0.105);
  ball(moon, cream, 0.112, 0.023, 0.105, 0.125, 0.06, 0.085);
  ball(moon, "#323149", 0.17, 0.078, 0.159, 0.014);
  for (const s of [-1, 1])
    part(
      moon,
      k.sphere,
      teal,
      -0.036,
      0.068 + s * 0.037,
      0.063,
      0.069,
      0.036,
      0.04,
      0,
      0,
      -s * 0.47,
    );
  ball(plane, coral, 0, 0, 0, 0.125, 0.118, 0.316);
  box(plane, "#ffe196", 0, 0, 0.051, 0.712, 0.063, 0.16);
  box(plane, cream, 0, 0.087, -0.24, 0.312, 0.04, 0.117);
  box(plane, coral, 0, 0.132, -0.227, 0.042, 0.182, 0.116);
  ball(plane, "#95dbfc", 0, 0.095, 0, 0.072, 0.077, 0.102);
  const rotor = group(plane, 0, 0, 0.309);
  box(rotor, wood, 0, 0, 0, 0.044, 0.361, 0.03);
  ball(rotor, gold, 0, 0, 0.031, 0.05);
  const sparks = Array.from({ length: 10 }, (_, i) => {
    const g = group(root);
    const item = [0, 1, 2].map(() => group(g));
    ball(item[0], i % 2 ? "#ff9d9e" : cream, 0, 0, 0, 0.056, 0.093, 0.025);
    part(
      item[1],
      k.ring,
      i % 2 ? "#93faff" : cream,
      0,
      0,
      0,
      0.079,
      0.079,
      0.047,
    );
    ball(item[1], cream, -0.028, 0.036, 0, 0.018);
    box(item[2], gold, 0, 0, 0, 0.043, 0.172, 0.043);
    box(item[2], cream, 0, 0, 0, 0.149, 0.046, 0.04);
    return { g, item };
  });
  let at = -Infinity,
    lit = 0,
    still = false,
    opened = false;
  function light(t: number, reduced: boolean) {
    if (lit === 3) return;
    lit++;
    at = t;
    still = reduced;
  }
  function encore(t: number) {
    if (lit !== 3 || (!still && t - at < 1.38)) return false;
    at = t;
    opened = still ? !opened : true;
    return true;
  }
  function update(j: number, spot: T.Vector3, t: number, amount: number) {
    const age = still ? 10 : t - at;
    const time = still && opened ? 1.6 : age - (opened ? 0 : 1.06);
    const start = opened ? 1 : lit === 3 ? ease(time, 0, 0.56) : 0;
    const show = lit === 3 && time >= 0 && time < 3.45;
    const progress = show ? ease(time, 0, 3.45) : 0;
    const swing = show ? Math.sin(Math.PI * progress) : 0;
    const motion = still ? 0 : t;
    root.visible = true;
    root.position.set(
      spot.x,
      j === 2 ? 0.607 : 0.067,
      spot.z + (j === 2 ? 0.54 : 0.49),
    );
    root.scale.setScalar(amount);
    root.rotation.y = j === 2 ? 0 : j === 0 ? 0.18 : -0.18;
    const step = opened ? 1 : lit ? ease(age, 0.73, 1.05) : 0;
    lamps.forEach((lamp, i) => {
      lamp.visible = i < lit - 1 || (i === lit - 1 && (opened || step > 0));
      lamp.scale.setScalar(
        i === lit - 1 && !opened
          ? step * (1 + 0.45 * Math.sin(Math.PI * step))
          : 1,
      );
    });
    key.rotation.x = (lit ? lit - 1 + step : 0) * Math.PI + progress * tau * 2;
    stand.visible = start > 0;
    stand.scale.setScalar(start * (1 + 0.19 * Math.sin(Math.PI * start)));
    toys.forEach((toy, i) => {
      toy.visible = j === i;
      toy.rotation.set(-0.39, 0, 0);
    });
    bloom.rotation.z = tau * progress + 0.12 * Math.sin(motion * 2);
    moon.rotation.z =
      0.16 * Math.cos(motion * 2) + 0.44 * swing * Math.sin(progress * tau * 2);
    plane.rotation.y = -0.48 + progress * tau;
    plane.rotation.z = -0.23 + 0.47 * swing * Math.sin(progress * tau);
    rotor.rotation.z = progress * tau * 13;
    sparks.forEach(({ g, item }, i) => {
      g.visible = show;
      if (!show) return;
      item.forEach((m, n) => (m.visible = n === j));
      const f = T.MathUtils.clamp((time - 0.069 * i) / 2.75, 0, 1);
      const a = i * 2.4 + f * tau;
      const r = 0.14 + f * 1.39;
      g.position.set(
        Math.sin(a) * r,
        0.79 + 1.02 * Math.sin(f * Math.PI) + 0.21 * Math.sin(a),
        -0.26 + 0.49 * Math.cos(a),
      );
      g.rotation.set(-0.54, 0.3 * Math.sin(a), a);
      g.scale.setScalar(Math.sin(Math.PI * f) * 1.46);
    });
    if (opened && show) {
      for (let i = 0; i < 2; i++) {
        const pet = pets[j * 2 + i],
          side = i ? 1 : -1;
        const beat = Math.sin(progress * tau * 2 + Math.PI * i);
        pet.actor.rotation.y -= side * 0.26 * swing;
        pet.actor.rotation.z = side * 0.18 * swing * beat;
        pet.actor.position.y +=
          swing * (j === 2 && i ? 0.28 : 0.135) * (1 + beat);
        pet.signal(-side * swing * (0.73 + 0.35 * beat));
        pet.look(-side * swing, 0.19 * swing);
        pet.emote(j === 1 && i ? "sing" : "dance");
        pet.actor.userData.action = "encore";
      }
    }
  }
  function interrupt() {
    if (opened) {
      opened = false;
      at = -Infinity;
    }
  }
  function reset() {
    root.visible = false;
    lit = 0;
    at = -Infinity;
    still = opened = false;
  }
  return {
    root,
    lamps,
    stand,
    toys,
    light,
    encore,
    update,
    interrupt,
    reset,
    get lit() {
      return lit;
    },
    hit(ray: T.Raycaster) {
      if (!root.visible || root.scale.x < 0.65) return false;
      return ray.intersectObject(base, true).some(({ object }) => {
        for (let o: T.Object3D | null = object; o && o !== root; o = o.parent)
          if (!o.visible) return false;
        return true;
      });
    },
    snapshot: () => ({ at, lit, still, opened }),
    restore(state: {
      at: number;
      lit: number;
      still: boolean;
      opened: boolean;
    }) {
      ({ at, lit, still, opened } = state);
    },
  };
}
