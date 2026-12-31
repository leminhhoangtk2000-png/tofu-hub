import * as T from "three";
import { cream, gold, teal, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const tau = 2 * Math.PI;
const smooth = T.MathUtils.smootherstep;
const duration = 1.18;
const bounce = 0.56;
const point = (a: number, b: number, u: number) =>
  a === b ? b * (1 - 1.36 * Math.sin(Math.PI * u)) : T.MathUtils.lerp(a, b, u);
const reach = 0.46;

export function passHeight(u: number) {
  const v = T.MathUtils.clamp(u, 0, 1);
  const first = v < bounce;
  const f = first ? v / bounce : (v - bounce) / (1 - bounce);
  return (
    T.MathUtils.lerp(first ? 0.85 : 0.45, first ? 0.45 : 0.85, f) +
    4 * f * (1 - f) * (first ? 0.77 : 0.32)
  );
}

// Sew the sections onto the toy so its spin stays readable at bridge scale.
function stitch(k: Kit, toy: T.Group) {
  const panel = new T.SphereGeometry(0.163, 8, 18, 0, Math.PI / 3);
  for (let i = 0; i < 6; i++) {
    k.part(
      toy,
      panel,
      ["#ff6739", cream, teal, cream, "#ffae33", cream][i],
      0,
      0,
      0,
      1,
      1,
      1,
      0,
      (i * Math.PI) / 3,
    );
    const a = (i * Math.PI) / 3;
    for (let j = 1; j < 10; j++) {
      const b = (j * Math.PI) / 10;
      k.ball(
        toy,
        "#ffcc75",
        -0.163 * Math.cos(a) * Math.sin(b),
        0.163 * Math.cos(b),
        0.163 * Math.sin(a) * Math.sin(b),
        0.005,
      );
    }
  }
  for (const s of [-1, 1])
    k.ball(toy, "#e74d35", 0, s * 0.16, 0, 0.051, 0.013, 0.051);
}
function star() {
  const path = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.51 : 1;
    if (!i) path.moveTo(0, 1);
    else path.lineTo(r * Math.sin(a), r * Math.cos(a));
  }
  path.closePath();
  return new T.ExtrudeGeometry(path, {
    depth: 0.14,
    bevelSegments: 3,
    bevelThickness: 0.09,
    bevelSize: 0.076,
  });
}
export function bridgeCatch(k: Kit, pets: Pet[], toy: T.Group, bridge: number) {
  const { group, root, part, ball, ring } = k;
  stitch(k, toy);
  const stage = group(root, 0, 0, bridge);
  const cast = group(stage);
  k.shade(cast, 0, 0, 0, 0.68, 0.41);
  const impact = group(stage);
  part(impact, ring, cream, 0, 0, 0, 1, 1, 0.3, Math.PI / 2);
  const badge = star();
  const lights = [-1, 0, 1].map((s) => {
    const mount = group(stage, s * 0.369, 0.546, 0.604);
    mount.rotation.x = -0.62;
    ball(mount, "#86452d", 0, 0, 0, 0.143, 0.143, 0.042);
    part(mount, ring, gold, 0, 0, 0.022, 0.125);
    part(mount, badge, "#f9b472", 0, 0, 0.038, 0.083);
    const light = group(mount, 0, 0, 0.058);
    part(light, badge, "#fff589", 0, 0, 0, 0.105);
    return light;
  });
  const guide = group(stage);
  const dots = Array.from({ length: 14 }, (_, i) => {
    const dot = group(guide);
    ball(dot, i % 2 ? cream : gold, 0, 0, 0, 0.027);
    return dot;
  });
  const target = group(guide);
  part(target, badge, gold, 0, 0, 0, 0.108, 0.108, 0.108, -0.64);
  const sparks = Array.from({ length: 12 }, (_, i) => {
    const g = group(stage);
    part(
      g,
      badge,
      [cream, gold, "#ff835c", teal][i % 4],
      0,
      0,
      0,
      0.061,
      0.061,
      0.061,
      -0.68,
    );
    return g;
  });
  const trail = Array.from({ length: 5 }, (_, i) => {
    const g = group(stage);
    ball(g, i % 2 ? cream : gold, 0, 0, 0, 0.048 - i * 0.006);
    return g;
  });
  let from = 0,
    to = 0,
    at = -Infinity,
    count = 0,
    since = 0,
    still = false,
    aim = 0;
  const origins = [new T.Vector3(), new T.Vector3()];
  const dest = new T.Vector3();
  stage.visible = false;
  function reset() {
    stage.visible = false;
    aim = from = to = count = 0;
    at = -Infinity;
    toy.scale.setScalar(1);
    toy.rotation.y = 0;
    for (let n = 0; n < 2; n++)
      pets[n + 4].paws.children[1 - n]?.position.set(0, 0, 0);
  }
  function begin(i: number, t: number, reduced: boolean) {
    reset();
    stage.visible = true;
    still = reduced;
    since = t;
    from = to = i === 4 ? -1 : 1;
    origins.forEach((p, n) => p.copy(pets[n + 4].actor.position));
  }
  function canThrow(t: number) {
    return (
      stage.visible && (still || (t - since >= 0.52 && t - at >= duration))
    );
  }
  function pass(i: number, t: number) {
    if ((i !== 4 && i !== 5) || !canThrow(t)) return false;
    aim = 0;
    from = to;
    to = i === 4 ? -1 : 1;
    at = t;
    if (from !== to) count++;
    return true;
  }
  function preview(side: number, t: number) {
    if (!canThrow(t)) return false;
    aim = Math.sign(side);
    return true;
  }
  function tap(t: number) {
    if (aim) return pass(aim < 0 ? 4 : 5, t);
    return preview(-to, t);
  }
  function pick(ray: T.Raycaster, pad = 0) {
    if (!stage.visible) return -1;
    if (ray.ray.distanceToPoint(toy.position) <= Math.max(0.22, pad)) return 2;
    if (aim && ray.ray.distanceToPoint(target.getWorldPosition(dest)) < 0.24)
      return aim < 0 ? 0 : 1;
    for (let i = 0; i < 2; i++)
      if (ray.intersectObject(pets[4 + i].actor, true).length) return i;
    return -1;
  }
  function update(t: number, hearts: T.Group[]) {
    const age = still ? 10 : t - at;
    const u = T.MathUtils.clamp(age / duration, 0, 1);
    const entering = still ? 1 : smooth(t - since, 0, 0.52);
    const recoil =
      age >= 1.05 && age < 1.65
        ? Math.sin(Math.PI * smooth(age, 1.05, 1.65))
        : 0;
    const delivered = count - (u < 1 && from !== to ? 1 : 0);
    const win =
      count > 0 &&
      count % 3 === 0 &&
      from !== to &&
      age >= duration &&
      age < 2.51;
    const fest = win ? (age - duration) / 1.33 : 0;
    const squish = Math.max(0, 1 - Math.abs(u - bounce) * 20);
    const size = 0.84 + 0.44 * entering;
    const x = point(from, to, u) * reach;
    toy.visible = true;
    toy.position.set(
      x + to * recoil * 0.105,
      passHeight(u) + recoil * (to > 0 ? 0.21 : 0.077),
      bridge + 0.084,
    );
    toy.rotation.set(-0.48, 1.14, -to * u * tau);
    toy.scale.set(size * (1 + 0.12 * squish), size * (1 - 0.18 * squish), size);
    cast.position.set(x, 0.284 - 0.063 * x * x, 0.084);
    cast.scale.setScalar(1 - 0.41 * (passHeight(u) - 0.45));
    const splash = (u - bounce) / 0.19;
    impact.visible = splash > 0 && splash < 1;
    impact.position.set(point(from, to, bounce) * reach, 0.294, 0.084);
    impact.scale.setScalar(0.091 + 0.29 * smooth(splash, 0, 1));
    impact.scale.y *= 1 - smooth(splash, 0.42, 1);
    guide.visible = !!aim;
    if (aim) {
      target.position.set(
        aim * 1.16,
        1.93 + (still ? 0 : 0.05 * Math.sin(5 * t)),
        0,
      );
      dots.forEach((dot, i) => {
        const phase = (i + 1 + (still ? 0 : (t * 3) % 1)) / 16;
        dot.position.set(
          point(to, aim, phase) * reach,
          passHeight(phase),
          0.085,
        );
      });
    }
    lights.forEach((light, i) => {
      light.visible = i < ((delivered - 1) % 3) + 1 && delivered > 0;
      light.scale.setScalar(1 + (win ? 0.24 * Math.sin(fest * Math.PI) : 0));
    });
    sparks.forEach((spark, i) => {
      spark.visible = win;
      if (!win) return;
      const s = i % 2 ? 1 : -1;
      spark.position.set(
        s * (0.43 + fest * (0.42 + (i % 6) * 0.18)),
        0.8 + 4 * fest * (1 - fest) * (1.03 + 0.14 * (i % 5)),
        0.22 * Math.cos(i * 5),
      );
      spark.rotation.z = s * fest * 5;
      spark.scale.setScalar(Math.sin(fest * Math.PI));
    });
    trail.forEach((g, i) => {
      const phase = u - (i + 1) * 0.047;
      g.visible = phase > 0 && u < 1;
      if (g.visible)
        g.position.set(
          point(from, to, phase) * reach,
          passHeight(phase),
          0.084,
        );
    });
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1,
        pet = pets[i + 4],
        actor = pet.actor;
      const catchBeat = side === to ? recoil : 0;
      const send = side === from ? Math.sin(Math.PI * smooth(age, 0, 0.38)) : 0;
      const cheer = win
        ? Math.sin(Math.PI * smooth(fest, 0.24 + i * 0.11, 0.95))
        : 0;
      actor.position
        .copy(origins[i])
        .lerp(
          dest.set(
            side * (1.16 + 0.136 * catchBeat - 0.09 * send),
            0.22 + catchBeat * (i ? 0.24 : 0.09) + cheer * 0.16,
            bridge,
          ),
          entering,
        );
      actor.rotation.y = -side * (0.81 + 0.31 * catchBeat - 0.56 * cheer);
      actor.userData.action = catchBeat
        ? "caught"
        : u < 1
          ? "pass"
          : cheer
            ? "cheer"
            : "ready";
      pet.walk(false);
      pet.look(-side * 0.7, (passHeight(u) - 0.85) * 0.33);
      pet.signal(
        -side * Math.max(send, catchBeat, cheer, aim === side ? 0.78 : 0),
      );
      pet.emote(
        cheer
          ? "dance"
          : catchBeat
            ? i
              ? "dance"
              : "happy"
            : aim === side
              ? "happy"
              : "idle",
      );
      hearts[i + 4].visible = catchBeat > 0.2 && !win;
      hearts[i + 4].position.copy(actor.position);
      hearts[i + 4].position.y += 1.48 + 0.2 * catchBeat;
    }
  }
  function pose(t: number) {
    if (!stage.visible) return;
    const age = still ? 10 : t - at;
    // Sample after the idle rig so the supporting paw stays under the ball
    // during breathing, the wind-up and the receiver's backward step.
    for (let n = 0; n < 2; n++) {
      const side = n ? 1 : -1;
      const pet = pets[n + 4],
        paw = pet.paws.children[1 - n];
      const give = from === side ? 1 - smooth(age, 0, 0.22) : 0;
      const take = to === side ? smooth(age, 0.89, duration) : 0;
      const weight =
        Math.max(give, take) * (still ? 1 : smooth(t - since, 0, 0.52));
      if (!weight) {
        paw.position.set(0, 0, 0);
        continue;
      }
      dest.set(
        side * (0.172 + (age >= duration ? Math.abs(toy.position.x) : reach)),
        0.704 + Math.max(0, toy.position.y - 0.85) * 0.75,
        bridge + 0.19,
      );
      pet.paws.worldToLocal(dest);
      paw.position
        .set(dest.x + side * 0.573, dest.y + 0.038, dest.z)
        .multiplyScalar(weight);
    }

    if (age < 1.05 || age > 1.75) return;
    const a = Math.sin(Math.PI * smooth(age, 1.05, 1.75));
    const pet = pets[to > 0 ? 5 : 4];
    pet.feet[0].position.y += 0.13 * a;
    pet.feet[0].position.z -= 0.15 * a;
    if (to < 0) {
      pet.hinges[2].rotation.y += 0.92 * a * Math.sin(age * 18);
      pet.body.rotation.z -= 0.18 * a;
    } else
      for (let i = 0; i < 2; i++)
        pet.hinges[i].rotation.y +=
          (i ? 1 : -1) * a * 0.66 * Math.sin(age * 31);
  }
  function snapshot() {
    return stage.visible ? { from, to, at, count, aim } : null;
  }
  function restore(
    saved: NonNullable<ReturnType<typeof snapshot>>,
    t: number,
    reduced: boolean,
  ) {
    begin(saved.to === 1 ? 5 : 4, t - 1, reduced);
    ({ from, to, at, count, aim } = saved);
  }
  return {
    begin,
    reset,
    pass,
    tap,
    preview,
    pick,
    update,
    pose,
    snapshot,
    restore,
    stage,
    lights,
    impact,
    guide,
    sparks,
    get aim() {
      return aim;
    },
    get owner() {
      return to;
    },
    get count() {
      return count;
    },
  };
}
