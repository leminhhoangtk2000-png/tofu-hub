import { embellish } from "./shellCraft";
import * as T from "three";
import { costume } from "./cast";
import { workshop, cream, gold, teal, wood, coral } from "./workshop";

import type { Portrait } from "./photoOptions";
export function photoSize(width: number, height: number) {
  return Math.floor(Math.min(width * 0.92, height * 0.55));
}
export function photoProps(shell: string, pose: Portrait) {
  const k = workshop(),
    { root, group, box, ball, cylinder, companion, shade } = k;
  const c = costume(shell);
  const night = pose.sky === 2,
    snow = pose.sky === 1;
  const rim = [gold, teal, "#cc5b76"][pose.border];
  // Camera housing and print slot sit outside the square capture.
  box(root, "#704830", 0, 0, -2.3, 68, 68, 0.45);
  for (let n = -12; n <= 12; n++) {
    box(root, n % 2 ? "#c17a53" : "#d18f5e", 0, n * 0.86, -2, 38, 0.84, 0.1);
    for (const side of [-1, 1])
      box(
        root,
        "#965237",
        side * (4.7 + (n % 3)),
        n * 0.86,
        -1.93,
        0.022,
        0.81,
        0.03,
      );
  }
  box(root, "#3c2930", 0, -0.13, -1.76, 6.72, 5.69, 0.28);
  box(root, "#285c5b", 0, 0, -1.55, 6.63, 5.57, 0.35);
  box(root, "#43817c", 0, 0.04, -1.26, 6.41, 5.29, 0.28);
  box(root, "#352432", 0, 0, -0.98, 4.31, 4.31, 0.18);
  const knobs: T.Group[] = [];
  for (const side of [-1, 1]) {
    for (const y of [-2.32, 2.32])
      ball(root, gold, side * 2.86, y, -1.03, 0.07, 0.07, 0.024);
    for (let i = 0; i < 7; i++)
      box(
        root,
        "#2d4140",
        side * 2.65,
        0.42 + i * 0.147,
        -0.99,
        0.52,
        0.059,
        0.065,
      );
    const knob = group(root, side * 2.65, -0.96, -1);
    knobs.push(knob);
    ball(knob, cream, 0, 0, 0, 0.41, 0.41, 0.105);
    ball(knob, side > 0 ? coral : gold, 0, 0, 0.16, 0.34, 0.34, 0.13);
    if (side > 0) {
      partShutter(knob);
    } else {
      box(knob, cream, 0, 0.18, 0.29, 0.047, 0.153, 0.022);
      for (const d of [-1, 1]) ball(knob, cream, d * 0.1, 0.018, 0.31, 0.034);
      ball(knob, cream, 0, -0.09, 0.31, 0.066, 0.036, 0.023);
    }
  }
  function partShutter(parent: T.Group) {
    k.part(parent, k.ring, cream, 0, 0, 0.31, 0.128, 0.128, 0.046);
    ball(parent, cream, 0, 0, 0.31, 0.074, 0.074, 0.02);
  }
  box(root, "#282132", 0, 2.39, -0.94, 3.93, 0.19, 0.09);
  box(root, gold, 0, 2.49, -0.91, 3.75, 0.033, 0.061);
  for (let i = -1; i < 2; i++)
    ball(
      root,
      i === 0 ? coral : cream,
      i * 0.23,
      -2.38,
      -0.99,
      0.075,
      0.075,
      0.077,
    );
  // A closed diorama. No surfaces from the member's room or photos are copied.
  const print = group(root);
  print.position.z = 0.58;
  box(print, "#553623", 0, 0, -1.65, 4.18, 4.18, 0.26);
  box(print, cream, 0, 0, -1.48, 4.1, 4.1, 0.18);
  box(
    print,
    night ? "#443b76" : snow ? "#92bbdb" : "#88d8d3",
    0,
    0,
    -1.26,
    3.78,
    3.78,
    0.125,
  );
  ball(print, night ? cream : "#fff099", 1.17, 1.11, -1.12, 0.4, 0.4, 0.065);
  if (night) ball(print, "#443b76", 1.03, 1.23, -1.04, 0.325, 0.325, 0.049);
  for (const s of [-1, 1]) {
    box(print, rim, s * 1.927, 0, 1.12, 0.146, 4, 0.113);
    box(print, rim, 0, s * 1.927, 1.12, 3.86, 0.146, 0.113);
    for (const n of [-1, 1])
      ball(print, cream, s * 1.907, n * 1.907, 1.21, 0.05, 0.05, 0.025);
    for (let i = 0; i < 3; i++) {
      if (s === 1)
        ball(
          print,
          night ? "#9d8cc9" : cream,
          -1.14 + 0.28 * i,
          1.18 + (i === 1 ? 0.14 : 0),
          -0.97,
          0.28,
          0.146,
          0.065,
        );
      const x = s * (1.17 + 0.23 * i);
      box(print, wood, x, -0.77, -0.7, 0.06, 0.87, 0.08);
      for (let j = 0; j < 3; j++) {
        const y = -0.51 + 0.18 * j + 0.34 * (i % 2);
        ball(
          print,
          snow && j === 2
            ? cream
            : night
              ? "#375673"
              : s > 0
                ? "#369972"
                : "#7cbe62",
          x,
          y,
          -0.72 + 0.034 * j,
          0.212 - 0.036 * j,
          0.31,
          0.136,
        );
      }
    }
    ball(
      print,
      snow ? "#d3e4ff" : night ? "#6374a7" : "#a7cd64",
      s * 0.83,
      -1.11,
      -0.82,
      1.03,
      0.66,
      0.17,
    );
  }
  box(
    print,
    snow ? "#f1faff" : night ? "#7770a7" : "#82b878",
    0,
    -1.47,
    -0.46,
    3.77,
    0.82,
    0.32,
  );
  const stage = group(print, 0, -1.17, 0);
  stage.rotation.x = 0.19;
  cylinder(stage, wood, 0, -0.096, 0, 1.27, 0.22);
  cylinder(stage, rim, 0, -0.03, 0, 1.275, 0.077);
  cylinder(stage, cream, 0, 0.019, 0, 1.22, 0.066);
  shade(stage, 0, 0.054, 0, 2.12, 1.5);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = s * (1.25 + i * 0.214),
        y = -1.46 + 0.14 * (i % 2);
      box(print, "#376542", x, y - 0.13, 0.95, 0.027, 0.41, 0.021);
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ball(
          print,
          i % 2 ? cream : coral,
          x + 0.096 * Math.sin(a),
          y + 0.096 * Math.cos(a),
          0.975,
          0.069,
          0.067,
          0.05,
        );
      }
      ball(print, gold, x, y, 1.01, 0.058);
    }
  }
  const flakes = Array.from({ length: 24 }, (_, i) => {
    const g = group(print);
    ball(
      g,
      night ? gold : snow ? cream : "#f6aeb2",
      0,
      0,
      0,
      0.024 + (i % 3) * 0.009,
      snow ? 0.036 : 0.021,
      0.024,
    );
    return g;
  });
  const pet = companion(print, c.color, 1.35, 0, c.shell);
  embellish(k,pet);
  pet.emote((["happy", "curious", "sleep", "dance"] as const)[pose.pose]);
  pet.actor.position.y = -1.12;
  k.finish();
  return {
    root,
    print,
    pet,
    knobs,
    dispose: k.dispose,
    update(t: number, spin: number, printed = false, count = 0) {
      print.visible = !printed;
      knobs[0].rotation.z = pose.pose * -Math.PI * 0.5;
      knobs[1].position.z = count ? -1.105 : -1;
      k.moves.forEach((move) => move(t));
      pet.actor.rotation.y = spin;
      pet.face.rotation.x += .29 * (1 - Math.cos(spin));
      flakes.forEach((g, i) => {
        const x = ((i * 1.37) % 3.24) - 1.62;
        const y = night
          ? 0.19 + 1.56 * ((i * 0.33) % 1)
          : 1.78 - ((t * 0.53 + i * 1.31) % 3.56);
        g.position.set(x + 0.115 * Math.sin(t * 1.6 + i), y, -0.48);
        g.rotation.z = t * 1.5 + i;
        g.scale.setScalar(night ? 0.7 + 0.34 * Math.sin(t * 2 + i) : 1);
      });
    },
  };
}

