import { MathUtils } from "three";

// Snap to the opposite full view even when the previous gesture ended at an angle.
export function halfTurn(angle: number, at: number) {
  const target = (Math.round(angle / Math.PI) + 1) * Math.PI;
  return {
    target,
    sample(now: number, still: boolean) {
      const u = still ? 1 : MathUtils.smootherstep(now - at, 0, 810);
      return { angle: MathUtils.lerp(angle, target, u), done: u === 1 };
    },
  };
}
