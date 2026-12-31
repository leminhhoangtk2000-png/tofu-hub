import { admitOne, cinemaSet, projectorLight } from "./screening";
import * as T from "three";
import { workshop, cream, teal, coral, wood, gold } from "./workshop";
import { costume } from "./cast";
export function projector(parent: T.Group) {
  const k = workshop(),
    { root, group, box, ball, cylinder, part, ring, companion } = k;
  parent.add(root);
  const ink = "#352644";
  root.position.z = 1.26;
  cylinder(root, wood, 0, 0.32, 0, 2.69, 0.64, 1.57);
  cylinder(root, gold, 0, 0.65, 0, 2.7, 0.068, 1.59);
  cylinder(root, ink, 0, 0.71, 0, 2.62, 0.08, 1.51);
  const set = cinemaSet(k);
  const casework = group(root, -0.69, 0.78, 0);
  box(casework, teal, 0, 0.82, 0, 2.52, 1.72, 1.22);
  box(casework, gold, 0, 0.85, 0.625, 2.33, 1.5, 0.06);
  box(casework, ink, 0, 0.85, 0.672, 2.25, 1.43, 0.051);
  box(casework, wood, 0, 0.347, 0.706, 1.71, 0.24, 0.05);
  box(casework, "#201930", 0, 0.366, 0.741, 1.6, 0.113, 0.035);
  const reels = [-1, 1].map((s) => {
    const wheel = group(casework, s * 0.68, 2.12, 0.12);
    const face = group(wheel);
    face.rotation.x = Math.PI / 2;
    cylinder(face, ink, 0, 0, 0, 0.643, 0.47);
    cylinder(face, gold, 0, 0.256, 0, 0.659, 0.07);
    cylinder(face, coral, 0, 0.306, 0, 0.57, 0.06);
    cylinder(face, cream, 0, 0.36, 0, 0.105, 0.062);
    for (let i = 0; i < 6; i++)
      ball(
        wheel,
        ink,
        0.382 * Math.sin((i * Math.PI) / 3),
        0.382 * Math.cos((i * Math.PI) / 3),
        0.351,
        0.126,
        0.126,
        0.024,
      );
    part(wheel, ring, gold, 0, 0, 0.357, 0.519, 0.519, 0.197);
    part(wheel, ring, wood, 0, 0, 0.36, 0.17, 0.17, 0.2);
    for (let j = 0; j < 6; j++) {
      const a = ((j + 0.5) * Math.PI) / 3;
      ball(
        wheel,
        gold,
        0.354 * Math.sin(a),
        0.354 * Math.cos(a),
        0.351,
        0.037,
        0.037,
        0.033,
      );
    }
    return wheel;
  });
  const lens = group(casework, 0, 1, 0.752);
  part(lens, ring, gold, 0, 0, 0.045, 0.48, 0.48, 0.41);
  ball(lens, "#4d87a3", 0, 0, 0.06, 0.431, 0.431, 0.199);
  ball(lens, cream, -0.19, 0.16, 0.234, 0.082);
  const light = projectorLight(lens);
  part(lens, ring, teal, 0, 0, 0.182, 0.339, 0.339, 0.235);
  ball(lens, "#253057", 0, 0, 0.202, 0.287, 0.287, 0.061);
  ball(lens, cream, 0.091, 0.086, 0.265, 0.043);
  const beam = group(lens);
  ball(beam, cream, 0, 0, 0.192, 0.43, 0.43, 0.213);
  for (let i = 0; i < 4; i++)
    box(casework, teal, -0.87, 0.78 + i * 0.151, 0.714, 0.241, 0.069, 0.038);
  ball(casework, coral, 0.849, 1, 0.72, 0.141);
  const ticket = admitOne(k, casework);
  const latch = group(casework, 0, 0.366, 0.746);
  box(latch, gold, 0, 0, 0, 1.84, 0.232, 0.032);
  box(latch, "#190e23", 0, 0, 0.026, 1.64, 0.117, 0.018);
  const readyLight = group(latch);
  box(readyLight, cream, 0, 0.081, 0.039, 1.54, 0.036, 0.022);
  const arrow = group(casework, 0.964, 0.374, 0.799);
  for (const s of [-1, 1])
    box(arrow, cream, 0, 0.059 * s, 0, 0.185, 0.06, 0.049, 0, 0, s * 0.76);
  const confetti = Array.from({ length: 13 }, (_, i) => {
    const spark = group(lens);
    box(spark, i % 2 ? cream : gold, 0, 0, 0, 0.026, 0.186, 0.032);
    box(spark, cream, 0, 0, 0, 0.093, 0.032, 0.031);
    return spark;
  });
  const c = costume("Bubble");
  const boba = companion(root, c.color, 1.02, 2, c.shell);
  boba.actor.position.set(1.39, 0.76, 0.04);
  const plaque = group(root, 0, 0.32, 1.62);
  box(plaque, wood, 0, 0, 0, 2.38, 0.573, 0.107);
  box(plaque, gold, 0, 0, 0.065, 2.32, 0.517, 0.06);
  box(plaque, "#194d48", 0, 0, 0.103, 2.265, 0.465, 0.032);
  for (const sign of [-1, 1])
    ball(plaque, gold, sign * 1.036, 0, 0.125, 0.044, 0.044, 0.025);
  k.finish();
  const place = new T.Vector3();
  function present(
    button: HTMLElement | undefined,
    camera: T.OrthographicCamera,
    w: number,
    h: number,
  ) {
    plaque.visible = !!button && h >= 540 && active;
    if (!plaque.visible || !button) {
      button?.removeAttribute("data-mounted");
      return;
    }
    plaque.getWorldPosition(place).project(camera);
    button.setAttribute("data-mounted", "");
    button.style.left = (place.x + 1) * w * 0.5 + "px";
    button.style.top = (1 - place.y) * h * 0.5 + "px";
    button.style.setProperty(
      "--admit-size",
      (1.88 * w) / (2 * camera.right) + "px",
    );
  }
  const home = new T.Vector3(1.7, 0.481, 1.13),
    slot = new T.Vector3(0, 0.366, 0.827);
  const plane = new T.Plane(new T.Vector3(0, 0, 1), -home.z);
  const localRay = new T.Ray(),
    inverse = new T.Matrix4();
  const point = new T.Vector3(),
    anchor = new T.Vector3(),
    from = home.clone(),
    aim = home.clone();
  let started = -1,
    returnAt = -1,
    munch = -10,
    last = 0,
    held = false,
    hover = false,
    active = true,
    sliding = false,
    atSlot = false,
    waiting = false,
    zoom = 0;
  ticket.position.copy(home);
  const ease = T.MathUtils.smootherstep;
  function project(ray: T.Raycaster) {
    casework.updateWorldMatrix(true, false);
    localRay
      .copy(ray.ray)
      .applyMatrix4(inverse.copy(casework.matrixWorld).invert());
    return localRay.intersectPlane(plane, point);
  }
  function hit(ray: T.Raycaster) {
    if (active && ticket.visible && ray.intersectObject(ticket, true).length)
      return "ticket";
    if (
      ray.intersectObject(set.tub, true).length ||
      ray.intersectObject(boba.actor, true).length
    )
      return "pop";
    return "";
  }
  function cancel() {
    if (!held) return;
    held = atSlot = false;
    from.copy(aim);
    returnAt = last;
  }
  function pull(ray: T.Raycaster) {
    if (!held || !project(ray)) return false;
    aim.copy(home).add(point).sub(anchor);
    aim.x = T.MathUtils.clamp(aim.x, -0.86, 2.9);
    aim.y = T.MathUtils.clamp(aim.y, -0.12, 1.7);
    atSlot = Math.abs(aim.x) < 0.58 && Math.abs(aim.y - slot.y) < 0.43;
    if (atSlot) {
      aim.lerp(slot, 0.77);
      aim.z = 1.114;
    }
    return atSlot;
  }
  function begin(ray: T.Raycaster) {
    cancel();
    if (hit(ray) !== "ticket" || !project(ray)) return false;
    anchor.copy(point).add(home).sub(ticket.position);
    aim.copy(ticket.position);
    held = true;
    returnAt = -1;
    return true;
  }
  function release(ray: T.Raycaster, tap: boolean) {
    if (!held) return false;
    const accept = (pull(ray) || tap) && active;
    cancel();
    return accept;
  }
  return {
    root,
    present,
    plaque,
    reels,
    ticket,
    beam,
    light,
    casework,
    latch,
    set,
    boba,
    hit,
    begin,
    pull,
    cancel,
    release,
    get held() {
      return held;
    },
    get atSlot() {
      return atSlot;
    },
    get zoom() {
      return zoom;
    },
    hover(ray?: T.Raycaster) {
      hover = !!ray && hit(ray) === "ticket";
    },
    pop() {
      munch = last;
    },
    update(
      playing: boolean,
      t: number,
      reduced: boolean,
      ready = true,
      pending = false,
    ) {
      last = t;
      active = ready && !pending && !playing;
      if (!active) cancel();
      if (!playing) started = -1;
      else if (started < 0) {
        started = t;
        from.copy(ticket.position);
        sliding = waiting;
        returnAt = -1;
      }
      if (waiting && !pending && !playing) {
        from.copy(ticket.position);
        returnAt = t;
      }
      waiting = pending;
      const age = playing ? t - started : 0;
      const line = playing
        ? reduced
          ? 1
          : ease(age, 0, sliding ? 0.11 : 0.36)
        : 0;
      const feed = playing
        ? reduced
          ? 1
          : ease(age, sliding ? 0.11 : 0.36, 0.68)
        : 0;
      zoom = reduced ? 0 : ease(age, 0.64, 1.29);
      const time = reduced ? 0 : t;
      const rewind =
        returnAt >= 0 && !reduced ? 1 - ease(t - returnAt, 0, 0.29) : 0;
      const lift = hover && active && !reduced ? 0.075 : 0;
      if (playing) {
        ticket.position.lerpVectors(from, slot, line);
        ticket.position.y += 0.085 * Math.sin(Math.PI * line);
        ticket.position.z -= feed * 0.38;
      } else if (pending) ticket.position.copy(slot);
      else if (held) ticket.position.copy(aim);
      else {
        ticket.position.lerpVectors(home, from, rewind);
        ticket.position.y += lift;
      }
      const flat = playing
        ? sliding
          ? 1
          : line
        : pending
          ? 1
          : atSlot
            ? 0.54
            : held
              ? 0.27
              : 0;
      ticket.rotation.set(
        -0.176 - 1.395 * flat,
        0.023 * (1 - flat),
        0.071 * (1 - flat),
      );
      ticket.visible = ready && feed < 1;
      plaque.visible = active;
      arrow.visible = ready && !playing && !pending && !atSlot;
      arrow.position.x = 1.072 + 0.057 * Math.cos(time * 4);
      readyLight.visible = atSlot || pending || playing;
      beam.visible = feed > 0.7;
      const power = reduced ? 0 : ease(age, 0.53, 0.89);
      light.update(power);
      beam.scale.setScalar(1 + 0.29 * power);
      const spin = reduced
        ? 0
        : playing
          ? age * age * 5.3
          : held
            ? 0.19 * (home.x - aim.x)
            : 0;
      reels.forEach((r, i) => (r.rotation.z = (i ? 1 : -1) * (0.3 + spin)));
      const popAge = t - munch;
      const hop = reduced ? 0 : Math.sin(Math.PI * ease(popAge, 0, 0.59));
      boba.actor.rotation.y = -0.44 + 0.53 * feed + 0.79 * hop;
      boba.actor.position.y = 1.302 + hop * 0.21;
      boba.actor.rotation.z = held ? 0.12 : hop * -0.15;
      boba.look(hop > 0.1 ? 0.7 : playing ? 0 : -0.69, playing ? 0.03 : -0.23);
      boba.signal(held ? -1 : hop > 0.1 ? 1 : 0);
      boba.emote(
        playing || hop > 0.1 || atSlot ? "happy" : hover ? "curious" : "idle",
      );
      set.update(time, popAge, reduced);
      confetti.forEach((spark, i) => {
        spark.visible = power > 0;
        const a = i * 2.4 + age * 0.35;
        const r = 0.4 + power * (0.47 + (i % 5) * 0.32);
        spark.position.set(
          r * Math.sin(a),
          r * Math.cos(a),
          0.37 + power * (i % 4) * 0.61,
        );
        spark.scale.setScalar(power * (0.74 + 0.23 * Math.sin(i + age * 9)));
      });
      k.moves.forEach((fn) => fn(time));
    },
    dispose() {
      parent.remove(root);
      light.dispose();
      k.dispose();
    },
  };
}
