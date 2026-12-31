import * as T from "three";
import { cream, gold, type workshop } from "./workshop";

type Kit = ReturnType<typeof workshop>;
const ease = T.MathUtils.smootherstep;

// The lobby, not the ranking feed, owns the entrance. A score refresh,
// a new filter or a replay link must never restart the camera move.
export function honourWalk(
  k: Kit,
  badge: T.Group,
  host: ReturnType<Kit["companion"]>,
  compact: boolean,
) {
  const { group, part, cylinder, ball, ring, root } = k;
  const arc = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(0.39, -0.21, 0.04),
    new T.Vector3(0.85, -0.3, 0.07),
    new T.Vector3(1.31, -0.21, 0.04),
    new T.Vector3(1.7, 0, 0),
  ]);
  const braid = new T.TubeGeometry(arc, 20, 0.059, 8, false);
  const gates = [-1, 1].map((side) => {
    const gate = group(root, side * 1.02, 0, 3.42);
    const span = group(gate);
    span.scale.x = side;
    part(span, braid, "#ac294b", 0, 0.95, 0, 1);
    part(span, braid, "#f08265", 0, 0.978, 0.033, 0.999, 0.945, 0.81);
    for (const x of [0, 1.7]) {
      const post = group(span, x, 0, 0);
      cylinder(post, "#402039", 0, 0.105, 0, 0.209, 0.1);
      cylinder(post, gold, 0, 0.17, 0, 0.167, 0.06);
      cylinder(post, gold, 0, 0.55, 0, 0.051, 0.76);
      cylinder(post, "#74314c", 0, 0.56, 0, 0.057, 0.44);
      for (const y of [0.32, 0.8, 0.97])
        cylinder(post, gold, 0, y, 0, 0.083, 0.064);
      ball(post, gold, 0, 1.075, 0, 0.117);
      ball(post, cream, -0.025, 1.115, 0.081, 0.031);
      part(post, ring, gold, x ? -0.055 : 0.055, 0.954, 0.012, 0.085);
    }
    return { gate, side };
  });
  let lobby = false,
    start = -Infinity;
  let welcome = 0,
    previous = 0;
  const state = {
    moving: false,
    travel: 1,
    arc: 0,
    clear: 1,
    rise: 1,
    elapsed: 0,
  };
  function frame(
    t: number,
    reading: boolean,
    podium: boolean,
    reduced: boolean,
    ready: boolean,
    hover = false,
  ) {
    if (!reading) {
      lobby = true;
      start = -Infinity;
    } else if (podium && lobby) {
      start = ready && !reduced ? t : -Infinity;
      lobby = false;
    } else if (!podium && !ready) {
      lobby = false;
      start = -Infinity;
    }
    if (reduced) start = -Infinity;
    const age = t - start;
    const moving = podium && age < 0.91;
    const entry = reading ? (moving ? age : 1) : 0;
    state.moving = moving;
    state.elapsed = entry;
    state.travel = ease(entry, 0.09, 0.88);
    state.arc = Math.sin(Math.PI * state.travel);
    state.clear = ease(entry, 0.185, 0.47);
    state.rise = ease(entry, 0.36, 0.72);
    const open = ease(entry, 0.11, 0.62);
    for (const { gate, side } of gates) {
      gate.visible = entry < 0.62;
      gate.rotation.y = side * open * 1.15;
      gate.position.x = side * (1.02 + open * 1.48);
      gate.position.y = -1.28 * ease(entry, 0.35, 0.62);
    }
    badge.visible = state.clear < 1;
    badge.position.y =
      0.75 +
      0.26 * Math.sin(Math.PI * ease(entry, 0, 0.29)) -
      1.35 * state.clear;
    badge.rotation.y = Math.PI * 2 * ease(entry, 0, 0.46);
    const actor = host.actor;
    const delta = Math.max(0, t - previous);
    previous = t;
    welcome +=
      ((!reading && hover ? 1 : 0) - welcome) *
      (reduced ? 1 : 1 - Math.exp(-delta * 13));
    badge.position.y += 0.18 * welcome;
    badge.scale.setScalar(1 + 0.14 * welcome);
    if (!reading || moving) {
      const greet = ease(entry, 0, 0.18);
      const skip = ease(entry, 0.16, 0.59);
      actor.position.set(
        -(compact ? 1.38 : 1.76) - skip * 2.92,
        0.085 + 0.23 * Math.sin(Math.PI * skip),
        (compact ? 4.76 : 4.21) - 0.44 * skip,
      );
      actor.rotation.y = 0.32 + welcome * 0.35 + greet * 0.81 - 2.33 * skip;
      actor.rotation.z = -0.14 * Math.sin(Math.PI * greet);
      actor.scale.setScalar(0.83 * (1 - ease(entry, 0.38, 0.6)));
      host.walk(skip > 0 && skip < 1, skip * 2.92);
      host.look(0.6, 0.05);
      host.signal(moving || welcome > 0.28 ? 1 : 0);
      host.emote(moving || welcome > 0.28 ? "happy" : "curious");
    }
    return state;
  }
  function hit(ray: T.Raycaster) {
    return (
      (badge.visible && ray.intersectObject(badge, true).length > 0) ||
      (host.actor.visible && ray.intersectObject(host.actor, true).length > 0)
    );
  }
  return { frame, gates, state, hit };
}
