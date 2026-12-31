import * as T from "three";
import { workshop, cream, wood, coral, gold, teal } from "./workshop";
import { costume } from "./cast";

export const audienceShells = ["Ember", "Bubble", "Volt", "Frost"] as const;

// The audience is a local cast, independent of the RSVP list.
export function amaTheatre(k: ReturnType<typeof workshop>, stage: T.Group) {
  const { box, ball, cylinder, group, shade } = k;
  const plum = "#532a4a",
    blue = "#273356",
    wine = "#ad3646",
    honey = "#ffce75";
  const night = group(stage, 0, 0, -1.86);
  box(night, wood, 0, 2.2, 0, 6.28, 4.61, 0.27);
  box(night, gold, 0, 2.21, 0.12, 6.17, 4.51, 0.152);
  box(night, blue, 0, 2.22, 0.2, 6.07, 4.4, 0.14);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s * (3.02 - j * 0.16);
      ball(night, j % 2 ? "#7a2341" : wine, x, 2.43, 0.32, 0.17, 2.41, 0.17);
      ball(night, gold, x, 2.11, 0.34, 0.176, 0.121, 0.174);
    }
    const swag = group(night, s * 1.59, 4.36, 0.33);
    swag.rotation.z = s * 0.16;
    ball(swag, wine, 0, 0, 0, 1.77, 0.476, 0.205);
    for (let j = -5; j <= 5; j++) {
      const x = j * 0.274;
      ball(
        swag,
        honey,
        x,
        -0.477 * Math.sqrt(1 - (x / 1.77) ** 2),
        0.042,
        0.047,
      );
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (1.33 + j * 0.44),
        y = 3.36 - j * 0.29;
      cylinder(night, gold, x, (4.35 + y) / 2, 0.423, 0.012, 4.35 - y);
      const star = group(night, x, y, 0.446);
      for (let a = 0; a < 4; a++)
        box(
          star,
          a % 2 ? honey : gold,
          0,
          0,
          0,
          0.055,
          a % 2 ? 0.224 : 0.319,
          0.057,
          0,
          0,
          (a * Math.PI) / 4,
        );
    }
  }
  for (let i = 0; i < 27; i++) {
    const x = Math.sin(i * 72) * 2.36,
      y = 1.8 + ((i * 13) % 23) / 11;
    ball(night, i % 4 ? cream : gold, x, y, 0.292, i % 3 ? 0.014 : 0.027);
  }
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.56;
    ball(
      night,
      ["#46678b", "#476787", "#427884"][j],
      x,
      1.06,
      0.333,
      1.67,
      0.78 + j * 0.127,
      0.061,
    );
  }
  // A low, scalloped rail keeps the characters' feet grounded in the foreground.
  const rail = group(stage, 0, 0, 2.61);
  box(rail, wood, 0, 0.096, 0, 5.98, 0.185, 1.21);
  box(rail, gold, 0, 0.195, 0, 5.91, 0.045, 1.174);
  box(rail, plum, 0, 0.251, 0, 5.855, 0.08, 1.117);
  const seats = audienceShells.map((shell, i) => {
    const s = i < 2 ? -1 : 1;
    const seat = group(
      rail,
      (i - 1.5) * 1.408,
      0,
      Math.abs(i - 1.5) > 0.6 ? -0.17 : 0.064,
    );
    const row = costume(shell);
    cylinder(seat, wood, 0, 0.31, 0, 0.567, 0.109);
    cylinder(seat, i % 2 ? wine : "#246465", 0, 0.404, 0, 0.579, 0.143);
    cylinder(seat, gold, 0, 0.367, 0, 0.589, 0.038);
    shade(seat, 0, 0.479, 0, 1.1, 0.83);
    const actor = k.companion(seat, row.color, 0.69, i * 0.74 + 1, shell, true);
    const paddle = group(seat, -s * 0.472, 0.69, -0.08);
    cylinder(paddle, wood, 0, 0.29, 0, 0.031, 0.59);
    const enamel = group(paddle, 0, 0.713, 0);
    ball(enamel, gold, 0, 0, 0, 0.213, 0.213, 0.054);
    for (const side of [-1, 1]) {
      ball(
        enamel,
        [coral, teal, "#ffae30", "#b681c2"][i],
        0,
        0,
        side * 0.025,
        0.181,
        0.181,
        0.046,
      );
      for (const a of [-1, 1])
        ball(
          enamel,
          cream,
          a * 0.045,
          0.023,
          0.071 * side,
          0.062,
          0.065,
          0.013,
        );
      box(
        enamel,
        cream,
        0,
        -0.022,
        0.071 * side,
        0.119,
        0.119,
        0.026,
        0,
        0,
        0.785,
      );
    }
    return { seat, actor, paddle, s };
  });
  let first = 0,
    began = -99,
    manual = false;
  function cheer(i: number, t: number, personal = false) {
    first = i;
    began = t;
    manual = personal;
  }
  function update(t: number, still: boolean, side: number, live: boolean) {
    seats.forEach(({ actor, paddle, s }, i) => {
      const age = t - began - (still ? 0 : Math.abs(i - first) * 0.178),
        active = age >= 0 && age < 1.94;
      const phase = T.MathUtils.clamp(age / 1.94, 0, 1);
      const lift = active
        ? still
          ? 1
          : Math.min(1, Math.sin(phase * Math.PI) * 2.8)
        : 0;
      const beat = still ? 0 : Math.sin(age * [9, 5, 14, 7][i]);
      actor.actor.position.set(
        0,
        0.48 +
          lift * (0.062 + [0.108, 0.041, 0.063, 0.088][i] * Math.abs(beat)),
        0,
      );
      actor.actor.rotation.y =
        -s *
        (2.61 +
          side * s * 0.235 -
          lift * (manual && first === i ? 2.54 : 1.52));
      actor.actor.rotation.z = lift * beat * 0.113;
      actor.look(lift ? 0 : side * 0.62, 0.07);
      actor.emote(
        active
          ? i === 1
            ? "sing"
            : i === 2
              ? "dance"
              : "happy"
          : live
            ? "curious"
            : "idle",
      );
      actor.signal(active ? -s : 0);
      paddle.visible = active;
      paddle.scale.setScalar(lift);
      paddle.position.y = 0.57 + 0.55 * lift;
      paddle.rotation.z = -s * (0.18 + beat * 0.12);
    });
  }
  function hit(ray: T.Raycaster) {
    return seats.findIndex(
      ({ seat }) => ray.intersectObject(seat, true).length > 0,
    );
  }
  return { update, hit, cheer, seats };
}

