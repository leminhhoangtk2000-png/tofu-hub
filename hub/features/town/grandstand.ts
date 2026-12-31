import { MathUtils, type Raycaster, type Group } from "three";
import type { Duel } from "./feed";
import { technique } from "../arena/cues";
import { fanPose } from "./fanPose";
import type { workshop } from "./workshop";

import { seats } from "./cast";

// The bench, not the pennant, owns camera navigation.
export function pickSeat(fans: { bench: Group }[], ray: Raycaster) {
  let closest = Infinity,
    index = -1;
  fans.forEach(({ bench }, i) => {
    const hit = ray.intersectObject(bench, true)[0];
    if (hit && hit.distance < closest) {
      closest = hit.distance;
      index = i;
    }
  });
  return index;
}

export function seatView(index: number, orbit: number, aspect: number) {
  const offset = index >= 0 && index < seats.length ? (index - 2) / 2 : 0;
  const angle = index < 0 ? 0.32 : offset * 0.53;
  return {
    angle: MathUtils.clamp(angle + orbit * 0.4, -0.69, 0.69),
    pitch: 0.61 + 0.082 * (index < 0 ? 0 : 1 - Math.abs(offset)),
    width: Math.max(6.18, 7.53 * aspect),
  };
}

type Fan = ReturnType<ReturnType<typeof workshop>["companion"]>;
export function balconySeats() {
  const audience: { fan: Fan; side: number; row: number; column: number }[] =
    [];
  let stamp = "",
    at = 0,
    wave = -Infinity,
    count = 0,
    game = "";
  function update(d: Duel, t: number, still: boolean) {
    const id = d.key + "/" + d.game,
      next = id + "/" + d.index;
    if (stamp !== next) {
      stamp = next;
      at = t;
    }
    if (game !== id || still || !d.seat || d.reel) wave = -Infinity;
    else if ((d.cheers || 0) > count && t - wave > 1.3) wave = t;
    count = d.cheers || 0;
    game = id;
    const quiet = still || !!d.paused || !!d.reel || !d.frame;
    const skill = technique(d.frame);
    const strike =
      !!skill &&
      !["Shield", "Counter", "Focus", "Overdrive", "Recharge"].includes(skill);
    const age = t - at;
    const actor = d.winner ?? d.frame?.actor;
    for (const { fan, side, row, column } of audience) {
      const i = (column + row * 2 + (side === 1 ? 1 : 0)) % 5;
      const delay = 0.035 * (row * 2 + column);
      const progress =
        (age - delay) /
        Math.max(0.08, d.duration * (d.game === "Chess" ? 0.78 : 1));
      const pose = fanPose(d, i, progress, strike, quiet);
      const ripple = (t - wave - 0.31 - delay - (side > 0 ? 0.12 : 0)) / 0.67;
      const cheer = ripple > 0 && ripple < 1 ? Math.sin(ripple * Math.PI) : 0;
      const finale =
        quiet || d.winner === undefined
          ? 0
          : Math.sin(
              Math.PI * MathUtils.clamp((age - 0.15 - delay) / 1.12, 0, 1),
            );
      const joy = Math.max(cheer, finale);
      const toward = actor === 0 ? -1 : actor === 1 ? 1 : 0;
      const buddy = column % 2 ? -1 : 1;
      const glance =
        pose.stimulus *
        (d.game === "Chess" && d.frame?.action.includes("x") ? 1 : 0);
      const gaze = MathUtils.lerp(-side * 0.52 + toward * 0.39, buddy, glance);
      const shell = fan.actor.userData.shell;
      const hop =
        joy * (shell === "Frost" ? Math.abs(Math.sin(joy * Math.PI)) : 1);
      fan.actor.position.y = 0.245 + hop * (0.19 + 0.027 * i);
      fan.actor.rotation.set(
        -pose.lean,
        gaze * 0.74,
        pose.tilt + buddy * joy * 0.24,
      );
      fan.look(gaze, -0.14 + 0.27 * joy);
      fan.signal(joy > 0.23 ? buddy : 0);
      fan.emote(
        joy > 0.13
          ? shell === "Volt"
            ? "dance"
            : shell === "Lunar"
              ? "sing"
              : "happy"
          : pose.mood,
      );
    }
  }
  return { audience, update };
}
