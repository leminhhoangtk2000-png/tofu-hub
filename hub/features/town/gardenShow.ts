import { tideTheatre } from "./tideTheatre";
import * as T from "three";
import { cream, wood, gold, teal, coral, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Actor = ReturnType<Kit["companion"]>;
const ease = T.MathUtils.smootherstep;
const pi = Math.PI;
export const steps = ["Hop", "Spin", "Wave"] as const;
export const colors = ["#ff8059", "#7edcbd", "#e0a2fc"];
// A ticket stub lives only on this stage. No event or attendance records.
export function rehearsal(
  k: Kit,
  pets: Actor[],
  spot: T.Vector3,
  compact: boolean,
) {
  const { box, ball, cylinder, group } = k;
  const root = group(k.root, spot.x, 0, spot.z);
  root.visible = false;
  root.rotation.y = compact ? 0 : -0.325;
  const ink = "#392346",
    rose = "#bb3553";
  const deck = group(root, 0, 0.14, 0);
  cylinder(deck, wood, 0, 0, 0, 2.04, 0.19, 1.44);
  cylinder(deck, gold, 0, 0.1, 0, 2.04, 0.047, 1.44);
  cylinder(deck, ink, 0, 0.138, 0, 2, 0.055, 1.4);
  cylinder(deck, "#794473", 0, 0.166, 0, 1.84, 0.025, 1.28);
  for (let i = 0; i < 26; i++) {
    const a = (i * pi) / 13;
    ball(deck, cream, 1.92 * Math.sin(a), 0.18, 1.348 * Math.cos(a), 0.037);
  }
  const pools = [-1, 1].map((s) => {
    const pool = group(deck, s * 0.774, 0.183, 0.03);
    cylinder(pool, "#bb7386", 0, 0, 0, 0.692, 0.007, 0.59);
    cylinder(pool, "#de9290", 0, 0.006, 0, 0.647, 0.006, 0.55);
    return pool;
  });
  const wings = [-1, 1].map((s) => {
    cylinder(deck, wood, 1.54 * s, 0.9, -0.71, 0.069, 1.94);
    ball(deck, gold, 1.54 * s, 1.88, -0.71, 0.128);
    const curtain = group(deck, 0, 1, -0.77);
    for (let i = 0; i < 6; i++) {
      const x = s * (0.133 + i * 0.255);
      box(
        curtain,
        i % 2 ? rose : "#eb5363",
        x,
        0,
        0.047 * (i % 2),
        0.288,
        1.63,
        0.18,
      );
      ball(curtain, gold, x, -0.775, 0.03, 0.16, 0.112, 0.115);
    }
    return curtain;
  });
  box(deck, wood, 0, 1.737, -0.78, 3.24, 0.134, 0.145);
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.224,
      y = 1.63 + 0.094 * Math.cos((i * pi) / 3);
    ball(deck, i % 2 ? rose : "#e65059", x, y, -0.604, 0.214, 0.219, 0.124);
    ball(deck, i % 2 ? cream : gold, x, y - 0.148, -0.513, 0.066);
  }
  const ticket = group(root, -0.09, 0.67, 0.98);
  ticket.rotation.x = compact ? -0.72 : -1;
  box(ticket, cream, 0, 0, 0, 1.41, 0.69, 0.08);
  box(ticket, teal, -0.181, 0, 0.05, 0.947, 0.588, 0.025);
  box(ticket, coral, 0.491, 0, 0.05, 0.282, 0.588, 0.025);
  for (let i = -2; i <= 2; i++)
    box(ticket, ink, 0.316, 0.116 * i, 0.063, 0.018, 0.043, 0.015);
  for (let i = 0; i < 4; i++)
    box(ticket, ink, 0.44 + i * 0.036, 0, 0.081, 0.016, 0.336, 0.02);
  const starPath = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = (i * pi) / 5,
      radius = i % 2 ? 0.49 : 0.96;
    const x = Math.sin(angle) * radius,
      y = Math.cos(angle) * radius;
    if (i) starPath.lineTo(x, y);
    else starPath.moveTo(x, y);
  }
  starPath.closePath();
  const emblem = new T.ExtrudeGeometry(starPath, {
    depth: 0.09,
    bevelSegments: 2,
    bevelThickness: 0.06,
    bevelSize: 0.053,
  });
  const star = (
    g: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    c: string,
  ) => k.part(g, emblem, c, x, y, z, r, r, r);
  star(ticket, -0.16, 0, 0.087, 0.235, cream);
  const press = group(root);
  cylinder(press, wood, 0, 0.16, 0, 0.063, 0.3);
  ball(press, rose, 0, 0.318, 0, 0.145, 0.1, 0.145);
  cylinder(press, gold, 0, 0, 0, 0.205, 0.092);
  const pads = steps.map((_, i) => {
    const g = group(
      root,
      (i - 1) * 0.832,
      0.442,
      1.08 - 0.108 * Math.abs(i - 1),
    );
    cylinder(g, wood, 0, 0, 0, 0.376, 0.172);
    cylinder(g, gold, 0, 0.097, 0, 0.368, 0.044);
    cylinder(g, colors[i], 0, 0.138, 0, 0.331, 0.067);
    const icon = group(g, 0, 0.178, 0);
    icon.rotation.x = -pi / 2;
    if (i === 0) {
      for (const s of [-1, 1])
        box(
          icon,
          ink,
          0.083 * s,
          0.042,
          0,
          0.215,
          0.06,
          0.035,
          0,
          0,
          -s * 0.73,
        );
      box(icon, ink, 0, -0.07, 0, 0.06, 0.224, 0.035);
    } else if (i === 1) {
      for (let m = 0; m < 14; m++)
        ball(
          icon,
          ink,
          0.155 * Math.cos(m * 0.375),
          0.155 * Math.sin(m * 0.375),
          0,
          0.035,
        );
      box(icon, ink, 0.136, -0.092, 0, 0.125, 0.121, 0.035, 0, 0, 0.3);
    } else {
      for (let m = 0; m < 15; m++)
        ball(icon, ink, (m - 7) * 0.029, 0.064 * Math.sin(m * 0.43), 0, 0.036);
    }
    return g;
  });
  const theatre = tideTheatre(k, deck);
  const marks = Array.from({ length: 3 }, (_, i) =>
    colors.map((color) => {
      const g = group(deck, (i - 1) * 0.537, 1.824, -0.396);
      ball(g, ink, 0, 0, 0, 0.219, 0.219, 0.11);
      star(g, 0, 0, 0.117, 0.198, color);
      g.rotation.x = -0.68;
      return g;
    }),
  );
  const glitter = Array.from({ length: 14 }, (_, i) => {
    const g = group(root);
    star(g, 0, 0, 0, 0.081, i % 2 ? cream : gold);
    return g;
  });
  let active = false,
    still = false,
    path = "",
    start = 0,
    at = -99,
    busy = false;
  const up = new T.Vector3(0, 1, 0),
    target = new T.Vector3(),
    origins = [new T.Vector3(), new T.Vector3()];
  function begin(t: number, reduced: boolean, saved = "") {
    active = true;
    still = reduced;
    path = saved;
    start = t - (saved ? 2 : 0);
    at = -99;
    busy = false;
    origins.forEach((v, i) => v.copy(pets[2 + i].actor.position));
  }
  const duration = (code: string) =>
    code.length === 4 ? 4.62 : code.length === 1 ? 1.37 : 1.16;
  function pick(i: number, t: number) {
    if (!active || busy || !Number.isInteger(i)) return false;
    if (!path) {
      if (i !== 3) return false;
      path = "*";
    } else if (path.length < 4) {
      if (i < 0 || i > 2) return false;
      path += i;
    } else if (i >= 5 && i <= 7) {
      const slot = i - 4;
      path = path.slice(0, slot) + ((Number(path[slot]) + 1) % 3) + path.slice(slot + 1);
    } else if (i !== 4) return false;
    busy = !still;
    at = t;
    return true;
  }
  function animate(
    t: number,
    ambient: boolean,
    hearts: T.Group[],
    prop: T.Group,
  ) {
    root.visible = active || ambient;
    if (!root.visible) return;
    prop.visible = false;
    const skip = active && still;
    const elapsed = active ? t - start : ((t + 5.1) % 16) - 2.7;
    const grow = skip
      ? 1
      : ease(elapsed, 0, 0.74) * (active ? 1 : 1 - ease(elapsed, 8, 9.1));
    root.scale.setScalar(0.001 + 0.999 * grow);
    const code = active
      ? path
      : elapsed < 1
        ? ""
        : elapsed < 2.45
          ? "*"
          : "*012";
    const age = skip
      ? 99
      : active
        ? t - at
        : elapsed - (code.length === 4 ? 2.45 : 1);
    const full = code.length === 4;
    const end = duration(code);
    busy = active && age < end;
    const open = code ? ease(age, 0.49, 1.27) : 0;
    wings.forEach((g) => {
      g.scale.x = 1 - 0.847 * (code.length > 1 ? 1 : open);
      g.position.x = (g === wings[0] ? -1 : 1) * 1.53 * (1 - g.scale.x);
    });
    const punch = code.length === 1 ? Math.sin(pi * ease(age, 0, 0.78)) : 0;
    ticket.visible = !code || (code.length === 1 && age < 1.27);
    ticket.position.set(
      -0.09 - 0.654 * open,
      0.67 + 0.044 * Math.sin(skip ? 0 : elapsed * 3) + open * 0.19,
      0.98 - 0.79 * open,
    );
    ticket.scale.setScalar(1 - 0.994 * open);
    press.visible = ticket.visible;
    press.position.copy(ticket.position);
    press.position.x -= 0.16 + 0.55 * (1 - punch);
    press.position.y += 0.14 + 0.52 * (1 - punch);
    press.rotation.z = 0.29 * (1 - punch);
    const beat = full ? Math.floor(age / 1.16) : 0;
    const step =
      code.length < 2 || age >= end
        ? -1
        : Number(code[full ? beat + 1 : code.length - 1] ?? -1);
    const u = (age % 1.16) / 1.16,
      arc = step < 0 ? 0 : Math.sin(pi * u);
    pads.forEach((pad, i) => {
      pad.visible = !!code && !full && (code.length > 1 || age > 0.81);
      pad.position.y = 0.442 - (step === i ? 0.098 * arc : 0);
      pad.scale.setScalar(
        code.length === 1 ? 0.001 + ease(age, 0.81, 1.35) : 1,
      );
    });
    marks.forEach((row, i) =>
      row.forEach((mark, n) => {
        mark.visible = String(n) === code[i + 1];
        mark.scale.setScalar(full && beat === i ? 1 + 0.35 * arc : 1);
      }),
    );
    const bow = full ? Math.sin(pi * ease(age, 3.48, 4.62)) : 0;
    theatre.play(code.length > 1 ? 1 : open, step, u, elapsed, bow, skip);
    glitter.forEach((g, i) => {
      const v = (age - 3.38 - i * 0.028) / 1.33;
      g.visible = full && v > 0 && v < 1;
      if (!g.visible) return;
      g.position.set(
        (i % 2 ? 1 : -1) * (0.15 + v * (0.79 + (i % 5) * 0.29)),
        1.42 + Math.sin(v * pi) * (0.7 + (i % 4) * 0.3),
        0.37 + 0.42 * Math.cos(i),
      );
      g.rotation.set(-0.71, 0, i + v * 4);
      g.scale.setScalar(Math.sin(pi * v));
    });
    for (let i = 0; i < 2; i++) {
      const pet = pets[i + 2],
        a = pet.actor,
        s = i ? 1 : -1;
      const perform = i || full;
      const hop =
        perform && step === 0 ? 0.57 * Math.abs(Math.sin(u * pi * 2)) : 0;
      const wave = perform && step === 2 ? Math.sin(4 * pi * u) * arc : 0;
      const spin = perform && step === 1 ? 2 * pi * ease(u, 0, 1) : 0;
      pools[i].scale.setScalar(
        0.82 + 0.16 * (code.length > 1 ? 1 : open) + 0.09 * arc - 0.26 * hop,
      );
      pools[i].position.x = s * (0.774 - 0.13 * punch) + wave * 0.164;
      target
        .set(
          s * (0.774 - 0.13 * punch) + wave * 0.164,
          0.32 + hop,
          0.03 + 0.204 * bow + 0.26 * punch,
        )
        .applyAxisAngle(up, root.rotation.y)
        .add(spot);
      if (active) a.position.copy(origins[i]);
      a.position.lerp(target, grow);
      a.rotation.y = T.MathUtils.lerp(
        a.rotation.y,
        root.rotation.y - s * (full ? 0.09 : 0.393) + spin * s,
        grow,
      );
      a.rotation.x = grow * (0.415 * bow + 0.26 * punch);
      a.rotation.z = grow * (wave * 0.35 + s * arc * 0.082);
      pet.walk(grow < 0.93);
      pet.look(full ? 0 : -s * 0.4, compact ? 0.21 : 0.44);
      pet.signal(wave || -s * (punch || arc));
      pet.emote(
        full
          ? "happy"
          : i && step >= 0
            ? "dance"
            : !i && step >= 0
              ? "sing"
              : "curious",
      );
      a.userData.action =
        full && beat >= 3
          ? "curtain call"
          : step >= 0
            ? perform
              ? steps[step]
              : "cue"
            : i
              ? "rehearse"
              : "check ticket";
      const heart = hearts[2 + i];
      heart.visible = full && beat >= 3 && grow > 0.93;
      heart.position.copy(a.position);
      heart.position.y += 1.57;
    }
  }
  return {
    root,
    begin,
    pick,
    animate,
    ticket,
    pads,
    marks,
    theatre,
    snapshot() {
      return { path, at, start };
    },
    restore(
      saved: { path: string; at: number; start: number },
      t: number,
      reduced: boolean,
    ) {
      begin(t, reduced, saved.path);
      if (!reduced) {
        at = saved.at;
        start = Math.min(t - 0.8, saved.start);
        busy = t - at < duration(path);
      }
    },
    get active() {
      return active;
    },
    get path() {
      return path;
    },
    get busy() {
      return busy;
    },
    reset() {
      active = false;
      busy = false;
      path = "";
      root.visible = false;
    },
    hit(ray: T.Raycaster) {
      if (!active || busy || !root.visible) return -1;
      if (!path)
        return ray.intersectObject(ticket, true).length ||
          ray.intersectObject(press, true).length
          ? 3
          : -1;
      if (path.length === 4) {
        const slot = marks.findIndex(row =>
          row.some(mark => mark.visible && ray.intersectObject(mark, true).length > 0));
        if (slot >= 0) return 5 + slot;
        return ray.intersectObject(deck, true).length ? 4 : -1;
      }
      return pads.findIndex(
        (g) => g.visible && ray.intersectObject(g, true).length > 0,
      );
    },
  };
}
