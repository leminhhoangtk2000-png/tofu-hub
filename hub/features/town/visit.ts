import { pawBell } from "./pawBell";
import { visitGift } from "./visitGift";
import * as T from "three";
import type { workshop } from "./workshop";
import { salute } from "./gait";
type Pet = ReturnType<ReturnType<typeof workshop>["companion"]>;
const ease = T.MathUtils.smootherstep;

// Two independent clocks let the companion echo a gesture even after the
// player has stopped stroking the first resident.
export function doorstepVisit(
  k: ReturnType<typeof workshop>,
  actors: Pet[],
  spots: T.Vector3[],
  compact: boolean,
) {
  const gift = visitGift(k);
  const bell = pawBell(k, actors, compact);
  let selected = -1,
    entered = 0,
    touched = -10,
    lean = 0,
    still = false;
  const starts = actors.map(() => new T.Vector3());
  const exits = actors.map(() => ({ at: -100, p: new T.Vector3(), yaw: 0 }));
  const target = new T.Vector3();
  function end(t: number, restore = false) {
    if (selected >= 0 && restore && !still) {
      const first = selected & ~1;
      for (let i = first; i < first + 2; i++) {
        const a = actors[i].actor;
        exits[i].p.copy(a.position);
        exits[i].at = t;
        exits[i].yaw = a.rotation.y;
      }
    }
    bell.reset();
    selected = -1;
    touched = -10;
    lean = 0;
    if (!restore) exits.forEach((e) => (e.at = -100));
  }
  function begin(i: number, t: number, reduce: boolean) {
    if (!actors[i]) return;
    if (selected !== -1 && selected >> 1 !== i >> 1) end(t, true);
    bell.reset();
    selected = i;
    entered = t;
    still = reduce;
    touched = -10;
    lean = 0;
    for (let n = i & ~1; n < (i & ~1) + 2; n++) {
      starts[n].copy(actors[n].actor.position);
      exits[n].at = -100;
    }
  }
  function stroke(t: number, direction: number) {
    if (selected < 0) return;
    bell.reset();
    if (still && touched >= entered) {
      touched = -10;
      return;
    }
    touched = t;
    lean = T.MathUtils.clamp(direction, -1, 1);
  }
  function drag(direction: number) {
    if (selected >= 0 && !still) lean = T.MathUtils.clamp(direction, -1, 1);
  }
  function update(t: number, hearts: T.Group[]) {
    const pair = selected >> 1;
    for (let i = 0; i < actors.length; i++) {
      const pet = actors[i],
        a = pet.actor,
        heart = hearts[i],
        out = exits[i];
      if (i >> 1 !== pair) {
        if (t >= out.at && t - out.at < 0.78) {
          const blend = 1 - ease(t - out.at, 0, 0.78);
          a.position.lerp(out.p, blend);
          const delta = out.yaw - a.rotation.y;
          a.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * blend;
          pet.walk(true);
          heart.visible = false;
        }
        continue;
      }
      const answering = selected !== i,
        side = i % 2 ? 1 : -1;
      const age = t - entered;
      const move = still ? 1 : ease(age, 0, 0.84);
      const center = spots[pair];
      const bearing =
        !compact && pair !== 2 ? (pair === 0 ? 0.325 : -0.325) : 0;
      const delay = answering ? 0.62 : 0;
      const since = t - touched - delay;
      const react = still
        ? Number(touched >= entered)
        : ease(since, 0, 0.16) - ease(since, 0.6, 1.35);
      const wave = still
        ? 0
        : ease(age - delay, 0.44, 0.76) - ease(age - delay, 1.28, 1.87);
      const joy = still ? 0 : salute(a.userData.shell, since, false);
      const ack =
        still || touched >= entered
          ? 0
          : salute(a.userData.shell, age - 0.38, answering);
      const closer = answering ? 0.18 * react : 0;
      const offset = side * (0.795 - closer);
      target.set(
        center.x + Math.cos(bearing) * offset,
        pair === 2 ? 0.265 : 0.068,
        center.z - Math.sin(bearing) * offset,
      );
      a.position.lerpVectors(starts[i], target, move);
      a.position.y += ack + joy * (answering ? 0.62 : 0.36);
      a.rotation.y =
        bearing -
        side * (answering ? 0.46 + 0.47 * react : 0.04) +
        lean * react * 0.16;
      pet.look(
        answering ? -side * 0.83 : lean * react,
        !compact && pair !== 2 ? 0.29 : 0.16,
      );
      pet.walk(move < 0.96);
      pet.signal(-side * (wave * 0.86 + react * 0.76));
      pet.emote(
        react > 0.08 || wave > 0.1 ? "happy" : answering ? "curious" : "idle",
      );
      a.userData.action =
        react > 0.08
          ? answering
            ? "echo"
            : "pat"
          : answering
            ? "watch"
            : "visit";
      heart.visible = react > 0.01 || wave > 0.01;
      heart.position.copy(a.position);
      heart.position.y += (compact ? 1.31 : 1.52) + 0.18 * react;
      heart.position.z -= pair === 2 ? 0.18 : 0.44;
      heart.rotation.set(-0.64, bearing, 0);
      heart.scale.setScalar(Math.max(0.001, wave * 0.8, react));
    }
    if (selected >= 0 && bell.active(t)) {
      for (let i = pair * 2; i < pair * 2 + 2; i++) {
        const pet = actors[i];
        pet.emote("happy");
        pet.signal(0);
        pet.walk(false);
        pet.look(i % 2 ? -0.52 : 0.52, compact ? 0.2 : 0.32);
        pet.actor.userData.action = "high-five";
        hearts[i].visible = false;
      }
    }
    gift.update(
      pair,
      actors[selected]?.actor,
      actors[selected ^ 1]?.actor,
      touched < entered ? -1 : t - touched,
      still,
      compact,
    );
  }
  function pose(t: number) {
    bell.pose(t);
    if (selected < 0 || still) return;
    const p = actors[selected],
      u = t - touched;
    const v = ease(u, 0, 0.15) - ease(u, 0.52, 1.12);
    if (!v) return;
    const wiggle = Math.sin(u * 12) * v;
    p.face.rotation.z += lean * 0.27 * v;
    p.body.rotation.x += 0.14 * v;
    p.paws.position.y += 0.092 * v;
    const shell = p.actor.userData.shell;
    p.hinges.forEach((h, j) => {
      const s = j ? 1 : -1;
      if (shell === "Sprout") h.scale.setScalar(1 + 0.28 * v);
      else if (shell === "Frost") h.rotation.x += 0.56 * wiggle;
      else if (shell === "Bubble") h.rotation.z += s * 0.57 * wiggle;
      else if (shell === "Lunar") h.rotation.z += s * 0.28 * v;
      else if (shell === "Ember") h.rotation.y += 0.48 * wiggle;
      else if (shell === "Volt") h.rotation.y += s * 0.56 * wiggle;
    });
  }
  return {
    begin,
    gift,
    bell,
    highFive(t: number) {
      if (!bell.ringBell(selected, t, still)) return;
      touched = -10;
      lean = 0;
    },
    motion(reduce: boolean, t: number) {
      if (still === reduce || selected < 0) return;
      bell.reset();
      still = reduce;
      entered = t - 3;
      touched = entered - 1;
      lean = 0;
      exits.forEach((e) => (e.at = -100));
    },
    drag,
    end,
    stroke,
    update,
    pose,
    get selected() {
      return selected;
    },
    get spot() {
      return spots[selected >> 1];
    },
  };
}
