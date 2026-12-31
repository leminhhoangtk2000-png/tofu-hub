import { festivalPass, ticketLayout, type Imprint } from "./festivalPass";
import * as T from "three";
import { type workshop, gold, cream, teal, coral } from "./workshop";
import { costume } from "./cast";
export type Admission = {
  kind: "ticket";
  id: string;
  back?: boolean;
  reserved?: boolean;
  pending?: boolean;
  print?: Imprint;
};
export function booth(
  k: ReturnType<typeof workshop>,
  left: T.Group,
  ticket: T.Group,
) {
  const { group, part, ball, box, companion, ring } = k;
  const b = costume("Bubble");
  const boba = companion(left, b.color, 0.85, 2, b.shell);
  boba.actor.position.y = 1.12;
  const ink = "#39253f";
  const gear = group(left, -0.83, 0.77, 0.88);
  part(gear, ring, gold, 0, 0, 0, 0.18, 0.18, 0.41);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    box(
      gear,
      gold,
      0.195 * Math.sin(a),
      0.195 * Math.cos(a),
      0,
      0.072,
      0.08,
      0.074,
      0,
      0,
      -a,
    );
  }
  ball(gear, ink, 0, 0, 0, 0.149, 0.149, 0.063);
  ball(gear, cream, 0, 0.087, 0.07, 0.037);
  const pass = festivalPass(ticket);
  const mark = group(ticket);
  // The kiosk has enamel rollers, a brass crank and scalloped canvas trim.
  for (let i = -3; i <= 3; i++) {
    ball(
      left,
      i % 2 ? cream : coral,
      0.36 * i,
      2.775,
      0.765,
      0.18,
      0.18,
      0.095,
    );
    ball(left, gold, 0.36 * i, 2.818, 0.845, 0.039);
  }
  for (const s of [-1, 1]) {
    ball(left, gold, s * 0.96, 3.206, 0, 0.102);
    const lamp = group(left, s * 0.967, 2.46, 0.32);
    k.cylinder(lamp, gold, 0, 0.22, 0, 0.018, 0.38);
    ball(lamp, "#ffcf69", 0, 0, 0, 0.127, 0.166, 0.128);
    for (const n of [-1, 1])
      k.cylinder(lamp, ink, 0, n * 0.14, 0, 0.085, 0.048);
    for (let i = 0; i < 4; i++)
      box(
        left,
        "#ec954e",
        s * (0.1 + i * 0.182),
        0.398,
        0.628,
        0.13,
        0.05,
        0.05,
      );
    box(left, gold, 0, 0.746 + 0.092 * s, 0.892, 1.262, 0.029, 0.047);
  }
  box(gear, gold, 0, 0.107, 0.11, 0.046, 0.24, 0.054);
  ball(gear, coral, 0, 0.219, 0.152, 0.083);
  const target = new T.Vector3(),
    rot = new T.Quaternion();
  let release = 0,
    drag = 0,
    face = 0,
    press = 0,
    selected: Admission | undefined;
  const clamp = group(left);
  box(clamp, ink, 0, 0, 0, 0.19, 0.68, 0.19);
  box(clamp, coral, 0, 0.25, 0.115, 0.23, 0.17, 0.43);
  box(clamp, gold, 0, -0.23, 0.115, 0.23, 0.13, 0.43);
  let id = "",
    since = 0,
    stamp = -1,
    flip = 0,
    issued = false,
    previous = 0;
  function update(d: Admission | undefined, t: number, reduced: boolean) {
    selected = d;
    ticket.visible = !!d?.id;
    clamp.visible = false;
    if (!ticket.visible) {
      gear.position.set(-0.83,0.77,0.88);
      id = "";
      drag = 0;
      boba.emote("idle");
      boba.signal(0);
      boba.actor.rotation.y = 0;
      return;
    }
    const dt = Math.max(0, t - previous);
    previous = t;
    if (d.id !== id) {
      since = t;
      drag = 0;
      id = d.id;
      issued = !!d.reserved;
      flip = d.back ? 1 : 0;
      stamp = -1;
    }
    if (!!d.reserved !== issued) {
      issued = !!d.reserved;
      stamp = issued ? t : -1;
    }
    const age = t - since,
      u = reduced ? 1 : T.MathUtils.smootherstep(age, 0.11, 0.56);
    const turn = d.back ? 1 : 0;
    flip += (turn - flip) * (reduced ? 1 : 1 - Math.exp(-dt * 10));
    const pressing = stamp >= 0 && t - stamp < 0.63 && !reduced;
    const squeeze = pressing ? Math.sin(((t - stamp) * Math.PI) / 0.63) : 0;
    release = u;
    face = flip;
    press = squeeze;
    gear.rotation.z = -u * Math.PI + drag * 2.1;
    boba.look(0.55 * flip, -0.17 + 0.18 * u);
    boba.actor.position.y = 1.12 + (reduced ? 0 : 0.15 * Math.sin(u * Math.PI));
    boba.signal(d.pending ? 1 : u < 0.88 ? -1 : 0);
    boba.actor.rotation.y = flip * 0.34;
    boba.emote(issued ? "happy" : d.pending || u < 1 ? "curious" : "idle");
    ticket.position.set(
      0.32 * u,
      0.72 + 0.62 * u + 0.09 * flip,
      0.92 + 0.33 * u + 0.36 * flip,
    );
    ticket.scale.setScalar(0.19 + 0.81 * u + 0.2 * flip);
    ticket.rotation.set(
      -0.15,
      0.09 + Math.PI * flip,
      (0.164 - 0.24 * flip) * u + (reduced ? 0 : 0.028 * Math.sin(t * 3)),
    );
    mark.visible = issued && (!pressing || t - stamp > 0.29);
    pass.update(
      d.print,
      mark.visible,
      reduced
        ? 0
        : 0.24 * Math.sin(u * Math.PI) +
            0.22 * Math.sin(flip * Math.PI) +
            0.18 * Math.abs(drag),
    );
    clamp.visible = !!d.pending || pressing;
    clamp.position.set(1.34 - squeeze * 0.54, 1.32, 1.47);
    clamp.scale.y = 1 - 0.58 * squeeze;
  }
  function present(
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    t: number,
    still: boolean,
  ) {
    if (!ticket.visible || !selected?.print) return;
    // Mount the crank on the left canopy post above the portrait ticket.
    if (w/h < 1.12) gear.position.set(-0.96,1.68,0.68);
    else gear.position.set(-0.83,0.77,0.88);
    const { width, x, y } = ticketLayout(w, h);
    const px = (2 * camera.right) / w;
    const pull = still ? 0 : drag;
    target
      .set(
        (x + pull * width * 0.1) * px,
        (y - Math.abs(pull) * width * 0.1) * px,
        -8,
      )
      .applyMatrix4(camera.matrixWorld);
    left.worldToLocal(target);
    ticket.position.lerp(target, release);
    left.getWorldQuaternion(rot).invert().multiply(camera.quaternion);
    ticket.quaternion.copy(rot);
    ticket.rotateY(face * Math.PI);
    ticket.rotateZ(
      still
        ? 0
        : 0.13 * (1 - release) + 0.007 * Math.sin(t * 1.73) + pull * 0.11,
    );
    ticket.scale.setScalar(
      T.MathUtils.lerp(0.12, (width * px) / 1.56, release),
    );
    if (clamp.visible) {
      clamp.quaternion.copy(rot);
      clamp.scale
        .set(1, 1 - 0.58 * press, 1)
        .multiplyScalar(ticket.scale.x * 0.69);
      clamp.position
        .set((face > 0.5 ? -1 : 1) * (0.86 - 0.265 * press), 0.064, 0.16)
        .multiplyScalar(ticket.scale.x)
        .applyQuaternion(rot)
        .add(ticket.position);
    }
  }
  return {
    update,
    present,
    drag(value: number) {
      drag = T.MathUtils.clamp(value, -1, 1);
    },
    gear,
    boba,
    mark,
    clamp,
    ticket,
    dispose: pass.dispose,
  };
}