export function dressingTools(k: ReturnType<typeof workshop>) {
  const { group, box, ball, root, part, ring } = k;
  const mirror = group(root),
    camera = group(root);
  part(mirror, ring, gold, 0, 0, 0, 0.44, 0.47, 0.51);
  ball(mirror, "#7baebf", 0, 0, -0.054, 0.448, 0.471, 0.086);
  box(mirror, wood, 0, -0.53, -0.035, 0.13, 0.35, 0.08);
  box(mirror, gold, 0, -0.71, -0.035, 0.46, 0.091, 0.16);
  ball(mirror, cream, -0.214, 0.242, 0.043, 0.064, 0.111, 0.02);
  box(camera, wood, 0, -0.32, -0.025, 0.88, 0.12, 0.39);
  box(camera, coral, 0, 0, 0, 0.855, 0.546, 0.286);
  box(camera, cream, 0, 0.064, 0.124, 0.854, 0.221, 0.101);
  box(camera, gold, 0.227, 0.29, 0, 0.148, 0.078, 0.166);
  box(camera, "#443338", -0.12, 0.273, 0, 0.29, 0.1, 0.16);
  ball(camera, "#46304b", -0.06, -0.007, 0.179, 0.22, 0.22, 0.067);
  part(camera, ring, gold, -0.06, -0.007, 0.236, 0.169, 0.169, 0.193);
  ball(camera, "#27455c", -0.06, -0.007, 0.25, 0.134, 0.134, 0.057);
  ball(camera, cream, -0.12, 0.048, 0.31, 0.033);
  ball(camera, teal, 0.29, 0.095, 0.193, 0.044);
  return { mirror, camera };
}
