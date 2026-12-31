import * as T from "three";
import { chessmen } from "./chessmen";
import { lines, squareIndex } from "./openings";
import { gold, wood, coral, teal, type workshop } from "./workshop";

type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = (x: number) => T.MathUtils.smootherstep(x, 0, 1);
const cell = 0.15;
const x = (i: number) => (3.5 - Math.floor(i / 8)) * cell;
const z = (i: number) => ((i % 8) - 3.5) * cell;

// Pip sits west. Keep the same board orientation as the picnic, turned a quarter turn.
export function bridgeOpening(k: Kit, players: Pet[], north: number) {
  const { group, box, ball, cylinder } = k;
  const root = group(k.root, 0, 0.71, north);
  root.visible = false;
  const halves = [-1, 1].map((side) => {
    const leaf = group(root);
    box(leaf, wood, side * 0.35, -0.08, 0, 0.697, 0.14, 1.4);
    box(leaf, gold, side * 0.35, -0.02, 0, 0.69, 0.04, 1.37);
    box(leaf, "#4c3041", side * 0.35, 0, 0, 0.68, 0.025, 1.32);
    for (const end of [-1, 1]) {
      cylinder(leaf, wood, side * 0.48, -0.27, end * 0.49, 0.09, 0.29);
      ball(leaf, gold, side * 0.65, 0, end * 0.64, 0.043);
    }
    return leaf;
  });
  for (let i = 0; i < 64; i++)
    box(
      halves[Number(i < 32)],
      (i + Math.floor(i / 8)) % 2 ? "#38877d" : "#fff2ce",
      x(i),
      0.021,
      z(i),
      cell,
      0.02,
      cell,
    );
  const clock = group(root, 0, 0.11, -0.69);
  box(clock, wood, 0, 0, 0, 0.53, 0.26, 0.17);
  const bells = [-1, 1].map((side) => {
    ball(clock, "#fff1cd", side * 0.125, 0, 0.086, 0.098, 0.098, 0.02);
    box(clock, wood, side * 0.125, 0.03, 0.11, 0.013, 0.065, 0.012);
    const bell = group(clock, side * 0.125, 0.16, 0);
    cylinder(bell, side < 0 ? coral : teal, 0, 0, 0, 0.083, 0.06);
    return bell;
  });
  const army = group(root);
  const stock = chessmen(k, army);
  const linesUsed = [lines[0], lines[6]].map((line) =>
    line.slice(0, 6).map((m) => [squareIndex(m), squareIndex(m.slice(2))]),
  );
  const movers = new Map<number, T.Group>();
  for (const [i, s] of Array.from(
    "rnbqkbnrpppppppp" + " ".repeat(32) + "PPPPPPPPRNBQKBNR",
  ).entries()) {
    if (s === " ") continue;
    const piece = stock.get(s)!.pop()!;
    piece.position.set(x(i), 0.033, z(i));
    piece.scale.setScalar(0.39);
    piece.rotation.y = -Math.PI / 2;
    if (linesUsed.some((line) => line.some(([a]) => a === i)))
      movers.set(i, piece);
    else k.bakeStatic(piece);
  }
  const spark = group(root);
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    ball(
      spark,
      gold,
      0.15 * Math.sin(angle),
      (i % 2) * 0.05,
      0.15 * Math.cos(angle),
      0.022,
    );
  }
  function animate(
    time: number,
    enabled: boolean,
    variant: number,
    prop: T.Group,
    hearts: T.Group[],
  ) {
    root.visible = enabled && time >= 0 && time < 9.1;
    if (!root.visible) return;
    prop.visible = false;
    const open = ease(time / 0.76) * ease((9.1 - time) / 0.78);
    root.scale.setScalar(0.01 + 0.99 * open);
    halves.forEach(
      (leaf, i) => (leaf.rotation.z = (i ? -1 : 1) * (1 - open) * 1.18),
    );
    const grow = ease((open - 0.6) / 0.4);
    clock.scale.setScalar(grow);
    army.scale.y = grow;
    army.visible = grow > 0;
    for (const [i, g] of movers) g.position.set(x(i), 0.033, z(i));
    spark.visible = false;
    const beat = (time - 0.94) / 1.09;
    const turn = Math.floor(beat);
    const phase = beat - turn;
    const lift = Math.sin(Math.PI * ease(phase / 0.66));
    linesUsed[variant].forEach(([a, b], i) => {
      const u = ease((beat - i) / 0.66);
      const g = movers.get(a)!;
      g.position.set(
        T.MathUtils.lerp(x(a), x(b), u),
        0.033 + (turn === i ? 0.34 * lift : 0),
        T.MathUtils.lerp(z(a), z(b), u),
      );
      if (turn === i && phase > 0.55) {
        spark.visible = true;
        const puff = ease((phase - 0.55) / 0.45);
        spark.position.set(x(b), 0.13 + 0.25 * puff, z(b));
        spark.scale.setScalar(Math.sin(Math.PI * puff));
      }
    });
    players.forEach((p, i) => {
      const side = i ? 1 : -1;
      const active = turn >= 0 && turn < 6 && turn % 2 === i;
      const nod =
        beat >= 6 ? Math.sin(Math.PI * ease((beat - 6 - i * 0.19) / 0.65)) : 0;
      const press = active
        ? Math.sin(Math.PI * ease((phase - 0.63) / 0.37))
        : 0;
      bells[i].position.y = 0.16 - 0.058 * press;
      const actor = p.actor;
      actor.position.x = T.MathUtils.lerp(
        actor.position.x,
        side * (1.31 - (active ? 0.14 * lift : 0)),
        open,
      );
      actor.rotation.y = T.MathUtils.lerp(
        actor.rotation.y,
        -side * (1.44 + 0.24 * press),
        open,
      );
      actor.rotation.z =
        side * (active ? 0.18 * lift : 0.06 * open) + side * 0.23 * nod;
      actor.userData.action = active ? "move-piece" : "study";
      p.walk(false);
      p.look(side * 0.22, -0.5);
      p.signal(active ? side * (lift - press) : 0);
      p.emote(nod > 0 || press > 0.2 ? "happy" : "curious");
      const heart = hearts[4 + i];
      heart.visible = nod > 0.1;
      heart.position.copy(actor.position);
      heart.position.y += 1.55 + 0.26 * nod;
      heart.scale.setScalar(nod);
    });
  }
  return { root, animate, movers, bells };
}
