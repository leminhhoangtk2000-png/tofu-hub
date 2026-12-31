import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
const ruby = "#ad183a",
  rose = "#eb3a42",
  dark = "#69132b";

// The signet and the imprint share Yuki's ears. Keep the metal die separate
// from the wax so that a cancelled gesture never appears to mark the page.
export function rabbitSeal(k: Kit, ribbon: T.Group) {
  const { group, ball, part, ring, box } = k;
  const wax = group(ribbon, 0, 0, 0.063);
  for (let i = 0; i < 15; i++) {
    const angle = (i * Math.PI * 2) / 15;
    const r = 0.084 + 0.008 * Math.sin(7 * i);
    ball(
      wax,
      i % 3 ? ruby : rose,
      r * Math.sin(angle),
      r * Math.cos(angle),
      0,
      0.032 + 0.009 * Math.cos(i * 3),
      0.039,
      0.016,
    );
  }
  ball(wax, dark, 0, 0, 0.008, 0.104, 0.104, 0.018);
  ball(wax, rose, 0, 0, 0.017, 0.097, 0.097, 0.018);
  part(wax, ring, gold, 0, 0, 0.032, 0.085, 0.085, 0.062);
  ball(wax, ruby, 0, 0, 0.031, 0.079, 0.079, 0.01);
  for (const s of [-1, 1]) {
    part(
      wax,
      k.sphere,
      cream,
      s * 0.022,
      0.035,
      0.045,
      0.012,
      0.032,
      0.008,
      0,
      0,
      -s * 0.22,
    );
  }
  ball(wax, cream, 0, -0.014, 0.047, 0.052, 0.039, 0.009);
  ball(wax, dark, 0, -0.016, 0.055, 0.039, 0.023, 0.005);
  for (const s of [-1, 1])
    ball(wax, cream, s * 0.014, -0.016, 0.06, 0.0048, 0.009, 0.003);
  const sparks = Array.from({ length: 7 }, (_, i) => {
    const g = group(ribbon);
    box(g, i % 2 ? gold : cream, 0, 0, 0, 0.018, 0.018, 0.009, 0, 0, 0.785);
    return g;
  });
  function update(knot: number, age: number, still: boolean) {
    wax.visible = knot > 0;
    const press = T.MathUtils.smootherstep(knot, 0, 0.78);
    wax.scale.setScalar(
      Math.max(0.001, press + 0.14 * Math.sin(press * Math.PI)),
    );
    wax.rotation.z = 0.14 - (1 - press) * 0.62;
    const burst = T.MathUtils.clamp((age - 0.12) / 0.54, 0, 1);
    sparks.forEach((g, i) => {
      g.visible = !still && burst > 0 && burst < 1;
      if (!g.visible) return;
      const a = (i * Math.PI * 2) / 7,
        r = 0.096 + 0.115 * (1 - (1 - burst) ** 2);
      g.position.set(
        Math.sin(a) * r,
        Math.cos(a) * r - 0.034 * burst * burst,
        0.14,
      );
      g.rotation.z = burst * 2;
      g.scale.setScalar(1.36 * Math.sin(Math.PI * burst));
    });
  }
  return { wax, update };
}
export function stampModel(k: Kit, g: T.Group) {
  const { ball, cylinder, box } = k;
  cylinder(g, dark, 0, -9, 0, 15, 6);
  cylinder(g, gold, 0, -13, 0, 16.5, 3);
  cylinder(g, gold, 0, -6, 0, 12, 2);
  cylinder(g, wood, 0, -1, 0, 6, 9);
  ball(g, ruby, 0, 9, 0, 11, 12, 11);
  ball(g, rose, -3, 13, 7, 5, 4, 3);
  for (const s of [-1, 1]) ball(g, cream, s * 4, 18, 0, 3.4, 7, 3.4);
  box(g, dark, 0, 9, 10, 14, 9, 4);
  for (const s of [-1, 1]) ball(g, cream, s * 3, 9, 12, 1.35, 2.6, 1);
  cylinder(g, gold, 0, 1, 0, 8, 3);
}

export function stampDrag() {
  let id = -1,
    x = 0,
    y = 0,
    dragged = false;
  const point = new T.Vector2(),
    target = new T.Vector2();
  function move(pointer: number, a: number, b: number) {
    if (id !== pointer || id < 0) return;
    dragged ||= Math.hypot(a - x, b - y) >= 8;
    point.set(a, b);
  }
  function cancel() {
    id = -1;
    dragged = false;
  }
  function near() {
    return point.distanceTo(target) <= 42;
  }
  return {
    target,
    point,
    near,
    cancel,
    get active() {
      return dragged;
    },
    get pointer() {
      return id;
    },
    begin(pointer: number, a: number, b: number) {
      if (id >= 0) return false;
      id = pointer;
      x = a;
      y = b;
      dragged = false;
      point.set(x, y);
      return true;
    },
    move,
    end(pointer: number, a: number, b: number) {
      if (id !== pointer || id < 0) return "ignore";
      move(pointer, a, b);
      const result = !dragged ? "tap" : near() ? "seal" : "miss";
      cancel();
      return result;
    },
  };
}

