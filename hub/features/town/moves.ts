import * as T from "three";
import { type Frame } from "../arena/rules";
import { workshop, gold, cream } from "./workshop";
import { costume } from "./cast";

import { change, supports, technique, type Charge } from "../arena/cues";
export { technique };
export function effects(
  k: ReturnType<typeof workshop>,
  parent: T.Group,
  shell: string,
) {
  const { group, ball, part, ring, box } = k;
  const color = costume(shell).color;
  const filament = new T.TorusGeometry(1, 0.026, 6, 48);
  const root = group(parent);
  const barrier = group(root),
    beam = group(root),
    nova = group(root),
    wave = group(root),
    power = group(root),
    focus = group(root),
    heal = group(root),
    streak = group(root),
    drain = group(root);
  for (let n = 0; n < 3; n++) {
    part(
      barrier,
      ring,
      n === 0 ? cream : color,
      n * 0.061,
      0.65,
      0,
      0.55 - 0.1 * n,
      0.55 - 0.1 * n,
      0.2,
      0,
      1.21,
    );
    part(
      wave,
      filament,
      n === 1 ? cream : color,
      0,
      0.044 + n * 0.012,
      0,
      0.48 + n * 0.1,
      0.48 + n * 0.1,
      0.15,
      Math.PI / 2,
    );
    if (n < 2) {
      const r = 0.64 + n * 0.13;
      const y = n * 0.052;
      part(power, filament, n ? cream : gold, 0, y, 0, r, r, 0.32, Math.PI / 2);
      for (let j = 0; j < 5; j++) {
        const a = n * Math.PI + j * 0.17;
        ball(
          power,
          j === 0 ? cream : color,
          Math.cos(a) * r,
          y,
          Math.sin(a) * r,
          0.059 - j * 0.009,
        );
      }
    }
    box(
      streak,
      n % 2 ? color : cream,
      0,
      0.41 + n * 0.15,
      0,
      0.96 - 0.18 * n,
      0.043,
      0.047,
    );
    part(
      focus,
      ring,
      n === 0 ? gold : cream,
      0,
      0,
      -n * 0.06,
      0.19 + n * 0.13,
      0.19 + n * 0.13,
      0.18,
    );
  }
  ball(beam, cream, 0, 0, 0, 0.96, 0.036, 0.045);
  for (const j of [-1, 1]) box(beam, color, 0, 0.07 * j, 0, 1.38, 0.033, 0.035);
  for (let n = 0; n < 10; n++) {
    const a = (n / 9 - 0.5) * Math.PI * 0.89;
    const x = Math.cos(a),
      y = Math.sin(a);
    if (shell === "Bubble")
      part(nova, ring, cream, x * 0.52, y * 0.52, 0, 0.116, 0.116, 0.2);
    else if (shell === "Frost" || shell === "Volt")
      box(
        nova,
        n % 2 ? cream : color,
        x * 0.51,
        y * 0.51,
        0,
        0.32,
        0.082,
        0.075,
        0,
        0,
        a + 0.18,
      );
    else
      ball(
        nova,
        n % 2 ? color : gold,
        x * 0.51,
        y * 0.51,
        0,
        0.075,
        shell === "Sprout" ? 0.16 : 0.092,
        0.07,
      );
    ball(
      drain,
      n % 2 ? color : cream,
      n * 0.057,
      0.094 * Math.sin(n),
      0,
      0.052,
    );
    if (n % 2 === 0) {
      const h = group(
        heal,
        Math.cos((n * Math.PI) / 5) * 0.5,
        n * 0.038,
        Math.sin((n * Math.PI) / 5) * 0.47,
      );
      box(h, "#4cdd99", 0, 0, 0, 0.21, 0.065, 0.055);
      box(h, "#4cdd99", 0, 0, 0, 0.065, 0.21, 0.055);
    }
  }
  const flash = group(root);
  for (let n = 0; n < 7; n++) {
    const angle = (n * 2 * Math.PI) / 7;
    ball(
      flash,
      n % 2 ? cream : color,
      Math.sin(angle) * 0.42,
      0.08,
      Math.cos(angle) * 0.36,
      0.105,
      0.056,
      0.105,
    );
  }
  return (
    frame: Frame | undefined,
    previous: Frame | undefined,
    i: number,
    u: number,
    stored?: Charge,
  ) => {
    const move = technique(frame),
      prev = technique(previous),
      active = frame?.actor === i;
    const smooth = T.MathUtils.smootherstep;
    const prepare = smooth(u, 0, 0.2) - smooth(u, 0.2, 0.39);
    const launch = smooth(u, 0.19, 0.52),
      recover = smooth(u, 0.63, 1);
    const thrust = launch - recover,
      arc = Math.sin(Math.PI * smooth(u, 0.18, 0.52));
    const contact = smooth(u, 0.51, 0.57) - smooth(u, 0.57, 0.84);
    const recoil = smooth(u, 0.61, 0.7) - smooth(u, 0.7, 0.96);
    const delta = change(frame, previous, i);
    const reflected = active && delta < 0 ? recoil : 0;
    const sign = i ? -1 : 1;
    root.position.set(-sign, 0.1, -0.13);
    root.scale.x = sign;
    root.visible = !!frame && !!move;
    const guard = active ? move : prev;
    barrier.visible =
      (guard === "Shield" || guard === "Counter") && (active || u < 0.72);
    barrier.position.set(0.41 - (active ? 0 : contact * 0.13), 0, 0);
    barrier.rotation.z = guard === "Counter" ? -0.31 : 0.02;
    const guardSize = active
      ? smooth(u, 0.07, 0.52)
      : 1 - smooth(u, 0.56, 0.72);
    barrier.scale.set(
      guardSize * (1 - 0.56 * contact * Number(!active)),
      guardSize,
      guardSize,
    );
    beam.visible = active && move === "Pierce" && u < 0.84;
    beam.position.set(0.29 + 0.74 * launch, 0.69, 0);
    beam.scale.set(launch * 1.04, 1 - recover, 1 - recover);
    const crush = move === "Crush",
      dash = move === "Dash";
    wave.visible = active && (move === "Pulse" || crush) && u < 0.92;
    wave.position.set(crush ? 0.91 : launch, 0.067, 0);
    const radius = crush ? smooth(u, 0.51, 0.93) * 1.35 : thrust * 1.94;
    wave.visible &&= radius > 0.01;
    wave.scale.set(radius, 1, radius);
    flash.visible = active && (crush || dash) && u > 0.51 && u < 0.87;
    flash.position.x = dash ? 0.49 : 0.91;
    const dust = smooth(u, 0.51, 0.87);
    flash.scale.set(1.65 * dust, Math.sin(Math.PI * dust), 1.65 * dust);
    flash.position.y = 0.12 * Math.sin(Math.PI * dust) - 0.18 * dust * dust;
    const charge =
      active && (move === "Focus" || move === "Overdrive") ? move : stored;
    const casting = active && move === charge;
    const keep = !active || supports(move) || u < 0.52;
    power.visible = keep && charge === "Overdrive";
    power.position.y = 0.09 + (casting ? 0.061 * thrust : 0);
    power.rotation.y = casting ? 7 * launch : 7;
    power.scale.setScalar(casting ? 0.72 + 0.32 * thrust : 0.72);
    focus.visible = keep && charge === "Focus";
    focus.position.set(0.49, 0.79, 0.28);
    focus.scale.setScalar(casting ? 1.34 - 0.93 * launch : 0.41);
    heal.visible = active && delta > 0 && u < 0.99;
    const rise = smooth(u, move === "Drain" ? 0.61 : 0.19, 0.99);
    heal.position.y = 1.18 * rise;
    heal.scale.setScalar(Math.sin(Math.PI * rise));
    streak.visible = active && dash && u < 0.84;
    streak.position.x = thrust - 0.46;
    streak.scale.x = thrust;
    drain.visible = active && move === "Drain" && u < 0.91;
    const pull = smooth(u, 0.23, 0.91);
    drain.position.set(1.55 - 1.61 * pull, 0.67 + 0.36 * thrust, 0.32);
    drain.scale.setScalar(Math.sin(Math.PI * pull));
    nova.visible = active && move === "Burst" && u < 0.97;
    nova.position.set(0.45 + 0.87 * launch, 0.73, 0);
    nova.rotation.z = 0.26 * (1 - launch);
    nova.scale.setScalar(
      (0.29 - 0.18 * prepare + 1.09 * launch) * (1 - recover),
    );
    const jump = crush
      ? 0.61 * arc
      : dash
        ? 0
        : move === "Recharge"
          ? 0.09 * thrust
          : move === "Bonk"
            ? 0.16 * arc
            : 0.055 * thrust;
    return {
      lunge:
        active && move
          ? (dash
              ? 1.05
              : crush
                ? 0.92
                : move === "Bonk"
                  ? 0.8
                  : move === "Pierce"
                    ? 0.26
                    : 0.08) *
              thrust -
            0.095 * prepare -
            0.23 * reflected
          : 0,
      lift: active && move ? jump : delta < 0 && crush ? 0.14 * contact : 0,
      tilt:
        active && move
          ? (dash
              ? 0.48
              : move === "Counter"
                ? -0.38
                : move === "Recharge"
                  ? -0.19
                  : 0.2) *
              thrust -
            0.16 * prepare -
            0.32 * reflected
          : 0,
      squash:
        active && move
          ? 1 -
            (move === "Recharge" ? 0.28 : 0.15) * prepare -
            (crush ? 0.21 : dash ? 0.1 : 0) * contact
          : 1,
      stomp:
        active && move === "Overdrive" ? Math.sin(u * Math.PI * 5) * thrust : 0,
    };
  };
}
