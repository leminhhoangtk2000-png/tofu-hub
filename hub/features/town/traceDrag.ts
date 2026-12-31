import * as T from "three";
import type { Duel } from "./feed";

// Use the projected path, including the current spectator camera angle.
// Starting on the crown instead of the base must not cause a jump.
export function traceDrag(
  board: T.Group,
  from: number[],
  to: number[],
  camera: T.Camera,
  w: number,
  h: number,
  d: Duel,
) {
  const point = ([x, z]: number[]) =>
    board.localToWorld(new T.Vector3(x, 0, z)).project(camera);
  const delta = point(to).sub(point(from));
  const x = (delta.x * w) / 2,
    y = (-delta.y * h) / 2,
    length = x * x + y * y;
  if (!d.scrub || length < 4) return;
  const origin = d.scrub.fraction;
  let moved = false;
  return (dx: number, dy: number, current: Duel) => {
    if (
      !current.scrub ||
      current.index !== d.index ||
      current.key !== d.key ||
      !current.paused ||
      !current.inspect ||
      current.game !== "Chess" ||
      current.lesson ||
      current.seat ||
      current.reel
    )
      return false;
    const along = dx * x + dy * y;
    if (!moved && Math.abs(along) < 4 * Math.sqrt(length)) return false;
    moved = true;
    current.scrub.seek(
      Math.round(T.MathUtils.clamp(origin + along / length, 0, 1) * 100) / 100,
    );
    return true;
  };
}
