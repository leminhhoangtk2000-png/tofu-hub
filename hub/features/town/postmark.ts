import {deadlineClock} from "./deadlineClock";
import * as T from "three";
import type { Paper } from "./feed";
import { cream, teal, gold, wood, coral, type workshop } from "./workshop";

const ease = T.MathUtils.smootherstep;
export function postmark(
  k: ReturnType<typeof workshop>,
  desk: T.Group,
  sheet: T.Group,
) {
  const { group, ball, box, cylinder, part, ring } = k;
  const plum = "#512339",
    lacquer = "#ab3237";
  function paw(parent: T.Group, color: string) {
    ball(parent, color, 0, -0.028, 0, 0.061, 0.047, 0.013);
    for (const i of [-1, 0, 1])
      ball(
        parent,
        color,
        i * 0.064,
        0.061 - Math.abs(i) * 0.025,
        0,
        0.024,
        0.031,
        0.012,
      );
  }
  const stamp = group(desk, 1.745, 1.365, -0.318);
  cylinder(stamp, plum, 0, 0.032, 0, 0.214, 0.064);
  cylinder(stamp, gold, 0, 0.092, 0, 0.225, 0.06);
  cylinder(stamp, wood, 0, 0.146, 0, 0.186, 0.048);
  cylinder(stamp, teal, 0, 0.26, 0, 0.091, 0.21);
  for (const y of [0.175, 0.332]) cylinder(stamp, gold, 0, y, 0, 0.115, 0.032);
  ball(stamp, lacquer, 0, 0.476, 0, 0.23, 0.188, 0.23);
  ball(stamp, coral, 0, 0.53, 0, 0.222, 0.149, 0.222);
  const face = group(stamp, 0, 0.613, 0.126);
  face.rotation.x = -0.845;
  part(face, ring, gold, 0, 0, 0.008, 0.136, 0.136, 0.136);
  ball(face, plum, 0, 0, 0.005, 0.135, 0.135, 0.016);
  paw(group(face, 0, 0, 0.025), cream);
  const seal = group(sheet, 0.46, -0.54, 0.057);
  ball(seal, lacquer, 0, 0, 0, 0.19, 0.177, 0.025);
  part(seal, ring, coral, 0, 0, 0.023, 0.146, 0.146, 0.146);
  paw(group(seal, 0, 0, 0.031), gold);

  const tray = group(desk, 1.81, 1.414, 0.735);
  box(tray, wood, 0, 0, 0, 1.02, 0.092, 0.68);
  box(tray, plum, 0, 0.046, 0, 0.922, 0.023, 0.6);
  for (const s of [-1, 1]) {
    box(tray, teal, s * 0.487, 0.071, 0, 0.066, 0.15, 0.68);
    box(tray, gold, s * 0.487, 0.152, 0, 0.068, 0.018, 0.68);
    box(tray, teal, 0, 0.063, s * 0.311, 0.934, 0.116, 0.049);
  }
  const timer=deadlineClock(k,tray);
  const flag = group(tray, 0.476, 0.127, -0.22);
  cylinder(flag, gold, 0, 0.225, 0, 0.019, 0.45);
  box(flag, coral, -0.114, 0.37, 0, 0.225, 0.151, 0.034);
  ball(flag, cream, -0.114, 0.37, 0.02, 0.043, 0.043, 0.012);
  const stub = group(desk);
  box(stub, cream, 0, 0, 0, 0.797, 0.463, 0.033);
  box(stub, teal, 0, 0.184, 0.018, 0.795, 0.052, 0.009);
  for (let i = 0; i < 5; i++)
    box(stub, wood, -0.092, 0.115 - i * 0.072, 0.019, 0.013, 0.04, 0.008);
  paw(group(stub, -0.243, -0.026, 0.03), lacquer);
  const lines = group(stub);
  for (let i = 0; i < 3; i++)
    box(
      lines,
      teal,
      0.135,
      0.074 - i * 0.094,
      0.021,
      i === 2 ? 0.21 : 0.307,
      0.031,
      0.012,
    );

  let ink: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  let printed = "";
  function print(code: string) {
    if (code === printed) return;
    printed = code;
    if (ink) ink.visible = false;
    lines.visible = true;
    if (!code || typeof document === "undefined") return;
    const canvas = ink?.material.map?.image as HTMLCanvasElement | undefined
      ?? document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const pen = canvas.getContext("2d");
    if (!pen) return;
    pen.textAlign = "center";
    pen.fillStyle = teal;
    pen.font = "bold 47px sans-serif";
    pen.fillText("TOFU POST", 256, 69);
    pen.fillRect(23, 95, 466, 5);
    pen.fillStyle = plum;
    pen.font = "bold 91px monospace";
    pen.fillText(code.toUpperCase(), 256, 202, 478);
    pen.fillStyle = lacquer;
    pen.font = "bold 43px sans-serif";
    pen.fillText("RECEIVED", 256, 282);
    if (!ink) {
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      ink = new T.Mesh(new T.PlaneGeometry(.448, .28),
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
      ink.position.set(.148, -.024, .026);
      stub.add(ink);
    }
    ink.material.map!.needsUpdate = true;
    ink.visible = true;
    lines.visible = false;
  }
  function dispose() {
    ink?.material.map?.dispose();
    ink?.material.dispose();
    ink?.geometry.dispose();
  }
  let height = 0, previous = 0;
  const waiting = group(stamp, 0, 0.84, 0);
  const dots = [-1, 0, 1].map((i) => {
    const dot = group(waiting, i * 0.133);
    ball(dot, gold, 0, 0, 0, 0.046);
    return dot;
  });
  const from = new T.Vector3(),
    target = new T.Vector3();
  let last = "",
    key = "",
    since = 0;
  function update(p: Paper | null, t: number, still: boolean) {
    const received = p?.status === "received",
      pending = p?.status === "sending" || p?.post === "checking";
    print(received ? p.receipt?.code ?? "" : "");
    const elapsed = Math.max(0, Math.min(.1, t - previous));
    previous = t;
    timer.update(
      p?.status === "prepare" && p.post !== "verify" && p.post !== "checking"
        ? p.secondsLeft
        : undefined,
      t,
      still,
    );
    tray.visible = !!p?.post;
    stamp.visible = !!p && !p.ballot;
    if (!p) {
      height = 0;
      last = "";
      seal.visible = stub.visible = false;
      return 1;
    }
    const phase = received
      ? "received"
      : pending
        ? "pending"
        : p.post || "rest";
    if (last !== phase || key !== p.id) {
      from.copy(stamp.position);
      since = (!last || key !== p.id) && p.post ? t - 2 : t;
      last = phase;
      key = p.id;
    }
    const dt = still ? 2 : t - since;
    const wave = still ? 0 : Math.sin(t * 4);
    const hit = ease(dt, 0, 0.32),
      lift = ease(dt, 0.36, 0.58),
      retreat = ease(dt, 0.52, 1.03);
    const travel = ease(dt, 0.52, 1.32),
      arc = Math.sin(travel * Math.PI);
    seal.visible = stub.visible = received && hit > 0.91;
    seal.scale.setScalar(0.76 + 0.24 * hit + 0.16 * Math.sin(lift * Math.PI));
    stub.position.set(
      0.26 + 1.55 * travel,
      1.548 + 0.024 * travel + 0.595 * arc,
      0.98 - 0.245 * travel,
    );
    stub.rotation.set(
      -Math.PI / 2 + 0.5 * arc,
      0.28 * arc,
      -0.15 * (1 - travel) + 0.24 * arc,
    );
    // Finish the trip to the tray before offering the slip. Reversing mid-air
    // follows the same arc back, even when the reader taps twice quickly.
    const up = received && p.receipt?.raised && travel === 1;
    height = still || !received ? Number(!!up)
      : T.MathUtils.clamp(height + elapsed * (up ? 2.1 : -2.55), 0, 1);
    const hold = ease(height, 0, 1);
    const curl = Math.sin(hold * Math.PI);
    stub.position.x -= 1.53 * hold;
    stub.position.y += .67 * hold + .29 * curl;
    stub.position.z += .97 * hold;
    stub.rotation.x += .96 * hold;
    stub.rotation.z += .16 * curl - .045 * hold;
    stub.scale.setScalar(1 + 2.12 * hold);
    flag.rotation.x = 1.38 * (1 - (received ? ease(dt, 1.19, 1.5) : 0));
    waiting.visible = pending;
    if (pending)
      dots.forEach(
        (dot, i) => (dot.position.y = still ? 0 : 0.065 * Math.sin(t * 7 - i)),
      );
    target.set(1.745, 1.365, -0.318);
    if (pending) target.set(0.824, 2.15 + 0.026 * wave, 0.88);
    else if (phase === "ready" || phase === "verify")
      target.set(1.542, 1.73 + 0.055 * wave, 0.11);
    else if (received)
      target.set(
        0.824 + 0.921 * retreat,
        2.15 - 0.632 * hit + 0.68 * lift - 0.833 * retreat,
        0.88 - 1.198 * retreat,
      );
    const move = ease(dt, 0, received ? 0.14 : 0.29);
    stamp.position.lerpVectors(from, target, move);
    stamp.position.y += 0.18 * Math.sin(move * Math.PI) * (received ? 0 : 1);
    stamp.rotation.z =
      phase === "verify"
        ? -0.24
        : phase === "ready"
          ? 0.065 * wave
          : received
            ? -0.25 * Math.sin(retreat * Math.PI)
            : 0;
    return travel;
  }
  function action(p: Paper, ray: T.Raycaster) {
    if (!p.post||p.post==="closed") return;
    if (
      p.status === "received" &&
      stub.visible &&
      (ray.intersectObject(stub, true).length ||
        ray.intersectObject(tray, true).length)
    )
      return p.receipt ? "[data-lift-receipt]" : "[data-open-receipt]";
    if (p.status !== "prepare" || !ray.intersectObject(stamp, true).length)
      return;
    if (p.post === "verify") return "[data-check-receipt]";
    if (p.post === "ready") return "[data-send-paper]";
    if (p.draft?.guide) return "guide";
  }
  return { timer,stamp, seal, tray, flag, stub, waiting, update, action, dispose };
}
