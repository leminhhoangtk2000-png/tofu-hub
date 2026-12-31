import * as T from "three";
import type { Paper } from "./feed";
import type { Line } from "./notices";

type Slot = {
  holder: T.Group;
  page: T.Group;
  peg: T.Group;
  shadow: T.Group;
  index: number;
};
export type PickupPose = {
  returning?: Paper;
  start: T.Vector3;
  rotation: T.Quaternion;
  size: number;
  pin: T.Vector3;
  detached: boolean;
  side: number;
  reach: number;
  release: number;
  travel: number;
  camera: number;
  clear: number;
};

// Sample the outgoing display once. Hold the wooden clip on the line while
// the letter changes from its thumbnail to its readable, two-sided mesh.
export function questPickup(cards: Slot[]) {
  let display: Line | null = null;
  let read: Paper | undefined,
    opened = 0,
    turned = 0;
  let flight:
    { pose: PickupPose; at: number; id: string; slot: Slot } | undefined;
  function restore() {
    if (!flight) return;
    const { slot } = flight;
    slot.page.visible = true;
    slot.page.position.set(0, -0.134, 0);
    slot.page.rotation.set(0, 0, 0);
    slot.peg.position.set(0, -0.134, 0);
    slot.peg.rotation.set(0, 0, 0);
    slot.shadow.visible = false;
    flight = undefined;
  }
  return function sample(
    line: Line | null,
    paper: Paper | null,
    t: number,
    still: boolean,
    setBoard?: () => void,
  ) {
    let previous = display;
    display = line;
    // Only rehang the public face of a settled letter. A draft, receipt,
    // withdrawn quest or different selection must never appear on the line.
    const leaving = read;
    const settled = t - opened >= 0.86 && t - turned >= 0.55;
    if (read?.status !== paper?.status) turned = t;
    if (read?.id !== paper?.id) opened = t;
    read =
      !still &&
      (paper?.status === "read" || paper?.status === "rules") &&
      paper.print &&
      !paper.print.entry
        ? paper
        : undefined;
    let returning = flight?.pose.returning;
    if (returning && (!line || still)) {
      restore();
      returning = undefined;
      previous = null;
    }
    if (line && !still && setBoard) {
      const item = line.items[line.pick];
      const candidate = returning ?? (settled ? leaving : undefined);
      if (
        candidate &&
        !line.expanded &&
        item?.id === candidate.id &&
        item.cover === candidate.cover &&
        item.title === candidate.print?.title
      ) {
        if (!returning) {
          restore();
          setBoard();
          previous = line;
        } else previous = null;
        returning = candidate;
        paper = candidate;
        line = null;
      }
    }
    if (
      still ||
      line ||
      (paper?.status !== "read" && !(returning && paper?.status === "rules")) ||
      !paper.print ||
      paper.print.entry
    ) {
      restore();
      return;
    }
    if (flight && flight.id !== paper.id) restore();
    if (previous) {
      const slot = cards.find(
        (c) =>
          c.index >= 0 &&
          c.holder.visible &&
          previous.items[c.index]?.id === paper.id,
      );
      if (!slot) return;
      const { page, holder } = slot;
      flight = {
        slot,
        at: t,
        id: paper.id,
        pose: {
          returning,
          start: page.getWorldPosition(new T.Vector3()),
          rotation: page.getWorldQuaternion(new T.Quaternion()),
          size: page.getWorldScale(new T.Vector3()).x,
          pin: holder.localToWorld(new T.Vector3(0, 0.89, 0.24)),
          side: holder.position.x < -0.4 ? 1 : -1,
          detached: false,
          reach: 0,
          release: 0,
          travel: 0,
          camera: 0,
          clear: 0,
        },
      };
    }
    if (!flight) return;
    const { slot, pose, at } = flight;
    // The outgoing grip and spring are played in reverse, slightly faster.
    const elapsed = pose.returning ? 0.85999 - (t - at) * 1.16 : t - at;
    if (elapsed >= 0.86 || elapsed < 0) {
      restore();
      return;
    }
    const ease = (from: number, to: number) =>
      T.MathUtils.smootherstep(elapsed, from, to);
    pose.reach = ease(0, 0.24);
    pose.release = ease(0.19, 0.39);
    pose.travel = ease(0.36, 0.86);
    pose.camera = ease(0.32, 0.78);
    pose.clear = ease(0.41, 0.77);
    const lift = Math.sin(Math.PI * ease(0.14, 0.55));
    slot.peg.rotation.z = pose.side * 0.19 * lift;
    slot.peg.position.set(
      pose.side * 0.18 * lift,
      -0.134 + 0.132 * lift,
      0.18 * lift,
    );
    pose.detached = elapsed >= 0.36;
    slot.page.visible = !pose.detached;
    slot.page.rotation.x = -0.105 * ease(0, 0.15);
    slot.page.position.z = 0.11 * ease(0, 0.15);
    slot.shadow.visible = slot.page.visible;
    slot.shadow.position.set(
      0.015 + 0.04 * pose.release,
      -0.16 - 0.04 * pose.release,
      -0.028,
    );
    return pose;
  };
}
