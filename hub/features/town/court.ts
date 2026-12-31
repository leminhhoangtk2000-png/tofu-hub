import { Chess } from "chess.js";
import type { Frame } from "../arena/rules";
import { lines } from "./openings";
import { ink } from "./arenaScore";
import { cream, type workshop } from "./workshop";

const repertoire = [0, 6, 2, 1, 4, 3, 7, 5].map((i) => {
  const chess = new Chess(),
    frames: Frame[] = [{ actor: 1, action: "Start", fen: chess.fen() }];
  for (const code of lines[i].slice(0, 6)) {
    const move = chess.move({ from: code.slice(0, 2), to: code.slice(2) });
    frames.push({
      actor: move.color === "w" ? 0 : 1,
      action: move.san,
      fen: chess.fen(),
    });
  }
  return { title: lines[i][6], frames };
});
export function lessonClock() {
  let line = 0,
    index = 0,
    manual = false,
    due = 0,
    previous: Frame | undefined,
    running = false;
  function advance(dir: number) {
    const last = index;
    previous = repertoire[line].frames[index];
    index += dir;
    if (index < 0 || index > 6) {
      line = (line + dir + repertoire.length) % repertoire.length;
      index = last === 0 ? 6 : 0;
      previous = repertoire[line].frames[index];
    }
    due = 0;
  }
  return {
    snapshot: () => ({ line, index, manual }),
    restore(state: { line: number; index: number; manual: boolean }) {
      ({ line, index, manual } = state);
      previous = repertoire[line].frames[index];
      due = 0;
    },
    press(dir: number) {
      manual = dir !== 0 || running;
      if (dir) advance(dir);
      due = 0;
    },
    update(t: number, active: boolean, reduced: boolean) {
      running = active && !manual && !reduced;
      if (!running) due = 0;
      if (!active) return;
      if (due && t >= due) advance(1);
      if (running && !due) due = t + (index === 6 ? 2.7 : 1.75);
      const { title, frames } = repertoire[line];
      return {
        key: "opening-" + line,
        index,
        frame: frames[index],
        previous,
        title,
        running,
      };
    },
  };
}

const navy = "#272341",
  brass = "#efad43",
  wine = "#a62246",
  jade = "#087678";
