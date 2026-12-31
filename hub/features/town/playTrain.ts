import * as T from "three";
import { workshop, cream, wood, coral, teal, gold } from "./workshop";
import type { TrainFeed, StopKey } from "../events/playStops";
type Kit = ReturnType<typeof workshop>;
const ink = "#33213b",
  jade = "#194e47",
  red = "#b33339",
  blue = "#367cc4";
const colors: Record<StopKey, string> = {
  wheel: red,
  jam: teal,
  walk: "#9361bd",
  focus: blue,
  watch: "#ab4864",
  hunt: "#3a8660",
  ama: "#d65538",
  memory: "#936494",
  lights: "#414c8c",
};
function miniature(k: Kit, parent: T.Group, key: StopKey) {
  const { part, group, ball, box, cylinder, ring, cone } = k;
  const root = group(parent),
    pivot = group(root);
  const disk = (
    g: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h = 0.064,
  ) => {
    const disk = group(g, x, y, z);
    disk.rotation.x = Math.PI / 2;
    cylinder(disk, c, 0, 0, 0, r, h);
  };
  switch (key) {
    case "wheel":
      cylinder(root, jade, 0, 0.32, -0.14, 0.084, 0.67);
      cylinder(root, gold, 0, 0.07, 0, 0.342, 0.091);
      pivot.position.y = 0.71;
      disk(pivot, jade, 0, 0, 0, 0.59, 0.16);
      part(pivot, ring, gold, 0, 0, 0.078, 0.555, 0.555, 0.172);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        disk(
          pivot,
          [coral, gold, teal, blue, "#a778c8", "#f08baa"][i],
          0.34 * Math.cos(a),
          0.34 * Math.sin(a),
          0.108,
          0.149,
        );
        ball(
          pivot,
          cream,
          0.34 * Math.cos(a),
          0.34 * Math.sin(a),
          0.148,
          0.042,
        );
      }
      disk(pivot, gold, 0, 0, 0.15, 0.129);
      part(root, cone, coral, 0, 1.243, 0.222, 0.11, 0.238, 0.093, Math.PI);
      break;
    case "jam":
      for (let i = -2; i <= 2; i++) {
        const pen = group(pivot, i * 0.118, 0.38, 0);
        pen.rotation.z = -i * 0.164;
        const hue = [red, gold, teal, blue, "#9b64ae"][i + 2];
        const h = 0.61 + 0.13 * Math.cos(i * 4);
        cylinder(pen, hue, 0, h / 2, 0, 0.084, h);
        part(pen, cone, cream, 0, h + 0.116, 0, 0.084, 0.25, 0.084);
        part(pen, cone, hue, 0, h + 0.219, 0, 0.031, 0.097, 0.031);
      }
      cylinder(root, teal, 0, 0.314, 0, 0.461, 0.59);
      cylinder(root, gold, 0, 0.601, 0, 0.483, 0.059);
      cylinder(root, cream, 0, 0.083, 0, 0.462, 0.06);
      for (let j = 0; j < 5; j++)
        ball(
          root,
          cream,
          0.103 * Math.sin(j * 1.257),
          0.32 + 0.103 * Math.cos(j * 1.257),
          0.456,
          0.077,
        );
      ball(root, coral, 0, 0.32, 0.498, 0.079);
      break;
    case "walk":
      for (const s of [-1, 1])
        box(
          root,
          wood,
          s * 0.343,
          0.47,
          0,
          0.079,
          0.944,
          0.128,
          0,
          0,
          s * 0.35,
        );
      pivot.position.y = 0.763;
      box(pivot, gold, 0, 0, 0, 1.22, 0.918, 0.104);
      box(pivot, cream, 0, 0, 0.045, 1.14, 0.834, 0.07);
      box(pivot, "#78cfc9", 0, 0, 0.091, 0.973, 0.697, 0.03);
      disk(pivot, gold, -0.225, 0.126, 0.128, 0.129);
      for (const s of [-1, 1])
        part(
          pivot,
          cone,
          s > 0 ? jade : teal,
          s * 0.19,
          -0.119,
          0.144,
          0.28,
          s > 0 ? 0.518 : 0.352,
          0.075,
        );
      box(pivot, wood, 0, -0.47, 0.13, 1.32, 0.075, 0.198);
      break;
    case "focus":
      pivot.position.y = 0.664;
      for (const s of [-1, 1]) {
        cylinder(pivot, jade, 0, s * 0.55, 0, 0.427, 0.099);
        cylinder(pivot, gold, 0, s * 0.49, 0, 0.386, 0.038);
        cylinder(pivot, gold, s * 0.329, 0, 0, 0.031, 0.94);
        part(
          pivot,
          cone,
          "#7edcd2",
          0,
          s * 0.251,
          0,
          0.294,
          0.481,
          0.294,
          s === 1 ? Math.PI : 0,
        );
      }
      box(pivot, cream, 0, 0, 0.027, 0.037, 0.28, 0.039);
      break;
    case "watch":
      box(root, jade, 0, 0.436, 0, 1.08, 0.582, 0.61);
      box(root, gold, 0, 0.128, 0, 1.14, 0.097, 0.624);
      part(
        root,
        cone,
        gold,
        0.609,
        0.461,
        0,
        0.316,
        0.487,
        0.31,
        0,
        0,
        Math.PI / 2,
      );
      for (const s of [-1, 1]) {
        const reel = group(pivot, 0.324 * s, 0.932, 0);
        disk(reel, ink, 0, 0, 0, 0.325, 0.344);
        disk(reel, gold, 0, 0, 0.17, 0.284);
        disk(reel, cream, 0, 0, 0.226, 0.068);
        for (let i = 0; i < 5; i++)
          disk(
            reel,
            ink,
            0.168 * Math.cos(i * 1.2566),
            0.168 * Math.sin(i * 1.2566),
            0.21,
            0.068,
          );
      }
      for (let j = 0; j < 4; j++)
        box(root, cream, -0.324 + j * 0.136, 0.44, 0.31, 0.05, 0.282, 0.037);
      break;
    case "hunt":
    case "memory":
      const dye = key === "hunt" ? red : "#9564ba";
      box(root, dye, 0, 0.35, 0, 1.19, 0.589, 0.75);
      pivot.position.set(0, 0.62, -0.33);
      box(pivot, dye, 0, 0.139, 0.33, 1.21, 0.291, 0.787);
      for (const s of [-1, 1]) {
        box(root, gold, s * 0.412, 0.35, 0, 0.078, 0.619, 0.785);
        box(pivot, gold, s * 0.412, 0.145, 0.33, 0.079, 0.319, 0.805);
      }
      box(root, gold, 0, 0.519, 0.41, 0.242, 0.254, 0.088);
      if (key === "hunt") {
        disk(root, ink, 0, 0.539, 0.461, 0.06);
        for (let i = 0; i < 7; i++)
          ball(
            root,
            i % 2 ? gold : cream,
            (i - 3) * 0.131,
            0.695 + 0.08 * Math.sin(i),
            0,
            0.126,
          );
      } else {
        box(root, cream, 0, 0.783, 0, 0.604, 0.48, 0.031, 0, 0, 0.16);
        for (const s of [-1, 1])
          box(
            root,
            coral,
            s * 0.049,
            0.832,
            0.021,
            0.148,
            0.217,
            0.044,
            0,
            0,
            -s * 0.72,
          );
      }
      break;
    case "ama":
      cylinder(root, gold, 0, 0.075, 0, 0.342, 0.129);
      cylinder(root, jade, 0, 0.371, 0, 0.062, 0.54);
      pivot.position.y = 0.863;
      box(pivot, coral, 0, 0, 0, 0.665, 0.794, 0.49);
      ball(pivot, coral, 0, 0.3, 0, 0.327, 0.231, 0.24);
      for (let j = 0; j < 5; j++)
        box(pivot, ink, 0, -0.117 + j * 0.101, 0.244, 0.492, 0.046, 0.045);
      for (const s of [-1, 1])
        box(root, gold, s * 0.398, 0.696, 0, 0.064, 0.553, 0.066);
      box(root, gold, 0, 0.433, 0, 0.822, 0.069, 0.067);
      break;
    case "lights":
      cylinder(root, ink, 0, 0.083, 0, 0.462, 0.135);
      for (const s of [-1, 1])
        box(root, gold, s * 0.34, 0.434, 0, 0.073, 0.671, 0.114);
      pivot.position.y = 0.766;
      box(pivot, jade, 0, 0, 0, 0.654, 0.632, 0.774);
      disk(pivot, gold, 0, 0, 0.412, 0.398, 0.112);
      disk(pivot, "#ffefa3", 0, 0, 0.488, 0.322, 0.072);
      for (const s of [-1, 1])
        box(pivot, ink, 0, s * 0.398, 0.499, 0.68, 0.053, 0.354, s * -0.35);
  }
  return {
    root,
    animate(t: number, energy: number) {
      const swing = Math.sin(t * 2.76) * energy;
      if (key === "wheel")
        pivot.rotation.z = energy * Math.sin(t * 1.78) * 1.92;
      else if (key === "watch")
        pivot.children.forEach(
          (g) => (g.rotation.z = -energy * Math.sin(t * 1.5) * 2.2),
        );
      else if (key === "memory" || key === "hunt")
        pivot.rotation.x = -energy * (0.83 + 0.368 * Math.cos(t * 2.36));
      else if (key === "focus")
        pivot.rotation.z =
          energy *
          Math.PI *
          T.MathUtils.smootherstep(Math.cos(t * 1.92), -0.54, 0.54);
      else if (key === "lights") pivot.rotation.y = swing * 0.66;
      else pivot.rotation.z = swing * 0.145;
    },
  };
}
export function trainLens(w: number, h: number) {
  const short = h < 510 && w > h;
  return {
    width: Math.max(4.62, ((short ? 5.05 : 5.85) * w) / h),
    height: short ? 2.05 : 2.22,
  };
}
export function railDistance(n: number, count: number) {
  return n - count * Math.floor(n / count + 0.5);
}
export function playTrain(parent: T.Group, keys: StopKey[]) {
  const k = workshop(),
    { root, group, box, cylinder, ring, part, ball } = k;
  root.position.z = 2.23;
  parent.add(root);
  const rail = group(root);
  box(rail, jade, 0, 0.221, 0, 14.5, 0.442, 2.82);
  box(rail, wood, 0, 0.423, 0, 14.6, 0.122, 2.9);
  box(rail, gold, 0, 0.245, 1.41, 14.5, 0.051, 0.064);
  for (let i = -17; i <= 17; i++) {
    box(
      rail,
      i % 2 ? wood : "#8a5542",
      i * 0.427,
      0.51,
      0,
      0.243,
      0.124,
      1.717,
    );
    for (const s of [-1, 1])
      ball(rail, gold, i * 0.427, 0.582, 0.741 * s, 0.042);
  }
  for (const s of [-1, 1])
    box(rail, ink, 0, 0.59, s * 0.572, 14.29, 0.098, 0.093);
  const kiosk = group(root, 0, 0, -1.337);
  box(kiosk, jade, 0, 1.044, 0, 3.18, 2.028, 0.521);
  box(kiosk, gold, 0, 2.026, 0.05, 3.34, 0.129, 0.668);
  for (const s of [-1, 1]) {
    cylinder(kiosk, wood, s * 1.47, 3, 0, 0.091, 2.15);
    for (const x of [2.22, 3.82])
      cylinder(kiosk, gold, s * 1.47, x, 0, 0.13, 0.103);
  }
  for (let i = -5; i <= 5; i++) {
    const c = i % 2 ? coral : cream;
    box(kiosk, c, i * 0.326, 4.087, 0.032, 0.337, 0.158, 1.269, 0.231);
    ball(kiosk, c, i * 0.326, 3.918, 0.609, 0.171, 0.139, 0.071);
    ball(kiosk, gold, i * 0.326, 4.042, 0.636, 0.043);
  }
  const boba = k.companion(kiosk, "#5acbfa", 0.775, 0, "Bubble");
  boba.actor.position.set(-0.88, 2.09, 0.08);
  const signal = group(kiosk, 0.95, 2.265, 0.277);
  cylinder(signal, ink, 0, 0.407, 0, 0.029, 0.862);
  ball(signal, gold, 0, 0.838, 0, 0.059);
  for (let i = 0; i < 6; i++)
    box(
      signal,
      i % 2 ? cream : red,
      -0.048 - 0.077 * i,
      0.628,
      0.046 * Math.sin(i),
      0.092,
      0.348 - i * 0.039,
      0.04,
    );
  const cars = keys.map((key, i) => {
    const body = group(root);
    const shade = group(body);
    k.shade(shade, 0, 0.592, 0, 2.89, 1.95);
    const wheels = [];
    for (const s of [-1, 1])
      for (const side of [-1, 1]) {
        const wheel = group(body, s * 0.741, 0.869, side * 0.573);
        part(wheel, ring, ink, 0, 0, 0, 0.224, 0.224, 0.68);
        for (let j = 0; j < 3; j++)
          box(
            wheel,
            coral,
            0,
            0,
            0,
            0.069,
            0.442,
            0.092,
            0,
            0,
            (j * Math.PI) / 3,
          );
        ball(wheel, gold, 0, 0, 0, 0.089);
        wheels.push(wheel);
      }
    const deck = group(body, 0, 1.145, 0);
    box(deck, ink, 0, -0.151, 0, 2.47, 0.127, 0.172);
    box(deck, colors[key], 0, 0, 0, 2.211, 0.392, 1.52);
    box(deck, cream, 0, 0.177, 0, 2.27, 0.071, 1.578);
    box(deck, gold, 0, -0.139, 0, 2.22, 0.038, 1.544);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        ball(deck, gold, s * (0.721 + 0.115 * j), 0, 0.766, 0.034);
    }
    const lamp = group(deck, 0, 0, 0.781);
    box(lamp, jade, 0, 0, 0, 0.984, 0.231, 0.064);
    for (let j = 0; j < keys.length; j++)
      ball(
        lamp,
        i === j ? gold : cream,
        (j - (keys.length - 1) / 2) * 0.099,
        0,
        0.039,
        i === j ? 0.054 : 0.026,
      );
    const prop = miniature(k, deck, key);
    prop.root.position.y = 0.228;
    return { key, body, wheels, deck, prop, lamp };
  });
  k.finish();
  let value = 0,
    from = 0,
    goal = 0,
    at = 0,
    last = -1,
    delta = 0,
    out = -1,
    epoch = 0;
  function update(d: TrainFeed, t: number, still: boolean) {
    if (last !== d.index) {
      if (last === -1) {
        value = d.index;
        epoch = t;
      }
      from = value;
      goal = value + railDistance(d.index - value, cars.length);
      at = t;
      last = d.index;
      delta = 0;
    }
    if (!d.leaving) out = -1;
    else if (out < 0) out = t;
    const depart =
      out < 0 || still ? 0 : T.MathUtils.smootherstep(t - out, 0, 0.59);
    const arrival = still ? 1 : T.MathUtils.smootherstep(t - epoch, 0, 0.69);
    const u = still ? 1 : T.MathUtils.smootherstep(t - at, 0, 0.64);
    value = T.MathUtils.lerp(from, goal, u);
    const offset =
      value + (still ? 0 : delta) + depart * 2.49 - 1.64 * (1 - arrival);
    const motion = Math.sin(Math.PI * u) + Math.sin(Math.PI * arrival);
    const time = still ? 0 : t - epoch;
    cars.forEach(({ body, wheels, deck, prop, lamp }, i) => {
      const gap = railDistance(i - offset, cars.length);
      body.visible = Math.abs(gap) < 2.9;
      if (!body.visible) return;
      const focus = 1 - T.MathUtils.smootherstep(Math.abs(gap), 0, 0.94);
      body.position.x = gap * 2.45;
      wheels.forEach((w) => (w.rotation.z = (offset * 2.45) / 0.244));
      lamp.position.z = 0.781 + 0.032 * focus;
      deck.rotation.z = motion * 0.028 * Math.sin(time * 13 + i);
      prop.root.scale.setScalar(0.78 + 0.37 * focus);
      prop.root.rotation.y = -gap * 0.28;
      prop.root.position.y = 0.228 + 0.088 * motion;
      prop.animate(time, still ? 0 : focus);
    });
    signal.rotation.z =
      0.16 +
      motion * 0.46 +
      depart * 0.86 +
      (still ? 0 : 0.08 * Math.sin(t * 3));
    boba.actor.rotation.y = 0.29 * Math.sin((offset - value) * 2);
    boba.look(0.46 - delta, -0.25);
    boba.actor.position.y = 2.09 + 0.139 * motion;
    boba.emote(d.leaving ? "happy" : motion > 0.18 ? "curious" : "idle");
    boba.signal(motion > 0.12 || depart > 0 ? 1 : 0);
    k.moves.forEach((f) => f(still ? 1 : t));
  }
  function hit(ray: T.Raycaster) {
    const first = ray.intersectObjects(
      cars.filter((c) => c.body.visible).map((c) => c.body),
      true,
    )[0];
    if (first)
      return cars.findIndex((c) => !!c.body.getObjectById(first.object.id));
    return ray.intersectObject(boba.actor, true).length ? -2 : -1;
  }
  return {
    root,
    cars,
    boba,
    update,
    hit,
    drag(n: number) {
      delta = T.MathUtils.clamp(n, -1.1, 1.1);
    },
    cancel() {
      if (delta) {
        value += delta;
        delta = 0;
        last = -2;
      }
    },
    release(d: TrainFeed, ray: T.Raycaster, dx: number, dy: number) {
      this.cancel();
      if (d.leaving) return;
      if (Math.abs(dx) > Math.max(32, Math.abs(dy)))
        d.select(d.index + (dx < 0 ? 1 : -1));
      else if (Math.hypot(dx, dy) < 9) {
        const i = hit(ray);
        if (i === d.index) d.enter();
        else if (i === -2) d.select(d.index + 1);
        else if (i >= 0) d.select(i);
      }
    },
    dispose() {
      parent.remove(root);
      k.dispose();
    },
  };
}
