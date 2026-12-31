import * as T from "three";
import { cream, wood, gold, teal, coral, type workshop } from "./workshop";

// The cord sits below the side prints. A portrait board puts the handles
// just outside the main sheet so they don't compete with its pull-down kit.
export function questCord(k: ReturnType<typeof workshop>, board: T.Group) {
  const { group, part, ball, box, ring, cylinder } = k;
  const root = group(board, 0, 0, 0.29);
  root.visible = false;
  const handles = [-1, 1].map((side) => {
    const base = group(root);
    const color = side === 1 ? teal : coral;
    const drum = group(base);
    ball(drum, wood, 0, 0, 0, 0.138, 0.138, 0.059);
    part(drum, ring, gold, 0, 0, 0.039, 0.113, 0.113, 0.118);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ball(drum, cream, 0.079 * Math.sin(a), 0.079 * Math.cos(a), 0.057, 0.016);
    }
    ball(drum, gold, 0, 0, 0.062, 0.038);
    const rope = group(base, side * 0.086, -0.056, 0.026);
    cylinder(rope, wood, 0, -0.5, 0, 0.022, 1);
    cylinder(rope, cream, -0.007, -0.5, 0.013, 0.009, 1);
    const knob = group(base);
    cylinder(knob, gold, 0, 0.184, 0, 0.058, 0.092);
    ball(knob, wood, 0, 0, 0, 0.224, 0.224, 0.068);
    part(knob, ring, gold, 0, 0, 0.039, 0.201, 0.201, 0.14);
    ball(knob, color, 0, 0, 0.06, 0.182, 0.182, 0.04);
    for (const dy of [-1, 1]) {
      box(
        knob,
        cream,
        side * 0.014,
        dy * 0.043,
        0.108,
        0.145,
        0.046,
        0.028,
        0,
        0,
        -side * dy * 0.72,
      );
    }
    ball(knob, gold, 0, -0.226, 0, 0.051);
    for (let i = -2; i <= 2; i++) {
      const thread = group(knob, 0.017 * i, -0.254, 0);
      thread.rotation.z = 0.135 * i;
      cylinder(thread, color, 0, -0.05, 0, 0.021, 0.12);
      ball(thread, gold, 0, -0.111, 0, 0.02);
    }
    return { side, base, knob, rope, drum };
  });
  let active = 0,
    hover = 0,
    drag = 0,
    last = 0,
    key = "",
    offset = 0,
    velocity = 0;
  const center = new T.Vector3();
  function hit(ray: T.Raycaster) {
    if (!root.visible) return 0;
    for (const h of handles) {
      h.knob.getWorldPosition(center);
      if (ray.ray.distanceSqToPoint(center) < 0.279 ** 2) return h.side;
    }
    return 0;
  }
  function cancel() {
    active = 0;
    drag = 0;
    hover = 0;
  }
  return {
    root,
    handles,
    hit,
    cancel,
    get held() {
      return !!active;
    },
    get shift() {
      return offset;
    },
    aim(ray?: T.Raycaster) {
      hover = ray ? hit(ray) : 0;
      return hover;
    },
    begin(ray: T.Raycaster) {
      cancel();
      active = hit(ray);
      return !!active;
    },
    move(dy: number, unit: number) {
      if (active) drag = T.MathUtils.clamp(dy / Math.max(1, unit), 0, 0.51);
    },
    release(tap: boolean) {
      const step = tap || drag >= 0.235 ? active : 0;
      cancel();
      return step;
    },
    update(
      id: string,
      enabled: boolean,
      wide: boolean,
      t: number,
      still: boolean,
    ) {
      const dt = T.MathUtils.clamp(t - last, 0, 0.05);
      last = t;
      root.visible = enabled;
      if (!enabled || id !== key) {
        cancel();
        offset = velocity = 0;
        key = id;
      }
      if (!enabled) return;
      if (active || still) {
        offset = active * drag;
        velocity = 0;
      } else {
        // Analytic damped spring independent of the display refresh rate.
        const a = offset,
          b = (velocity + 13 * a) / 22,
          decay = Math.exp(-13 * dt);
        const cos = Math.cos(22 * dt),
          sin = Math.sin(22 * dt);
        offset = decay * (a * cos + b * sin);
        velocity = 22 * decay * (b * cos - a * sin) - 13 * offset;
      }
      for (const h of handles) {
        const s = h.side,
          pull = Math.max(0, s * offset);
        const hot = hover === s && !still;
        h.base.position.set(s * (wide ? 1.35 : 0.948), -0.635, 0);
        h.base.scale.setScalar(wide ? 1 : 0.89);
        h.drum.rotation.z = -s * pull * 7;
        const length = 0.154 + pull * 0.64;
        h.rope.scale.y = length;
        h.knob.position.set(s * 0.086, -0.225 - length, 0.036);
        h.knob.rotation.z = still
          ? 0
          : s * 0.045 * Math.sin(t * 2 + s) + velocity * 0.032;
        h.knob.scale.setScalar(1 + (hot ? 0.09 : 0) + pull * 0.12);
      }
    },
  };
}
