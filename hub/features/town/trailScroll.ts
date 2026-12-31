import * as T from "three";
import { cream, wood, gold, teal, type workshop } from "./workshop";
import { ink } from "./arenaScore";
import type { Dispatch } from "./dispatch";

const plum = "#582f34",
  red = "#c03340";
export function trailScroll(k: ReturnType<typeof workshop>, house: T.Group) {
  const { group, part, ball, box, ring } = k;
  const pack = house.getObjectByName("Trail satchel");
  if (!(pack instanceof T.Group)) throw Error("Missing quest satchel");
  const roll = pack.getObjectByName("Trail roll")!;
  const scroll = group(k.root),
    paper = group(scroll);
  const rod = new T.CylinderGeometry(1, 1, 1, 32);
  const wheels = [-1, 1].map((s) => {
    const wheel = group(scroll);
    for (const [r, len, c] of [
      [0.095, 3.24, wood],
      [0.12, 2.99, "#ffdb91"],
    ] as const)
      part(wheel, rod, c, 0, 0, 0, r, len, r, 0, 0, Math.PI / 2);
    for (const side of [-1, 1]) {
      part(
        wheel,
        rod,
        gold,
        side * 1.533,
        0,
        0,
        0.146,
        0.082,
        0.146,
        0,
        0,
        Math.PI / 2,
      );
      ball(wheel, plum, side * 1.65, 0, 0, 0.114);
    }
    return wheel;
  });
  box(paper, "#c7793e", 0, 0, -0.026, 2.975, 2.23, 0.047);
  box(paper, "#ffe7b3", 0, 0, 0.001, 2.917, 2.23, 0.041);
  for (const side of [-1, 1]) {
    box(paper, "#b77c46", side * 1.364, 0, 0.029, 0.012, 2.2, 0.012);
    for (let i = 0; i < 13; i++)
      box(
        paper,
        "#de994c",
        side * 1.411,
        (i - 6) * 0.165,
        0.028,
        0.018,
        0.077,
        0.012,
      );
  }
  const print = group(scroll);
  const title = ink(print),
    meta = ink(print),
    read = ink(print),
    stamp = ink(print);
  function text(
    face: T.Mesh,
    x: number,
    y: number,
    w: number,
    h: number,
    z = 0.044,
  ) {
    face.position.set(x, y, z);
    face.scale.set(w, h, 1);
  }
  text(title.face, 0, 0.516, 2.52, 0.334);
  text(meta.face, 0, 0.846, 2.42, 0.203);
  text(read.face, -0.381, -0.658, 1.561, 0.269, 0.116);
  box(print, "#195d57", -0.381, -0.658, 0.064, 1.714, 0.378, 0.077);
  read.print(216, 36, [["Read quest  →", 18, 29, cream]]);
  // Little painted hills and pines flank a stitched route.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * (0.86 + i * 0.17),
        y = -0.16 + i * 0.043;
      box(print, wood, x, y, 0.037, 0.033, 0.165, 0.026);
      for (let j = 0; j < 2; j++)
        part(
          print,
          k.cone,
          i % 2 ? teal : "#327059",
          x,
          y + 0.108 + j * 0.109,
          0.046,
          0.12 - j * 0.041,
          0.23,
          0.024,
        );
    }
    ball(print, "#e0ac5a", side * 1.04, -0.234, 0.036, 0.281, 0.04, 0.012);
  }
  const route = (u: number) =>
    new T.Vector3(
      (u - 0.5) * 1.39,
      -0.025 + 0.134 * Math.sin(u * 6.28 - 0.7),
      0.046,
    );
  for (let i = 0; i <= 14; i++) {
    const p = route(i / 14);
    ball(print, "#b97942", p.x, p.y, p.z, 0.025, 0.025, 0.011);
  }
  const flowers = Array.from({ length: 7 }, (_, i) => {
    const g = group(print);
    g.position.copy(route((i + 0.5) / 7));
    g.position.y += i % 2 ? 0.124 : -0.127;
    g.position.z = 0.084;
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * 0.4;
      ball(
        g,
        i % 2 ? "#e34a58" : "#ee8239",
        0.042 * Math.sin(a),
        0.042 * Math.cos(a),
        0,
        0.032,
        0.032,
        0.018,
      );
    }
    ball(g, cream, 0, 0, 0.02, 0.03, 0.03, 0.018);
    g.visible = false;
    return g;
  });
  let path = 0,
    destination = 0;
  function walk(value: number) {
    if (open && amount === 1 && Number.isFinite(value))
      destination = T.MathUtils.clamp(value, 0, 1);
  }
  const walker = group(print);
  for (const s of [-1, 1]) {
    ball(walker, "#489754", 0.087 * s, 0.114, 0.114, 0.054, 0.058, 0.03);
    ball(walker, "#489754", 0.061 * s, -0.114, 0.085, 0.052, 0.035, 0.033);
  }
  ball(walker, plum, 0, 0, 0.05, 0.133, 0.135, 0.05);
  ball(walker, cream, 0, 0.013, 0.075, 0.116, 0.114, 0.041);
  box(walker, "#372c40", 0, 0, 0.119, 0.174, 0.111, 0.041);
  for (const s of [-1, 1])
    ball(walker, cream, 0.037 * s, 0, 0.145, 0.011, 0.025, 0.012);
  const seal = group(print, 0.887, -0.662, 0.099);
  for (const s of [-1, 1])
    box(seal, red, s * 0.106, -0.256, 0, 0.118, 0.248, 0.029, 0, 0, s * 0.32);
  const wax = group(seal);
  for (let i = 0; i < 13; i++) {
    const a = (i * 2 * Math.PI) / 13;
    ball(
      wax,
      red,
      0.265 * Math.cos(a),
      0.265 * Math.sin(a),
      0.014,
      0.082,
      0.082,
      0.055,
    );
  }
  part(wax, rod, red, 0, 0, 0.033, 0.29, 0.084, 0.29, Math.PI / 2);
  part(wax, ring, gold, 0, 0, 0.082, 0.268, 0.268, 0.138);
  wax.add(stamp.face);
  text(stamp.face, 0, 0, 0.45, 0.205, 0.097);
  const cross = group(scroll, 1.44, 0, 0.166);
  ball(cross, plum, 0, 0, 0, 0.185, 0.185, 0.076);
  for (const s of [-1, 1])
    box(cross, cream, 0, 0, 0.075, 0.21, 0.034, 0.028, 0, 0, s * 0.785);
  const marker = group(pack, 0, 0.706, 0.14);
  ball(marker, plum, 0, 0, 0, 0.211, 0.211, 0.09);
  ball(marker, gold, 0, 0, 0.055, 0.187, 0.187, 0.076);
  for (const s of [-1, 1])
    box(marker, plum, s * 0.047, 0, 0.135, 0.144, 0.038, 0.026, 0, 0, s * 0.73);
  const origin = new T.Vector3(),
    target = new T.Vector3(),
    point = new T.Vector3(),
    initial = new T.Quaternion();
  let open = false,
    amount = 0,
    quest: Dispatch | undefined,
    pulse = 0;
  marker.visible = scroll.visible = false;
  function set(next?: Dispatch) {
    if (quest?.id !== next?.id) {
      open = false;
      path = destination = amount = pulse = 0;
    } else if (quest && next && quest.pinned !== next.pinned) pulse = 1;
    quest = next;
    if (!next) {
      scroll.visible = marker.visible = false;
      roll.visible = true;
      return;
    }
    title.print(339, 45, [[next.title, 22, 37, plum]]);
    meta.print(340, 29, [
      [next.progress + "  ·  " + next.deadline, 14, 25, "#804323"],
    ]);
    stamp.print(88, 40, [
      [next.pinned ? "Unpin" : "Pin", 19, next.pinned ? 30 : 36, cream],
    ]);
  }
  function toggle() {
    if (quest) open = !open;
    if (!open) path = destination = 0;
  }
  function step(
    t: number,
    dt: number,
    still: boolean,
    near: boolean,
    camera: T.OrthographicCamera,
    w: number,
    h: number,
  ) {
    if (!near || !quest) {
      open = false;
      path = destination = amount = 0;
    }
    amount = still
      ? Number(open)
      : T.MathUtils.clamp(amount + ((open ? 1 : -1) * dt) / 780, 0, 1);
    pulse = still ? 0 : Math.max(0, pulse - dt / 480);
    marker.visible = near && !!quest && !amount;
    roll.visible = amount === 0;
    marker.position.y = 0.728 + (still ? 0 : 0.045 * Math.sin(4 * t));
    scroll.visible = amount > 0;
    if (!scroll.visible) return;
    const flight = T.MathUtils.smootherstep(amount, 0, 0.57);
    const unroll = T.MathUtils.smootherstep(amount, 0.38, 1);
    roll.getWorldPosition(origin);
    roll.getWorldQuaternion(initial);
    target
      .set(0, 0, -14)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    scroll.position.lerpVectors(origin, target, flight);
    scroll.position.y += Math.sin(flight * Math.PI) * 1.14;
    scroll.quaternion.copy(initial).slerp(camera.quaternion, flight);
    const unit = (2 * camera.right) / w;
    const size = Math.min(0.253 * w, 0.211 * h, 154);
    scroll.scale.setScalar(T.MathUtils.lerp(0.235, size * unit, flight));
    paper.scale.y = Math.max(0.001, unroll);
    wheels.forEach((wheel, i) => {
      wheel.position.y = (i ? 1 : -1) * (0.111 + unroll * 0.99);
      wheel.rotation.x = (i ? 1 : -1) * unroll * 6;
    });
    cross.position.y = wheels[1].position.y;
    cross.visible = unroll > 0.94;
    print.visible = unroll > 0.87;
    print.scale.setScalar(
      0.85 + 0.15 * T.MathUtils.smoothstep(unroll, 0.87, 1),
    );
    wax.scale.setScalar(1 - 0.21 * Math.sin(pulse * Math.PI * 2) * pulse);
    path = still
      ? destination
      : T.MathUtils.damp(path, destination, 13, dt / 1000);
    for (const [i, flower] of flowers.entries()) {
      const growth = T.MathUtils.smoothstep(path * 7 - i, 0.06, 0.87);
      flower.visible = growth > 0;
      flower.scale.setScalar(
        growth + (still ? 0 : 0.21 * Math.sin(growth * Math.PI)),
      );
      flower.rotation.z = still ? 0 : (1 - growth) * 1.8;
    }
    const moving = Math.abs(path - destination) > 0.005;
    walker.position.copy(route(path));
    walker.position.y += still
      ? 0
      : (moving ? 0.049 : 0.016) * Math.abs(Math.sin(t * (moving ? 15 : 4)));
    walker.rotation.z = still ? 0 : 0.13 * Math.sin(t * 9);
  }
  function project(
    button: HTMLElement | null,
    obj: T.Object3D,
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    width: number,
    height: number,
    visible: boolean,
  ) {
    if (!button) return;
    button.hidden = !visible;
    if (!visible) return;
    obj.getWorldPosition(point).project(camera);
    button.style.left = (1 + point.x) * 50 + "%";
    button.style.top = (1 - point.y) * 50 + "%";
    button.style.width = Math.max(44, width) + "px";
    button.style.height = Math.max(44, height) + "px";
  }
  function draw(
    stage: HTMLElement,
    t: number,
    dt: number,
    still: boolean,
    near: boolean,
    camera: T.OrthographicCamera,
    w: number,
    h: number,
  ) {
    step(t, dt, still, near, camera, w, h);
    const px = w / (2 * camera.right),
      scale = scroll.scale.x * px;
    const ready = near && amount === 1 && open;
    const track = stage.querySelector<HTMLInputElement>("[data-scroll-path]");
    project(
      stage.querySelector("[data-scroll-paper]"),
      paper,
      camera,
      w,
      h,
      scale * 3.13,
      scale * 2.48,
      scroll.visible,
    );
    project(track, paper, camera, w, h, scale * 1.55, scale * 0.586, ready);
    if (track && ready && Number(track.value) !== Math.round(destination * 100))
      track.value = String(Math.round(destination * 100));
    project(
      stage.querySelector("[data-satchel]"),
      roll,
      camera,
      w,
      h,
      px * 0.96,
      px * 1.23,
      marker.visible,
    );
    project(
      stage.querySelector("[data-scroll-read]"),
      read.face,
      camera,
      w,
      h,
      scale * 1.71,
      scale * 0.38,
      ready,
    );
    project(
      stage.querySelector("[data-scroll-pin]"),
      seal,
      camera,
      w,
      h,
      scale * 0.72,
      scale * 0.72,
      ready,
    );
    project(
      stage.querySelector("[data-scroll-close]"),
      cross,
      camera,
      w,
      h,
      scale * 0.45,
      scale * 0.45,
      ready,
    );
  }
  return {
    set,
    toggle,
    walk,
    flowers,
    walker,
    step,
    draw,
    scroll,
    marker,
    paper,
    roll,
    get opened() {
      return open;
    },
    dispose() {
      for (const f of [title, read, stamp, meta]) f.dispose();
    },
  };
}
