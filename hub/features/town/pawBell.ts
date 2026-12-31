import * as T from "three";
import { cream, gold, type workshop } from "./workshop";
import { salute } from "./gait";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = T.MathUtils.smootherstep;
const tau = Math.PI * 2;
const inks = ["#de4261", "#137594", "#df581e"];
const colors = ["#ffc86a", "#80fff6", "#ffcf28"];

// Bell, moving clapper and braided pull cord. Geometry is in screen pixels
// so the control stays reachable while the camera descends to the visitors.
export function pawBell(k: Kit, pets: Pet[], compact: boolean) {
  const { group, part, root, ball, box, cylinder, ring } = k;
  const frame = group(root),
    pendulum = group(frame, 0, 44),
    shell = group(pendulum, 0, -34),
    clapper = group(shell);
  frame.visible = false;
  cylinder(pendulum, "#87392b", 0, 93, 0, 2, 220);
  for (let i = 0; i < 16; i++)
    box(
      pendulum,
      i % 2 ? cream : gold,
      0,
      4 * i - 13,
      2,
      5,
      2.6,
      2,
      0,
      0,
      0.53,
    );
  const lathe = new T.LatheGeometry(
    [
      [0, 23],
      [6, 22],
      [14, 19],
      [18, 14],
      [19, 8],
      [20, 4],
      [24, -2],
      [24, -4],
      [21, -5],
      [18, 0],
      [16, 9],
      [13, 15],
      [0, 18],
    ]
      .reverse()
      .map(([x, y]) => new T.Vector2(x, y)),
    36,
  );
  const charms = inks.map((dye, j) => {
    const g = group(shell);
    part(g, lathe, dye, 0, 0, 0, 1);
    const tag = group(clapper);
    box(tag, dye, 0, -31, 0, 10, 19, 3, 0, 0, 0.1);
    box(tag, colors[j], 0, -34, 2, 9, 2, 1, 0, 0, 0.1);
    return { g, tag };
  });
  part(shell, ring, gold, 0, -3, 0, 23, 23, 19, Math.PI / 2);
  part(shell, ring, gold, 0, 20, 0, 11, 11, 11, Math.PI / 2);
  for (const side of [-1, 1]) {
    ball(shell, cream, side * 14, 19, 0, 5.6, 6, 4);
    ball(shell, "#ff926d", side * 14, 19, 3, 3.5, 3, 1);
  }
  ball(shell, cream, 0, 6, 20, 6.5, 4.6, 1.8);
  for (const n of [-1, 0, 1])
    ball(shell, cream, n * 6, 14 - 2 * Math.abs(n), 17, 2.35, 3, 2);
  cylinder(clapper, "#70262a", 0, -12, 0, 1.6, 18);
  ball(clapper, gold, 0, -15, 0, 6);
  const cloud = group(root);
  cloud.visible = false;
  const bursts = inks.map((dye, pair) => {
    const stage = group(cloud);
    return {
      stage,
      drops: Array.from({ length: 9 }, (_, i) => {
        const g = group(stage),
          c = i % 2 ? colors[pair] : cream;
        if (pair === 0) {
          for (let n = 0; n < 5; n++)
            ball(
              g,
              i % 2 ? "#ff829d" : cream,
              0.052 * Math.cos((n * tau) / 5),
              0.052 * Math.sin((n * tau) / 5),
              0,
              0.044,
              0.045,
              0.024,
            );
          ball(g, gold, 0, 0, 0.029, 0.04);
        } else if (pair === 1) {
          part(g, ring, c, 0, 0, 0, 0.087, 0.087, 0.062);
          ball(g, cream, -0.042, 0.041, 0.015, 0.023);
          ball(g, "#8dfafa", 0.039, -0.05, 0, 0.013);
        } else {
          for (let n = 0; n < 2; n++)
            part(
              g,
              k.sphere,
              c,
              0,
              0,
              0,
              0.035,
              0.131,
              0.035,
              0,
              0,
              (Math.PI * n) / 2,
            );
          ball(g, dye, 0, 0, 0.032, 0.022);
        }
        return g;
      }),
    };
  });
  let pair = -1,
    start = -20,
    pull = 0,
    freeze = false,
    still = false,
    owner = -1;
  const pivot = new T.Vector3(),
    across = new T.Vector3(),
    dest = new T.Vector3();
  function reset() {
    if (owner >= 0) {
      for (let j = 0; j < 2; j++)
        pets[owner * 2 + j].paws.children[1 - j].position.set(0, 0, 0);
    }
    pair = owner = -1;
    pull = 0;
    freeze = false;
    start = -20;
    cloud.visible = frame.visible = false;
  }
  function ringBell(i: number, t: number, reduced: boolean) {
    if (i < 0 || (!reduced && t - start < 2.22)) return false;
    pair = i >> 1;
    start = t;
    still = reduced;
    freeze = reduced && !freeze;
    pull = 0;
    return true;
  }
  function age(t: number) {
    return still ? (freeze ? 0.84 : 10) : t - start;
  }
  function pose(t: number) {
    if (pair < 0) return;
    const time = age(t);
    if (time < 0 || time > 2.22) {
      reset();
      return;
    }
    const bearing = compact || pair === 2 ? 0 : pair === 0 ? 0.325 : -0.325;
    across.set(Math.cos(bearing), 0, -Math.sin(bearing));
    const travel = ease(time, 0.08, 0.61) - ease(time, 1.23, 1.91);
    const lift = ease(time, 0.28, 0.74) - ease(time, 1.01, 1.43);
    const squeeze = ease(time, 0.68, 0.76) - ease(time, 0.87, 0.99);
    const follow = ease(time, 0.78, 0.98) - ease(time, 1.75, 2.2);
    const base = pair === 2 ? 0.265 : 0.068;
    const size = pets[pair * 2].actor.scale.x;
    pivot.lerpVectors(
      pets[pair * 2].actor.position,
      pets[pair * 2 + 1].actor.position,
      0.5,
    );
    pivot.y = base + size * (0.98 + 0.065 * squeeze);
    pivot.x += Math.sin(bearing) * 0.29;
    pivot.z += Math.cos(bearing) * 0.29;
    owner = pair;
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1,
        p = pets[2 * pair + j],
        a = p.actor;
      const shellName = a.userData.shell;
      const approach = 0.795 - size * 0.825;
      a.position.addScaledVector(across, -s * approach * travel);
      const stride = Math.sin(travel * Math.PI);
      a.position.y +=
        stride * 0.057 +
        (still ? 0 : salute(shellName, time - 0.88, false) * follow * 0.69);
      a.rotation.y = T.MathUtils.lerp(a.rotation.y, bearing - s * 0.42, travel);
      p.body.rotation.z += s * (0.12 * lift - 0.13 * follow);
      p.face.rotation.x -= 0.09 * lift;
      p.feet[time < 1 ? 1 - j : j].position.y += stride * 0.15;
      // Solve from the joint's current breathing and tilt, after the normal rig.
      const paw = p.paws.children[1 - j];
      dest
        .copy(pivot)
        .addScaledVector(across, s * size * (0.154 - 0.014 * squeeze));
      p.paws.worldToLocal(dest);
      paw.position
        .set(dest.x + s * 0.573, dest.y + 0.038, dest.z)
        .multiplyScalar(lift);
      if (!still) {
        const settle = Math.sin((time - 0.8) * 13) * follow;
        p.hinges.forEach((h, n) => {
          if (shellName === "Frost") h.rotation.x += 0.58 * settle;
          if (shellName === "Sprout") h.scale.multiplyScalar(1 + 0.35 * follow);
          if (shellName === "Bubble")
            h.rotation.z += (n ? 1 : -1) * 0.52 * settle;
          if (shellName === "Lunar" && n === 2) h.rotation.z += 0.36 * settle;
          if (shellName === "Ember" && n === 2) h.rotation.y += 0.65 * settle;
          if (shellName === "Volt")
            h.rotation.y += (n ? 1 : -1) * 0.64 * follow * Math.sin(time * 34);
        });
      }
    }
    cloud.visible = time >= 0.73 && time < 1.97;
    if (!cloud.visible) return;
    cloud.position.copy(pivot);
    cloud.rotation.set(-0.8, bearing, 0, "YXZ");
    bursts.forEach(({ stage }, n) => (stage.visible = n === pair));
    const u = still ? 0.52 : Math.max(0, (time - 0.73) / 1.24);
    bursts[pair].drops.forEach((g, i) => {
      const a = (i - 4) * 0.343,
        r = (0.83 + 0.13 * (i % 2)) * (1 - (1 - u) ** 5);
      g.position.set(
        Math.sin(a) * r,
        Math.cos(a) * r * 0.54 +
          0.33 * ease(u, 0, 0.28) +
          u * (pair === 1 ? 0.85 : 1.08 - 1.0 * u),
        0.12,
      );
      g.rotation.z = u * (i % 2 ? 3 : -4);
      g.scale.setScalar(
        (compact ? 0.82 : 1) * (ease(u, 0.02, 0.24) - ease(u, 0.61, 1)),
      );
    });
  }
  return {
    frame,
    cloud,
    pivot,
    reset,
    ringBell,
    pose,
    pull(value: number) {
      pull = T.MathUtils.clamp(value, 0, 1);
    },
    active(t: number) {
      return pair >= 0 && age(t) < 2.22;
    },
    show(
      i: number,
      t: number,
      reduced: boolean,
      camera: T.OrthographicCamera,
      w: number,
      h: number,
    ) {
      frame.visible = i >= 0;
      if (i < 0) return;
      charms.forEach(
        ({ g, tag }, n) => (tag.visible = g.visible = n === i >> 1),
      );
      const scale = (2 * camera.right) / w;
      const y = Math.max(94, Math.min(155, h * 0.19));
      frame.position
        .set(0, (h * 0.5 - y) * scale, -3)
        .applyMatrix4(camera.matrixWorld);
      frame.quaternion.copy(camera.quaternion);
      frame.scale.setScalar(scale * (h < 500 ? 0.68 : 1));
      const dt = Math.max(0, t - start);
      const bounce = reduced ? 0 : Math.exp(-dt * 3.3);
      pendulum.position.y = 44 - pull * 30 - 16 * bounce;
      pendulum.rotation.z = reduced
        ? 0
        : 0.036 * Math.sin(t * 2) + 0.58 * bounce * Math.sin(dt * 16);
      clapper.rotation.z = reduced
        ? 0
        : -0.7 * bounce * Math.sin(dt * 16 - 0.42);
    },
  };
}
