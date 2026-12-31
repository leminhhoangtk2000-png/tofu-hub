import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";
import type { Duel } from "./feed";

// A short pleated runner sewn onto the spectator-facing rail.
export function lessonCurtain(k: ReturnType<typeof workshop>, parent: T.Group) {
  const { group, box, ball, part, ring } = k;
  const root = group(parent, 0, 0.045, 1.99);
  root.visible = false;
  box(root, wood, 0, 0, 0, 2.45, 0.125, 0.65);
  box(root, gold, 0, 0.064, 0, 2.38, 0.027, 0.59);
  box(root, "#144d50", 0, 0.085, 0, 2.32, 0.026, 0.54);
  for (const side of [-1, 1]) {
    box(root, gold, 0, 0.152, side * 0.253, 2.34, 0.048, 0.045);
    for (const end of [-1, 1])
      ball(root, gold, end * 1.17, 0.152, side * 0.253, 0.059);
    for (let i = 0; i < 3; i++) {
      const x = side * (0.36 + i * 0.18);
      box(root, cream, x, 0.11, 0, 0.069, 0.014, 0.069, 0, Math.PI / 4);
    }
  }
  const prize = group(root, -0.06, 0.11, 0);
  ball(prize, gold, 0, 0, 0.045, 0.094, 0.017, 0.066);
  for (const i of [-1, 0, 1])
    ball(
      prize,
      cream,
      i * 0.09,
      0,
      i === 0 ? -0.089 : -0.049,
      0.034,
      0.014,
      0.046,
    );
  const cloth = group(root);
  const folds = 18;
  for (let i = 0; i < folds; i++) {
    const x = (i + 0.5) / folds;
    box(
      cloth,
      i % 2 ? "#bd374f" : "#ea5961",
      x,
      0.151,
      0,
      1.08 / folds,
      0.058,
      0.456,
      0,
      0,
      i % 2 ? -0.16 : 0.16,
    );
    for (const sign of [-1, 1])
      box(cloth, gold, x, 0.184, sign * 0.186, 1.05 / folds, 0.009, 0.016);
  }
  const grip = group(root);
  box(grip, gold, 0, 0.197, 0, 0.069, 0.069, 0.55);
  ball(grip, "#65374a", 0, 0.236, 0, 0.184, 0.056, 0.184);
  part(grip, ring, gold, 0, 0.279, 0, 0.164, 0.164, 0.25, Math.PI / 2);
  const arrow = group(grip);
  for (const sign of [-1, 1])
    box(
      arrow,
      cream,
      0,
      0.302,
      sign * 0.046,
      0.145,
      0.026,
      0.041,
      0,
      sign * 0.67,
    );
  const tassel = group(grip, 0, 0.21, 0.25);
  ball(tassel, gold, 0, 0, 0.032, 0.046);
  for (let i = -2; i <= 2; i++)
    box(
      tassel,
      i === 0 ? gold : "#ac2d4b",
      i * 0.026,
      0,
      0.132,
      0.029,
      0.038,
      0.161,
      0,
      i * 0.12,
    );
  const plane = new T.Plane(),
    normal = new T.Vector3(),
    point = new T.Vector3();
  let key = "",
    start: number | undefined,
    amount = 0,
    last = 0,
    open = false;
  function localX(ray: T.Raycaster) {
    root.updateWorldMatrix(true, false);
    normal.set(0, 1, 0).transformDirection(root.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(
      normal,
      root.localToWorld(point.set(0, 0.24, 0)),
    );
    return ray.ray.intersectPlane(plane, point)
      ? root.worldToLocal(point).x
      : undefined;
  }
  function pull(ray: T.Raycaster) {
    const x = localX(ray);
    if (start !== undefined && x !== undefined)
      amount = T.MathUtils.clamp((open ? 1 : 0) + (x - start) / 1.76, 0, 1);
  }
  function cancel() {
    start = undefined;
  }
  return {
    root,
    grip,
    cloth,
    cancel,
    pull,
    get held() {
      return start !== undefined;
    },
    hit(ray: T.Raycaster) {
      return root.visible && ray.intersectObject(root, true).length > 0;
    },
    begin(ray: T.Raycaster) {
      cancel();
      if (this.hit(ray)) start = localX(ray);
    },
    release(ray: T.Raycaster, tap: boolean) {
      if (start === undefined) return false;
      pull(ray);
      cancel();
      return tap || (open ? amount <= 0.26 : amount >= 0.74);
    },
    update(d: Duel, t: number, reduced: boolean) {
      const lesson = d.lesson;
      const enabled = d.game === "Chess" && d.paused && lesson?.guess != null;
      const id = enabled ? [d.key, lesson.source, lesson.guess].join("/") : "";
      if (id !== key) {
        key = id;
        cancel();
        amount = 0;
      }
      root.visible = !!enabled;
      if (!enabled) return;
      if (open !== !!lesson.revealed) cancel();
      open = !!lesson.revealed;
      const dt = Math.max(0, t - last);
      last = t;
      if (start === undefined)
        amount = T.MathUtils.lerp(
          amount,
          open ? 1 : 0,
          reduced ? 1 : 1 - Math.exp(-dt * 17),
        );
      grip.position.x = -0.98 + 1.84 * amount;
      cloth.position.x = grip.position.x;
      cloth.scale.x = 1.12 - grip.position.x;
      arrow.rotation.y = open ? Math.PI : 0;
      tassel.rotation.y = reduced
        ? 0
        : 0.15 * Math.sin(5 * t) + 0.48 * Math.sin(Math.PI * amount);
      prize.scale.setScalar(
        reduced ? 1 : 1 + 0.17 * Math.sin(Math.PI * amount),
      );
    },
  };
}
