import * as T from "three";
import { chessmen } from "./chessmen";
import { opening, squareIndex } from "./openings";
import { workshop, wood, cream, gold, teal, coral } from "./workshop";
type Pet = ReturnType<ReturnType<typeof workshop>["companion"]>;
const ease = (u: number) => T.MathUtils.smootherstep(u, 0, 1);
export function picnic(parent: T.Group, z: number, portrait = false) {
  const k = workshop(),
    { root, box, group, part, ring, ball, cylinder } = k;
  parent.add(root);
  root.position.set(0, 0.81, z);
  box(root, wood, 0, -0.126, 0, 2.36, 0.222, 2.36);
  box(root, gold, 0, -0.026, 0, 2.28, 0.047, 2.28);
  box(root, "#533142", 0, -0.003, 0, 2.226, 0.04, 2.226);
  const seat = portrait ? 0.65 : 1.66,
    back = portrait ? -1.69 : 0;
  if (portrait) {
    box(root, wood, 0, -0.48, back, 2.54, 0.15, 1.16);
    for (const side of [-1, 1])
      box(root, wood, side * 0.78, -0.48, -1, 0.15, 0.14, 1.27);
  }
  for (const side of [-1, 1]) {
    box(root, wood, side * 0.72, -0.36, 0, 0.18, 0.44, 0.85);
    cylinder(
      root,
      side < 0 ? coral : teal,
      side * seat,
      -0.337,
      back,
      0.56,
      0.145,
    );
    cylinder(root, wood, side * seat, -0.5, back, 0.35, 0.19);
    for (let i = 0; i < 2; i++)
      ball(root, gold, side * 1.13, 0, (i ? 1 : -1) * 1.13, 0.046);
  }
  const cell = 0.267,
    x = (i: number) => ((i % 8) - 3.5) * cell,
    y = (i: number) => (Math.floor(i / 8) - 3.5) * cell;
  const stock = chessmen(k, root);
  const pieces = new Map<number, T.Group>();
  for (let i = 0; i < 64; i++) {
    box(
      root,
      (i + Math.floor(i / 8)) % 2 ? "#488077" : "#ffedc8",
      x(i),
      0.025,
      y(i),
      cell,
      0.023,
      cell,
    );
    const symbol = ("rnbqkbnrpppppppp" + " ".repeat(32) + "PPPPPPPPRNBQKBNR")[
      i
    ];
    if (symbol !== " ") {
      const g = stock.get(symbol).pop();
      g.scale.setScalar(0.69);
      pieces.set(i, g);
    }
  }
  const targets = [coral, "#4eb4ff"].map((c, i) => {
    const g = group(root);
    cylinder(g, c, 0, 0, 0, 0.121, 0.022);
    part(g, ring, cream, 0, 0.018, 0, 0.083, 0.083, 0.06, Math.PI / 2);
    for (let j = 0; j <= i; j++)
      ball(g, cream, (j - i * 0.5) * 0.052, 0.024, 0, 0.018);
    return g;
  });
  const cues = [coral, "#4eb4ff"].map((color) => {
    const base = group(root);
    part(base, ring, color, 0, 0, 0, 0.115, 0.115, 0.106, Math.PI / 2);
    const dots = Array.from({ length: 9 }, () => {
      const dot = group(root);
      ball(dot, color, 0, 0, 0, 0.021);
      return dot;
    });
    return { base, dots };
  });
  let highlight = -1;
  const last = group(root);
  part(last, ring, gold, 0, 0, 0, 0.115, 0.115, 0.16, Math.PI / 2);
  k.finish();
  let turn = opening(""),
    since = -10,
    beginAt = -1,
    busy = false;
  const origin = [new T.Vector3(), new T.Vector3()];
  function begin(actors: Pet[], t: number, path = "") {
    origin.forEach((p, i) => p.copy(actors[i + 4].actor.position));
    beginAt = t;
    turn = opening(path);
    busy = false;
    since = -10;
  }
  function choose(i: number, t: number, still: boolean) {
    if (busy || !turn.options[i]) return false;
    highlight = -1;
    turn = opening(turn.path + i);
    since = t;
    busy = !still;
    return true;
  }
  function update(actors: Pet[], hearts: T.Group[], t: number, still: boolean) {
    const age = still ? 10 : t - since;
    const entering = still ? 1 : ease((t - beginAt) / 0.66);
    root.scale.setScalar(0.01 + entering * 0.99);
    if (age >= 1.55) busy = false;
    const ply = turn.history.length;
    let active = -1;
    for (const [initial, g] of pieces) {
      let at = initial,
        from = initial,
        n = -1;
      for (let j = 0; j < ply; j++) {
        const move = turn.history[j];
        if (at === squareIndex(move)) {
          from = at;
          at = squareIndex(move.slice(2));
          n = j;
        }
      }
      const u =
        n < 0 || n < ply - 2 ? 1 : ease((age - (n % 2 ? 0.92 : 0.05)) / 0.56);
      const hop = Math.sin(Math.PI * u);
      if (u > 0 && u < 1) active = n % 2;
      g.position.set(
        T.MathUtils.lerp(x(from), x(at), u),
        0.044 + hop * 0.29,
        T.MathUtils.lerp(y(from), y(at), u),
      );
      g.rotation.z = 0.13 * hop * (n % 2 ? 1 : -1);
    }
    targets.forEach((g, i) => {
      const move = turn.options[i];
      g.visible = !!move && !busy;
      const { base, dots } = cues[i];
      base.visible = g.visible && (highlight < 0 || highlight === i);
      for (const dot of dots) dot.visible = g.visible && highlight === i;
      if (g.visible) {
        const at = squareIndex(move.slice(2)),
          from = squareIndex(move);
        base.position.set(x(from), 0.055, y(from));
        if (highlight === i)
          dots.forEach((dot, j) => {
            const u = (j + 1) / 10;
            dot.position.set(
              T.MathUtils.lerp(x(from), x(at), u),
              0.075 + 0.27 * Math.sin(u * Math.PI),
              T.MathUtils.lerp(y(from), y(at), u),
            );
            dot.scale.setScalar(still ? 1 : 1 + 0.22 * Math.cos(t * 8 - j));
          });
        g.position.set(x(at), 0.061, y(at));
        g.scale.setScalar(still ? 1 : 0.93 + 0.09 * Math.sin(t * 4 + i));
      }
    });
    last.visible = !!ply && !busy;
    if (last.visible) {
      const at = squareIndex(turn.history.at(-1).slice(2));
      last.position.set(x(at), 0.058, y(at));
    }
    for (let i = 0; i < 2; i++) {
      const pet = actors[i + 4],
        a = pet.actor,
        s = i ? 1 : -1;
      const cheering = ply === 6 && !busy;
      const hop = still
        ? 0
        : cheering
          ? 0.17 * Math.sin(Math.PI * ease((age - 1.56 - i * 0.16) / 0.56))
          : active === i
            ? 0.089
            : 0;
      a.position
        .set(s * (seat - (active === i ? 0.08 : 0)), 0.542 + hop, z + back)
        .lerp(origin[i], 1 - entering);
      a.rotation.y = -s * (cheering ? 0.81 : portrait ? 0.2 : 0.63);
      pet.walk(false);
      pet.signal(active === i ? -s : 0);
      pet.look(-s * 0.45, cheering ? 0.63 : active === i ? 0.23 : 0.43);
      pet.emote(
        cheering
          ? "happy"
          : active === i
            ? "curious"
            : active !== -1
              ? "happy"
              : "idle",
      );
      a.userData.action = cheering
        ? "celebrate"
        : active === i
          ? "move"
          : "study";
      hearts[i + 4].visible = cheering;
      hearts[i + 4].position.copy(a.position);
      hearts[i + 4].position.y += 1.39;
      hearts[i + 4].position.z -= 0.26;
      hearts[i + 4].rotation.x = -1;
    }
  }
  return {
    root,
    begin,
    update,
    choose,
    targets,
    highlight(i: number) {
      highlight = busy ? -1 : i;
    },
    get turn() {
      return turn;
    },
    get busy() {
      return busy;
    },
    hit(ray: T.Raycaster) {
      if (busy) return -1;
      const p = ray.ray.intersectPlane(
        new T.Plane(new T.Vector3(0, 1, 0), -0.871),
        new T.Vector3(),
      );
      if (!p) return -1;
      root.worldToLocal(p);
      let best = 0.205,
        index = -1;
      targets.forEach((g, i) => {
        const d = Math.hypot(g.position.x - p.x, g.position.z - p.z);
        if (g.visible && d < best) {
          index = i;
          best = d;
        }
      });
      return index;
    },
    dispose() {
      parent.remove(root);
      k.dispose();
    },
  };
}
