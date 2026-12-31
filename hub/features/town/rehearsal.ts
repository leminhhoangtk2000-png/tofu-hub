import { starDuet } from "./starDuet";
import * as T from "three";
import { workshop, gold, cream, teal, wood } from "./workshop";
import { costume } from "./cast";

export function rehearsalStage(parent: T.Group) {
  const k = workshop();
  const { root, group, part, ball, box, ring, cylinder, cone, companion } = k;
  parent.add(root);
  root.position.z = 1;
  const ink = "#322449",
    red = "#cf304e",
    rose = "#f64762";
  cylinder(root, wood, 0, 0.24, 0, 3.12, 0.48, 2.03);
  cylinder(root, gold, 0, 0.49, 0, 3.14, 0.08, 2.05);
  cylinder(root, ink, 0, 0.58, 0, 3.04, 0.14, 1.96);
  cylinder(root, teal, 0, 0.66, 0, 1.53, 0.05, 1.1);
  for (let j = 0; j < 21; j++) {
    const a = (j * Math.PI) / 20;
    ball(
      root,
      j % 2 ? gold : cream,
      3.12 * Math.cos(a),
      0.28,
      2.02 * Math.sin(a),
      0.074,
    );
  }
  box(root, ink, 0, 2.23, -1.26, 5.56, 3.36, 0.29);
  const curtains = [-1, 1].map((s) => {
    const curtain = group(root, s * 2.64, 0.62, 0.13);
    for (let j = 0; j < 9; j++) {
      const x = -s * (0.14 + j * 0.295);
      cylinder(curtain, j % 2 ? rose : red, x, 1.55, 0, 0.213, 3.12, 0.154);
      cylinder(curtain, gold, x, 0.152, 0, 0.22, 0.079, 0.162);
      ball(curtain, red, x, 0.061, 0, 0.212, 0.133, 0.146);
    }
    cylinder(root, gold, s * 2.78, 2.21, -0.03, 0.113, 3.37);
    ball(root, gold, s * 2.78, 3.97, -0.03, 0.174);
    return curtain;
  });
  box(root, wood, 0, 3.74, 0.13, 5.72, 0.44, 0.4);
  for (let i = -4; i <= 4; i++)
    ball(root, i % 2 ? red : rose, i * 0.612, 3.53, 0.15, 0.45, 0.358, 0.244);
  function star(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    size: number,
    c: string,
  ) {
    const shape = new T.Shape();
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5,
        r = j % 2 ? 0.51 : 1;
      const u = Math.sin(a) * r,
        v = Math.cos(a) * r;
      if (j === 0) shape.moveTo(u, v);
      else shape.lineTo(u, v);
    }
    shape.closePath();
    part(
      g,
      new T.ExtrudeGeometry(shape, {
        depth: 0.2,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 2,
      }),
      c,
      x,
      y,
      z,
      size,
    );
  }
  const lamps = [0, 1, 2].map((i) => {
    const dial = group(root, (i - 1) * 1.75, 3.71, 0.53);
    const cap = group(dial);
    cap.rotation.x = Math.PI / 2;
    cylinder(cap, gold, 0, 0, 0, 0.62, 0.29);
    cylinder(cap, ink, 0, 0.155, 0, 0.542, 0.061);
    const glass = group(dial);
    ball(glass, "#3fe8cc", 0, 0, 0.202, 0.49, 0.49, 0.06);
    const needle = group(dial);
    box(needle, cream, 0, 0.175, 0.292, 0.086, 0.375, 0.051);
    part(needle, cone, cream, 0, 0.347, 0.3, 0.135, 0.214, 0.135);
    ball(needle, gold, 0, 0, 0.31, 0.109);
    star(dial, 0, 0.76, 0, 0.194, gold);
    const glow = group(dial);
    star(glow, 0, 0.76, 0.08, 0.145, cream);
    return { dial, needle, glass, glow };
  });
  const pet = (name: string, size: number, i: number) => {
    const c = costume(name);
    return companion(root, c.color, size, i, c.shell);
  };
  const lumi = pet("Lunar", 1.15, 1),
    boba = pet("Bubble", 0.82, 2);
  const sparks = Array.from({ length: 12 }, (_, i) => {
    const g = group(root);
    star(g, 0, 0, 0, i % 2 ? 0.071 : 0.104, i % 2 ? cream : gold);
    return g;
  });
  const duet = starDuet(k, lumi, boba, star);
  k.sunlight(false, 0.43);
  k.finish();
  let start = -1,
    last = -1;
  return {
    duet,
    lamps,
    curtains,
    lumi,
    boba,
    root,
    update(turns: number[], t: number, reduced: boolean, cue = 0) {
      const dt = last < 0 ? 0 : t - last;
      const done = turns.every((n) => n % 4 === 0);
      if (!done) start = -1;
      else if (start < 0) start = t;
      lamps.forEach(({ glass, needle, glow }, i) => {
        const target = (-turns[i] * Math.PI) / 2;
        needle.rotation.z +=
          (target - needle.rotation.z) *
          (last < 0 || reduced ? 1 : 1 - Math.exp(-dt * 17));
        glow.visible = glass.visible = turns[i] % 4 === 0;
      });
      last = t;
      const age = done ? (reduced ? 4 : t - start) : 0;
      const ease = T.MathUtils.smootherstep;
      const sweep = ease(age, 0.18, 1.18),
        walk = ease(age, 0.57, 1.61);
      curtains.forEach((g) => (g.scale.x = 1 - 0.777 * sweep));
      boba.actor.position.set(
        0.84 + sweep * 1.32,
        0.66 + 0.096 * Math.abs(Math.sin(sweep * Math.PI * 3)),
        1.06 - 0.64 * sweep,
      );
      boba.actor.rotation.y = -0.48 + sweep * 0.31;
      boba.emote(done ? "happy" : "curious");
      lumi.actor.visible = age > 0.49;
      lumi.actor.position.set(
        0,
        0.69 + Math.abs(Math.sin(walk * Math.PI * 3)) * 0.099,
        -0.64 + walk * 1.32,
      );
      lumi.actor.rotation.x = 0.68 * Math.sin(Math.PI * ease(age, 1.64, 2.63));
      lumi.emote(age > 1.7 ? "happy" : "sing");
      boba.walk(sweep > 0 && sweep < 1, sweep * 1.46);
      lumi.walk(walk > 0 && walk < 1, walk * 1.32);
      duet.update(turns, age, cue, reduced);
      sparks.forEach((g, i) => {
        const f = (age - 1.25 - i * 0.036) / 1.89;
        g.visible = f >= 0 && f < 1 && !reduced;
        if (g.visible) {
          g.position.set(
            Math.sin(i * 3.61) * (1.33 + f),
            2.11 + Math.sin(f * Math.PI) * 1.51 - 1.54 * f,
            0.86,
          );
          g.rotation.z = i + f * 4;
        }
      });
      k.moves.forEach((move) => move(reduced ? 0 : t));
    },
    dispose() {
      duet.dispose();
      parent.remove(root);
      k.dispose();
    },
  };
}