// A paper-cut night garden rises in the unprinted lower margin of short entries.
export function bookGarden(k: ReturnType<typeof workshop>, folio: T.Group) {
  const { group, box, ball, part, cone } = k;
  const root = group(folio, 0.05, -1.656, 0.163);
  const navy = "#36476f",
    sea = "#337c76",
    pine = "#1b5258",
    warm = "#ffc559";
  ball(root, warm, 0.66, 0.572, 0.032, 0.274, 0.274, 0.024);
  for (let j = 0; j < 2; j++) {
    const cloud = group(root, j ? 0.86 : -0.78, j ? 0.48 : 0.72, 0.08);
    for (const s of [-1, 0, 1])
      ball(cloud, "#f5c98c", s * 0.106, 0, 0, 0.118, s ? 0.042 : 0.088, 0.016);
  }
  for (const s of [-1, 1]) {
    ball(root, sea, s * 0.656, 0.128, 0.075, 0.683, 0.228, 0.048);
    for (let i = 0; i < 3; i++) {
      const x = s * (0.724 + i * 0.206),
        h = [0.38, 0.53, 0.276][i];
      box(root, wood, x, 0.226, 0.145, 0.044, 0.27, 0.022);
      for (let j = 0; j < 2; j++)
        part(
          root,
          cone,
          j ? sea : pine,
          x,
          0.197 + h * (0.36 + j * 0.325),
          0.157,
          0.177 - 0.046 * j,
          h * 0.91,
          0.037,
        );
    }
  }
  box(root, navy, 0, 0.058, 0.193, 2.763, 0.228, 0.074);
  for (let i = 0; i < 18; i++)
    ball(root, warm, (i - 8.5) * 0.148, 0.04, 0.24, 0.018);
  const pair = [-1, 1].map((s, i) => {
    const hood = group(root, s * 0.344, 0.412, 0.243);
    const c = i ? "#8967c1" : "#83b744";
    box(hood, c, 0, 0, 0, 0.594, 0.474, 0.066);
    for (const side of [-1, 1]) {
      if (i)
        part(
          hood,
          cone,
          c,
          0.192 * side,
          0.268,
          0,
          0.095,
          0.203,
          0.028,
          0,
          0,
          -side * 0.24,
        );
      else {
        ball(hood, c, 0.161 * side, 0.205, 0, 0.104, 0.114, 0.028);
        ball(hood, cream, 0.161 * side, 0.213, 0.029, 0.067, 0.068, 0.015);
        ball(hood, navy, 0.161 * side, 0.217, 0.045, 0.041, 0.046, 0.009);
      }
      ball(hood, cream, 0.199 * side, -0.257, 0, 0.077, 0.044, 0.027);
    }
    box(hood, cream, 0, -0.01, 0.038, 0.514, 0.357, 0.03);
    box(hood, navy, 0, -0.01, 0.061, 0.464, 0.311, 0.029);
    for (const side of [-1, 1])
      ball(hood, cream, 0.079 * side, 0, 0.085, 0.022, 0.062, 0.009);
    return hood;
  });
  root.visible = false;
  return {
    root,
    update(show: boolean, turn: number, t: number, still: boolean) {
      root.visible = show && turn > 0.94;
      if (!root.visible) return;
      const open = still ? 1 : T.MathUtils.smootherstep(turn, 0.94, 1);
      root.rotation.x = (1 - open) * 1.46;
      pair.forEach(
        (g, i) =>
          (g.rotation.z =
            (i ? 1 : -1) * 0.11 + (still ? 0 : 0.045 * Math.sin(t * 2 + i))),
      );
    },
  };
}
