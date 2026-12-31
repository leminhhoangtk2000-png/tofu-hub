import * as T from "three";
import { workshop, gold, wood, cream, teal, coral } from "./workshop";
import { wheelEmblem, wheelPrinter } from "./wheelCraft";
import { slices, type WheelFeed } from "../events/wheel";
const step = (Math.PI * 2) / slices;
function shortest(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
export function wheelLens(w: number, h: number) {
  const side = w / h > 1.28;
  const width = side
    ? Math.max(8.95, (5.93 * w) / h)
    : Math.max(6.66, (4.92 * w) / Math.max(190, h - 254));
  return { width, x: side ? width * 0.13 : 0, y: 2.45 + (side ? 0.27 : 0) };
}
export function challengeWheel(parent: T.Group) {
  const k = workshop(),
    { root, group, ball, box, cylinder, part, ring, companion } = k;
  const disc = new T.CylinderGeometry(1, 1, 1, 64);
  parent.add(root);
  root.position.z = 1.86;
  const pine = "#164846",
    plum = "#482b46",
    brass = "#c77c37";
  cylinder(root, plum, 0, 0.18, 0, 3.25, 0.35, 1.28);
  cylinder(root, gold, 0, 0.36, 0, 3.22, 0.065, 1.26);
  cylinder(root, pine, 0, 0.42, 0, 3.15, 0.09, 1.22);
  for (let i = 0; i < 27; i++)
    ball(
      root,
      cream,
      3.07 * Math.cos((i * Math.PI) / 26),
      0.468,
      1.12 * Math.sin((i * Math.PI) / 26),
      0.035,
    );
  const arch = group(root, 0, 2.46, -0.51);
  part(arch, disc, wood, 0, 0, -0.2, 2.109, 0.31, 2.109, Math.PI / 2);
  part(arch, ring, gold, 0, 0, -0.02, 2.037, 2.037, 0.34);
  for (const s of [-1, 1]) {
    box(arch, pine, s * 1.48, -1.1, 0, 0.34, 2, 0.28, 0, 0, -s * 0.36);
    cylinder(arch, brass, s * 2.34, -1.29, -0.15, 0.087, 1.6);
    ball(arch, gold, s * 2.34, -0.39, -0.15, 0.143);
    for (let j = 0; j < 4; j++) {
      const branch = group(arch, s * 1.91, -0.41 + j * 0.45, -0.24);
      branch.rotation.z = s * (j * 0.19 - 0.34);
      ball(
        branch,
        j % 2 ? teal : pine,
        s * 0.187,
        0.144,
        0,
        0.394,
        0.161,
        0.12,
      );
      ball(branch, cream, s * 0.405, 0.162, 0.032, 0.047);
    }
  }
  const wheel = group(root, 0, 2.46, -0.16);
  part(wheel, disc, pine, 0, 0, 0, 1.953, 0.215, 1.953, Math.PI / 2);
  part(wheel, ring, gold, 0, 0, 0.129, 1.85, 1.85, 0.23);
  const dyes = [
    "#cd4946",
    "#e68f2c",
    "#36876e",
    "#377fa5",
    "#8261ae",
    "#d55581",
  ];
  const shape = new T.Shape();
  shape.moveTo(0, 0);
  const startAngle = Math.PI / 2 - step / 2 + 0.015;
  shape.lineTo(1.745 * Math.cos(startAngle), 1.745 * Math.sin(startAngle));
  shape.absarc(
    0,
    0,
    1.745,
    Math.PI / 2 - step / 2 + 0.015,
    Math.PI / 2 + step / 2 - 0.015,
    false,
  );
  shape.closePath();
  const wedge = new T.ExtrudeGeometry(shape, {
    depth: 0.044,
    bevelThickness: 0.023,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 16,
  });
  const cards = dyes.map((dye, i) => {
    const petal = group(wheel);
    petal.rotation.z = -step * i;
    part(petal, wedge, dye, 0, 0, 0.138, 1);
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.1;
      ball(
        petal,
        cream,
        1.64 * Math.sin(a),
        1.64 * Math.cos(a),
        0.209,
        0.031,
        0.031,
        0.014,
      );
    }
    for (const side of [-1, 1]) {
      const seam = group(petal);
      seam.rotation.z = side * (step / 2 - 0.056);
      box(seam, gold, 0, 1.102, 0.209, 0.016, 1.021, 0.013);
      box(seam, cream, 0, 1.547, 0.224, 0.078, 0.078, 0.022, 0, 0, Math.PI / 4);
    }
    const badge = group(petal, 0, 1.117, 0.263);
    part(badge, disc, brass, 0, 0, 0, 0.432, 0.113, 0.432, Math.PI / 2);
    part(badge, disc, cream, 0, 0, 0.066, 0.39, 0.054, 0.39, Math.PI / 2);
    part(badge, ring, gold, 0, 0, 0.093, 0.359, 0.359, 0.073);
    const lamp = group(badge);
    part(lamp, ring, "#fffbb3", 0, 0, 0.081, 0.47, 0.47, 0.125);
    const emblem = wheelEmblem(k, badge, i);
    const number = group(badge);
    const peg = group(petal);
    peg.rotation.z = step / 2;
    part(peg, disc, brass, 0, 1.783, 0.217, 0.064, 0.258, 0.064, Math.PI / 2);
    ball(peg, cream, 0, 1.783, 0.35, 0.066, 0.066, 0.039);
    const bars = [
      [0, 0.201, 0],
      [0.117, 0.1, 1],
      [0.117, -0.1, 1],
      [0, -0.201, 0],
      [-0.117, -0.1, 1],
      [-0.117, 0.1, 1],
      [0, 0, 0],
    ];
    for (const j of ["12", "01643", "01623", "5612", "05623", "056234"][i]) {
      const [x, y, v] = bars[+j];
      box(
        number,
        plum,
        x - (i === 0 ? 0.117 : 0),
        y,
        0.11,
        v ? 0.068 : 0.252,
        v ? 0.2 : 0.062,
        0.045,
      );
    }
    // The pin belongs to the saved choice, even when the player browses other wedges.
    const pin = group(petal, 0.39, 1.36, 0.42);
    for (const s of [-1, 1])
      box(
        pin,
        coral,
        s * 0.062,
        -0.152,
        0,
        0.105,
        0.236,
        0.043,
        0,
        0,
        s * 0.245,
      );
    part(pin, disc, gold, 0, 0, 0.015, 0.177, 0.078, 0.177, Math.PI / 2);
    part(pin, disc, pine, 0, 0, 0.069, 0.141, 0.055, 0.141, Math.PI / 2);
    box(pin, cream, -0.046, -0.027, 0.102, 0.045, 0.096, 0.02, 0, 0, 0.782);
    box(pin, cream, 0.035, 0.002, 0.102, 0.045, 0.178, 0.02, 0, 0, -0.64);
    return { petal, badge, lamp, number, emblem, pin };
  });
  const lights = Array.from({ length: 36 }, (_, i) => {
    const a = (i * Math.PI) / 18;
    const bulb = group(arch, 1.991 * Math.sin(a), 1.991 * Math.cos(a), 0.525);
    ball(bulb, i % 2 ? cream : gold, 0, 0, 0, 0.068);
    return bulb;
  });
  const hub = group(wheel, 0, 0, 0.234);
  part(hub, disc, gold, 0, 0, 0, 0.51, 0.22, 0.51, Math.PI / 2);
  ball(hub, pine, 0, 0, 0.107, 0.435, 0.435, 0.105);
  ball(hub, cream, 0, -0.065, 0.212, 0.184, 0.146, 0.039);
  for (let i = -1; i <= 1; i++)
    ball(
      hub,
      cream,
      0.16 * i,
      0.161 - 0.052 * Math.abs(i),
      0.207,
      0.066,
      0.086,
      0.034,
    );
  const printer = wheelPrinter(k, root);
  const tick = group(root, 0, 4.497, 0.37);
  part(tick, k.cone, coral, 0, -0.237, 0, 0.187, 0.454, 0.14, Math.PI);
  ball(tick, gold, 0, 0, 0, 0.19, 0.19, 0.105);
  ball(tick, cream, 0, 0, 0.091, 0.097, 0.097, 0.043);
  const pals = [-1, 1].map((s, i) => {
    const pet = companion(
      root,
      i ? "#805fc1" : "#53bdf5",
      0.79,
      i * 0.43,
      i ? "Lunar" : "Bubble",
    );
    pet.actor.position.set(s * 2.38, 0.48, 0.45);
    k.shade(root, s * 2.38, 0.472, 0.45, 1.65, 1.13);
    return pet;
  });
  const sparkles = Array.from({ length: 14 }, (_, i) => {
    const star = group(root);
    for (const angle of [0, Math.PI / 2])
      box(
        star,
        i % 2 ? cream : gold,
        0,
        0,
        0,
        0.038,
        0.194,
        0.045,
        0,
        0,
        angle,
      );
    return star;
  });
  const bells = [-1, 1].map((s) => {
    const hanger = group(arch, 2.45 * s, 1.724, 0);
    // A curved chain runs from the frame to the bell pivot.
    for (let j = 0; j <= 14; j++) {
      const u = j / 14;
      ball(
        arch,
        j % 2 ? cream : gold,
        s * (1.32 + 1.13 * u),
        1.626 + 0.098 * u - 0.206 * Math.sin(Math.PI * u),
        0,
        0.046,
      );
    }
    for (let j = 0; j < 3; j++) {
      const x = 1.574 + 0.32 * j;
      part(
        arch,
        k.cone,
        j === 1 ? teal : coral,
        s * x,
        1.374,
        0,
        0.128,
        0.276,
        0.061,
        Math.PI,
      );
    }
    ball(arch, gold, 2.45 * s, 1.735, 0, 0.077);
    cylinder(arch, wood, 2.45 * s, 0.624, -0.129, 0.052, 2.22);
    part(hanger, k.cone, coral, 0, -0.143, 0, 0.214, 0.337);
    cylinder(hanger, gold, 0, -0.293, 0, 0.216, 0.049);
    ball(hanger, cream, 0, -0.334, 0, 0.071);
    return hanger;
  });
  k.finish();
  let last = "",
    from = 0,
    to = 0,
    at = 0,
    span = 0,
    down: number | undefined,
    offset = 0,
    drag = 0;
  let sampledAt = 0,
    velocity = 0,
    impulse = 0,
    previous = 0;
  let savedChoice: number | undefined,
    stampAt = -10;
  function update(d: WheelFeed, t: number, still: boolean) {
    if (d.choice !== savedChoice) {
      savedChoice = d.choice;
      stampAt = t;
    }
    const picked = d.decision?.pick;
    const goal = picked ?? d.index;
    const key = [d.id, goal, d.decision?.at].join("/");
    if (last !== key) {
      down = undefined;
      from = wheel.rotation.z;
      const spin = picked != null;
      const direction = impulse < 0 ? -1 : 1;
      const power = Math.min(1, Math.abs(impulse) / 15);
      to =
        from +
        shortest(goal * step - from) +
        (spin ? direction * (2 + Math.round(power * 2)) * 2 * Math.PI : 0);
      span = spin ? 2.48 + 0.53 * power : 0.49;
      impulse = 0;
      at = t;
      // Resize can recreate the WebGL scene while the same ticket stays mounted.
      if (d.reel) {
        const saved = d.reel.current;
        if (spin && saved?.key === key) {
          ({ from, to, span, at } = saved);
          if (saved.finished) at = t - span - 2;
        } else {
          d.reel.current = spin
            ? { key, from, to, span, at, finished: false }
            : null;
        }
      }
      last = key;
    }
    if (d.reel?.current && (still || d.enlarged || t - at > span + 1.28)) {
      d.reel.current.finished = true;
      if (still || d.enlarged) at = t - span - 2;
    }
    const f = still ? 1 : T.MathUtils.clamp((t - at) / span, 0, 1);
    const spinning = picked != null && f < 1;
    if (down === undefined)
      wheel.rotation.z = T.MathUtils.lerp(
        from,
        to,
        spinning ? 1 - Math.pow(1 - f, 3) : T.MathUtils.smootherstep(f, 0, 1),
      );
    const theta = wheel.rotation.z;
    const settle =
      still || picked == null
        ? 0
        : T.MathUtils.clamp((t - at - span) / 1.28, 0, 1);
    const joy = Math.sin(settle * Math.PI);
    printer.update(d, t, still, t - at - span);
    const dir = Math.sign(theta - previous) || 1;
    previous = theta;
    const gap = (shortest((theta - step / 2) * slices) * dir) / slices;
    // The pawl deflects on the approach to a peg and springs back after it passes.
    tick.rotation.z = still
      ? 0
      : -dir *
        (gap <= 0
          ? 0.55 * T.MathUtils.smootherstep(gap, -0.34, 0)
          : 0.55 * Math.exp(-gap * 14) * Math.cos(gap * 25));
    bells.forEach(
      (bell, i) =>
        (bell.rotation.z = still
          ? 0
          : joy * 0.43 * Math.sin(settle * 19 + i) +
            0.046 * Math.sin(t * 2 + i)),
    );
    hub.position.z = 0.234 - (down !== undefined ? 0.067 : 0);
    hub.rotation.z = -theta;
    cards.forEach(({ badge, petal, lamp, number, emblem, pin }, i) => {
      pin.visible = !d.decision && d.choice === i;
      if (pin.visible) {
        const press = still
          ? 1
          : T.MathUtils.smootherstep(t - stampAt, 0, 0.47);
        pin.rotation.z = -theta - petal.rotation.z;
        pin.position.z = 0.41 + 0.54 * (1 - press);
        pin.scale.setScalar(1 + 0.42 * Math.sin(press * Math.PI));
      }
      number.visible = d.id !== "preview";
      emblem.visible = !number.visible;
      badge.rotation.z = -theta - petal.rotation.z;
      const active =
        Math.abs(shortest(theta - i * step)) < step * 0.49 && picked !== null;
      lamp.visible = active;
      badge.position.z = 0.263 + (active ? 0.096 : 0);
      badge.scale.setScalar(active ? 1.125 + joy * 0.1 : 1);
    });
    lights.forEach((b, i) =>
      b.scale.setScalar(
        still ? 1 : 0.85 + 0.32 * Math.cos(i * 0.524 - t * (spinning ? 12 : 2)),
      ),
    );
    pals.forEach((pet, i) => {
      const s = i ? 1 : -1,
        hop = i ? joy : Math.abs(Math.sin(settle * Math.PI * 2));
      pet.actor.rotation.set(-0.12 * hop, -s * 0.48, 0.13 * s * hop);
      pet.actor.position.y = 0.48 + 0.31 * hop;
      const peek = still ? 0 : Math.sin(theta * 3) * 0.21;
      pet.look(
        -s * 0.72 + peek,
        printer.paper.visible ? -0.11 : 0.12 + 0.078 * Math.cos(theta),
      );
      if (spinning) {
        const anticipation = Math.sin(Math.PI * f);
        pet.actor.position.x = s * (2.38 - 0.086 * anticipation);
        pet.actor.rotation.z +=
          s * anticipation * (0.14 + 0.072 * Math.sin(t * 9 + i));
      } else pet.actor.position.x = s * 2.38;
      if (!still && down !== undefined) pet.actor.rotation.z += peek * 0.57;
      pet.signal(joy > 0.1 ? -s : 0);
      pet.emote(
        spinning ? "curious" : joy > 0.1 ? (i ? "sing" : "dance") : "idle",
      );
    });
    sparkles.forEach((star, i) => {
      const a = (i * Math.PI) / 7;
      star.visible = joy > 0.001;
      star.scale.setScalar(joy);
      star.position.set(
        Math.sin(a) * (1.51 + 0.97 * settle),
        2.46 + Math.cos(a) * (1.51 + 0.97 * settle),
        0.618,
      );
      star.rotation.z = a + settle * 2;
    });
    k.moves.forEach((fn) => fn(still ? 1 : t));
  }
  function point(ray: T.Raycaster) {
    const r = ray.ray
      .clone()
      .applyMatrix4(new T.Matrix4().copy(root.matrixWorld).invert());
    const v = r.intersectPlane(
      new T.Plane(new T.Vector3(0, 0, 1), -0.2),
      new T.Vector3(),
    );
    if (v) v.y -= 2.46;
    return v;
  }
  function begin(ray: T.Raycaster, time = 0) {
    const v = point(ray);
    if (!v || Math.hypot(v.x, v.y) > 2.1) return;
    down = Math.atan2(v.x, v.y);
    sampledAt = time;
    velocity = 0;
    offset = wheel.rotation.z;
    drag = 0;
  }
  function move(ray: T.Raycaster, time = 0) {
    if (down === undefined) return;
    const v = point(ray);
    if (!v || Math.hypot(v.x, v.y) < 0.36) return;
    const next = Math.atan2(v.x, v.y),
      delta = shortest(down - next);
    down = next;
    drag += delta;
    const dt = (time - sampledAt) / 1000;
    if (dt > 0 && Math.abs(delta) > 0.0001) {
      velocity = T.MathUtils.lerp(velocity, delta / dt, Math.min(1, dt * 38));
      sampledAt = time;
    }
    wheel.rotation.z = offset + drag;
  }
  function cancel() {
    if (down !== undefined) last = "";
    down = undefined;
  }
  function release(
    ray: T.Raycaster,
    tap: boolean,
    d: WheelFeed,
    time = 0,
    still = false,
  ) {
    if (d.decision && tap && printer.hit(ray)) d.inspect?.();
    const v = point(ray);
    if (d.decision || !v) {
      cancel();
      return;
    }
    if (down === undefined) {
      if (tap)
        pals.forEach(({ actor }, i) => {
          if (ray.intersectObject(actor, true).length)
            d.choose((d.index + (i ? 1 : -1) + slices) % slices);
        });
      return;
    }
    if (tap && d.launch && Math.hypot(v.x, v.y) < 0.48) {
      cancel();
      d.launch(d.index);
      return;
    }
    if (!tap) move(ray, time);
    const speed =
      time - sampledAt > 122 ? 0 : T.MathUtils.clamp(velocity, -18, 18);
    if (
      d.launch &&
      !tap &&
      !still &&
      Math.abs(drag) > 1.46 &&
      Math.abs(speed) > 3.1
    ) {
      const landing = Math.round((wheel.rotation.z + speed * 0.29) / step);
      cancel();
      impulse = speed;
      d.launch(((landing % slices) + slices) % slices);
      return;
    }
    const angle = wheel.rotation.z + (tap ? Math.atan2(v.x, v.y) : 0);
    const index =
      tap && Math.hypot(v.x, v.y) < 0.46
        ? d.index + 1
        : Math.round(angle / step);
    cancel();
    d.choose(((index % slices) + slices) % slices);
  }
  return {
    root,
    wheel,
    cards,
    tick,
    sparkles,
    printer,
    update,
    begin,
    move,
    release,
    cancel,
    get held() {
      return down !== undefined;
    },
    dispose() {
      printer.dispose();
      parent.remove(root);
      k.dispose();
    },
  };
}
