import { studyCamera } from "./studyCamera";
import * as T from "three";
import { workshop, cream, gold, teal, wood, coral } from "./workshop";
import { costume } from "./cast";
import type { SandClock } from "../events/focus";
export function quiet(parent: T.Group) {
  const k = workshop(),
    { root, group, box, ball, cylinder, part, ring, companion } = k;
  parent.add(root);
  root.position.z = 1.15;
  const plum = "#442d50",
    moss = "#206055";
  cylinder(root, plum, 0, 0.145, 0, 3.36, 0.29, 2.06);
  cylinder(root, gold, 0, 0.29, 0, 3.32, 0.052, 2);
  cylinder(root, moss, 0, 0.35, 0, 3.24, 0.1, 1.95);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    ball(
      root,
      cream,
      3.08 * Math.sin(a),
      0.402,
      1.82 * Math.cos(a),
      0.032,
      0.01,
      0.032,
    );
  }
  // A folding library screen frames the hourglass and hides the stage instruments.
  const library = group(root, 0, 0, -2.1);
  box(library, wood, 0, 2, 0, 7.9, 4.12, 0.27);
  box(library, plum, 0, 2, 0.15, 7.65, 3.86, 0.12);
  box(library, gold, 0, 4.07, 0, 7.96, 0.077, 0.35);
  const bindings = [coral, "#8dc6b1", "#d38a49", cream, "#8581b5", "#268787"];
  for (const s of [-1, 1]) {
    const wing = group(library, 2.87 * s, 0, 0.29);
    wing.rotation.y = -s * 0.14;
    for (let j = 0; j < 4; j++) {
      const base = 0.18 + j * 0.95;
      box(wing, wood, 0, base, 0, 2.13, 0.122, 0.58);
      for (let m = 0; m < 9; m++) {
        const height = 0.49 + 0.099 * ((m + 3 * j + (s + 1)) % 4);
        const x = (m - 4) * 0.214;
        const c = bindings[(m + 2 * j + s + 1) % 6];
        box(wing, c, x, base + 0.06 + height / 2, 0, 0.197, height, 0.4);
        box(wing, gold, x, base + 0.16, 0.204, 0.155, 0.03, 0.022);
      }
    }
    for (const e of [-1, 1]) box(wing, wood, e * 1.044, 2, 0, 0.105, 4, 0.61);
    const pot = group(root, 3.22 * s, 0.1, -0.76);
    cylinder(pot, coral, 0, 0.36, 0, 0.365, 0.68);
    cylinder(pot, cream, 0, 0.68, 0, 0.407, 0.145);
    for (let j = -2; j <= 2; j++) {
      const stem = group(pot, 0, 0.69, 0);
      stem.rotation.z = 0.49 * j;
      stem.rotation.y = 0.78 * j;
      ball(
        stem,
        j % 2 ? moss : "#76b85e",
        0,
        0.4,
        0,
        0.162,
        0.52 - 0.06 * Math.abs(j),
        0.105,
      );
    }
  }
  const window = group(library, 0, 2.2, 0.26);
  part(window, ring, gold, 0, 0, 0, 1.52, 1.52, 0.41);
  ball(window, "#383d77", 0, 0, 0, 1.475, 1.475, 0.085);
  ball(window, cream, 0.56, 0.68, 0.11, 0.352, 0.352, 0.045);
  ball(window, "#383d77", 0.425, 0.766, 0.16, 0.286, 0.286, 0.032);
  for (let i = 0; i < 27; i++) {
    const a = i * 2.4,
      r = 0.26 + 0.04 * i;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    if (Math.hypot(x - 0.56, y - 0.68) > 0.43)
      ball(window, cream, x, y, 0.11, i % 4 ? 0.021 : 0.044);
  }
  for (let i = -2; i <= 2; i++)
    ball(
      window,
      i % 2 ? moss : teal,
      0.46 * i,
      -0.77 + 0.06 * Math.abs(i),
      0.18 + 0.03 * i,
      0.52,
      0.52 + 0.13 * Math.cos(i * 4),
      0.04,
    );
  const friends = [-1, 1].map((s, i) => {
    const x = s * 1.83;
    cylinder(root, plum, x, 0.5, -0.27, 0.9, 0.2, 0.77);
    cylinder(root, i ? coral : teal, x, 0.625, -0.27, 0.88, 0.16, 0.76);
    k.shade(root, x, 0.711, -0.26, 1.55, 1.07);
    const suit = costume(i ? "Sprout" : "Frost"),
      pet = companion(root, suit.color, 1.02, i, suit.shell);
    pet.actor.position.set(x, 0.71, -0.26);
    const book = group(root, x, 0.45, 0.88);
    book.rotation.y = -s * 0.25;
    for (const side of [-1, 1]) {
      const leaf = group(book, side * 0.32, 0.05, 0);
      leaf.rotation.z = 0.11 * side;
      box(leaf, i ? coral : teal, 0, 0, 0, 0.67, 0.08, 0.89);
      box(leaf, cream, 0, 0.065, 0, 0.63, 0.08, 0.83);
      for (let j = 0; j < 5; j++)
        box(
          leaf,
          j === 0 ? coral : plum,
          0,
          0.11,
          -0.28 + j * 0.13,
          j === 4 ? 0.28 : 0.45,
          0.012,
          0.023,
        );
    }
    const pen = group(book, 0.26, 0.14, 0.09);
    cylinder(pen, gold, 0, 0.37, 0, 0.046, 0.61);
    part(pen, k.cone, plum, 0, 0.043, 0, 0.045, 0.1, 0.045, Math.PI);
    ball(pen, coral, 0, 0.72, 0, 0.055, 0.084, 0.055);
    const note = group(root, x + s * 0.61, 2.64, 0);
    ball(note, gold, 0, 0, 0, 0.11, 0.086, 0.067);
    box(note, gold, 0.072, 0.146, 0, 0.046, 0.31, 0.06);
    box(note, coral, 0.149, 0.27, 0, 0.184, 0.084, 0.066, 0, 0, -0.32);
    const doze = group(root, x + s * 0.52, 2.64, 0);
    for (let j = 0; j < 2; j++) {
      const letter = group(doze, j * 0.17 * s, 0.24 * j, 0);
      letter.scale.setScalar(1 - 0.26 * j);
      for (const y of [-0.11, 0.11])
        box(letter, cream, 0, y, 0, 0.23, 0.054, 0.055);
      box(letter, cream, 0, 0, 0, 0.057, 0.294, 0.055, 0, 0, -0.71);
    }
    return { pet, pen, s, note, doze };
  });
  const axis = group(root, 0, 1.81, 0.47);
  for (const s of [-1, 1]) {
    cylinder(axis, wood, 0, 1.05 * s, 0, 0.82, 0.17);
    cylinder(axis, gold, 0, 0.94 * s, 0, 0.785, 0.068);
    cylinder(axis, plum, 0, 1.155 * s, 0, 0.68, 0.05);
    cylinder(root, wood, s * 0.92, 1.13, 0.47, 0.087, 1.46);
    cylinder(root, gold, s * 0.92, 0.47, 0.47, 0.22, 0.12);
    ball(root, gold, s * 0.92, 1.81, 0.47, 0.159);
    ball(root, coral, s * 0.92, 1.81, 0.61, 0.07);
  }
  const profile = [
    [-0.91, 0.47],
    [-0.87, 0.59],
    [-0.73, 0.64],
    [-0.54, 0.615],
    [-0.36, 0.49],
    [-0.13, 0.12],
    [0, 0.064],
    [0.13, 0.12],
    [0.36, 0.49],
    [0.54, 0.615],
    [0.73, 0.64],
    [0.87, 0.59],
    [0.91, 0.47],
  ];
  const geo = new T.LatheGeometry(
    profile.map(([y, r]) => new T.Vector2(r, y)),
    48,
  );
  const mat = new T.MeshPhongMaterial({
    color: 0xb1f8ff,
    transparent: true,
    opacity: 0.23,
    shininess: 86,
    specular: 0xffffff,
    depthWrite: false,
    side: T.DoubleSide,
  });
  axis.add(new T.Mesh(geo, mat));
  for (const s of [-1, 1]) {
    ball(axis, cream, -0.444, 0.64 * s, 0.438, 0.033, 0.129, 0.027);
    ball(axis, cream, -0.385, 0.44 * s, 0.405, 0.031);
  }
  const upper = group(axis),
    lower = group(axis),
    stream = group(axis);
  part(upper, k.cone, "#ffbc37", 0, 0.45, 0, 0.557, 0.85, 0.557, Math.PI);
  part(lower, k.cone, "#ffbc37", 0, -0.45, 0, 0.557, 0.85, 0.557);
  cylinder(stream, "#ffcf53", 0, -0.4, 0, 0.022, 0.84);
  const bell = group(root, 0, 3.22, 0.47);
  ball(bell, gold, 0, 0, 0, 0.25, 0.23, 0.25);
  cylinder(bell, coral, 0, -0.14, 0, 0.3, 0.058);
  part(bell, ring, gold, 0, 0.277, 0, 0.085, 0.085, 0.1);
  ball(bell, cream, 0, -0.209, 0, 0.085);
  const sparks = Array.from({ length: 10 }, () => {
    const g = group(root);
    box(g, gold, 0, 0, 0, 0.04, 0.22, 0.04);
    box(g, cream, 0, 0, 0, 0.14, 0.046, 0.04);
    return g;
  });
  const machine = studyCamera(k);
  k.finish();
  let sand = 1,
    last = "",
    since = -1;
  return {
    axis,
    machine,
    friends,
    upper,
    lower,
    stream,
    bell,
    root,
    update(
      c: SandClock,
      t: number,
      reduced: boolean,
      enabled = true,
      print = false,
      poses: number[] = [],
    ) {
      const done = c.phase === "done";
      const display = !enabled
        ? "Closed"
        : done
          ? print
            ? "Save"
            : "Photo"
          : c.phase === "ready"
            ? "Turn ↻"
            : Math.floor(c.seconds / 60) +
              ":" +
              String(c.seconds % 60).padStart(2, "0");
      if (!print && machine.print.visible) machine.reset();
      machine.update(display, t, reduced, done);
      const key = c.phase + c.round;
      if (last !== key) {
        sand = c.phase === "ready" ? 1 : c.progress;
        since = last ? t : t - 1;
        last = key;
      }
      const age = t - since,
        u = reduced ? 1 : T.MathUtils.smootherstep(age, 0, 0.78);
      const ready = c.phase === "ready",
        rest = c.phase === "rest" || c.phase === "done";
      const desired = ready ? 1 : c.progress;
      sand =
        reduced || c.phase === "done"
          ? desired
          : T.MathUtils.lerp(sand, desired, 0.17);
      const fraction = sand;
      // Rotate about the pins. At each boundary the filled bulb stays on the same end.
      axis.rotation.x = ready
        ? 0
        : c.phase === "done"
          ? Math.PI
          : Math.PI * ((rest ? 0 : -1) + u);
      const source = rest ? lower : upper,
        sink = rest ? upper : lower;
      source.scale.setScalar(Math.cbrt(1 - fraction));
      sink.scale.setScalar(Math.cbrt(fraction));
      sink.position.y = (rest ? 1 : -1) * 0.881 * (1 - sink.scale.y);
      source.position.y = 0;

      stream.visible = !ready && c.phase !== "done" && u === 1;
      stream.rotation.z = rest ? Math.PI : 0;
      const time = reduced ? 0 : t;
      const stretch = c.phase === "done" ? 1 : rest ? u : 0;
      bell.rotation.z =
        rest && !reduced ? 0.48 * Math.sin(18 * age) * Math.exp(-age * 2) : 0;
      friends.forEach(({ pet, s, pen, note, doze }, i) => {
        const wave = Math.sin(time * 3 + i);
        const pose = done ? poses[i] : 0;
        const sing = pose === 1,
          nap = pose === 2;
        note.visible = !!sing;
        doze.visible = !!nap;
        note.rotation.z = -0.25 + 0.16 * wave;
        note.position.y = 2.68 + 0.13 * wave;
        doze.position.y = 2.57 + 0.06 * wave;
        pet.actor.rotation.z = done
          ? s * (nap ? 0.16 : sing ? 0.09 : -0.105)
          : 0;
        pet.actor.rotation.y = done ? -s * 0.13 : -s * (0.24 + 0.48 * stretch);
        pet.actor.position.y =
          0.71 +
          (rest && !reduced && !nap && (!done || sing) ? 0.1 * (1 + wave) : 0);
        pet.look(done ? 0 : -s * (rest ? 0.74 : 0.12), rest ? 0.22 : -0.48);
        pet.emote(
          nap
            ? "sleep"
            : sing
              ? "sing"
              : rest
                ? "happy"
                : ready
                  ? "curious"
                  : "idle",
        );
        pet.signal(nap ? 0 : sing ? -s : done ? s : rest ? -s : 0);
        pen.rotation.z =
          s * T.MathUtils.lerp(0.42 + 0.07 * wave, 1.45, stretch);
        pen.position.z = 0.09 + (rest ? 0 : 0.13 * Math.sin(time * 2 + i));
        pen.position.x = (1 - stretch) * (0.25 + 0.12 * Math.sin(8 * time + i));
      });
      sparks.forEach((g, i) => {
        g.visible = rest;
        const a = (i * Math.PI) / 5 + time * 0.32;
        g.position.set(Math.cos(a) * 1.37, 3.18 + 0.45 * Math.sin(a), 0.4);
        g.scale.setScalar(0.85 + 0.33 * Math.sin(i + time * 4));
      });
      k.moves.forEach((fn) => fn(time));
    },
    dispose() {
      parent.remove(root);
      machine.dispose();
      mat.dispose();
      geo.dispose();
      k.dispose();
    },
  };
}
