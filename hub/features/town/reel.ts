import * as T from "three";
import { workshop, gold, cream, teal, coral, wood } from "./workshop";
import type { Duel } from "./feed";

export function projectorReel(k: ReturnType<typeof workshop>) {
  const { root, group, box, cylinder, ball, part, ring, shade } = k;
  const deck = group(root, 0, 0.84, 0);
  const ink = "#332438",
    brass = "#bd723a",
    felt = "#195558";
  deck.visible = false;
  box(deck, wood, 0, 0, 0, 3.58, 0.31, 2.05);
  box(deck, gold, 0, 0.14, 0, 3.54, 0.09, 2);
  box(deck, felt, 0, 0.2, 0, 3.46, 0.1, 1.93);
  for (const s of [-1, 1])
    for (const end of [-1, 1]) {
      cylinder(deck, brass, s * 1.59, 0.26, end * 0.83, 0.062, 0.034);
      box(deck, ink, s * 1.59, 0.28, end * 0.83, 0.073, 0.01, 0.013, 0, 0.65);
    }
  const reels = [-1, 1].map((s) => {
    const wheel = group(deck, s * 0.97, 0.26, -0.14);
    shade(wheel, 0, 0.002, 0, 1.58, 1.58);
    for (const [i, c] of [brass, ink, gold, s < 0 ? teal : coral].entries())
      cylinder(
        wheel,
        c,
        0,
        0.045 + 0.064 * i,
        0,
        [0.675, 0.62, 0.665, 0.607][i],
        0.072,
      );
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        x = 0.403 * Math.cos(a),
        z = 0.403 * Math.sin(a);
      cylinder(wheel, brass, x, 0.28, z, 0.146, 0.025);
      cylinder(wheel, ink, x, 0.297, z, 0.117, 0.018);
    }
    cylinder(wheel, brass, 0, 0.32, 0, 0.21, 0.118);
    cylinder(wheel, cream, 0, 0.395, 0, 0.143, 0.044);
    box(wheel, gold, 0, 0.46, 0.206, 0.108, 0.08, 0.51);
    cylinder(wheel, wood, 0, 0.559, 0.428, 0.094, 0.23);
    ball(wheel, cream, 0, 0.68, 0.428, 0.094, 0.053, 0.094);
    return wheel;
  });
  box(deck, ink, 0, 0.28, 0.694, 2.85, 0.05, 0.302);
  for (let i = -10; i <= 10; i++) {
    for (const s of [-1, 1])
      box(deck, cream, i * 0.13, 0.311, 0.694 + s * 0.11, 0.066, 0.012, 0.027);
    box(deck, "#765168", i * 0.13, 0.31, 0.694, 0.107, 0.014, 0.132);
  }
  const ticks = Array.from({ length: 21 }, (_, i) => {
    const tick = group(deck, (i - 10) * 0.13, 0.328, 0.694);
    box(tick, "#8df6d7", 0, 0, 0, 0.081, 0.017, 0.12);
    return tick;
  });
  const bookmark = group(deck, 0, 0.354, 0.887);
  box(bookmark, coral, 0, 0, 0, 0.119, 0.034, 0.16);
  ball(bookmark, cream, 0, 0.029, 0, 0.034, 0.015, 0.034);
  const marker = group(deck, 0, 0.35, 0.695);
  box(marker, gold, 0, 0, 0, 0.18, 0.062, 0.39);
  box(marker, coral, 0, 0.038, 0, 0.092, 0.021, 0.255);
  const play = group(deck, 0, 0.325, -0.12);
  cylinder(play, ink, 0, 0, 0, 0.292, 0.111);
  cylinder(play, gold, 0, 0.076, 0, 0.273, 0.055);
  cylinder(play, "#f56637", 0, 0.14, 0, 0.221, 0.098);
  for (const s of [-1, 1])
    box(play, cream, 0, 0.199, 0.054 * s, 0.179, 0.032, 0.046, 0, 0.582 * s);
  part(play, ring, cream, 0, 0.191, 0, 0.194, 0.194, 0.083, Math.PI / 2);
  let last = -1,
    time = 0,
    start = 0,
    target = 0,
    angle = 0,
    x = 0,
    oldX = 0;
  function update(reel: Duel["reel"], t: number, reduced: boolean) {
    deck.visible = !!reel;
    if (!reel) {
      last = -1;
      return;
    }
    if (last !== reel.index) {
      ticks.forEach((tick) => (tick.visible = false));
      for (const mark of reel.marks)
        ticks[Math.round(mark * 20)].visible = true;
      bookmark.position.x = 2.6 * reel.origin - 1.3;
      time = t;
      start = angle;
      oldX = x;
      if (last < 0) oldX = x = reel.position;
      target =
        angle + (last < 0 ? 0 : Math.sign(reel.index - last) * Math.PI * 0.76);
      last = reel.index;
    }
    const u = reduced ? 1 : T.MathUtils.clamp((t - time) / 0.44, 0, 1);
    const progress = 1 - (1 - u) ** 3;
    angle =
      T.MathUtils.lerp(start, target, progress) +
      0.09 * Math.sin(Math.PI * 2 * u) * (1 - u);
    x = T.MathUtils.lerp(oldX, reel.position, progress);
    marker.position.x = 2.6 * x - 1.3;
    reels.forEach((r, i) => (r.rotation.y = angle + (i ? 1.35 : 0)));
    play.position.y = 0.325 + 0.051 * Math.sin(Math.PI * u);
  }
  const plane = new T.Plane(),
    point = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  function strip(ray: T.Raycaster, marks: number[]) {
    if (!deck.visible || !marks.length) return -1;
    plane.set(up, -0.33).applyMatrix4(deck.matrixWorld);
    if (!ray.ray.intersectPlane(plane, point)) return -1;
    deck.worldToLocal(point);
    if (Math.abs(point.z - 0.694) > 0.207 || Math.abs(point.x) > 1.44)
      return -1;
    const u = (point.x + 1.3) / 2.6;
    return marks.reduce(
      (best, value, i) =>
        Math.abs(u - value) < Math.abs(u - marks[best]) ? i : best,
      0,
    );
  }
  return {
    deck,
    reels,
    marker,
    bookmark,
    play,
    update,
    strip,
    hit(ray: T.Raycaster) {
      if (!deck.visible) return;
      if (ray.intersectObject(play, true).length) return "play";
      if (ray.intersectObject(reels[0], true).length) return "prev";
      if (ray.intersectObject(reels[1], true).length) return "next";
    },
  };
}