export function signet(k: Kit, rig: T.Group) {
  const drag = stampDrag(),
    goal = k.group(rig);
  const aim = new T.Vector3();
  k.part(goal, k.ring, gold, 0, 0, 0, 31, 31, 13);
  for (const s of [-1, 1])
    for (const j of [-1, 1]) k.ball(goal, cream, 24 * s, 24 * j, 0, 3);
  goal.visible = false;
  let button: HTMLElement | undefined,
    block = false,
    wasPinned = false,
    start = -10,
    fromDrag = false;
  const viewport = new T.Vector2();
  let surface: HTMLCanvasElement | undefined;
  function down(e: PointerEvent) {
    if (!button || !e.isPrimary || e.button !== 0) return;
    if (!drag.begin(e.pointerId, e.clientX, e.clientY)) return;
    const rect = surface!.getBoundingClientRect();
    viewport.set(rect.left, rect.top);
    drag.target.copy(viewport).add(offset);
    block = false;
    button.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    drag.move(e.pointerId, e.clientX, e.clientY);
  }
  function up(e: PointerEvent) {
    const result = drag.end(e.pointerId, e.clientX, e.clientY);
    if (result === "ignore" || result === "tap") return;
    block = true;
    if (result === "seal" && button) {
      fromDrag = true;
      button.click();
    }
  }
  function cancel(e: PointerEvent) {
    if (e.pointerId === drag.pointer) {
      block = true;
      drag.cancel();
    }
  }
  function click(e: MouseEvent) {
    if (block && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
      block = false;
    }
  }
  function detach() {
    if (!button) return;
    button.removeEventListener("pointerdown", down);
    button.removeEventListener("pointermove", move);
    button.removeEventListener("pointerup", up);
    button.removeEventListener("pointercancel", cancel);
    button.removeEventListener("lostpointercapture", cancel);
    button.removeEventListener("click", click, true);
    button.removeAttribute("data-stamping");
    drag.cancel();
    button = undefined;
    surface = undefined;
    goal.visible = false;
    start = -10;
    fromDrag = block = false;
  }
  const offset = new T.Vector2();
  return {
    detach,
    update(
      el: HTMLElement,
      toy: T.Group,
      seal: T.Group,
      camera: T.Camera,
      canvas: HTMLCanvasElement,
      w: number,
      h: number,
      t: number,
      still: boolean,
    ) {
      const pinned = el.getAttribute("aria-pressed") === "true";
      if (el !== button) {
        detach();
        button = el;
        wasPinned = pinned;
        button.addEventListener("pointerdown", down);
        button.addEventListener("pointermove", move);
        button.addEventListener("pointerup", up);
        button.addEventListener("pointercancel", cancel);
        button.addEventListener("lostpointercapture", cancel);
        button.addEventListener("click", click, true);
      }
      if (wasPinned !== pinned) {
        wasPinned = pinned;
        start = still ? -10 : t;
      }
      const age = t - start;
      const flying = !still && age >= 0 && age < 0.63;
      goal.visible = drag.active;
      surface = canvas;
      seal.getWorldPosition(aim).project(camera);
      offset.set(((1 + aim.x) * w) / 2, ((1 - aim.y) * h) / 2);
      drag.target.copy(viewport).add(offset);
      const tx = offset.x - w / 2,
        ty = h / 2 - offset.y;
      let x = tx,
        y = ty;
      if (drag.active) {
        const over = drag.near();
        const status = over ? "ready" : "moving";
        if (el.dataset.stamping !== status) el.dataset.stamping = status;
        goal.position.set(tx, ty, 4);
        goal.scale.setScalar(over ? 0.79 : 1);
        if (!still) goal.rotation.z = t * 2;
        if (!over) {
          x += drag.point.x - drag.target.x;
          y -= drag.point.y - drag.target.y;
        }
        start = -10;
      } else el.removeAttribute("data-stamping");
      if (!drag.active && !flying) {
        toy.position.x = 0;
        toy.position.z = 0;
        toy.rotation.z = -0.18;
        fromDrag = false;
        return;
      }
      const reach = drag.active
        ? 1
        : (fromDrag ? 1 : T.MathUtils.smootherstep(age, 0, 0.18)) *
          (1 - T.MathUtils.smootherstep(age, 0.29, 0.63));
      const press = drag.active
        ? 0
        : Math.max(0, 1 - Math.abs(age - 0.225) / 0.1);
      const base = toy.parent!.position;
      toy.position.set(
        (x - base.x) * reach,
        7 + reach * (y - base.y + 13 - press * 6),
        reach * 18,
      );
      toy.rotation.z = -0.18 * (1 - reach);
      toy.scale.multiplyScalar(1 + reach * 0.25 - press * 0.16);
    },
  };
}
