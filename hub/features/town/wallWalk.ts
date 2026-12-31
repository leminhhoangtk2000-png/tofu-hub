import * as T from "three";
import type { interior } from "./interiors";

type Frame = ReturnType<typeof interior>["frames"][number];

export function wallWalk() {
  const target = new T.Vector3(),
    at = new T.Vector3(),
    base = new T.Vector3();
  let amount = 0,
    width = 0,
    travel = 0,
    drag = 0;
  const ease = T.MathUtils.smootherstep;
  return {
    get amount() {
      return amount;
    },
    drag(dx: number) {
      drag = T.MathUtils.clamp(dx, -0.28, 0.28);
    },
    frame(
      frame: Frame | undefined,
      dt: number,
      still: boolean,
      w: number,
      h: number,
    ) {
      const gain = still ? 1 : 1 - Math.exp(-dt * 0.008);
      const move = still ? 1 : 1 - Math.exp(-dt * 0.011);
      travel += ((frame ? 1 : 0) - travel) * gain;
      if (!frame && travel < 0.001) travel = 0;
      amount = ease(travel, 0, 0.99);
      if (!frame) {
        drag = 0;
        if (!amount) width = 0;
        return;
      }
      const { mount, height, width: span, y } = frame;
      const scale = mount.userData.restScale;
      // Follow the hook, even as the picture is lifted out towards the visitor.
      target.set(mount.position.x, y, mount.userData.restZ);
      mount.parent?.localToWorld(target);
      const fit =
        Math.max(
          (span + 0.44) * 1.24,
          ((height + 0.63 + (span + 0.08) * 0.285) *
            (h <= 520 ? 1.39 : 1.51) *
            w) /
            h,
        ) * scale;
      target.x -= drag * fit;
      target.y -= (0.119 * span + (h <= 520 ? 0.12 : 0)) * scale;
      if (!width || still) {
        at.copy(target);
        width = fit;
      }
      const dist = Math.abs(target.x - at.x);
      at.lerp(target, move);
      width += (fit + Math.min(dist * 0.94, 3.35) - width) * move;
    },
    apply(eye: T.Vector3, angle: number, pitch: number, span: number) {
      const mix = amount;
      const arc = Math.sin(mix * Math.PI);
      base.copy(at);
      base.y += arc * 0.41;
      eye.lerp(base, mix);
      return {
        angle: angle * (1 - mix) - arc * 0.078,
        pitch: T.MathUtils.lerp(pitch, 0.012, mix),
        span: T.MathUtils.lerp(span, width, mix),
      };
    },
  };
}

// The miniature wing mounts grow as they leave the wall. Interpolating the
// camera independently causes the print to shrink before it lifts.
export function liftSpan(
  rest: number,
  full: number,
  scale: number,
  progress: number,
) {
  return (
    T.MathUtils.lerp(rest / scale, full, progress) *
    T.MathUtils.lerp(scale, 1, progress)
  );
}
