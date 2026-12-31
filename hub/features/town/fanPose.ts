import type { Duel } from "./feed";
import { MathUtils } from "three";

// Delay the response until the move lands. A shield draws the front row in,
// a hit makes them recoil, and a capture sends them looking at each other.
export function fanPose(
  d: Duel,
  i: number,
  progress: number,
  attack: boolean,
  still: boolean,
) {
  const f = d.frame;
  const side = i % 2 ? 1 : -1;
  const special = d.game === "Chess" && /[+#x]/.test(f?.action || "");
  const guard = f?.skill === "Shield" || f?.skill === "Counter";
  const power =
    f?.skill === "Burst" || f?.skill === "Overdrive" || f?.skill === "Crush";
  const seek = still || d.paused || !f || d.winner !== undefined;
  const phase = MathUtils.clamp(
    (progress - 0.45 - 0.033 * Math.abs(i - 2)) / 0.46,
    0,
    1,
  );
  const beat = seek || phase === 1 ? 0 : Math.sin(phase * Math.PI);
  const intensity =
    beat * (special || power ? 1 : attack ? 0.72 : guard ? 0.64 : 0.16);
  const glance = special ? intensity * (i < 2 ? 1 : i > 2 ? -1 : side) : 0;
  const watch = d.winner !== undefined ? d.winner : f?.actor;
  const gaze =
    (watch === 1 ? 1 : watch === 0 ? -1 : 0) * (1 - Math.abs(glance)) + glance;
  const mood: "idle" | "curious" | "sing" | "dance" | "happy" =
    intensity < 0.19
      ? "idle"
      : guard
        ? "curious"
        : i === 2 || i === 3
          ? "sing"
          : i === 1
            ? "dance"
            : "happy";
  return {
    gaze,
    mood,
    stimulus: intensity,
    lean: intensity * (guard ? -0.35 : attack ? 0.37 : 0.13),
    tilt: side * intensity * [0.25, 0.33, 0.11, 0.17, 0.23][i],
  };
}
