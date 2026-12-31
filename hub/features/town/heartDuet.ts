import * as T from "three";
import { cream, coral, teal, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = (t: number, a: number, b: number) =>
  T.MathUtils.smootherstep(t, a, b);

// The recipient answers the giver one beat later, after the walking rig
// resets the pivots. There is only one active exchange for the whole town.
export function heartDuet(k: Kit, parent: T.Group, pets: Pet[]) {
  const { part, group, ball, sphere } = k;
  const arch = group(parent);
  arch.name = "friendship-arch";
  arch.rotation.x = -0.72;
  function point(t: number) {
    return new T.Vector3(
      1.015 * Math.sin(t) ** 3,
      0.058 *
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)),
      0,
    );
  }
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 64 }, (_, i) => point((i * Math.PI) / 32)),
    true,
  );
  part(
    arch,
    new T.TubeGeometry(path, 96, 0.025, 6, true),
    "#ffce76",
    0,
    0,
    -0.022,
    1,
  );
  const strands = Array.from({ length: 3 }, (_, pair) => {
    const strand = group(arch);
    strand.name = ["blossoms", "moon-bubbles", "kite-bows"][pair];
    for (const d of [-1, 1])
      for (let j = 0; j < 8; j++) {
        const t = ((j + 0.45) * Math.PI) / 8;
        const { x, y } = point(d * t);
        const color =
          j % 2
            ? cream
            : pair === 0
              ? "#ff7799"
              : pair === 1
                ? "#79faff"
                : "#ffbd35";
        if (pair === 0) {
          for (let i = 0; i < 5; i++)
            ball(
              strand,
              color,
              x + 0.059 * Math.cos(i * 1.257),
              y + 0.059 * Math.sin(i * 1.257),
              0,
              0.043,
              0.043,
              0.023,
            );
          ball(strand, "#ffb128", x, y, 0.025, 0.04);
        } else if (pair === 1) {
          if (j % 2) {
            part(strand, k.ring, "#a1f8ff", x, y, 0, 0.09, 0.09, 0.158);
            ball(strand, cream, x - 0.038, y + 0.043, 0.018, 0.025);
          } else
            for (const angle of [0, Math.PI / 2])
              part(
                strand,
                sphere,
                color,
                x,
                y,
                0,
                0.026,
                0.111,
                0.023,
                0,
                0,
                angle,
              );
        } else {
          for (const s of [-1, 1])
            part(
              strand,
              sphere,
              j % 2 ? teal : coral,
              x + 0.052 * s,
              y + 0.023 * d * s,
              0,
              0.059,
              0.039,
              0.029,
              0,
              0,
              d * 0.43,
            );
          ball(strand, color, x, y, 0.031, 0.034);
        }
      }
    return strand;
  });
  let sender = 0,
    age = 0,
    cheer = false;
  function update(
    index: number,
    elapsed: number,
    third: boolean,
    a: T.Vector3,
    b: T.Vector3,
  ) {
    sender = index;
    age = elapsed;
    cheer = third;
    const rise = ease(age, 1.02, 1.59),
      fade = 1 - ease(age, 1.94, 2.35);
    arch.visible = third && rise * fade > 0;
    if (!arch.visible) return;
    strands.forEach((g, i) => (g.visible = i === sender >> 1));
    arch.position.lerpVectors(a, b, 0.5);
    arch.position.y += 0.54 + 0.45 * rise;
    arch.position.z -= 0.19;
    arch.scale.setScalar(
      0.92 * (rise + 0.105 * Math.sin(rise * Math.PI)) * fade,
    );
    arch.rotation.z = 0.09 * Math.sin(2 * Math.PI * rise);
  }
  function pose() {
    if (!parent.visible) return;
    for (const i of [sender, sender ^ 1]) {
      const pet = pets[i],
        s = i % 2 ? -1 : 1;
      const t = age - (i === sender ? 0.07 : 0.77);
      const beat = Math.sin(Math.PI * ease(t, 0, 0.56));
      const reply = cheer ? Math.sin(Math.PI * ease(age, 1.08, 2.35)) : 0;
      const wave = beat + 0.68 * reply;
      const { hinges: h, face } = pet;
      face.rotation.z += s * (0.18 * beat - 0.21 * reply);
      switch (pet.actor.userData.shell) {
        case "Sprout":
          h[0].scale.setScalar(1 + 0.34 * wave);
          h[0].rotation.z += 0.61 * wave * Math.sin(13 * t);
          break;
        case "Frost":
          h.forEach((ear, n) => {
            const delay = t - n * 0.085;
            ear.rotation.x += 0.66 * Math.sin(Math.PI * ease(delay, 0, 0.58));
            ear.rotation.z += (n ? 1 : -1) * 0.36 * reply;
          });
          break;
        case "Bubble":
          h.forEach(
            (fin, n) =>
              (fin.rotation.z +=
                (n ? 1 : -1) * wave * (0.54 + 0.35 * Math.sin(18 * t))),
          );
          break;
        case "Lunar":
          h[2].scale.setScalar(1 + 0.18 * wave);
          h[2].rotation.z += 0.29 * wave * Math.sin(10 * t);
          break;
        case "Ember":
          h[2].rotation.y += 0.89 * wave * Math.sin(13 * t);
          h[0].rotation.x += 0.42 * beat;
          break;
        case "Volt":
          h.forEach(
            (wing, n) =>
              (wing.rotation.y +=
                (n ? 1 : -1) * wave * (0.56 * Math.sin(32 * t) - 0.27)),
          );
          break;
      }
    }
  }
  k.moves.push(pose);
  function hit(ray: T.Raycaster) {
    if (!parent.visible || !arch.visible || arch.scale.x < 0.67) return false;
    const r = ray.ray.clone().applyMatrix4(arch.matrixWorld.clone().invert());
    const v = r.intersectPlane(
      new T.Plane(new T.Vector3(0, 0, 1)),
      new T.Vector3(),
    );
    return !!v && path.points.some((p) => p.distanceToSquared(v) < 0.035);
  }
  return { arch, update, hit };
}