export function courtHall(k: ReturnType<typeof workshop>, compact: boolean) {
  const { root, group, box, part, ring, ball, cylinder } = k;
  const hall = group(root);
  for (let i = -12; i <= 12; i++)
    for (let j = -4; j <= 11; j++) {
      const x = i * 1.48,
        z = j * 1.48;
      box(
        hall,
        (i + j) % 2 ? "#ad99ba" : "#e4c8bf",
        x,
        -0.067,
        z,
        1.465,
        0.13,
        1.465,
      );
      box(hall, brass, x + 0.74, 0, z + 0.74, 0.19, 0.027, 0.19, 0, 0.785);
    }
  box(hall, wine, 0, 0.019, 10, 4.5, 0.032, 13);
  const y = compact ? 4.79 : 3.81;
  const sails: ReturnType<typeof group>[] = [];
  for (const side of [-1, 1]) {
    const dye = side < 0 ? wine : jade;
    for (const x of [1.94, 2.16])
      box(hall, brass, x * side, 0.04, 10, x > 2 ? 0.12 : 0.035, 0.01, 13);
    for (let j = 0; j < 12; j++)
      box(
        hall,
        brass,
        side * 2.05,
        0.043,
        4 + j,
        0.125,
        0.012,
        0.125,
        0,
        0.785,
      );
    for (let i = 0; i < 10; i++) {
      const leaf = group(
        hall,
        side * (1.95 - 0.044 * (i - 5) ** 2),
        y - 1.68 + i * 0.28,
        -4.53,
      );
      leaf.rotation.z = side * (0.2 - i * 0.125);
      ball(leaf, brass, 0, 0, 0, 0.115, 0.25, 0.065);
    }
    for (let i = 0; i < 2; i++) {
      const pillar = group(
        hall,
        side * ((compact ? 5 : 8.4) + i * 3.5),
        0,
        -3.58,
      );
      cylinder(pillar, navy, 0, 4, 0, 0.39, 8);
      for (let n = 0; n < 10; n++)
        cylinder(
          pillar,
          "#6f588d",
          0.37 * Math.cos(n * 0.628),
          4,
          0.37 * Math.sin(n * 0.628),
          0.046,
          8,
        );
      for (const h of [0.25, 0.68, 4.58, 4.79, 6.65])
        cylinder(pillar, brass, 0, h, 0, 0.54, 0.12);
    }
    const sail = group(root, side * (compact ? 3.65 : 5.75), 6.68, -4.23);
    sails.push(sail);
    box(sail, brass, 0, 0, 0, 3.1, 0.12, 0.12);
    for (let n = -6; n <= 6; n++) {
      const h = 1.93 - Math.abs(n) * 0.087,
        z = 0.074 * Math.cos(n * 1.65);
      box(
        sail,
        Math.abs(n) === 6 ? brass : dye,
        n * 0.2,
        -h / 2,
        z,
        0.211,
        h,
        0.15,
      );
      box(sail, brass, n * 0.2, -h, z, 0.21, 0.1, 0.16);
    }
    box(sail, brass, 0, -0.94, 0.2, 0.81, 0.81, 0.06, 0, 0, 0.785);
    box(sail, navy, 0, -0.94, 0.25, 0.59, 0.59, 0.06, 0, 0, 0.785);
    ball(sail, cream, 0, -0.94, 0.29, 0.15);
    for (const s of [-1, 1]) ball(sail, brass, s * 1.56, 0, 0, 0.14);
  }
  for (const child of [...hall.children])
    k.bakeStatic(child as ReturnType<typeof group>);
  k.bakeStatic(hall);
  const clock = lessonClock(),
    body = group(root, 0, 0.99, compact ? 9.28 : 10.8);
  body.rotation.x = compact ? -0.61 : -0.47;
  box(body, navy, 0, 0, 0, 6.34, 1.67, 0.75);
  box(body, brass, 0, 0, 0.36, 6.1, 1.47, 0.11);
  const hubs = [-1, 0, 1].map((side) => group(body, side * 2.24, 0, 0.48));
  const hands: ReturnType<typeof group>[] = [];
  for (const side of [-1, 1]) {
    const dial = hubs[side + 1],
      dye = side < 0 ? wine : jade;
    cylinder(dial, brass, 0, 0.82, -0.42, 0.23, 0.38);
    cylinder(dial, dye, 0, 1.05, -0.42, 0.37, 0.17);
    part(dial, ring, brass, 0, 0, 0, 0.77, 0.77, 0.77);
    ball(dial, dye, 0, 0, 0, 0.73, 0.73, 0.11);
    for (let n = 0; n < 12; n++)
      box(
        dial,
        cream,
        0.59 * Math.sin((n * Math.PI) / 6),
        0.59 * Math.cos((n * Math.PI) / 6),
        0.1,
        0.047,
        0.116,
        0.04,
        0,
        0,
        (-n * Math.PI) / 6,
      );
    const hand = group(dial);
    hands.push(hand);
    box(hand, brass, 0, 0.37, 0.15, 0.07, 0.29, 0.04);
    for (const s of [-1, 1])
      box(
        dial,
        cream,
        0,
        s * 0.135,
        0.19,
        0.43,
        0.127,
        0.062,
        0,
        0,
        side * s * -0.78,
      );
  }
  const label = ink(hubs[1]);
  box(hubs[1], navy, 0, 0, 0, 3.01, 1.36, 0.135);
  label.face.scale.set(2.98, 1.31, 1);
  label.face.position.z = 0.077;
  let pressed = -1,
    start = 0,
    last = "",
    description = "";
  return {
    body,
    hubs,
    snapshot: clock.snapshot,
    restore: clock.restore,
    get description() {
      return description;
    },
    step(direction: number, reduced: boolean) {
      if (!body.visible) return;
      const dir = !direction && reduced ? 1 : direction;
      clock.press(dir);
      pressed = dir + 1;
      start = 0;
    },
    update(t: number, active: boolean, reduced: boolean) {
      body.visible = active;
      const state = clock.update(t, active, reduced);
      if (!state) return;
      const { title, index, frame, running, key, previous } = state;
      const stamp = key + index + running + reduced;
      if (last !== stamp) {
        last = stamp;
        description =
          title +
          " · " +
          index +
          "/6 · " +
          frame.action +
          " · " +
          (reduced ? "Step" : running ? "Pause" : "Play");
        label.print(160, 70, [
          [title, 19, 16, cream],
          [
            (reduced ? "Step" : running ? "Ⅱ" : "▶") +
              "  " +
              index +
              "/6  " +
              frame.action,
            49,
            16,
            "#ffcf71",
          ],
        ]);
      }
      if (!start) start = t;
      const push = reduced
        ? 0
        : Math.sin(Math.PI * Math.min(1, (t - start) / 0.31));
      hubs.forEach(
        (g, i) => (g.position.z = 0.48 - (i === pressed ? 0.12 * push : 0)),
      );
      hands.forEach((g, i) => {
        const goal = ((i ? -1 : 1) * index * Math.PI) / 6;
        const dt = Math.max(0, Math.min(0.1, t - (g.userData.last ?? t)));
        g.rotation.z +=
          (goal - g.rotation.z) * (reduced ? 1 : 1 - Math.exp(-14 * dt));
        g.userData.last = t;
      });
      sails.forEach(
        (g, i) =>
          (g.rotation.x = reduced
            ? 0
            : -0.08 + 0.055 * Math.sin(2 * t + i) + push * -0.21),
      );
      return { key, index, frame, previous };
    },

    dispose() {
      label.dispose();
    },
  };
}
