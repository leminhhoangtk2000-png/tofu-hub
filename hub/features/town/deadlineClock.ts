import * as T from "three";
import { cream, gold, wood, coral, teal, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;

// The last minute is one revolution. The stopped hands and lowered ears
// distinguish a closed desk even with sound and motion disabled.
export function deadlineClock(k: Kit, tray: T.Group) {
  const { group, box, part, ball, ring } = k;
  const root = group(tray, 0, 0.092, 0);
  root.visible = false;
  const face = group(root, 0, 0.373, 0.014);
  face.rotation.x = -0.54;
  ball(face, "#573247", 0, 0, 0, 0.374, 0.374, 0.141);
  ball(face, teal, 0, 0, 0.037, 0.356, 0.356, 0.139);
  ball(face, cream, 0, 0, 0.098, 0.298, 0.298, 0.1);
  part(face, ring, gold, 0, 0, 0.149, 0.313, 0.313, 0.207);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ball(
      face,
      i % 3 ? wood : coral,
      Math.sin(a) * 0.244,
      Math.cos(a) * 0.244,
      0.192,
      i % 3 ? 0.013 : 0.027,
    );
  }
  const ears = [-1, 1].map((s) => {
    const ear = group(face, s * 0.205, 0.242, 0);
    ball(ear, cream, 0, 0.142, 0, 0.089, 0.182, 0.083);
    ball(ear, "#ee9280", 0, 0.15, 0.057, 0.05, 0.126, 0.024);
    ball(root, wood, s * 0.193, 0.044, 0.058, 0.091, 0.065, 0.087);
    return ear;
  });
  const hand = group(face, 0, 0, 0.203);
  box(hand, coral, 0, 0.097, 0, 0.032, 0.238, 0.018);
  ball(face, "#583042", 0, 0, 0.222, 0.043);
  const lock = group(face, 0, -0.085, 0.24);
  part(lock, ring, wood, 0, 0.026, 0, 0.058, 0.069, 0.094);
  box(lock, coral, 0, -0.036, 0.019, 0.165, 0.122, 0.041);
  ball(lock, cream, 0, -0.036, 0.043, 0.021);
  let closed = false,
    since = 0;
  function update(seconds: number | undefined, t: number, still: boolean) {
    root.visible = seconds !== undefined && seconds <= 60;
    if (seconds === undefined || !root.visible) {
      closed = false;
      return;
    }
    const stopped = seconds <= 0;
    if (stopped !== closed) {
      closed = stopped;
      since = t;
    }
    const u = still ? 1 : T.MathUtils.smootherstep(t - since, 0, 0.56);
    const shut = closed ? u : 1 - u;
    const dip = Math.sin(Math.PI * u);
    root.rotation.z = still ? 0 : dip * 0.14 * Math.sin(10 * (t - since));
    root.position.y = 0.092 + dip * 0.14;
    hand.rotation.z = (2 * Math.PI * Math.max(0, seconds)) / 60;
    lock.visible = closed;
    lock.scale.setScalar(0.4 + 0.6 * u + 0.23 * dip);
    ears.forEach(
      (e, i) => (e.rotation.z = (i ? -1 : 1) * (0.29 + 1.08 * shut)),
    );
  }
  return { root, lock, hand, ears, update };
}
